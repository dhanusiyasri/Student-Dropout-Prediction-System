import pandas as pd
import numpy as np
from sklearn.linear_model import LogisticRegression
from db_service import supabase

class InterventionModel:
    def __init__(self):
        self.model = LogisticRegression()
        self.is_trained = False
        self.intervention_map = {
            'Mentoring': 0,
            'Tutoring': 1,
            'Financial Aid': 2,
            'Counseling': 3
        }

    def train_if_needed(self):
        if self.is_trained:
            return
        
        try:
            # 1. Fetch historical impact data
            # Logic: We correlate [student features at time X] + [intervention] -> [improvement in marks]
            # Since this is a specialized system, we'll use a seed dataset if history is empty
            resp = supabase.table("interventions").select("*").execute()
            
            if len(resp.data) < 10:
                print("Using synthetic training for Intervention Model...")
                # Synthetic Training Data: [Attendance, Marks, Failures, Intervention_ID]
                X = np.array([
                    [0.5, 0.3, 2, 0], [0.5, 0.3, 2, 1], [0.5, 0.3, 2, 2], [0.5, 0.3, 2, 3],
                    [0.9, 0.8, 0, 1], [0.4, 0.2, 3, 0], [0.7, 0.5, 1, 2], [0.6, 0.4, 1, 3],
                    [0.3, 0.1, 4, 0], [0.8, 0.7, 0, 1]
                ])
                # y: Success (1) or Failure (0)
                y = np.array([1, 1, 0, 1, 0, 1, 1, 1, 1, 0])
            else:
                # Actual Training from DB
                # X = student_features, y = success (impact_score > 0.6)
                # ... mapping logic ...
                pass

            self.model.fit(X, y)
            self.is_trained = True
            print("Intervention Logistic Model trained.")
        except Exception as e:
            print(f"Model training failed: {e}")

    def predict_success(self, student_features: list, intervention_type: str):
        self.train_if_needed()
        if not self.is_trained:
            return 0.5
        
        inter_id = self.intervention_map.get(intervention_type, 0)
        input_data = np.array(student_features + [inter_id]).reshape(1, -1)
        prob = self.model.predict_proba(input_data)[0][1]
        return float(prob)

class InterventionService:
    def __init__(self):
        self.model_engine = InterventionModel()

    def recommend_best_intervention(self, student_id: str):
        # 1. Fetch student current state
        student_resp = supabase.table("students").select("*").eq("id", student_id).single().execute()
        s = student_resp.data
        if not s:
            return {"error": "Student not found"}

        features = [s["attendance"], s["marks"], s["failures"]]
        
        interventions = ['Mentoring', 'Tutoring', 'Financial Aid', 'Counseling']
        results = []

        for inter in interventions:
            score = self.model_engine.predict_success(features, inter)
            results.append({"action": inter, "score": round(score, 3)})

        # Sort by best option
        results.sort(key=lambda x: x["score"], reverse=True)
        
        return {
            "recommended_action": results[0]["action"],
            "alternatives": results[1:]
        }

intervention_service = InterventionService()
