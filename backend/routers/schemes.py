from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional
from database import get_db
from models import Scheme
from schemas import SchemeOut

router = APIRouter(prefix="/api/schemes", tags=["Welfare Schemes"])


@router.get("", response_model=list[SchemeOut])
def list_schemes(
    search: Optional[str] = Query(None, description="Search by name or description"),
    category: Optional[str] = Query(None, description="Filter by category"),
    state: Optional[str] = Query(None, description="Filter by state"),
    db: Session = Depends(get_db),
):
    query = db.query(Scheme).filter(Scheme.is_active == True)

    if search:
        search_term = f"%{search}%"
        query = query.filter(
            (Scheme.name.ilike(search_term))
            | (Scheme.description.ilike(search_term))
            | (Scheme.name_hi.ilike(search_term))
            | (Scheme.name_kn.ilike(search_term))
        )

    if category:
        query = query.filter(Scheme.category == category)

    if state:
        query = query.filter((Scheme.state == state) | (Scheme.state == "Central"))

    return query.all()


@router.get("/categories")
def list_categories(db: Session = Depends(get_db)):
    cats = db.query(Scheme.category).distinct().all()
    return [c[0] for c in cats]


@router.get("/eligibility-check", response_model=list[SchemeOut])
def check_eligibility(
    age: Optional[int] = None,
    income: Optional[int] = None,
    gender: Optional[str] = None,
    state: Optional[str] = None,
    disability: Optional[bool] = False,
    db: Session = Depends(get_db),
):
    """Check which schemes a person is eligible for based on their profile."""
    all_schemes = db.query(Scheme).filter(Scheme.is_active == True).all()
    eligible = []

    for scheme in all_schemes:
        elig = scheme.eligibility or {}
        match = True

        if age is not None:
            min_age = elig.get("min_age", 0)
            max_age = elig.get("max_age", 999)
            if age < min_age or age > max_age:
                match = False

        if income is not None:
            max_income = elig.get("max_income")
            if max_income and income > max_income:
                match = False

        if gender:
            gender_req = elig.get("gender")
            if gender_req and gender_req != "all" and gender_req != gender:
                match = False

        if disability:
            requires_disability = elig.get("disability_only", False)
        else:
            if elig.get("disability_only", False):
                match = False

        if state:
            if scheme.state != "Central" and scheme.state != state:
                match = False

        if match:
            eligible.append(scheme)

    return eligible


@router.get("/{scheme_id}", response_model=SchemeOut)
def get_scheme(scheme_id: int, db: Session = Depends(get_db)):
    scheme = db.query(Scheme).filter(Scheme.id == scheme_id).first()
    if not scheme:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Scheme not found")
    return scheme
