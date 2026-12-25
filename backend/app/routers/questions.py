import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from backend.app.database import get_db
from backend.app import models, schemas
from backend.app.services.generator import generate_mcqs_from_text

router = APIRouter(prefix="/questions", tags=["Questions"])

def _to_question_out(q: models.Question) -> schemas.QuestionOut:
    return schemas.QuestionOut(
        id=q.id,
        document_id=q.document_id,
        question_text=q.question_text,
        options=json.loads(q.options_json),
        correct_answer=q.correct_answer,
        explanation=q.explanation,
    )

@router.post("/generate", response_model=List[schemas.QuestionOut])
def generate_questions(req: schemas.QuestionGenerateRequest, db: Session = Depends(get_db)):
    doc = db.query(models.Document).filter(models.Document.id == req.document_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    try:
        raw_questions = generate_mcqs_from_text(
            text=doc.content,
            num_questions=req.num_questions,
            difficulty=req.difficulty,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI generation failed: {str(e)}")

    saved = []
    for item in raw_questions:
        q = models.Question(
            document_id=doc.id,
            question_text=item["question_text"],
            options_json=json.dumps(item["options"]),
            correct_answer=item["correct_answer"],
            explanation=item.get("explanation", ""),
        )
        db.add(q)
        db.commit()
        db.refresh(q)
        saved.append(_to_question_out(q))

    return saved

@router.get("/{document_id}", response_model=List[schemas.QuestionOut])
def get_questions_for_document(document_id: int, db: Session = Depends(get_db)):
    rows = db.query(models.Question).filter(models.Question.document_id == document_id).all()
    return [_to_question_out(q) for q in rows]
