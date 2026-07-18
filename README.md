# 🏪 VyaparMitra AI (TEAM COGNIVEX)

**VyaparMitra** is an AI-powered business advisor tailored for Indian Micro, Small, and Medium Enterprises (MSMEs). By combining the reasoning power of Google's **Gemma** with a curated dataset of 50 real government schemes, VyaparMitra acts as an intelligent consultant that diagnoses business bottlenecks and recommends the perfect government support scheme.

Built with a premium Glassmorphism UI, seamless multi-lingual voice input, and rich tracking tools, it’s designed to bridge the gap between MSMEs and government aid.

---

## 🚀 Key Features

* **🧠 Powered by Gemma:** Uses Google's Gemma models via the `google-genai` SDK to analyze complex business problems written in natural language.
* **🎙️ Multi-lingual Voice Input:** Native browser SpeechRecognition integration. Speak your problem in English, Hindi, or Kannada and get real-time text transcription.
* **📚 50-Scheme Local Database:** A curated database (`schemes_db.json`) of 50 real MSME government schemes, complete with eligibility criteria, benefits, official portal links, and step-by-step application instructions.
* **🔍 RAG-Style Scheme Matching:** The frontend intelligently matches Gemma's recommended scheme against the local database to instantly pull the official application roadmap and portal links without requiring backend vector databases.
* **🗺️ Business Roadmap Tracker:** A built-in Kanban-style timeline to track your application steps from *Upcoming* to *In Progress* to *Completed*.
* **📁 Secure File Vault:** Drag-and-drop document vault to keep your business registrations, detailed project reports (DPR), and PDFs organized, complete with an activity log.
* **✨ Premium Glassmorphism UI:** A sleek, modern dark-themed interface built with vanilla HTML/CSS/JS, featuring glowing orbs, dynamic bento grids, and smooth micro-animations.

---

## 🛠️ Technology Stack

* **Frontend:** HTML5, CSS3 (Vanilla), JavaScript (Vanilla)
* **Backend:** Python, Flask
* **AI Engine:** Google Gemini/Gemma (`google-genai` library)
* **APIs:** Web Speech API (for Kannada/Hindi/English voice input)

---

## ⚙️ Local Setup & Installation

### 1. Prerequisites
Ensure you have Python 3.10+ installed on your machine.

### 2. Clone the Repository
```bash
git clone https://github.com/prajwalmrprajwal62-sys/VyaparMitra.git
cd VyaparMitra
```

### 3. Install Dependencies
```bash
pip install flask python-dotenv google-genai
```

### 4. Configure Environment Variables
Create a `.env` file in the root of the project and add your Google API Key:
```env
GOOGLE_API_KEY=your_gemini_api_key_here
```
*(You can get an API key from Google AI Studio)*

### 5. Run the Application
```bash
python app.py
```
The server will start on port 5000. Open your browser and navigate to:
**http://localhost:5000**

---

## 📂 Project Structure

```text
VyaparMitra/
├── app.py                # Flask server and API routes
├── ai_engine.py          # Gemma integration and prompt engineering logic
├── schemes_db.json       # 50 curated government schemes database
├── .env                  # Environment variables (API keys)
├── .gitignore            # Git ignore rules
└── static/               # Frontend assets
    ├── index.html        # Main application structure
    ├── style.css         # Glassmorphism styling and animations
    └── script.js         # Frontend logic, voice API, and RAG matching
```

---

## 💡 How It Works

1. **Describe:** The user types or speaks their business challenge into the Advisory Console.
2. **Analyze:** The backend sends the query to Gemma with a highly structured prompt to extract the *Core Bottleneck*.
3. **Recommend:** Gemma recommends a targeted solution and identifies the best-fit government scheme.
4. **Match:** The frontend matches the AI's recommendation against the local `schemes_db.json` using fuzzy logic.
5. **Report:** The user receives a comprehensive report detailing their bottleneck, a 30-day action plan, the exact scheme details, and a direct link to the official application portal.

---

## 👨‍💻 Built By
**Team Cognivex**  
*Build with Gemma Hackathon • MSRIT Bengaluru • July 2026*
