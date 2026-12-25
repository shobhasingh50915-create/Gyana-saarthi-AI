import json
from google import genai
from google.genai import types
from pydantic import BaseModel
from typing import List
from backend.app.config import settings

class Flashcard(BaseModel):
    term: str
    definition: str

class StudyGuide(BaseModel):
    executive_summary: str
    key_takeaways: List[str]
    flashcards: List[Flashcard]

def generate_study_guide(text: str, topic_title: str = "Statistical Document") -> dict:
    if not settings.LLM_API_KEY or settings.LLM_API_KEY == "your_key_here":
        raise ValueError("LLM_API_KEY is missing in .env")

    client = genai.Client(api_key=settings.LLM_API_KEY)
    excerpt = text[:25000]

    prompt = (
        f"You are an expert mentor for India's Official Statistical System (MoSPI / iGOT Karmayogi). "
        f"Create a concise study guide for '{topic_title}' based on the text below. "
        f"Provide: (1) a clear 3-4 sentence executive_summary, (2) 5 bullet-ready key_takeaways, "
        f"and (3) 6 high-yield flashcards (term and crisp definition).\n\n"
        f"TEXT:\n{excerpt}"
    )

    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=StudyGuide,
            temperature=0.3,
        ),
    )

    return json.loads(response.text)
