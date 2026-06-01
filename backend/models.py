from sqlalchemy import Column, Integer, String, Text, Float, Boolean, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from database import Base


class Scheme(Base):
    __tablename__ = "schemes"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    name_hi = Column(String(255), default="")
    name_kn = Column(String(255), default="")
    category = Column(String(50), nullable=False, index=True)
    description = Column(Text, default="")
    description_hi = Column(Text, default="")
    description_kn = Column(Text, default="")
    eligibility = Column(JSON, default=dict)
    benefits = Column(Text, default="")
    benefits_hi = Column(Text, default="")
    documents_required = Column(JSON, default=list)
    application_steps = Column(JSON, default=list)
    ministry = Column(String(255), default="")
    state = Column(String(100), default="Central")
    icon = Column(String(50), default="shield")
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    grievances = relationship("Grievance", back_populates="scheme")
    analytics = relationship("AnalyticsData", back_populates="scheme")


class Grievance(Base):
    __tablename__ = "grievances"

    id = Column(Integer, primary_key=True, index=True)
    tracking_id = Column(String(10), unique=True, nullable=False, index=True)
    applicant_name = Column(String(255), nullable=False)
    applicant_phone = Column(String(15), default="")
    applicant_age = Column(Integer, default=0)
    district = Column(String(100), nullable=False)
    scheme_id = Column(Integer, ForeignKey("schemes.id"), nullable=True)
    complaint_type = Column(String(50), nullable=False)
    description = Column(Text, default="")
    priority = Column(String(20), default="normal")
    status = Column(String(20), default="filed", index=True)
    status_history = Column(JSON, default=list)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    scheme = relationship("Scheme", back_populates="grievances")


class AnalyticsData(Base):
    __tablename__ = "analytics_data"

    id = Column(Integer, primary_key=True, index=True)
    district = Column(String(100), nullable=False, index=True)
    scheme_id = Column(Integer, ForeignKey("schemes.id"), nullable=True)
    demographic_group = Column(String(50), nullable=False)
    total_applications = Column(Integer, default=0)
    rejections = Column(Integer, default=0)
    exclusion_rate = Column(Float, default=0.0)
    vulnerability_score = Column(Float, default=0.0)
    month = Column(String(7), nullable=False)

    scheme = relationship("Scheme", back_populates="analytics")
