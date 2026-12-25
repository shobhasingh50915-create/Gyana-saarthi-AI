from fastapi import FastAPI
from backend.app.database import engine, Base
from backend.app import models
from backend.app.routers import documents, questions, modules

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Gyana Saarthi API")
app.include_router(documents.router)
app.include_router(questions.router)
app.include_router(modules.router)

@app.get("/health")
def health():
    return {"status": "ok", "database": "connected"}
