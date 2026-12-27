from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.app.database import engine, Base
from backend.app import models
from backend.app.routers import documents, questions, modules, analytics, auth, chat

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Gyana Saarthi API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(documents.router)
app.include_router(questions.router)
app.include_router(modules.router)
app.include_router(analytics.router)
app.include_router(chat.router)

@app.get("/health")
def health():
    return {"status": "ok", "database": "connected"}
