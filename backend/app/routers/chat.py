from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from typing import Optional
from backend.app.database import get_db
from backend.app import models
from backend.app.services.ostat_modules import OSTAT_MODULES
from backend.app.services.tutor_chat import answer_question_from_context

router = APIRouter(prefix="/chat", tags=["AI Tutor Chat"])

class ChatRequest(BaseModel):
    question: str
    document_id: Optional[int] = None
    module_key: Optional[str] = None

@router.post("/ask")
def ask_tutor(req: ChatRequest, db: Session = Depends(get_db)):
    if not req.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty")

    if req.document_id:
        doc = db.query(models.Document).filter(models.Document.id == req.document_id).first()
        if not doc:
            raise HTTPException(status_code=404, detail="Document not found")
        context_text, source_title = doc.content, doc.title
    elif req.module_key:
        if req.module_key not in OSTAT_MODULES:
            raise HTTPException(status_code=404, detail="Module not found")
        mod = OSTAT_MODULES[req.module_key]
        context_text, source_title = mod["summary"], mod["title"]
    else:
        raise HTTPException(status_code=400, detail="Select a document or module first")

    try:
        reply = answer_question_from_context(req.question, context_text, source_title)
        return {"answer": reply, "source": source_title}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Tutor chat failed: {str(e)}")
