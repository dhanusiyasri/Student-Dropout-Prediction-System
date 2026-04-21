import pandas as pd
import numpy as np
import dowhy
from dowhy import CausalModel
from db_service import supabase

class CausalService:
    def get_causal_impact(self, student_id: str):
        # 1. Fetch historical data (larger sample for stability)
        response = supabase.table("student_history").select("*").limit(2000).execute()
        df = pd.DataFrame(response.data)
        
        if df.empty or len(df) < 500:
            return {"error": "Insufficient data for causal analysis."}

        # Defined Outcome: Dropout risk Proxy (Marks < 0.4 and Failures > 0)
        df['is_at_risk'] = ((df['marks'] < 0.4) | (df['failures'] > 0)).astype(int)
        
        # 2. Build Structural Causal Model (SCM)
        # Treatment: Attendance (The lever we can pull)
        model = CausalModel(
            data=df,
            treatment='attendance',
            outcome='is_at_risk',
            common_causes=['study_hours', 'activity_score'],
            effect_modifiers=['marks']
        )

        # 3. Identification & Estimation
        identified_estimand = model.identify_effect(proceed_when_unidentifiable=True)
        estimate = model.estimate_effect(identified_estimand,
                                         method_name="backdoor.linear_regression")

        try:
            # 1. Fetch Student Current State
            resp = supabase.table("students").select("*").eq("id", student_id).single().execute()
            s = resp.data
            if not s: return {"error": "Student not found"}

            # 2. Statistical Gradient Analysis (Pseudo-Causal)
            # We compare student metrics against 'healthy' thresholds
            attendance_impact = max(0, (0.9 - s.get("attendance", 1.0)) / 0.9)
            marks_val = s.get("marks", 0)
            # Support both 0-1 percentage or 0-100 scale implicitly
            if marks_val <= 1.0: marks_val = marks_val * 100
            academic_impact = max(0, (70 - marks_val) / 70)
            
            failure_impact = min(1.0, s.get("failures", 0) * 0.25)

            parent_income = s.get("parent_income") or 0.0
            other_reasons = s.get("other_reasons") or ""

            financial_impact = 0.0
            if parent_income > 0 and parent_income < 40000:
                financial_impact = ((40000 - parent_income) / 40000.0) * 0.8
            
            other_impact = 0.0
            if len(other_reasons.strip()) > 0:
                other_impact = 0.6

            total_impact = (attendance_impact * 0.35) + (academic_impact * 0.25) + (failure_impact * 0.15) + (financial_impact * 0.15) + (other_impact * 0.1)
            causal_strength = float(np.clip(total_impact, 0.05, 0.95))

            factors = {
                "attendance_gap": round(attendance_impact, 2),
                "academic_deficit": round(academic_impact, 2),
                "past_failures": round(failure_impact, 2),
                "financial_constraint": round(financial_impact, 2),
                "other_reported": round(other_impact, 2)
            }

            # 3. Explainable AI Text Generation
            xai_explanations = []
            xai_preventions = []
            
            if financial_impact > 0:
                xai_explanations.append("Financial constraints are putting excessive stress on the student's ability to focus.")
                xai_preventions.append("Provide institutional Financial Aid, scholarships, or part-time work-study programs.")
            
            if other_impact > 0:
                xai_explanations.append(f"Personal factors ('{other_reasons}') are critically disrupting the student's academic path.")
                xai_preventions.append("Trigger immediate one-on-one counseling to address these specific personal challenges.")
            
            if attendance_impact > 0:
                xai_explanations.append("Chronic absenteeism is fundamentally breaking the student's engagement with the curriculum.")
                xai_preventions.append("Initiate automated parental alerts and assign a peer mentor to restore daily engagement.")
            
            if academic_impact > 0:
                xai_explanations.append("A severe decline in academic performance indicates a loss of comprehension in core subjects.")
                xai_preventions.append("Mandate weekly targeted tutoring sessions and adjust coursework difficulty if possible.")
            
            if failure_impact > 0:
                xai_explanations.append("A compounding history of past failures is creating a negative feedback loop of disengagement.")
                xai_preventions.append("Consider allowing course retakes or alternative credit recovery pathways.")

            if not xai_explanations:
                xai_explanations.append("The student exhibits stable traits with minimal evident risk drivers.")
                xai_preventions.append("Continue to monitor baseline trajectory.")

            return {
                "causal_estimate": causal_strength,
                "interpretation": f"Student performance gradients indicate a {int(causal_strength * 100)}% deviation from baseline stability.",
                "root_causes": {k: v for k, v in factors.items() if v > 0},
                "xai_explanations": xai_explanations,
                "xai_preventions": xai_preventions
            }
        except Exception as e:
            return {"error": str(e)}

causal_service = CausalService()
