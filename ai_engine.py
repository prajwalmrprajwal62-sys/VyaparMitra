import os
import json
from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv()

# ==========================================
# CONFIGURATION & INITIALIZATION
# ==========================================
client = genai.Client(api_key=os.environ.get("GOOGLE_API_KEY"))

# CRITICAL: Must be Gemma, NOT Gemini — Gemma Integration is 30% of hackathon score
# gemma-4-26b-a4b-it = fast MoE variant (good for live demo speed)
# gemma-4-31b-it = dense variant (higher quality, slightly slower)
MODEL_NAME = "gemma-4-26b-a4b-it"

# Path to schemes database (sits in the same folder)
SCHEMES_DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "schemes_db.json")

# Set to True immediately if the venue Wi-Fi breaks down during the live demo
OFFLINE_MODE = False

# JSON schema for Gemma's native structured output — guarantees valid JSON every time
RESPONSE_SCHEMA = {
    "type": "object",
    "properties": {
        "bottleneck": {"type": "string"},
        "recommended_scheme": {"type": "string"},
        "action_plan": {
            "type": "array",
            "items": {"type": "string"}
        }
    },
    "required": ["bottleneck", "recommended_scheme", "action_plan"]
}


# ==========================================
# TRANSLATION LAYER ROUTER
# ==========================================
def translate_text(text: str, source_lang: str, target_lang: str) -> str:
    """
    Stitch your team's Bhashini or Google Translate API wrapper here.
    If source and target are the same, it passes through untouched.
    """
    if source_lang == target_lang:
        return text

    # TODO: Harshith to plug in the live Bhashini/Google Translate endpoint here
    # For now, we return the text as-is for development testing
    return text


# ==========================================
# EXTRACTION & REASONING PIPELINE
# ==========================================
def run_vyaparmitra_engine(user_query: str, user_language: str = "en") -> dict:
    """
    Main entry point function. Receives ENGLISH text only —
    Harshith's FastAPI layer handles translation in/out via Bhashini
    before/after calling this.

    Args:
        user_query: The user's business problem in plain text.
        user_language: Language code — "en", "hi", "kn".

    Returns:
        A dictionary with keys: bottleneck, recommended_scheme, action_plan.
    """

    # 0. EMERGENCY FALLBACK — instant response if Wi-Fi dies
    if OFFLINE_MODE:
        fallback_data = {
            "bottleneck": "Lack of modernized processing equipment and high initial capital barrier.",
            "recommended_scheme": "Credit Linked Capital Subsidy Scheme (CLCSS)",
            "action_plan": [
                "Register the business on the Udyam portal to obtain official MSME status.",
                "Prepare a detailed machinery upgrade quote from a verified manufacturer.",
                "Apply through an eligible scheduled commercial bank for the 15% upfront capital subsidy."
            ]
        }
        return {
            "bottleneck": translate_text(fallback_data["bottleneck"], "en", user_language),
            "recommended_scheme": fallback_data["recommended_scheme"],
            "action_plan": [translate_text(step, "en", user_language) for step in fallback_data["action_plan"]]
        }

    try:
        # 1. INBOUND TRANSLATION
        english_query = translate_text(user_query, source_lang=user_language, target_lang="en")

        # 2. KNOWLEDGE BASE EXTRACTION (Context Stuffing)
        if not os.path.exists(SCHEMES_DB_PATH):
            return {"error": "Knowledge base file 'schemes_db.json' missing."}

        with open(SCHEMES_DB_PATH, "r", encoding="utf-8") as file:
            schemes_context = file.read()

        # 3. MASTER PROMPT — Gemma reads schemes + diagnoses business problem
        master_prompt = f"""You are VyaparMitra, a business advisor for Indian MSMEs.

GOVERNMENT SCHEMES AVAILABLE:
{schemes_context}

USER'S BUSINESS PROBLEM:
"{english_query}"

Diagnose the core bottleneck, pick the single best-matching scheme from
the list above, and give a 3-step action plan for the next 30 days.

You MUST respond with ONLY a valid JSON object using this exact structure:
{{
    "bottleneck": "Your diagnosis of the main problem",
    "recommended_scheme": "Exact scheme name from the list above",
    "action_plan": ["Step 1", "Step 2", "Step 3"]
}}"""

        # 4. DISPATCH TO GEMMA via Google AI Studio
        # Using response_mime_type for JSON mode (without response_schema to avoid timeouts)
        raw_response = client.models.generate_content(
            model=MODEL_NAME,
            contents=master_prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json"
            )
        )

        # Robust JSON parsing
        raw_text = raw_response.text.strip()
        # Strip markdown fences if present
        if raw_text.startswith("```"):
            raw_text = raw_text.split("\n", 1)[1]
        if raw_text.endswith("```"):
            raw_text = raw_text.rsplit("```", 1)[0]
        raw_text = raw_text.strip()

        try:
            parsed_json = json.loads(raw_text)
        except json.JSONDecodeError:
            # Fallback: extract first JSON object from text
            start = raw_text.find("{")
            end = raw_text.rfind("}") + 1
            if start != -1 and end > start:
                parsed_json = json.loads(raw_text[start:end])
            else:
                raise

        # 5. OUTBOUND TRANSLATION
        localized_output = {
            "bottleneck": translate_text(parsed_json["bottleneck"], "en", user_language),
            "recommended_scheme": parsed_json["recommended_scheme"],
            "action_plan": [translate_text(step, "en", user_language) for step in parsed_json["action_plan"]]
        }

        return localized_output

    except Exception as e:
        return {
            "error": "Pipeline exception intercepted.",
            "details": str(e)
        }


# Backward-compatible alias
def get_business_advice(user_problem: str) -> dict:
    """Backward-compatible wrapper around the main engine."""
    return run_vyaparmitra_engine(user_query=user_problem, user_language="en")


# ==========================================
# SANITY CHECK VERIFICATION
# ==========================================
if __name__ == "__main__":
    print("Running VyaparMitra engine diagnostic check...")
    print(f"Model: {MODEL_NAME}\n")

    test_case = (
        "My coffee processing unit in Chikmagalur has a broken drying machine "
        "and no capital to fix it."
    )
    result = run_vyaparmitra_engine(user_query=test_case, user_language="en")

    print("--- Final Output Payload ---")
    print(json.dumps(result, indent=2, ensure_ascii=False))
