# VyaparMitra — FINAL Master Execution Plan
### Build with Gemma Hackathon — MSRIT, Bengaluru — 18 July 2026
**This is the final version. Read start to finish before touching any code tomorrow.**

---

## 🚨 SECTION 0 — CRITICAL FIXES (read this before anything else)

### Fix 1: You were about to submit a Gemini app, not a Gemma app
Every code sample in tonight's practice — `ai_test.py`, `ai_engine.py`, the Antigravity-upgraded version — calls **`gemini-1.5-flash`** or **`gemini-2.5-flash`**. These are Gemini model names. Your hackathon's #1 rule is that **Gemma must be the core intelligence**, and Gemma Integration is **30% of your judging score** — the single largest category. Submitting an app that actually calls Gemini would directly contradict what you'd be claiming in your write-up.

**The fix — verified directly against Google's own developer documentation tonight:**
- Correct model identifiers: **`gemma-4-26b-a4b-it`** (Mixture-of-Experts, 25.2B total params / 3.8B active — fast, good default for a live demo) or **`gemma-4-31b-it`** (Dense, higher quality, slightly slower)
- Correct SDK pattern (new `google-genai`, not the deprecated `google.generativeai`):
```python
from google import genai
client = genai.Client()
response = client.models.generate_content(
    model="gemma-4-26b-a4b-it",
    contents="your prompt here"
)
```
- **Test both model variants tonight** (just the connection, see Section 2) and pick whichever feels fast enough — a slow response during a live judge demo is its own risk.

### Fix 2: Tonight's code cannot be tomorrow's submitted code
The rules state code must be written live starting 10:30 AM, and file creation timestamps get checked in Mentoring Round 2. You've now written real working Python files tonight as practice — which is genuinely smart (you now know exactly what to type), but:
- **Do NOT reuse tonight's actual files/folder in tomorrow's submitted GitHub repo.**
- Tomorrow at 10:30 AM: create a **fresh folder**, fresh `git init`, and retype the corrected logic below. It will be fast — you've already rehearsed it once tonight.
- `schemes_db.json` (pure data, not code) is lower-risk under "collecting raw datasets before the event," which is explicitly permitted — but to be safe, still re-save it fresh tomorrow morning rather than copying the file with yesterday's timestamp.
- Tell Harshith the same applies to his FastAPI backend scaffold in the screenshot — that whole `stitch_vyaparmitra_ai_operating_system` folder needs to be rebuilt fresh tomorrow, not copy-pasted in.

### Fix 3: Harshith's backend is over-engineered for a 3.5-hour build
The screenshot shows a full production-grade FastAPI backend: `config/`, `database/`, `models/`, `repositories/`, `schemas/`, `utils/`, structured JSON logging via `structlog`. This is genuinely good engineering — and genuinely more than a 3.5-hour hackathon window can afford. Your rubric is **Gemma Integration (30%) + Innovation (30%) + Functionality (20%) + Presentation (20%)**. None of those reward backend architecture sophistication on its own.
- **Recommendation to Harshith:** keep the repository pattern *if it's already comfortable to rebuild fast*, but the structured logging system is a cut candidate if time gets tight at 1:30 PM tomorrow. A working demo with `print()` statements beats a broken demo with beautiful logs.
- Set an internal checkpoint: **if the FastAPI + Prajwal's engine aren't talking to each other by 1:30 PM, stop adding backend polish and go straight to integration.**

### Fix 4: Nail the interface contract now, not tomorrow at 3 PM
This was left ambiguous across all three documents — decide it now:
- **Prajwal's function signature (final, confirmed):**
  ```python
  run_vyaparmitra_engine(user_query: str, user_language: str) -> dict
  ```
- **Prajwal's function receives English text only.** Translation in and out is Harshith's responsibility, happening in the FastAPI layer *before* calling Prajwal's function (inbound) and *after* receiving its response (outbound). This keeps Prajwal's engine simple and testable in isolation, and matches what's already in the submitted team plan (Harshith owns API/translation routing, not RAG).
- Prajwal should test his function completely standalone (just call it directly in Python, no FastAPI needed) before handing anything to Harshith. Proving it works alone removes an entire category of "whose bug is this" confusion later.

---

## SECTION 1 — What You're Actually Building (plain English)

**VyaparMitra** is a web app where a small business owner (coffee processor, textile unit, rural retailer) describes their problem in plain language — "my revenue is ₹1.5L/month but my machine broke and I have no capital" — and gets back:
1. A one-line diagnosis of their real bottleneck
2. The single government scheme (from MUDRA, PMEGP, CLCSS, Udyam, etc.) that best matches their situation
3. A concrete 3-step action plan to act on it in the next 30 days

Gemma is the "brain" that reads the problem, cross-references a list of ~20-25 real schemes you've collected, and generates that structured answer. This matches exactly what was submitted for Track 3 (Gemma SME Growth & Advisory Agent) — **the problem statement has not changed and does not need to.**

**Why this counts as "RAG" even without a vector database:** With only 20-25 schemes, you don't need ChromaDB/FAISS semantic search. You just paste the entire scheme list directly into Gemma's prompt every time ("context stuffing") — Gemma reads all of them and picks the best match itself. Same end result, zero moving parts to break live. This is the correct call for your time budget, not a shortcut you should feel bad about.

---

## SECTION 2 — Prajwal's Exact Deliverable (corrected, final)

### Step 1 — Prove the connection (do this tonight, just this one test, nothing else)
```python
# ai_test.py
from google import genai

client = genai.Client(api_key="YOUR_KEY_HERE")

response = client.models.generate_content(
    model="gemma-4-26b-a4b-it",
    contents="Reply with exactly: System Online"
)
print(response.text)
```
Get your key at **aistudio.google.com** → "Get API Key." If this prints "System Online," the connection works. This is a connectivity test only — don't build further on this file tonight (Fix 2 above).

### Step 2 — The schemes database
Create `schemes_db.json` with 20-25 real schemes. Sources: **myscheme.gov.in**, **msme.gov.in**, PIB press releases. Format:
```json
[
  {
    "scheme_name": "Pradhan Mantri MUDRA Yojana (PMMY)",
    "eligibility": "Non-corporate, non-farm small/micro enterprises needing up to Rs. 10 Lakh.",
    "benefits": "Collateral-free loans. Shishu (up to 50k), Kishore (50k-5L), Tarun (5L-10L)."
  },
  {
    "scheme_name": "Credit Linked Capital Subsidy Scheme (CLCSS)",
    "eligibility": "MSMEs upgrading machinery and technology.",
    "benefits": "15% upfront capital subsidy for tech upgradation, up to Rs. 1 crore."
  }
]
```
This is data collection, not code — safe to finalize tonight per the rules.

### Step 3 — The corrected core engine (write this fresh tomorrow at 10:30 AM)
```python
# ai_engine.py — FINAL, CORRECTED VERSION
import os
import json
from google import genai
from google.genai import types

client = genai.Client(api_key="YOUR_KEY_HERE")
MODEL_NAME = "gemma-4-26b-a4b-it"  # switch to gemma-4-31b-it if quality > speed on the day

OFFLINE_MODE = False  # flip to True live if venue wifi dies

def run_vyaparmitra_engine(user_query: str, user_language: str = "en") -> dict:
    """
    Receives ENGLISH text only — Harshith's FastAPI layer handles
    translation in/out via Bhashini before/after calling this.
    """
    if OFFLINE_MODE:
        return {
            "bottleneck": "Capital shortage for equipment upgrade.",
            "recommended_scheme": "Pradhan Mantri MUDRA Yojana (Kishore)",
            "action_plan": [
                "Register on the Udyam portal for official MSME status.",
                "Get a machinery upgrade quote from a verified manufacturer.",
                "Apply through an eligible bank for the MUDRA loan."
            ]
        }

    try:
        if not os.path.exists("schemes_db.json"):
            return {"error": "schemes_db.json missing — check the file path."}

        with open("schemes_db.json", "r", encoding="utf-8") as f:
            schemes_context = f.read()

        prompt = f"""You are VyaparMitra, a business advisor for Indian MSMEs.

GOVERNMENT SCHEMES AVAILABLE:
{schemes_context}

USER'S BUSINESS PROBLEM:
"{user_query}"

Diagnose the core bottleneck, pick the single best-matching scheme from
the list above, and give a 3-step action plan for the next 30 days."""

        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema={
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
            )
        )

        return json.loads(response.text)

    except Exception as e:
        return {"error": "Pipeline exception.", "details": str(e)}


if __name__ == "__main__":
    test = "My coffee processing unit in Chikmagalur has a broken drying machine and no capital to fix it."
    print(json.dumps(run_vyaparmitra_engine(test), indent=2))
```

**What changed from tonight's practice version, and why it matters:**
| Change | Why |
|---|---|
| `gemini-2.5-flash` → `gemma-4-26b-a4b-it` | The actual rule compliance fix — this is now genuinely Gemma |
| Manual markdown-fence-stripping → `response_mime_type` + `response_schema` | Gemma's native structured-output mode is more reliable than hoping the model doesn't wrap its answer in ` ```json ` — one less way for the live demo to break |
| Removed `translate_text()` from this file | Translation now lives in Harshith's FastAPI layer (Fix 4) — this file does one job only |

**This is the exact file you hand to Harshith tomorrow morning.** He imports `run_vyaparmitra_engine` into his FastAPI endpoint.

---

## SECTION 3 — Team-Wide Hour-by-Hour Plan

*Actual coding window: 10:30 AM–4:00 PM, includes Mentoring Round 1 (11:30), Lunch (12:45–1:45), Mentoring Round 2 (2:30). Real uninterrupted build time ≈ 3.5 hours — plan accordingly, don't pad.*

| Time | Prajwal (AI Engine) | Harshith (Backend/API) | Tejas Kumar M S (Frontend) | Tejas N (Data/Pitch) |
|---|---|---|---|---|
| **10:30–11:30** | Fresh folder, retype `ai_test.py`, confirm Gemma connection live. Retype `ai_engine.py` core loop (no JSON forcing yet). | Fresh FastAPI project. One route: `POST /advise` that echoes input back — just prove the server runs. | React app skeleton, one input box, one submit button, no styling yet. | Final scheme list QA — confirm all 20-25 entries are accurate and complete. |
| **11:30–12:45** | Add `schemes_db.json` loading + full prompt. Add `response_schema` JSON forcing. Test standalone until output is reliable. | Wire the real `/advise` route to call Prajwal's function directly (same machine, direct import — test this the moment Prajwal has *any* working version, even rough). | Build the results display — 3 cards (bottleneck / scheme / action plan). Use dummy JSON while waiting on backend. | Bhashini/Google Translate API key obtained + one working translate call tested standalone. |
| **12:45–1:45** | **Lunch.** | **Lunch.** | **Lunch.** | **Lunch.** |
| **1:45–2:30** | Build `OFFLINE_MODE` fallback. Confirm function handles a messy/vague input without crashing. | Integrate Tejas N's translation calls into the FastAPI layer (inbound + outbound). Confirm full loop: Kannada in → English → Gemma → English → Kannada out. | Connect frontend to the real FastAPI endpoint (not dummy data anymore). Polish loading/error states. | Draft the Kaggle write-up + Devfolio submission text while waiting on integration. |
| **2:30–3:00** | **Mentoring Round 2 — be ready to explain the architecture verbally, not just show code.** | Same. | Same. | Same. |
| **3:00–3:30** | Full end-to-end test: type a problem in the actual UI, confirm real Gemma output appears correctly formatted. | Same — sit with Prajwal for this, first full loop test happens together, not solo. | Same. | Start final pitch script based on what's actually working (not what was planned). |
| **3:30–4:00** | **Freeze.** No new features. Fix only what's visibly broken. | Same. | Same. | Finalize Kaggle report + Devfolio + rehearse 4-minute pitch once, out loud. |

**The one rule that overrides this table:** if integration (Prajwal ↔ Harshith ↔ Tejas) isn't proven working by **1:30 PM**, everyone stops individual polish and works the integration together. This is the failure point from your MSME/Vibeathon pattern — a demo where each piece "works" alone but was never actually connected until too late.

---

## SECTION 4 — Prerequisites Checklist (must be true before 10:30 AM)

- [ ] Google AI Studio API key generated and tested against `gemma-4-26b-a4b-it` (not Gemini)
- [ ] `schemes_db.json` with 20-25 real, sourced schemes — finalized tonight
- [ ] Bhashini or Google Translate API key obtained and one test call made
- [ ] GitHub repo created but **empty** — first commit happens after 10:30 AM
- [ ] Devfolio + Kaggle accounts ready, not yet filled
- [ ] Everyone has read this document and knows their exact lane and the 1:30 PM integration checkpoint
- [ ] Tonight's practice code (all of it — `ai_engine.py`, the FastAPI scaffold in the screenshot) is set aside as reference only, not the working folder for tomorrow

---

## SECTION 5 — What to Paste Into Antigravity Tomorrow Morning

```
Building VyaparMitra for the Build with Gemma hackathon (Track 3: SME Growth
& Advisory Agent). Team: Cognivex, 4 members, MSRIT Bengaluru, 18 July 2026.

ARCHITECTURE: React frontend + Three.js → FastAPI backend → Python AI engine
module (imported directly, not a separate service) → Gemma 4 via Google AI
Studio (model: gemma-4-26b-a4b-it, using the new google-genai SDK) → Bhashini
translation layer in the FastAPI routing layer (not inside the AI engine).

CORE FUNCTION CONTRACT: run_vyaparmitra_engine(user_query: str,
user_language: str) -> dict. Receives English text only. Returns
{"bottleneck": str, "recommended_scheme": str, "action_plan": [str]}
via Gemma's native response_schema JSON mode, not manual markdown parsing.

RAG APPROACH: Context stuffing — a curated schemes_db.json (20-25 real
Indian MSME government schemes) is loaded in full into every prompt. No
vector database needed at this scale.

CONSTRAINT: All code must be written fresh starting 10:30 AM per hackathon
rules — do not reuse any pre-existing files from local practice sessions.

Help me build [Harshith's FastAPI routes / Prajwal's engine / Tejas's React
components] — pick up from here.
```

---

## SECTION 6 — Things That Have Gone Wrong Before (don't repeat them)

- **Vibeathon:** pitched something requiring hardware you didn't have on the table. → *This build needs zero specialized hardware. Confirmed fine.*
- **Multiple AI research passes:** confidently reintroduced already-debunked statistics. → *Nobody caught the Gemini-vs-Gemma bug across three separate AI-assisted sessions tonight. Verify, don't trust — same lesson, new context.*
- **Last-minute chaos pattern:** integration attempted only at the very end. → *The 1:30 PM integration checkpoint above exists specifically to prevent this.*

---

**This document is now the single source of truth. If anything in a teammate's message contradicts what's written here, this document wins — that's the whole point of writing it down tonight instead of relitigating it tomorrow under time pressure.**
