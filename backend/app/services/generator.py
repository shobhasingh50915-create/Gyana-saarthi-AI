import json
from google import genai
from google.genai import types
from pydantic import BaseModel
from typing import List
from backend.app.config import settings

class MCQItem(BaseModel):
    question_text: str
    options: List[str]
    correct_answer: str
    explanation: str

class MCQBatch(BaseModel):
    questions: List[MCQItem]

def generate_mcqs_from_text(text: str, num_questions: int = 5, difficulty: str = "medium") -> list[dict]:
    if not settings.LLM_API_KEY or settings.LLM_API_KEY == "your_key_here":
        raise ValueError("LLM_API_KEY is missing or still set to placeholder in .env")

    client = genai.Client(api_key=settings.LLM_API_KEY)
    excerpt = text[:25000]

    prompt = (
        f"You are an expert educator for India's Official Statistical System and technical subjects. "
        f"Generate {num_questions} {difficulty}-difficulty multiple-choice questions based strictly on the text below. "
        f"Each question must have exactly 4 distinct options, one exact matching correct_answer from those options, "
        f"and a clear 1-2 sentence explanation.\n\n"
        f"TEXT:\n{excerpt}"
    )

    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=MCQBatch,
            temperature=0.4,
        ),
    )

    parsed = json.loads(response.text)
    return parsed.get("questions", [])
