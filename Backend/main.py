"""
Backend - PlantCare AI FastAPI Application

Available Endpoints:
    GET    /                          - Welcome message
    GET    /health                    - Health check
    POST   /api/analyze-plant         - Upload image, analyze with Gemini Vision (LangChain), save to DB
    GET    /api/plants                - Get all of a user's analyzed plants
    GET    /api/plants/{id}           - Get a single plant's full details
    DELETE /api/plants/{id}           - Delete a plant and its image
    GET    /api/plants/{id}/export    - Export a plant analysis as Markdown

To run this server:
    uvicorn main:app --reload

Server runs at http://localhost:8000  |  API docs at http://localhost:8000/docs

Setup:
    1. Install dependencies (uv add -r requirements.txt)
    2. Get a Google API key: https://aistudio.google.com/app/apikey
    3. Create a .env file in Backend/ with: GOOGLE_API_KEY=your_key_here
    4. Run: uvicorn main:app --reload
"""

import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import google.generativeai as genai
from dotenv import load_dotenv
from fastapi import File, UploadFile, Form
from fastapi.staticfiles import StaticFiles
from fastapi.responses import Response
import shutil
import uuid
from database import init_db, save_plant, get_plants, get_plant_by_id, delete_plant
from analysis import analyze_plant_image

# Load environment variables from .env file
load_dotenv()

# Initialize Google Generative AI
api_key = os.getenv("GOOGLE_API_KEY")
if not api_key:
    print("Warning: GOOGLE_API_KEY not found in environment variables.")
    print("Please create a .env file with: GOOGLE_API_KEY=your_api_key_here")
    genai_configured = False
else:
    genai.configure(api_key=api_key)
    genai_configured = True

app = FastAPI(title="Backend API", version="0.1.0")
# Create the database table on startup
init_db()

# Make uploaded images accessible via URL (e.g. http://localhost:8000/uploads/xyz.jpg)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# Enable CORS (Cross-Origin Resource Sharing) to allow frontend to connect
# This is necessary because the frontend runs on a different port than the backend
# Without CORS, browsers will block requests from frontend to backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],  # Vite default port and common React port
    allow_credentials=True,
    allow_methods=["*"],  # Allows all HTTP methods (GET, POST, PUT, DELETE, etc.)
    allow_headers=["*"],  # Allows all headers
)

@app.get("/")
async def root():
    return {"message": "Hello from AI Interviewer Backend!"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

@app.get("/api/random-quote")
async def get_random_quote():
    """
    Sample endpoint to connect Frontend and Backend.
    This is a simple example endpoint that generates a random inspirational quote using Google's Gemini LLM.
    Students can use this endpoint to practice connecting their React frontend to the FastAPI backend.
    
    Returns:
        JSON response with AI-generated random quote
    """
    if not genai_configured:
        raise HTTPException(
            status_code=500,
            detail="Google API key not configured. Please set GOOGLE_API_KEY in your .env file."
        )
    
    try:
        # Make a simple LLM call to generate a random quote
        model = genai.GenerativeModel('gemini-2.5-flash')
        response = model.generate_content("Tell me a random inspirational quote")
        
        return {
            "success": True,
            "message": "Random quote generated successfully",
            "data": {
                "quote": response.text,
            }
        }
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error generating quote: {str(e)}"
        )
    


@app.post("/api/analyze-plant")
async def analyze_plant(
    user_email: str = Form(...),
    file: UploadFile = File(...),
):
    """
    Receives a plant image, saves it, analyzes it with AI,
    stores the result in the database, and returns the plant data.
    """
    try:
        # 1. Save the uploaded image with a unique filename
        file_extension = file.filename.split(".")[-1]
        unique_name = f"{uuid.uuid4()}.{file_extension}"
        image_path = f"uploads/{unique_name}"

        with open(image_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        # 2. Analyze the image with Gemini Vision (via LangChain)
        analysis = analyze_plant_image(image_path)

        # 3. Save the result to the database
        plant_id = save_plant(user_email, image_path, analysis)

        # 4. Return the complete plant data to the frontend
        return {
            "success": True,
            "message": "Plant analyzed successfully",
            "data": {
                "id": plant_id,
                "user_email": user_email,
                "image_path": image_path,
                **analysis,
            },
        }


    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")
@app.get("/api/plants")
async def list_plants(user_email: str):
    """
    Returns all plants belonging to a specific user, newest first.
    """
    try:
        plants = get_plants(user_email)
        return {
            "success": True,
            "message": "Plants retrieved successfully",
            "data": plants,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch plants: {str(e)}") 

@app.get("/api/plants/{plant_id}")
async def get_plant(plant_id: int, user_email: str):
    """
    Returns a single plant by ID, only if it belongs to the user.
    """
    try:
        plant = get_plant_by_id(plant_id, user_email)
        if plant is None:
            raise HTTPException(status_code=404, detail="Plant not found")
        return {"success": True, "data": plant}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch plant: {str(e)}")       

@app.delete("/api/plants/{plant_id}")
async def remove_plant(plant_id: int, user_email: str):
    """
    Deletes a plant by ID, only if it belongs to the user.
    Also removes the associated image file.
    """
    try:
        image_path = delete_plant(plant_id, user_email)
        if image_path is None:
            raise HTTPException(status_code=404, detail="Plant not found")

        # Clean up the image file (ignore if it's already gone)
        if os.path.exists(image_path):
            try:
                os.remove(image_path)
            except OSError:
                pass  # file cleanup is best-effort

        return {"success": True, "message": "Plant deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to delete plant: {str(e)}")
@app.get("/api/plants/{plant_id}/export")
async def export_plant(plant_id: int, user_email: str):
    """
    Generates a Markdown file for a plant and returns it as a download.
    """
    try:
        plant = get_plant_by_id(plant_id, user_email)
        if plant is None:
            raise HTTPException(status_code=404, detail="Plant not found")

        markdown = f"""# Plant Analysis Report

## Plant Information
- **Plant Name:** {plant['plant_name']}
- **Analyzed On:** {plant['created_at']}

## Diagnosis
- **Disease:** {plant['disease']}
- **Pests:** {plant['pests']}
- **Health Status:** {plant['health_status']}

## Treatment Recommendations
{plant['treatment']}

---
*Generated by PlantCare AI*
"""

        filename = f"plant-analysis-{plant_id}.md"
        return Response(
            content=markdown,
            media_type="text/markdown",
            headers={"Content-Disposition": f"attachment; filename={filename}"},
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to export plant: {str(e)}")    