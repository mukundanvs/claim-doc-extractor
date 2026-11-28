from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_extract_rejects_non_pdf():
    response = client.post(
        "/extract", files={"file": ("note.txt", b"hello", "text/plain")}
    )
    assert response.status_code == 400


def test_extract_rejects_corrupt_pdf():
    response = client.post(
        "/extract", files={"file": ("bad.pdf", b"not a pdf", "application/pdf")}
    )
    assert response.status_code == 400