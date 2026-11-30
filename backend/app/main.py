from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import desc
from .database import Base, engine, get_db
from . import models, schemas
from .triage import detect_priority, detect_category

Base.metadata.create_all(bind=engine)
app = FastAPI(title="FloodSaathi API", version="1.0.0", description="Flood emergency coordination demo API")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=False, allow_methods=["*"], allow_headers=["*"])

@app.get("/api/health")
def health():
    return {"status": "ok", "service": "FloodSaathi API", "mode": "demo"}

@app.get("/api/requests", response_model=list[schemas.RequestOut])
def list_requests(db: Session = Depends(get_db)):
    return db.query(models.EmergencyRequest).order_by(desc(models.EmergencyRequest.created_at)).all()

@app.post("/api/requests", response_model=schemas.RequestOut, status_code=201)
def create_request(payload: schemas.RequestCreate, db: Session = Depends(get_db)):
    record = models.EmergencyRequest(
        name=payload.name[:120], phone=payload.phone[:30], location=payload.location[:300],
        description=payload.description, category=payload.category or detect_category(payload.description),
        priority=payload.priority or detect_priority(payload.description), language=payload.language,
        status="Received"
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return record

@app.patch("/api/requests/{request_id}", response_model=schemas.RequestOut)
def update_request(request_id: int, payload: schemas.RequestUpdate, db: Session = Depends(get_db)):
    allowed = {"Received", "Verified", "Assigned", "In progress", "Resolved"}
    if payload.status not in allowed:
        raise HTTPException(status_code=400, detail="Unsupported status")
    record = db.query(models.EmergencyRequest).filter(models.EmergencyRequest.id == request_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Request not found")
    record.status = payload.status
    db.commit()
    db.refresh(record)
    return record

@app.get("/api/alerts", response_model=list[schemas.AlertOut])
def list_alerts(db: Session = Depends(get_db)):
    return db.query(models.Alert).order_by(desc(models.Alert.created_at)).all()

@app.post("/api/alerts", response_model=schemas.AlertOut, status_code=201)
def create_alert(payload: schemas.AlertCreate, db: Session = Depends(get_db)):
    record = models.Alert(message=payload.message, area=payload.area)
    db.add(record)
    db.commit()
    db.refresh(record)
    return record
