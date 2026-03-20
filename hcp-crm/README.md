# HCP CRM - AI-First Interaction Logger

## Overview

A complete AI-first CRM system for Healthcare Professional (HCP) interaction logging, built with React, FastAPI, LangGraph, and PostgreSQL.

## Tech Stack

- Frontend: React 18 with Redux Toolkit
- Backend: Python FastAPI
- AI Agent: LangGraph with Groq API (Gemma 2 9B IT)
- Database: PostgreSQL with SQLAlchemy
- Font: Google Inter

## Project Structure

hcp-crm/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── agents/hcp_agent.py
│   │   ├── api/interactions.py
│   │   ├── api/agent.py
│   │   ├── api/hcps.py
│   │   ├── db/database.py
│   │   ├── models/models.py
│   │   └── schemas/schemas.py
│   ├── seed.py
│   ├── requirements.txt
│   └── .env.example
└── frontend/
    ├── public/index.html
    └── src/
        ├── App.js
        ├── index.js
        ├── components/form/LogInteractionForm.js
        ├── components/chat/ChatPanel.js
        ├── components/shared/Sidebar.js
        ├── components/shared/Topbar.js
        ├── pages/LogInteractionScreen.js
        ├── pages/InteractionsListPage.js
        ├── pages/DashboardPage.js
        ├── store/store.js
        ├── store/slices/interactionSlice.js
        ├── store/slices/agentSlice.js
        ├── store/slices/hcpSlice.js
        └── styles/global.css

## Database Schema

### HCP Table

| Field | Type | Description |
|-------|------|-------------|
| id | INTEGER | Primary key |
| name | STRING | HCP name |
| specialty | STRING | Medical specialty |
| hospital | STRING | Hospital name |
| email | STRING | Email address |
| phone | STRING | Phone number |
| created_at | DATETIME | Creation timestamp |

### Interaction Table

| Field | Type | Description |
|-------|------|-------------|
| id | INTEGER | Primary key |
| hcp_id | INTEGER | FK to HCP |
| hcp_name | STRING | HCP name |
| interaction_type | STRING | Meeting/Call/Email/etc |
| date | DATETIME | Interaction date |
| attendees | STRING | Attendees list |
| topics_discussed | TEXT | Discussion topics |
| materials_shared | JSON | Shared materials |
| samples_distributed | JSON | Distributed samples |
| sentiment | STRING | positive/neutral/negative |
| outcomes | TEXT | Interaction outcomes |
| follow_up_actions | TEXT | Follow-up actions |
| ai_summary | TEXT | AI generated summary |
| ai_suggested_followups | JSON | AI suggested follow-ups |
| raw_chat_input | TEXT | Raw chat input |
| created_at | DATETIME | Creation timestamp |
| updated_at | DATETIME | Update timestamp |

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/interactions/ | List all interactions |
| POST | /api/interactions/ | Create interaction |
| PUT | /api/interactions/{id} | Update interaction |
| DELETE | /api/interactions/{id} | Delete interaction |
| POST | /api/agent/chat | Run LangGraph agent |
| GET | /api/hcps/ | List all HCPs |
| POST | /api/hcps/ | Create HCP |
| GET | /api/hcps/search?q= | Fuzzy search HCPs |

## LangGraph Agent Flow

```
Agent Node
├── Receive user message
├── Check for tool calls
├── If tools needed:
│   ├── Tool Node executes tools
│   ├── Agent processes results
│   └── Loop back
└── If no tools:
    └── END
```

## Setup Instructions

1. Clone the repository

2. Backend setup:
   cd backend
   python -m venv venv
   venv\Scripts\activate (Windows)
   pip install -r requirements.txt
   copy .env.example .env
   # Edit .env with your PostgreSQL URL and Groq API key
   python seed.py  # Seed database
   uvicorn app.main:app --reload

3. Frontend setup:
   cd frontend
   npm install
   npm start

4. Open http://localhost:3000

## Demo Video Checklist

- [ ] Log interaction via structured form
- [ ] Log interaction via AI chat (tool 1)
- [ ] Edit interaction (tool 2)
- [ ] Get HCP history (tool 3)
- [ ] Suggest follow-ups (tool 4)
- [ ] Analyze sentiment (tool 5)
- [ ] View interactions list with stats
- [ ] Dashboard KPIs and charts
- [ ] Search and filter interactions