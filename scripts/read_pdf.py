import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.extractor import extract_key_values, extract_text, parse_fields  # noqa: E402

pdf_path = Path(sys.argv[1])
text = extract_text(pdf_path.read_bytes())

print("--- RAW TEXT ---")
print(text)
print("--- FIELDS ---")
print(parse_fields(text))
print("--- ALL DETECTED ---")
print(extract_key_values(text))