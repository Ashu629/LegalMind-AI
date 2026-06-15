from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from utils import extract_text, analyze_contract

app = FastAPI()

# ✅ ADD THIS BLOCK (CRITICAL)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # allow all origins (for dev)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/analyze")
async def analyze(file: UploadFile = File(...)):
    text = extract_text(file.file)
    analysis = analyze_contract(text)

    return {
        "filename": file.filename,
        "analysis": analysis
    }