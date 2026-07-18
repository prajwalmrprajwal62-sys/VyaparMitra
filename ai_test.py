import os
from dotenv import load_dotenv
from google import genai

load_dotenv()

# Connect with your API Key
client = genai.Client(api_key=os.environ.get("GOOGLE_API_KEY"))

# GEMMA model — NOT Gemini (hackathon requirement)
response = client.models.generate_content(
    model="gemma-4-26b-a4b-it",
    contents="Reply with exactly: System Online"
)

print(response.text)
