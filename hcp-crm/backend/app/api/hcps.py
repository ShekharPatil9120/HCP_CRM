from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.models.models import HCP
from app.schemas.schemas import HCP as HCPSchema, HCPCreate
from typing import List
from fuzzywuzzy.process import extract

router = APIRouter()

@router.get("/", response_model=List[HCPSchema])
def get_hcps(db: Session = Depends(get_db)):
    return db.query(HCP).all()

@router.post("/", response_model=HCPSchema)
def create_hcp(hcp: HCPCreate, db: Session = Depends(get_db)):
    db_hcp = HCP(**hcp.dict())
    db.add(db_hcp)
    db.commit()
    db.refresh(db_hcp)
    return db_hcp

@router.get("/search")
def search_hcps(q: str, db: Session = Depends(get_db)):
    hcps = db.query(HCP).all()
    results = extract(q, [hcp.name for hcp in hcps], limit=5)
    matched_hcps = []
    for name, score in results:
        if score > 60:
            hcp = next(h for h in hcps if h.name == name)
            matched_hcps.append(HCPSchema.from_orm(hcp))
    return matched_hcps