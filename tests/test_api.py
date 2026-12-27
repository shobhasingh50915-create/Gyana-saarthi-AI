from fastapi.testclient import TestClient
from backend.app.main import app

client = TestClient(app)

def test_health():
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"

def test_list_modules():
    res = client.get("/modules/")
    assert res.status_code == 200
    assert len(res.json()) >= 5

def test_upload_txt_document():
    files = {"file": ("sample_stats.txt", b"India GDP and CPI statistics are compiled by NSO.", "text/plain")}
    res = client.post("/documents/upload", files=files)
    assert res.status_code == 200

def test_record_attempt():
    res = client.post(
        "/analytics/attempts",
        json={"topic": "CPI & Inflation", "difficulty": "medium", "score": 4, "total_questions": 5},
    )
    assert res.status_code == 200
    assert res.json()["accuracy"] == 80.0

def test_chat_validation():
    res = client.post("/chat/ask", json={"question": "What is CPI?"})
    assert res.status_code == 400
