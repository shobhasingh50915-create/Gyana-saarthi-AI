# Gyana Saarthi

An AI-powered learning, document Q&A, and assessment platform built for India's Official Statistical System (MoSPI / NSO / iGOT Karmayogi).

## Core Features
- **India Statistical System Modules:** Curated learning briefs and adaptive assessments on MoSPI & NSO, GDP & National Accounts, CPI & Inflation, PLFS, and Census of India.
- **AI Tutor Chat:** Interactive conversational Q&A grounded in uploaded documents or statistical modules powered by Google Gemini.
- **AI Study Notes & Flashcards:** One-click executive summaries, key takeaways, and interactive term flashcards.
- **Multi-Format Document Ingestion:** Extract text from PDF, DOCX, PPTX, and TXT files to generate custom practice quizzes.
- **Learner Authentication & Analytics:** JWT-based signup/login and interactive Plotly performance dashboards tracking accuracy by topic.

## Project Structure
- backend/app/ — FastAPI application, SQLAlchemy models, Pydantic schemas, routers (auth, documents, modules, questions, chat, analytics), and Gemini AI services.
- frontend/app.py — Streamlit multi-tab learning workspace.
- tests/ — Automated API test suite (pytest).

## Quick Start (Local Setup)
1. Clone & activate virtual environment:
   git clone https://github.com
   cd Gyana-saarthi-AI
   python -m venv venv
   venv\Scripts\activate
   pip install -r requirements.txt

2. Configure environment variables:
   Copy .env.example to .env and add your Google AI Studio key (LLM_API_KEY).

3. Run Backend & Frontend:
   - Terminal 1: uvicorn backend.app.main:app --reload --port 8000
   - Terminal 2: streamlit run frontend/app.py
