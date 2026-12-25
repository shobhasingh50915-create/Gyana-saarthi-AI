from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from backend.app.database import get_db
from backend.app import models, schemas

router = APIRouter(prefix="/analytics", tags=["Analytics"])

@router.post("/attempts", response_model=schemas.QuizAttemptOut)
def record_attempt(payload: schemas.QuizAttemptCreate, db: Session = Depends(get_db)):
    if payload.total_questions <= 0:
        raise HTTPException(status_code=400, detail="total_questions must be greater than 0")

    accuracy = round((payload.score / payload.total_questions) * 100, 1)
    attempt = models.QuizAttempt(
        topic=payload.topic,
        difficulty=payload.difficulty,
        score=payload.score,
        total_questions=payload.total_questions,
        accuracy=accuracy,
    )
    db.add(attempt)
    db.commit()
    db.refresh(attempt)
    return attempt

@router.get("/attempts", response_model=List[schemas.QuizAttemptOut])
def list_attempts(db: Session = Depends(get_db)):
    return db.query(models.QuizAttempt).order_by(models.QuizAttempt.attempted_at.desc()).all()
