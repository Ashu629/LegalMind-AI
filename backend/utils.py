import json
import pdfplumber
from openai import OpenAI
import os
from dotenv import load_dotenv

load_dotenv()

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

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
    # Mock response (simulate AI output)

    return """
    {
      "is_contract": true,
      "clauses": [
        {
          "clause_type": "Payment",
          "risk_level": "high",
          "explanation": "Payment terms are strict and may lead to penalties.",
          "risky_text": "Payment must be completed within 3 days."
        },
        {
          "clause_type": "Termination",
          "risk_level": "medium",
          "explanation": "Termination conditions are slightly one-sided.",
          "risky_text": "Company can terminate without prior notice."
        },
        {
          "clause_type": "Confidentiality",
          "risk_level": "low",
          "explanation": "Standard confidentiality clause.",
          "risky_text": "Employee must not disclose company data."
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