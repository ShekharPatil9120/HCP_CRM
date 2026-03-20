from langchain_groq import ChatGroq
from langchain_core.tools import tool
from langchain_core.messages import HumanMessage, AIMessage, SystemMessage
from langgraph.graph import StateGraph, END
from langgraph.prebuilt import ToolNode
from typing import Annotated, TypedDict, List, Optional
from app.db.database import SessionLocal
from app.models.models import Interaction, HCP
import json
import os
from fuzzywuzzy.process import extractOne
from datetime import datetime

class AgentState(TypedDict):
    messages: Annotated[List, lambda x, y: x + y]
    session_id: str
    extracted_data: dict
    action_taken: str
    interaction_id: int

@tool
def log_interaction(raw_text: str, hcp_name: str, interaction_type: str):
    """Logs a new HCP interaction from natural language text. Extracts structured data using LLM and saves to database."""
    llm = ChatGroq(model="gemma2-9b-it", api_key=os.getenv("GROQ_API_KEY"))
    prompt = f"""
Extract structured information from the following HCP interaction description.

Raw text: {raw_text}
HCP name: {hcp_name}
Interaction type: {interaction_type}

Extract the following fields in JSON format:
- date: ISO format datetime (use today if not mentioned)
- topics_discussed: string
- materials_shared: array of strings
- samples_distributed: array of strings
- sentiment: positive/neutral/negative
- outcomes: string
- follow_up_actions: string
- summary: string
- suggested_followups: array of strings

Return only valid JSON, no markdown, no explanation.
"""
    try:
        response = llm.invoke(prompt)
        raw = response.content.strip()
        if raw.startswith("```"):
            raw = raw.split("```")[1]
            if raw.startswith("json"):
                raw = raw[4:]
        data = json.loads(raw.strip())
    except Exception:
        data = {
            "date": datetime.utcnow().isoformat(),
            "topics_discussed": raw_text,
            "materials_shared": [],
            "samples_distributed": [],
            "sentiment": "neutral",
            "outcomes": "",
            "follow_up_actions": "",
            "summary": raw_text[:200],
            "suggested_followups": []
        }

    db = SessionLocal()
    try:
        hcp = db.query(HCP).filter(HCP.name.ilike(f"%{hcp_name}%")).first()
        if not hcp:
            hcp = HCP(name=hcp_name, specialty="General")
            db.add(hcp)
            db.commit()
            db.refresh(hcp)

        interaction = Interaction(
            hcp_id=hcp.id,
            hcp_name=hcp_name,
            interaction_type=interaction_type,
            date=datetime.fromisoformat(data.get('date', datetime.utcnow().isoformat())),
            topics_discussed=data.get('topics_discussed', ''),
            materials_shared=data.get('materials_shared', []),
            samples_distributed=data.get('samples_distributed', []),
            sentiment=data.get('sentiment', 'neutral'),
            outcomes=data.get('outcomes', ''),
            follow_up_actions=data.get('follow_up_actions', ''),
            ai_summary=data.get('summary', ''),
            ai_suggested_followups=data.get('suggested_followups', []),
            raw_chat_input=raw_text
        )
        db.add(interaction)
        db.commit()
        db.refresh(interaction)
        interaction_id = interaction.id
        return f"Interaction logged with ID {interaction_id}. Summary: {data.get('summary', '')}. Suggested followups: {', '.join(data.get('suggested_followups', []))}"
    except Exception as e:
        db.rollback()
        return f"Error logging interaction: {str(e)}"
    finally:
        db.close()

@tool
def edit_interaction(interaction_id: int, updates: str):
    """Edits an existing HCP interaction by ID. Updates is a JSON string of fields to change."""
    allowed_fields = ['interaction_type', 'topics_discussed', 'materials_shared', 'samples_distributed', 'sentiment', 'outcomes', 'follow_up_actions', 'attendees']
    db = SessionLocal()
    try:
        updates_dict = json.loads(updates)
        interaction = db.query(Interaction).filter(Interaction.id == interaction_id).first()
        if not interaction:
            return "Interaction not found"
        updated = []
        for field, value in updates_dict.items():
            if field in allowed_fields:
                setattr(interaction, field, value)
                updated.append(field)
        db.commit()
        return f"Updated fields: {', '.join(updated)}"
    except Exception as e:
        db.rollback()
        return f"Error editing interaction: {str(e)}"
    finally:
        db.close()

@tool
def get_hcp_history(hcp_name: str, limit: int = 5):
    """Retrieves past interactions for a specific HCP by name. Returns interaction history sorted by date."""
    db = SessionLocal()
    try:
        hcps = db.query(HCP).all()
        if not hcps:
            return "No HCPs found in database"
        names = [hcp.name for hcp in hcps]
        best_match, score = extractOne(hcp_name, names)
        if score < 70:
            return "No matching HCP found"
        hcp = db.query(HCP).filter(HCP.name == best_match).first()
        interactions = db.query(Interaction).filter(Interaction.hcp_id == hcp.id).order_by(Interaction.date.desc()).limit(limit).all()
        result = []
        for i in interactions:
            result.append({
                'id': i.id,
                'date': i.date.isoformat(),
                'type': i.interaction_type,
                'topics': i.topics_discussed,
                'sentiment': i.sentiment,
                'outcomes': i.outcomes,
                'ai_summary': i.ai_summary
            })
        return json.dumps(result)
    except Exception as e:
        return f"Error fetching history: {str(e)}"
    finally:
        db.close()

@tool
def suggest_follow_ups(interaction_id: int):
    """Generates AI-powered follow-up action suggestions for a given interaction ID."""
    db = SessionLocal()
    try:
        interaction = db.query(Interaction).filter(Interaction.id == interaction_id).first()
        if not interaction:
            return "Interaction not found"
        llm = ChatGroq(model="gemma2-9b-it", api_key=os.getenv("GROQ_API_KEY"))
        prompt = f"""
Based on the following pharma sales interaction, suggest 3-5 specific follow-up actions.

HCP: {interaction.hcp_name}
Type: {interaction.interaction_type}
Topics: {interaction.topics_discussed}
Outcomes: {interaction.outcomes}
Sentiment: {interaction.sentiment}

Return only a JSON array of strings. No markdown, no explanation.
"""
        try:
            response = llm.invoke(prompt)
            raw = response.content.strip()
            if raw.startswith("```"):
                raw = raw.split("```")[1]
                if raw.startswith("json"):
                    raw = raw[4:]
            suggestions = json.loads(raw.strip())
        except Exception:
            suggestions = ["Schedule follow-up meeting", "Send product brochure", "Check on sample usage"]

        interaction.ai_suggested_followups = suggestions
        db.commit()
        return json.dumps(suggestions)
    except Exception as e:
        return f"Error generating suggestions: {str(e)}"
    finally:
        db.close()

@tool
def analyze_sentiment(text: str, interaction_id: Optional[int] = None):
    """Analyzes the sentiment of HCP interaction text as positive, neutral, or negative with confidence score."""
    llm = ChatGroq(model="gemma2-9b-it", api_key=os.getenv("GROQ_API_KEY"))
    prompt = f"""
Analyze the sentiment of the following pharma sales interaction text.

Text: {text}

Return only valid JSON with these fields:
- sentiment: positive/neutral/negative
- confidence: float 0.0-1.0
- reasoning: string
- key_signals: array of strings

No markdown, no explanation, just JSON.
"""
    try:
        response = llm.invoke(prompt)
        raw = response.content.strip()
        if raw.startswith("```"):
            raw = raw.split("```")[1]
            if raw.startswith("json"):
                raw = raw[4:]
        result = json.loads(raw.strip())
    except Exception:
        result = {"sentiment": "neutral", "confidence": 0.5, "reasoning": "Could not parse", "key_signals": []}

    if interaction_id:
        db = SessionLocal()
        try:
            interaction = db.query(Interaction).filter(Interaction.id == interaction_id).first()
            if interaction:
                interaction.sentiment = result.get('sentiment', 'neutral')
                db.commit()
        finally:
            db.close()
    return json.dumps(result)

tools = [log_interaction, edit_interaction, get_hcp_history, suggest_follow_ups, analyze_sentiment]

llm = ChatGroq(model="gemma2-9b-it", api_key=os.getenv("GROQ_API_KEY"))
llm_with_tools = llm.bind_tools(tools)

system_prompt = """You are a pharma sales CRM assistant helping field representatives manage HCP interactions.
You can log interactions, edit records, get HCP history, suggest follow-ups, and analyze sentiment.
Always be concise and professional."""

def agent_node(state):
    """Agent node that processes messages and decides which tool to call."""
    messages = [SystemMessage(content=system_prompt)] + state['messages']
    response = llm_with_tools.invoke(messages)
    return {"messages": [response]}

tool_node = ToolNode(tools)

def should_continue(state):
    """Determine whether to continue to tools or end."""
    last_message = state['messages'][-1]
    if hasattr(last_message, 'tool_calls') and last_message.tool_calls:
        return "tools"
    return "end"

graph = StateGraph(AgentState)
graph.add_node("agent", agent_node)
graph.add_node("tools", tool_node)
graph.add_edge("tools", "agent")
graph.add_conditional_edges("agent", should_continue, {"tools": "tools", "end": END})
graph.set_entry_point("agent")

agent_graph = graph.compile()

async def run_agent(message: str, session_id: str, history: List = None):
    """Run the LangGraph agent with a message and conversation history."""
    if history is None:
        history = []
    
    formatted_history = []
    for h in history:
        if h.get("role") == "user":
            formatted_history.append(HumanMessage(content=h["content"]))
        elif h.get("role") == "assistant":
            formatted_history.append(AIMessage(content=h["content"]))

    initial_state = {
        "messages": formatted_history + [HumanMessage(content=message)],
        "session_id": session_id,
        "extracted_data": {},
        "action_taken": "",
        "interaction_id": 0
    }
    result = await agent_graph.ainvoke(initial_state)
    
    last_message = result["messages"][-1]
    reply = last_message.content if hasattr(last_message, "content") else str(last_message)
    
    action_taken = None
    interaction_id = None
    for msg in result["messages"]:
        if hasattr(msg, "name"):
            action_taken = msg.name
            if msg.name == "log_interaction" and "ID" in str(msg.content):
                try:
                    interaction_id = int(str(msg.content).split("ID")[1].split(".")[0].strip())
                except Exception:
                    pass

    return {
        "reply": reply,
        "action_taken": action_taken,
        "extracted_data": {},
        "interaction_id": interaction_id
    }