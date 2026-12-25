from pydantic import BaseModel
from datetime import datetime
from typing import List, Optional

class DocumentOut(BaseModel):
    id: int
    title: str
    content: str
    uploaded_at: datetime

    class Config:
        from_attributes = True

class QuestionGenerateRequest(BaseModel):
    document_id: int
    num_questions: int = 5
    difficulty: str = "medium"

class ModuleGenerateRequest(BaseModel):
    module_key: str
    num_questions: int = 5
    difficulty: str = "medium"

class QuestionOut(BaseModel):
    id: int
    document_id: Optional[int]
    question_text: str
    options: List[str]
    correct_answer: str
    explanation: Optional[str]

    class Config:
        from_attributes = True
