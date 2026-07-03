"""
analysis.py — Uses LangChain + Gemini Vision to analyze a plant image.
"""
import os
import json
import base64
from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.messages import HumanMessage

load_dotenv()

# Set up the Gemini vision model via LangChain
llm = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash",
    google_api_key=os.getenv("GOOGLE_API_KEY"),
)


def analyze_plant_image(image_path):
    """
    Takes the path to a plant image, sends it to Gemini Vision via LangChain,
    and returns a dictionary with the analysis.
    """
    # Read the image file and encode it as base64 (so it can be sent to the AI)
    with open(image_path, "rb") as img_file:
        image_data = base64.b64encode(img_file.read()).decode("utf-8")

    # The prompt tells the AI exactly what to do and what format to return
    prompt = """You are a plant health expert. Analyze this plant image and respond with ONLY a JSON object (no markdown, no extra text) in exactly this format:
{
  "plant_name": "common name of the plant, or 'Unknown'",
  "disease": "name of any disease found, or 'None detected'",
  "pests": "any pests found, or 'None detected'",
  "health_status": "one of: Healthy, Minor Issues, Needs Attention, Critical",
  "treatment": "clear, practical treatment and care recommendations"
}"""

    # Build the message: text prompt + the image
    message = HumanMessage(
        content=[
            {"type": "text", "text": prompt},
            {"type": "image_url", "image_url": f"data:image/jpeg;base64,{image_data}"},
        ]
    )

    # Send it to Gemini and get the response
    response = llm.invoke([message])
    raw_text = response.content.strip()

    # Clean up in case the AI wrapped the JSON in markdown code fences
    if raw_text.startswith("```"):
        raw_text = raw_text.split("```")[1]
        if raw_text.startswith("json"):
            raw_text = raw_text[4:]
        raw_text = raw_text.strip()

    # Convert the JSON text into a Python dictionary
    try:
        analysis = json.loads(raw_text)
    except json.JSONDecodeError:
        # Fallback if the AI didn't return valid JSON
        analysis = {
            "plant_name": "Unknown",
            "disease": "Could not analyze",
            "pests": "Unknown",
            "health_status": "Unknown",
            "treatment": raw_text or "Analysis failed. Please try another image.",
        }

    return analysis