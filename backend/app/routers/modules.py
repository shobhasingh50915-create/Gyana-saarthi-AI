import json
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from typing import List, Optional
from backend.app.database import get_db
from backend.app import models, schemas
from backend.app.services.ostat_modules import OSTAT_MODULES, generate_module_mcqs
from backend.app.services.study_tools import generate_study_guide

router = APIRouter(prefix="/modules", tags=["Official Statistical Modules"])

class StudyGuideRequest(BaseModel):
    module_key: Optional[str] = None
    document_id: Optional[int] = None

@router.get("/")
def list_modules():
    return [
        {
            "key": k,
            "title": v["title"],
            "category": v["category"],
            "summary": v["summary"],
        }
        for k, v in OSTAT_MODULES.items()
    ]

@router.post("/study-guide")
def create_study_guide(req: StudyGuideRequest, db: Session = Depends(get_db)):
    if req.module_key:
        if req.module_key not in OSTAT_MODULES:
            raise HTTPException(status_code=404, detail="Module not found")
        mod = OSTAT_MODULES[req.module_key]
        text = f"{mod['title']} ({mod['category']}): {mod['summary']}"
        title = mod["title"]
    elif req.document_id:
        doc = db.query(models.Document).filter(models.Document.id == req.document_id).first()
        if not doc:
            raise HTTPException(status_code=404, detail="Document not found")
        text = doc.content
        title = doc.title
    else:
        raise HTTPException(status_code=400, detail="Provide either module_key or document_id")

    try:
        return generate_study_guide(text=text, topic_title=title)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Study guide generation failed: {str(e)}")

@router.post("/generate", response_model=List[schemas.QuestionOut])
def create_module_quiz(req: schemas.ModuleGenerateRequest, db: Session = Depends(get_db)):
    if req.module_key not in OSTAT_MODULES:
        raise HTTPException(status_code=404, detail="Module not found")

    mod = OSTAT_MODULES[req.module_key]
    doc_title = f"[Module] {mod['title']}"

    doc = db.query(models.Document).filter(models.Document.title == doc_title).first()
    if not doc:
        doc = models.Document(title=doc_title, content=mod["summary"])
        db.add(doc)
        db.commit()
        db.refresh(doc)

    try:
        raw_questions = generate_module_mcqs(
            module_key=req.module_key,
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
        saved.append(
            schemas.QuestionOut(
                id=q.id,
                document_id=q.document_id,
                question_text=q.question_text,
                options=json.loads(q.options_json),
                correct_answer=q.correct_answer,
                explanation=q.explanation,
            )
        )

    return saved
