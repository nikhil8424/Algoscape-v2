"""
AlgoScape Gemini Client (Python SDK Wrapper)
Provides optional real Gemini API calls when GEMINI_API_KEY is configured,
with graceful deterministic fallback to local intelligence if unset.
"""
import os
import json
from typing import Optional, Dict, Any

def get_gemini_client():
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        return None
    try:
        from google import genai
        return genai.Client(api_key=api_key)
    except Exception:
        return None

def generate_ai_text(prompt: str, system_instruction: Optional[str] = None) -> Optional[str]:
    client = get_gemini_client()
    if not client:
        return None
    try:
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
            config={"system_instruction": system_instruction} if system_instruction else None
        )
        return response.text
    except Exception:
        return None
