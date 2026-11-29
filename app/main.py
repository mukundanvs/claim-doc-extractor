from pathlib import Path

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.staticfiles import StaticFiles
from pypdf.errors import PdfReadError

from app.extractor import extract_key_values, extract_text, parse_fields

app = FastAPI(title="Claim Document Extractor")

STATIC_DIR = Path(__file__).resolve().parent.parent / "static"


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/extract")
async def extract(file: UploadFile = File(...)):
    if file.content_type != "application/pdf":
        raise HTTPException(status_code=400, detail="Only PDF files are supported")
    data = await file.read()
    try:
        text = extract_text(data)
    except PdfReadError:
        raise HTTPException(status_code=400, detail="Could not read PDF")
    return {
        "filename": file.filename,
        "fields": parse_fields(text),
        "all_fields": extract_key_values(text),
        "characters": len(text),
    }


# Serve the built React app when it exists (inside Docker). Mounted last so
# the API routes above take priority.
if STATIC_DIR.is_dir():
    app.mount("/", StaticFiles(directory=STATIC_DIR, html=True), name="frontend")