from fastapi import FastAPI, HTTPException, File, UploadFile, Form, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
import joblib
import numpy as np
from typing import List, Optional, Dict, Any
import os
from datetime import datetime
import uuid
import uvicorn
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Create FastAPI app
app = FastAPI(
    title="Food Analysis API",
    description="API for analyzing food images to detect food type and oil content",
    version="1.0.0"
)

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For development only, restrict in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    allow_headers=["*"],
)

# Load models and encoders
MODEL_PATH = 'health_risk_model.joblib'
ENCODERS_DIR = 'label_encoders'

# Check if model exists
if not os.path.exists(MODEL_PATH) or not os.path.exists(ENCODERS_DIR):
    raise RuntimeError("Model or encoders not found. Please run train_model.py first.")

model = joblib.load(MODEL_PATH)
gender_encoder = joblib.load(os.path.join(ENCODERS_DIR, 'gender_encoder.joblib'))
activity_encoder = joblib.load(os.path.join(ENCODERS_DIR, 'activity_encoder.joblib'))
risk_encoder = joblib.load(os.path.join(ENCODERS_DIR, 'risk_encoder.joblib'))

# Define request/response models
class HealthInput(BaseModel):
    age: int
    gender: str
    bmi: float
    oil_intake: float
    activity_level: str
    has_fried_food: bool
    has_processed_food: bool

class HealthPrediction(BaseModel):
    health_risk: str
    risk_score: float
    obesity_risk: float
    cholesterol_risk: float
    recommendations: List[str]

# Helper function to generate recommendations
def get_recommendations(risk_level: str, data: dict) -> List[str]:
    recommendations = []
    
    # General recommendations based on risk level
    if risk_level == 'high':
        recommendations.append("High health risk detected. Please consult a healthcare professional.")
    
    # Specific recommendations based on input data
    if data['bmi'] > 25:
        recommendations.append(f"Consider a balanced diet and regular exercise to manage your BMI ({data['bmi']:.1f}).")
    
    if data['oil_intake'] > 30:
        recommendations.append(f"Your oil intake ({data['oil_intake']:.1f}g) is high. Try to reduce it to below 30g per day.")
    
    if data['activity_level'] in ['sedentary', 'light']:
        recommendations.append("Incorporate more physical activity into your daily routine.")
    
    if data['has_fried_food']:
        recommendations.append("Reduce consumption of fried foods for better heart health.")
    
    if data['has_processed_food']:
        recommendations.append("Limit processed food intake and opt for whole, unprocessed foods.")
    
    if not recommendations:
        recommendations.append("Your health metrics look good! Maintain your healthy lifestyle.")
    
    return recommendations[:5]  # Return max 5 recommendations

# Prediction endpoint
@app.post("/predict", response_model=HealthPrediction)
async def predict_health(data: HealthInput):
    try:
        # Prepare input data
        input_data = {
            'age': data.age,
            'gender_encoded': gender_encoder.transform([data.gender])[0],
            'bmi': data.bmi,
            'oil_intake': data.oil_intake,
            'activity_encoded': activity_encoder.transform([data.activity_level])[0],
            'has_fried_food': 1 if data.has_fried_food else 0,
            'has_processed_food': 1 if data.has_processed_food else 0,
        }
        
        # Convert to numpy array for prediction
        X = np.array([
            input_data['age'],
            input_data['gender_encoded'],
            input_data['bmi'],
            input_data['oil_intake'],
            input_data['activity_encoded'],
            input_data['has_fried_food'],
            input_data['has_processed_food']
        ]).reshape(1, -1)
        
        # Make prediction
        risk_encoded = model.predict(X)[0]
        risk_proba = model.predict_proba(X)[0]
        risk_score = risk_proba.max()
        
        # Get risk level
        health_risk = risk_encoder.inverse_transform([risk_encoded])[0]
        
        # Calculate obesity and cholesterol risks (simplified for demo)
        obesity_risk = 0.5 + (risk_score - 0.5) * 0.8
        cholesterol_risk = 0.5 + (risk_score - 0.5) * 0.7
        
        # Get recommendations
        recommendations = get_recommendations(health_risk, data.dict())
        
        return {
            'health_risk': health_risk,
            'risk_score': float(risk_score),
            'obesity_risk': float(obesity_risk),
            'cholesterol_risk': float(cholesterol_risk),
            'recommendations': recommendations
        }
        
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# Health check endpoint
@app.get("/health")
async def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
