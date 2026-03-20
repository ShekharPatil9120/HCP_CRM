from app.db.database import SessionLocal, engine, Base
from app.models.models import HCP, Interaction
from datetime import datetime

Base.metadata.create_all(bind=engine)

db = SessionLocal()

# HCPs
hcps = [
    HCP(name="Dr. Sharma", specialty="Oncology", hospital="Apollo Hospital", email="sharma@apollo.com", phone="1234567890"),
    HCP(name="Dr. Patel", specialty="Cardiology", hospital="Fortis Hospital", email="patel@fortis.com", phone="0987654321"),
    HCP(name="Dr. Kumar", specialty="Neurology", hospital="Manipal Hospital", email="kumar@manipal.com", phone="1122334455"),
    HCP(name="Dr. Singh", specialty="Dermatology", hospital="Max Hospital", email="singh@max.com", phone="5566778899"),
    HCP(name="Dr. Gupta", specialty="Endocrinology", hospital="AIIMS", email="gupta@aiims.com", phone="9988776655"),
]

for hcp in hcps:
    db.add(hcp)

db.commit()

# Interactions
interactions = [
    Interaction(
        hcp_id=1,
        hcp_name="Dr. Sharma",
        interaction_type="Meeting",
        date=datetime(2023, 10, 1),
        attendees="Dr. Sharma, Sales Rep",
        topics_discussed="OncoPrime efficacy data",
        materials_shared=["Brochure", "Clinical Trial Data"],
        samples_distributed=["OncoPrime Sample"],
        sentiment="positive",
        outcomes="Interested in prescribing OncoPrime",
        follow_up_actions="Send additional trial data",
        ai_summary="Positive meeting discussing OncoPrime",
        ai_suggested_followups=["Schedule product demo", "Provide patient case studies"],
        raw_chat_input=""
    ),
    Interaction(
        hcp_id=2,
        hcp_name="Dr. Patel",
        interaction_type="Call",
        date=datetime(2023, 10, 5),
        attendees="Dr. Patel, Sales Rep",
        topics_discussed="CardioGuard side effects",
        materials_shared=["Safety Profile Document"],
        samples_distributed=[],
        sentiment="neutral",
        outcomes="Requested more safety data",
        follow_up_actions="Email safety studies",
        ai_summary="Neutral call about CardioGuard safety",
        ai_suggested_followups=["Send comprehensive safety report", "Arrange webinar on safety"],
        raw_chat_input=""
    ),
    Interaction(
        hcp_id=3,
        hcp_name="Dr. Kumar",
        interaction_type="Conference",
        date=datetime(2023, 9, 15),
        attendees="Dr. Kumar, Multiple reps",
        topics_discussed="NeuroMax clinical results",
        materials_shared=["Research Paper", "Presentation Slides"],
        samples_distributed=["NeuroMax Trial Pack"],
        sentiment="positive",
        outcomes="Excited about NeuroMax potential",
        follow_up_actions="Follow up on trial participation",
        ai_summary="Positive conference interaction on NeuroMax",
        ai_suggested_followups=["Invite to clinical trial", "Provide detailed protocol"],
        raw_chat_input=""
    ),
    Interaction(
        hcp_id=4,
        hcp_name="Dr. Singh",
        interaction_type="Email",
        date=datetime(2023, 9, 20),
        attendees="Dr. Singh",
        topics_discussed="DermaClear pricing",
        materials_shared=["Pricing Guide"],
        samples_distributed=[],
        sentiment="negative",
        outcomes="Concerned about pricing",
        follow_up_actions="Discuss pricing options",
        ai_summary="Negative email about DermaClear pricing",
        ai_suggested_followups=["Offer discounted trial", "Provide cost-benefit analysis"],
        raw_chat_input=""
    ),
    Interaction(
        hcp_id=5,
        hcp_name="Dr. Gupta",
        interaction_type="Virtual",
        date=datetime(2023, 10, 10),
        attendees="Dr. Gupta, Sales Rep",
        topics_discussed="EndoBalance patient outcomes",
        materials_shared=["Patient Outcome Study"],
        samples_distributed=["EndoBalance Sample"],
        sentiment="neutral",
        outcomes="Needs more patient data",
        follow_up_actions="Send patient testimonials",
        ai_summary="Neutral virtual meeting on EndoBalance",
        ai_suggested_followups=["Share patient success stories", "Offer training session"],
        raw_chat_input=""
    ),
]

for i in interactions:
    db.add(i)

db.commit()

db.close()

print("Database seeded successfully!")