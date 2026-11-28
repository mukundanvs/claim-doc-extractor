import re
from io import BytesIO

from pypdf import PdfReader

FIELD_PATTERNS = {
    "claim_number": r"Claim\s*(?:No\.?|Number|#)\s*[:\-]?\s*([A-Z0-9\-]+)",
    "policy_number": r"Policy\s*(?:No\.?|Number|#)\s*[:\-]?\s*([A-Z0-9\-]+)",
    "date": r"Date\s*[:\-]?\s*(\d{1,2}[/\-]\d{1,2}[/\-]\d{2,4})",
    "amount": r"(?:Amount|Total)\s*[:\-]?\s*(?:Rs\.?|INR)?\s*([\d,]+(?:\.\d{2})?)",
}

FIELD_SYNONYMS = {
    "claim_number": ["claim number", "claim no", "claim id", "claim #", "reference no", "ref no"],
    "policy_number": ["policy number", "policy no", "policy id", "policy #"],
    "date": ["date", "date of issue", "date of loss", "incident date", "issue date"],
    "amount": ["total amount", "claim amount", "amount", "total", "sum insured"],
}

KEY_VALUE = re.compile(
    r"^\s*([A-Za-z][A-Za-z0-9 /().#&'-]{1,40}?)\s*:\s*(.+?)\s*$", re.MULTILINE
)


def extract_text(pdf_bytes: bytes) -> str:
    reader = PdfReader(BytesIO(pdf_bytes))
    return "\n".join(page.extract_text() or "" for page in reader.pages)


def extract_key_values(text: str) -> dict:
    pairs = {}
    for match in KEY_VALUE.finditer(text):
        pairs.setdefault(match.group(1).strip().lower(), match.group(2).strip())
    return pairs


def parse_fields(text: str) -> dict:
    pairs = extract_key_values(text)
    fields = {}
    for name, pattern in FIELD_PATTERNS.items():
        match = re.search(pattern, text, re.IGNORECASE)
        value = match.group(1) if match else None
        if value is None:
            for label in FIELD_SYNONYMS[name]:
                if label in pairs:
                    value = pairs[label]
                    break
        fields[name] = value
    return fields