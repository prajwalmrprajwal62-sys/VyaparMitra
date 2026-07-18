import os
from dotenv import load_dotenv
from google import genai
from google.genai import types
import json

load_dotenv()

client = genai.Client(api_key=os.environ.get("GOOGLE_API_KEY"))

# Test 1: response_schema approach
print("=== Test 1: response_schema ===")
try:
    r = client.models.generate_content(
        model="gemma-4-26b-a4b-it",
        contents="What is 2+2? Reply with the answer as a number.",
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema={
                "type": "object",
                "properties": {"answer": {"type": "integer"}},
                "required": ["answer"]
            }
        )
    )
    raw = r.text.strip()
    print("Raw text repr:", repr(raw[:300]))
    print("Parsed:", json.loads(raw))
except Exception as e:
    print("FAILED:", e)

# Test 2: prompt-only approach
print("\n=== Test 2: prompt-only ===")
try:
    r2 = client.models.generate_content(
        model="gemma-4-26b-a4b-it",
        contents='What is 2+2? Reply ONLY with valid JSON, no markdown fences. Format: {"answer": 4}'
    )
    raw2 = r2.text.strip()
    if raw2.startswith("```"):
        raw2 = raw2.split("\n", 1)[1]
    if raw2.endswith("```"):
        raw2 = raw2.rsplit("```", 1)[0]
    raw2 = raw2.strip()
    print("Raw text repr:", repr(raw2[:300]))
    print("Parsed:", json.loads(raw2))
except Exception as e:
    print("FAILED:", e)
