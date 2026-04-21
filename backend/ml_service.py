import pickle
import pandas as pd
import numpy as np
import os

# Load the model from model.pkl
MODEL_PATH = os.path.join(os.path.dirname(__file__), "model.pkl")

class MLService:
    def __init__(self):
        self.model = None
        self.feature_names = ['attendance', 'marks', 'study_hours', 'failures', 'activity_score']
        self.load_model()

    def load_model(self):
        try:
            with open(MODEL_PATH, 'rb') as f:
                self.model = pickle.load(f)
            print("Model loaded successfully.")
        except Exception as e:
            print(f"Error loading model: {e}")

    def predict_risk(self, data: dict):
        if self.model is None:
            return {"error": "Model not loaded"}

        # Prepare input data
        df = pd.DataFrame([data], columns=self.feature_names)
        
        # Get probability
        prob = self.model.predict_proba(df)[0][1]
        
        # Get risk level
        risk_level = "Low"
        if prob > 0.7:
            risk_level = "High"
        elif prob > 0.4:
            risk_level = "Medium"

        # Calculate XAI (Local Feature Contribution)
        factors = self._calculate_xai(df, prob)
        
        return {
            "probability": float(prob),
            "risk_level": risk_level,
            "factors": factors
        }

    def _calculate_xai(self, df_sample, base_prob):
        """
        Simple local sensitivity analysis:
        For each feature, we perturb it slightly and see how much the probability changes.
        This provides a 'direction' and 'magnitude' of the factor's influence.
        """
        contributions = {}
        
        for feature in self.feature_names:
            # We'll test 'what if this feature was at its best/worst?'
            # Since we don't have global stats easily, we'll just use a small delta
            temp_df = df_sample.copy()
            
            # If it's failures, increment/decrement
            if feature == 'failures':
                temp_df[feature] = temp_df[feature] + 1
            else:
                temp_df[feature] = temp_df[feature] * 0.9 # Slightly worsen
                
            new_prob = self.model.predict_proba(temp_df)[0][1]
            diff = new_prob - base_prob
            contributions[feature] = float(diff)
            
        return contributions

ml_service = MLService()
