import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.metrics import accuracy_score, classification_report
import joblib

# Generate synthetic health data for demonstration
def generate_synthetic_data(n_samples=1000):
    np.random.seed(42)
    
    # Generate random data
    data = {
        'age': np.random.normal(45, 15, n_samples).astype(int).clip(18, 90),
        'gender': np.random.choice(['male', 'female', 'other'], n_samples, p=[0.49, 0.49, 0.02]),
        'bmi': np.random.normal(25, 5, n_samples).clip(16, 50),
        'oil_intake': np.random.gamma(2, 8, n_samples).clip(5, 100),
        'activity_level': np.random.choice(
            ['sedentary', 'light', 'moderate', 'active', 'very_active'],
            n_samples,
            p=[0.2, 0.3, 0.25, 0.15, 0.1]
        ),
        'has_fried_food': np.random.choice([0, 1], n_samples, p=[0.7, 0.3]),
        'has_processed_food': np.random.choice([0, 1], n_samples, p=[0.6, 0.4]),
    }
    
    # Create a DataFrame
    df = pd.DataFrame(data)
    
    # Generate synthetic target variables with some logic
    # Higher age, BMI, oil intake, and sedentary lifestyle increase risk
    risk_factors = (
        (df['age'] - 40) * 0.02 +  # Age factor
        (df['bmi'] - 22) * 0.03 +   # BMI factor
        df['oil_intake'] * 0.01 +    # Oil intake factor
        (df['activity_level'] == 'sedentary') * 0.3 +  # Activity factor
        df['has_fried_food'] * 0.2 +  # Fried food factor
        df['has_processed_food'] * 0.15  # Processed food factor
    )
    
    # Convert to risk scores (0-1)
    risk_scores = 1 / (1 + np.exp(-risk_factors))
    
    # Create risk categories
    df['health_risk'] = pd.cut(risk_scores, 
                              bins=[0, 0.3, 0.7, 1], 
                              labels=['low', 'medium', 'high'],
                              include_lowest=True)
    
    # Add some noise to make it more realistic
    noise = np.random.normal(0, 0.1, n_samples)
    df['obesity_risk'] = (risk_scores * 0.8 + 0.1 + noise * 0.1).clip(0, 1)
    df['cholesterol_risk'] = (risk_scores * 0.7 + 0.15 + noise * 0.1).clip(0, 1)
    
    return df

def train_health_model():
    print("Generating and preparing data...")
    df = generate_synthetic_data(5000)  # Generate more data for better model training
    
    # Encode categorical variables
    le_gender = LabelEncoder()
    le_activity = LabelEncoder()
    le_risk = LabelEncoder()
    
    df['gender_encoded'] = le_gender.fit_transform(df['gender'])
    df['activity_encoded'] = le_activity.fit_transform(df['activity_level'])
    df['risk_encoded'] = le_risk.fit_transform(df['health_risk'])
    
    # Select features
    features = ['age', 'gender_encoded', 'bmi', 'oil_intake', 'activity_encoded', 
                'has_fried_food', 'has_processed_food']
    X = df[features]
    y = df['risk_encoded']
    
    # Split data
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    # Train model
    print("Training model...")
    model = RandomForestClassifier(n_estimators=100, random_state=42)
    model.fit(X_train, y_train)
    
    # Evaluate
    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    print(f"\nModel trained with accuracy: {accuracy:.2f}")
    print("\nClassification Report:")
    print(classification_report(y_test, y_pred, target_names=le_risk.classes_))
    
    # Save model and encoders
    print("\nSaving model and encoders...")
    joblib.dump(model, 'health_risk_model.joblib')
    joblib.dump(le_gender, 'label_encoders/gender_encoder.joblib')
    joblib.dump(le_activity, 'label_encoders/activity_encoder.joblib')
    joblib.dump(le_risk, 'label_encoders/risk_encoder.joblib')
    
    print("\nModel training complete!")
    return model, le_gender, le_activity, le_risk

if __name__ == "__main__":
    import os
    os.makedirs('label_encoders', exist_ok=True)
    train_health_model()
