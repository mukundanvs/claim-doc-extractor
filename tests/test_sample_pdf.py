from pathlib import Path

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)
SAMPLE = Path(__file__).parent / "data" / "sample_claim.pdf"


def test_extract_sample_pdf():
    with SAMPLE.open("rb") as f:
        response = client.post(
            "/extract", files={"file": ("sample_claim.pdf", f, "application/pdf")}
        )
    assert response.status_code == 200
    body = response.json()
    assert body["fields"] == {
        "claim_number": "CLM-20481",
        "policy_number": "POL-99812",
        "date": "12/11/2026",
        "amount": "45,000.50",
    }
    assert body["all_fields"]["policyholder"] == "Test User"