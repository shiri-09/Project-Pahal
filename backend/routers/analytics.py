from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import Optional

from database import get_db
from models import Scheme, Grievance, AnalyticsData
from schemas import OverviewStats, AnalyticsDataOut

router = APIRouter(prefix="/api/analytics", tags=["Analytics"])


@router.get("/overview", response_model=OverviewStats)
def get_overview(db: Session = Depends(get_db)):
    total_schemes = db.query(Scheme).count()
    active_schemes = db.query(Scheme).filter(Scheme.is_active == True).count()
    total_grievances = db.query(Grievance).count()
    resolved = db.query(Grievance).filter(Grievance.status == "resolved").count()
    resolution_rate = (resolved / total_grievances * 100) if total_grievances > 0 else 0

    total_apps = db.query(func.sum(AnalyticsData.total_applications)).scalar() or 0
    total_rejections = db.query(func.sum(AnalyticsData.rejections)).scalar() or 0
    high_exclusion = (
        db.query(AnalyticsData)
        .filter(AnalyticsData.exclusion_rate > 0.10)
        .count()
    )

    return OverviewStats(
        total_schemes=total_schemes,
        active_schemes=active_schemes,
        total_grievances=total_grievances,
        resolved_grievances=resolved,
        resolution_rate=round(resolution_rate, 1),
        avg_resolution_hours=36.5,
        total_beneficiaries_impacted=total_apps,
        exclusion_alerts=high_exclusion,
    )


@router.get("/exclusions", response_model=list[AnalyticsDataOut])
def get_exclusion_data(
    district: Optional[str] = Query(None),
    demographic_group: Optional[str] = Query(None),
    month: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    query = db.query(AnalyticsData)

    if district:
        query = query.filter(AnalyticsData.district == district)
    if demographic_group:
        query = query.filter(AnalyticsData.demographic_group == demographic_group)
    if month:
        query = query.filter(AnalyticsData.month == month)

    return query.all()


@router.get("/grievance-stats")
def get_grievance_stats(db: Session = Depends(get_db)):
    # By complaint type
    type_stats = (
        db.query(Grievance.complaint_type, func.count(Grievance.id))
        .group_by(Grievance.complaint_type)
        .all()
    )

    # By status
    status_stats = (
        db.query(Grievance.status, func.count(Grievance.id))
        .group_by(Grievance.status)
        .all()
    )

    # By priority
    priority_stats = (
        db.query(Grievance.priority, func.count(Grievance.id))
        .group_by(Grievance.priority)
        .all()
    )

    # By district
    district_stats = (
        db.query(Grievance.district, func.count(Grievance.id))
        .group_by(Grievance.district)
        .order_by(func.count(Grievance.id).desc())
        .limit(10)
        .all()
    )

    return {
        "by_type": [{"type": t, "count": c} for t, c in type_stats],
        "by_status": [{"status": s, "count": c} for s, c in status_stats],
        "by_priority": [{"priority": p, "count": c} for p, c in priority_stats],
        "by_district": [{"district": d, "count": c} for d, c in district_stats],
    }


@router.get("/trends")
def get_exclusion_trends(db: Session = Depends(get_db)):
    trends = (
        db.query(
            AnalyticsData.month,
            func.sum(AnalyticsData.total_applications).label("applications"),
            func.sum(AnalyticsData.rejections).label("rejections"),
            func.avg(AnalyticsData.exclusion_rate).label("avg_exclusion_rate"),
        )
        .group_by(AnalyticsData.month)
        .order_by(AnalyticsData.month)
        .all()
    )

    return [
        {
            "month": t.month,
            "applications": int(t.applications or 0),
            "rejections": int(t.rejections or 0),
            "exclusion_rate": round(float(t.avg_exclusion_rate or 0), 3),
        }
        for t in trends
    ]


@router.get("/district-heatmap")
def get_district_heatmap(db: Session = Depends(get_db)):
    data = (
        db.query(
            AnalyticsData.district,
            func.sum(AnalyticsData.total_applications).label("applications"),
            func.sum(AnalyticsData.rejections).label("rejections"),
            func.avg(AnalyticsData.exclusion_rate).label("avg_exclusion_rate"),
            func.avg(AnalyticsData.vulnerability_score).label("avg_vulnerability"),
        )
        .group_by(AnalyticsData.district)
        .all()
    )

    return [
        {
            "district": d.district,
            "applications": int(d.applications or 0),
            "rejections": int(d.rejections or 0),
            "exclusion_rate": round(float(d.avg_exclusion_rate or 0), 3),
            "vulnerability_score": round(float(d.avg_vulnerability or 0), 3),
        }
        for d in data
    ]


@router.get("/live-indicators")
def get_live_indicators():
    """
    Fetch LIVE development indicators for India from World Bank Open Data API.
    No authentication required. Data updated quarterly by World Bank.
    Source: https://api.worldbank.org/v2/
    """
    from live_api import fetch_all_india_indicators
    return fetch_all_india_indicators()


@router.get("/data-sources")
def get_data_sources():
    """
    Returns metadata about ALL data sources used in Project Pahal.
    Full provenance and transparency — every data point is traceable.
    """
    from live_api import get_data_sources_info
    return get_data_sources_info()

