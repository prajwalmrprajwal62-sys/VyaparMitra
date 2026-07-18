"""
VyaparMitra — Flask API Server
Bridges the frontend UI to the existing ai_engine.py backend.
"""

from flask import Flask, request, jsonify, send_from_directory
import json
import os

from ai_engine import run_vyaparmitra_engine

app = Flask(__name__, static_folder="static", static_url_path="")

# ==========================================
# STATIC FILE SERVING
# ==========================================

@app.route("/")
def index():
    """Serve the main single-page application."""
    return send_from_directory("static", "index.html")


# ==========================================
# API ENDPOINTS
# ==========================================

@app.route("/api/advise", methods=["POST"])
def advise():
    """
    Accept a user's business problem and return AI-powered advice.
    Expects JSON: { "query": "...", "language": "en" }
    Returns JSON: { "bottleneck": "...", "recommended_scheme": "...", "action_plan": [...] }
    """
    data = request.get_json(silent=True) or {}
    query = data.get("query", "").strip()
    language = data.get("language", "en")

    if not query:
        return jsonify({"error": "Please describe your business problem."}), 400

    result = run_vyaparmitra_engine(user_query=query, user_language=language)
    return jsonify(result)


@app.route("/api/schemes", methods=["GET"])
def schemes():
    """Return the full list of government schemes from the database."""
    schemes_path = os.path.join(
        os.path.dirname(os.path.abspath(__file__)), "schemes_db.json"
    )
    try:
        with open(schemes_path, "r", encoding="utf-8") as f:
            data = json.load(f)
        return jsonify(data)
    except FileNotFoundError:
        return jsonify({"error": "schemes_db.json not found."}), 500


# ==========================================
# START SERVER
# ==========================================

if __name__ == "__main__":
    print("\n>>> VyaparMitra server starting...")
    print("    Open http://localhost:5000 in your browser\n")
    app.run(debug=True, host="0.0.0.0", port=5000)
