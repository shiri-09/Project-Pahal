from pydantic import BaseModel
from typing import Optional
from datetime import datetime


# ── Scheme Schemas ──────────────────────────────────────────────

class SchemeBase(BaseModel):
    name: str
    name_hi: str = ""
    name_kn: str = ""
    category: str
    description: str = ""
    description_hi: str = ""
    description_kn: str = ""
    eligibility: dict = {}
    benefits: str = ""
    benefits_hi: str = ""
    documents_required: list = []
    application_steps: list = []
    ministry: str = ""
    state: str = "Central"
    icon: str = "shield"
    is_active: bool = True


class SchemeOut(SchemeBase):
    id: int
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# ── Grievance Schemas ───────────────────────────────────────────

class StatusUpdate(BaseModel):
    status: str
    timestamp: str
    note: str = ""


class GrievanceCreate(BaseModel):
    applicant_name: str
    applicant_phone: str = ""
    applicant_age: int = 0
    district: str
    scheme_id: Optional[int] = None
    complaint_type: str
    description: str = ""
    priority: str = "normal"


class GrievanceOut(BaseModel):
    id: int
    tracking_id: str
    applicant_name: str
    applicant_phone: str
    applicant_age: int
    district: str
    scheme_id: Optional[int] = None
    complaint_type: str
    description: str
    priority: str
    status: str
    status_history: list = []
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class GrievanceStatusUpdate(BaseModel):
    status: str
    note: str = ""


# ── Analytics Schemas ───────────────────────────────────────────

class AnalyticsDataOut(BaseModel):
    id: int
    district: str
    scheme_id: Optional[int] = None
    demographic_group: str
    total_applications: int
    rejections: int
    exclusion_rate: float
    vulnerability_score: float
    month: str

    class Config:
        from_attributes = True


class OverviewStats(BaseModel):
    total_schemes: int
    active_schemes: int
    total_grievances: int
    resolved_grievances: int
    resolution_rate: float
    avg_resolution_hours: float
    total_beneficiaries_impacted: int
    exclusion_alerts: int
