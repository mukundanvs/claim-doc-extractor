import re
from io import BytesIO

from pypdf import PdfReader

FIELD_PATTERNS = {
    "claim_number": r"Claim\s*(?:No\.?|Number|#)\s*[:\-]?\s*([A-Z0-9\-]+)",
    "policy_number": r"Policy\s*(?:No\.?|Number|#)\s*[:\-]?\s*([A-Z0-9\-]+)",
    "date": r"Date\s*[:\-]?\s*(\d{1,2}[/\-]\d{1,2}[/\-]\d{2,4})",
    "amount": r"(?:Amount|Total)\s*[:\-]?\s*(?:Rs\.?|INR)?\s*([\d,]+(?:\.\d{2})?)",
}


def extract_text(pdf_bytes: bytes) -> str:
    reader = PdfReader(BytesIO(pdf_bytes))
    return "\n".join(page.extract_text() or "" for page in reader.pages)


def parse_fields(text: str) -> dict:
    fields = {}
    for name, pattern in FIELD_PATTERNS.items():
        match = re.search(pattern, text, re.IGNORECASE)
        fields[name] = match.group(1) if match else None
    return fields