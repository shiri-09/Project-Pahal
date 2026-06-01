from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional
from datetime import datetime, timezone
import secrets
import string

from database import get_db
from models import Grievance
from schemas import GrievanceCreate, GrievanceOut, GrievanceStatusUpdate

router = APIRouter(prefix="/api/grievances", tags=["Grievances"])


def generate_tracking_id() -> str:
    chars = string.ascii_uppercase + string.digits
    return "PH-" + "".join(secrets.choice(chars) for _ in range(6))


@router.post("", response_model=GrievanceOut, status_code=201)
def file_grievance(data: GrievanceCreate, db: Session = Depends(get_db)):
    tracking_id = generate_tracking_id()

    # Ensure unique tracking_id
    while db.query(Grievance).filter(Grievance.tracking_id == tracking_id).first():
        tracking_id = generate_tracking_id()

    now = datetime.now(timezone.utc).isoformat()

    # Auto-detect priority based on vulnerability
    priority = data.priority
    if data.applicant_age >= 65:
        priority = "critical"
    elif data.complaint_type in ("biometric", "facial_recognition"):
        priority = "high"

    grievance = Grievance(
        tracking_id=tracking_id,
        applicant_name=data.applicant_name,
        applicant_phone=data.applicant_phone,
        applicant_age=data.applicant_age,
        district=data.district,
        scheme_id=data.scheme_id,
        complaint_type=data.complaint_type,
        description=data.description,
        priority=priority,
        status="filed",
        status_history=[
            {"status": "filed", "timestamp": now, "note": "Grievance filed successfully"}
        ],
    )

    db.add(grievance)
    db.commit()
    db.refresh(grievance)
    return grievance


@router.get("", response_model=list[GrievanceOut])
def list_grievances(
    status: Optional[str] = Query(None),
    complaint_type: Optional[str] = Query(None),
    priority: Optional[str] = Query(None),
    district: Optional[str] = Query(None),
    limit: int = Query(50, le=200),
    db: Session = Depends(get_db),
):
    query = db.query(Grievance)

    if status:
        query = query.filter(Grievance.status == status)
    if complaint_type:
        query = query.filter(Grievance.complaint_type == complaint_type)
    if priority:
        query = query.filter(Grievance.priority == priority)
    if district:
        query = query.filter(Grievance.district == district)

    return query.order_by(Grievance.created_at.desc()).limit(limit).all()


@router.get("/{tracking_id}", response_model=GrievanceOut)
def get_grievance(tracking_id: str, db: Session = Depends(get_db)):
    grievance = (
        db.query(Grievance)
        .filter(Grievance.tracking_id == tracking_id.upper())
        .first()
    )
    if not grievance:
        raise HTTPException(status_code=404, detail="Grievance not found. Please check your tracking ID.")
    return grievance


@router.patch("/{tracking_id}/status", response_model=GrievanceOut)
def update_grievance_status(
    tracking_id: str,
    update: GrievanceStatusUpdate,
    db: Session = Depends(get_db),
):
    grievance = (
        db.query(Grievance)
        .filter(Grievance.tracking_id == tracking_id.upper())
        .first()
    )
    if not grievance:
        raise HTTPException(status_code=404, detail="Grievance not found")

    valid_statuses = ["filed", "acknowledged", "investigating", "resolved", "escalated"]
    if update.status not in valid_statuses:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid status. Must be one of: {valid_statuses}",
        )

    now = datetime.now(timezone.utc).isoformat()
    history = list(grievance.status_history or [])
    history.append(
        {"status": update.status, "timestamp": now, "note": update.note}
    )

    grievance.status = update.status
    grievance.status_history = history
    grievance.updated_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(grievance)
    return grievance
