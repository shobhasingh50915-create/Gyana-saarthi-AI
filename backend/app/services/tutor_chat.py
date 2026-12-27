from google import genai
from google.genai import types
from backend.app.config import settings

def answer_question_from_context(question: str, context_text: str, source_title: str) -> str:
    if not settings.LLM_API_KEY or settings.LLM_API_KEY == "your_key_here":
        raise ValueError("LLM_API_KEY is missing in .env")

    client = genai.Client(api_key=settings.LLM_API_KEY)
    excerpt = context_text[:30000]

    prompt = (
        f"You are Gyana Saarthi, an expert AI tutor for India's Official Statistical System (MoSPI / iGOT). "
        f"Answer the learner's question clearly and concisely using the reference material from '{source_title}' below. "
        f"If the answer is not covered in the reference text, state that clearly and provide accurate official context.\n\n"
        f"REFERENCE MATERIAL:\n{excerpt}\n\n"
        f"LEARNER QUESTION:\n{question}"
    )

    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=prompt,
        config=types.GenerateContentConfig(temperature=0.3),
    )
    return response.text.strip()
