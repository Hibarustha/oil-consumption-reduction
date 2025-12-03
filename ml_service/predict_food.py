import os
import numpy as np
import tensorflow as tf
from tensorflow.keras.models import load_model
from tensorflow.keras.preprocessing import image
import joblib
from typing import Dict, Tuple, List
import numpy as np

class FoodOilPredictor:
    def __init__(self, model_path: str = 'food_oil_model.h5', encoder_path: str = 'label_encoders/food_encoder.joblib'):
        """Initialize the food oil predictor with trained model and label encoder."""
        self.model = load_model(model_path)
        self.le = joblib.load(encoder_path)
        self.img_size = (224, 224)
        
        # Food nutrition database (per 100g)
        self.food_nutrition = {
            'puri': {'calories': 250, 'fat': 12, 'protein': 6, 'carbs': 30},
            'bhatura': {'calories': 280, 'fat': 15, 'protein': 7, 'carbs': 35},
            'samosa': {'calories': 310, 'fat': 18, 'protein': 5, 'carbs': 33},
            'pakora': {'calories': 270, 'fat': 16, 'protein': 6, 'carbs': 28},
            'vada': {'calories': 290, 'fat': 14, 'protein': 8, 'carbs': 32},
            'dosa': {'calories': 160, 'fat': 6, 'protein': 4, 'carbs': 22},
            'idli': {'calories': 60, 'fat': 0.4, 'protein': 2, 'carbs': 12},
            'paneer_tikka': {'calories': 180, 'fat': 12, 'protein': 15, 'carbs': 8},
            'butter_chicken': {'calories': 350, 'fat': 22, 'protein': 25, 'carbs': 15},
            'biryani': {'calories': 320, 'fat': 12, 'protein': 12, 'carbs': 40},
            'naan': {'calories': 310, 'fat': 10, 'protein': 9, 'carbs': 46},
            'tandoori_chicken': {'calories': 240, 'fat': 14, 'protein': 28, 'carbs': 3},
            'dal_makhani': {'calories': 350, 'fat': 18, 'protein': 12, 'carbs': 38},
            'paneer_butter_masala': {'calories': 380, 'fat': 28, 'protein': 15, 'carbs': 20},
            'chole_bhature': {'calories': 420, 'fat': 22, 'protein': 14, 'carbs': 45},
            'aloo_paratha': {'calories': 280, 'fat': 10, 'protein': 8, 'carbs': 40},
            'pav_bhaji': {'calories': 320, 'fat': 14, 'protein': 8, 'carbs': 42},
            'dhokla': {'calories': 160, 'fat': 4, 'protein': 6, 'carbs': 28},
            'kathi_roll': {'calories': 340, 'fat': 18, 'protein': 16, 'carbs': 32},
            'paneer_tikka_masala': {'calories': 320, 'fat': 22, 'protein': 18, 'carbs': 15}
        }
    
    def preprocess_image(self, img_path: str) -> np.ndarray:
        """Preprocess the image for model prediction."""
        img = image.load_img(img_path, target_size=self.img_size)
        img_array = image.img_to_array(img)
        img_array = img_array / 255.0
        return np.expand_dims(img_array, axis=0)
    
    def predict_food(self, img_path: str) -> Dict[str, any]:
        """
        Predict food type and oil level from an image.
        
        Args:
            img_path: Path to the food image
            
        Returns:
            Dictionary containing:
            - food_type: Predicted food type
            - oil_level: Predicted oil level (low/medium/high)
            - confidence: Prediction confidence
            - nutrition: Estimated nutrition information
        """
        try:
            # Preprocess image
            img_array = self.preprocess_image(img_path)
            
            # Make prediction
            predictions = self.model.predict(img_array)
            predicted_class_idx = np.argmax(predictions[0])
            confidence = float(np.max(predictions[0]))
            
            # Get class name from label encoder
            predicted_class = self.le.inverse_transform([predicted_class_idx])[0]
            
            # Split into food type and oil level
            if '_' in predicted_class:
                food_type, oil_level = predicted_class.rsplit('_', 1)
            else:
                food_type = predicted_class
                oil_level = 'medium'  # Default if not in expected format
            
            # Get nutrition information (default values if food not in database)
            food_type_lower = food_type.lower()
            nutrition = self.food_nutrition.get(food_type_lower, {
                'calories': 250,  # Default values
                'fat': 12,
                'protein': 8,
                'carbs': 30
            })
            
            # Adjust nutrition based on oil level
            oil_multiplier = {
                'low': 0.7,
                'medium': 1.0,
                'high': 1.4
            }.get(oil_level.lower(), 1.0)
            
            adjusted_nutrition = {
                'calories': int(nutrition['calories'] * oil_multiplier),
                'fat': round(nutrition['fat'] * oil_multiplier, 1),
                'protein': nutrition['protein'],  # Protein doesn't change with oil
                'carbs': nutrition['carbs']  # Carbs don't change with oil
            }
            
            return {
                'food_type': food_type,
                'oil_level': oil_level.lower(),
                'confidence': round(confidence, 4),
                'nutrition': adjusted_nutrition
            }
            
        except Exception as e:
            return {
                'error': str(e),
                'food_type': 'unknown',
                'oil_level': 'medium',
                'confidence': 0.0,
                'nutrition': {
                    'calories': 0,
                    'fat': 0,
                    'protein': 0,
                    'carbs': 0
                }
            }

# Example usage
if __name__ == "__main__":
    predictor = FoodOilPredictor()
    
    # Example prediction
    result = predictor.predict_food("path_to_your_image.jpg")
    print("Prediction Result:")
    print(f"Food Type: {result['food_type']}")
    print(f"Oil Level: {result['oil_level']}")
    print(f"Confidence: {result['confidence']:.2f}")
    print("Nutrition per 100g:")
    print(f"- Calories: {result['nutrition']['calories']} kcal")
    print(f"- Fat: {result['nutrition']['fat']}g")
    print(f"- Protein: {result['nutrition']['protein']}g")
    print(f"- Carbs: {result['nutrition']['carbs']}g")
    
    if 'error' in result:
        print(f"\nError: {result['error']}")
