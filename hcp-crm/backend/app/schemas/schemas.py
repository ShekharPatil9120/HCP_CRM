from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class HCPBase(BaseModel):
    name: str
    specialty: str
    hospital: str
    email: str
    phone: str

class HCPCreate(HCPBase):
    pass

class HCP(HCPBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

class InteractionBase(BaseModel):
    hcp_id: int
    hcp_name: str
    interaction_type: str
    date: datetime
    attendees: str
    topics_discussed: str
    materials_shared: List[str]
    samples_distributed: List[str]
    sentiment: str
    outcomes: str
    follow_up_actions: str
    ai_summary: str
    ai_suggested_followups: List[str]
    raw_chat_input: str

class InteractionCreate(InteractionBase):
    pass

class InteractionUpdate(BaseModel):
    interaction_type: Optional[str] = None
    topics_discussed: Optional[str] = None
    materials_shared: Optional[List[str]] = None
    samples_distributed: Optional[List[str]] = None
    sentiment: Optional[str] = None
    outcomes: Optional[str] = None
    follow_up_actions: Optional[str] = None
    attendees: Optional[str] = None

class Interaction(InteractionBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime]

    class Config:
        from_attributes = True