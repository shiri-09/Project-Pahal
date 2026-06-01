from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import engine, Base, SessionLocal
from routers import schemes, grievances, analytics
from seed_data import seed_database

# Create all tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Project Pahal API",
    description="AI-Assisted Welfare Accountability & Inclusion Infrastructure for India",
    version="1.0.0",
)

# CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"http://(localhost|127\.0\.0\.1)(:\d+)?",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(schemes.router)
app.include_router(grievances.router)
app.include_router(analytics.router)


@app.on_event("startup")
def on_startup():
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()


@app.get("/", tags=["Health"])
def root():
    return {
        "project": "Project Pahal",
        "version": "1.0.0",
        "status": "running",
        "description": "AI-Assisted Welfare Accountability & Inclusion Infrastructure",
        "docs": "/docs",
    }


@app.get("/health", tags=["Health"])
def health():
    return {"status": "healthy"}
