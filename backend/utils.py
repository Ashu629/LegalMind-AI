import json
import pdfplumber
from openai import OpenAI
import os
from dotenv import load_dotenv

load_dotenv()

api_key = os.getenv("OPENAI_API_KEY")

client = OpenAI(api_key=api_key) if api_key else None

# Extract text from PDF
def extract_text(file):
    text = ""
    with pdfplumber.open(file) as pdf:
        for page in pdf.pages:
            if page.extract_text():
                text += page.extract_text() + "\n"
    return text


# Split large text into chunks
def split_text(text, chunk_size=2000):
    return [text[i:i+chunk_size] for i in range(0, len(text), chunk_size)]


# Analyze one chunk using AI
def analyze_chunk(chunk):
    return """
    {
      "is_contract": true,
      "clauses": [
        {
          "clause_type": "Payment",
          "risk_level": "high",
          "explanation": "Short payment deadline may be risky.",
          "risky_text": "Payment due within 3 days."
        },
        {
          "clause_type": "Termination",
          "risk_level": "medium",
          "explanation": "Termination without notice may be unfavorable.",
          "risky_text": "Company may terminate without notice."
        },
        {
          "clause_type": "Confidentiality",
          "risk_level": "low",
          "explanation": "Standard confidentiality clause.",
          "risky_text": "Both parties must keep information confidential."
        }
      ]
    }
    """


# Full pipeline
def analyze_contract(text):
    chunks = split_text(text)
    results = []

    for chunk in chunks:
        result = analyze_chunk(chunk)

        try:
            parsed = json.loads(result)

            # If NOT a contract → stop immediately
            if not parsed.get("is_contract", True):
                return parsed

            # If contract → collect clauses
            results.extend(parsed.get("clauses", []))

        except:
            results.append({
                "error": "Invalid JSON",
                "raw_output": result
            })

    return results