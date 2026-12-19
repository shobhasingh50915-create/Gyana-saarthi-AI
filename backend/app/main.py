from fastapi import FastAPI
from backend.app.database import engine, Base
from backend.app import models

Base.metadata.create_all(bind=engine)

app = FastAPI(title="OStat Learn API")

@app.get("/health")
def health():
    return {"status": "ok", "database": "connected"}
