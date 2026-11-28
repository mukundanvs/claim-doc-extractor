from fastapi import FastAPI

app = FastAPI(title="Claim Document Extractor")


@app.get("/health")
def health():
    return {"status": "ok"}