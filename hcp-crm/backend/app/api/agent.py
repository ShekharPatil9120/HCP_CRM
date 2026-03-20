from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.agents.hcp_agent import run_agent
from typing import List
from datetime import datetime

router = APIRouter()

class ChatRequest(BaseModel):
    message: str
    session_id: str
    history: List[dict] = []

class Message(BaseModel):
    role: str
    content: str
    action_taken: str = ""
    interaction_id: int = 0
    timestamp: str

@router.post("/chat", response_model=List[Message])
async def chat(request: ChatRequest):
    try:
        result = await run_agent(request.message, request.session_id, request.history)
        messages = []
        for msg in result['messages']:
            if isinstance(msg, HumanMessage):
                role = "user"
            elif isinstance(msg, AIMessage):
                role = "assistant"
            else:
                continue
            messages.append(Message(
                role=role,
                content=msg.content,
                action_taken=result.get('action_taken', ''),
                interaction_id=result.get('interaction_id', 0),
                timestamp=datetime.now().isoformat()
            ))
        return messages
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))