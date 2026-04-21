from fastapi import FastAPI, HTTPException, BackgroundTasks, Request
from fastapi.middleware.cors import CORSMiddleware
from typing import List
import time
import logging

from models import (
    Student, StudentCreate, SimulationInput, 
    SimulationRequest, SimulationResponse,
    RiskAnalysisResponse, PeerAnalysisResponse, 
    InterventionRequest, InterventionResponse
)
from db_service import get_students, get_student, create_student, update_student, delete_student
from ml_service import ml_service
from timeseries_service import timeseries_service
from causal_service import causal_service
from nlp_service import nlp_service
from graph_service import graph_service
from intervention_service import intervention_service
from automation_service import automation_service

# Logging Setup
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="EduShield AI: Intelligence Hub")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Middleware for request logging
@app.middleware("http")
async def log_requests(request: Request, call_next):
    start_time = time.time()
    response = await call_next(request)
    duration = time.time() - start_time
    logger.info(f"Method: {request.method} Path: {request.url.path} Duration: {duration:.2f}s Status: {response.status_code}")
    return response

@app.on_event("startup")
async def startup_event():
    # Sync graph and train models
    timeseries_service.train_on_history()
    intervention_service.model_engine.train_if_needed()

@app.get("/")
async def root():
    return {"message": "EduShield AI Platform: ONLINE", "version": "2.0.0-fixed"}

# --- Issue 1 & Core Prediction ---

@app.get("/analyze-risk/{student_id}", response_model=RiskAnalysisResponse)
async def analyze_risk(student_id: str):
    """
    Issue 1 Fix: Dedicated Risk Analysis Endpoint
    """
    try:
        # Use causal service for deep feature analysis
        analysis = causal_service.get_causal_impact(student_id)
        if "error" in analysis:
            raise HTTPException(status_code=404, detail=analysis["error"])
        
        return {
            "risk_score": analysis["causal_estimate"],
            "risk_level": "High" if analysis["causal_estimate"] > 0.6 else "Medium" if analysis["causal_estimate"] > 0.3 else "Low",
            "factors": analysis["root_causes"],
            "xai_explanations": analysis.get("xai_explanations", []),
            "xai_preventions": analysis.get("xai_preventions", [])
        }
    except Exception as e:
        logger.error(f"Analysis failed: {e}")
        raise HTTPException(status_code=500, detail="Risk audit subsystem failure.")

# --- Simulation Engine ---

@app.post("/simulate-risk", response_model=SimulationResponse)
async def simulate_risk(req: SimulationRequest):
    """
    Simulation Engine: Predict what-if scenarios based on feature modifications
    """
    try:
        # Fetch original student
        student = get_student(req.student_id)
        if not student:
            raise HTTPException(status_code=404, detail="Student not found.")
            
        # Get old prediction
        old_pred = ml_service.predict_risk(student)
        old_risk = float(old_pred.get("probability", 0.0))
        
        # Apply modifications for simulation
        sim_data = student.copy()
        for feature, new_val in req.modified_features.model_dump(exclude_none=True).items():
            if feature in sim_data:
                sim_data[feature] = new_val
                
        # Get new prediction
        new_pred = ml_service.predict_risk(sim_data)
        new_risk = float(new_pred.get("probability", 0.0))
        
        # Calculate isolated feature impacts
        changed_features = req.modified_features.model_dump(exclude_none=True)
        top_feature = "None"
        max_change = 0.0
        
        if len(changed_features) == 1:
            top_feature = list(changed_features.keys())[0].replace('_', ' ').capitalize()
        elif len(changed_features) > 1:
            for feat, val in changed_features.items():
                temp_sim = student.copy()
                temp_sim[feat] = val
                temp_pred = ml_service.predict_risk(temp_sim)
                temp_risk = float(temp_pred.get("probability", 0.0))
                impact = abs(old_risk - temp_risk)
                if impact > max_change:
                    max_change = impact
                    top_feature = feat.replace('_', ' ').capitalize()
                    
        change = float(new_risk - old_risk)
        
        # Auto Optimize Logic
        suggestion = None
        if new_risk > 0.4:
            if sim_data.get("attendance", 1.0) < 0.85:
                suggestion = "Increase attendance to 85%+ to significantly reduce risk level."
            elif sim_data.get("marks", 1.0) < 0.60:
                suggestion = "Improve academic performance (marks) beyond 60%."
            elif sim_data.get("failures", 0) > 0:
                suggestion = "Provide focused tutoring to compensate for past academic failures."
            else:
                suggestion = "Boost extracurricular activity and engagement."
        else:
            suggestion = "Risk is Low. Maintain current positive trajectory!"
            
        return {
            "old_risk": old_risk,
            "new_risk": new_risk,
            "change": change,
            "risk_level": "High" if new_risk >= 0.7 else "Medium" if new_risk >= 0.4 else "Low",
            "top_impact_feature": top_feature,
            "optimization_suggestion": suggestion
        }
        
    except Exception as e:
        logger.error(f"Simulation failed: {e}")
        raise HTTPException(status_code=500, detail="Simulation failed.")


# --- Issue 2: Peer Influence ---

@app.get("/peer-analysis/{student_id}", response_model=PeerAnalysisResponse)
async def peer_analysis(student_id: str):
    """
    Issue 2 Fix: Real NetworkX Centrality & Contagion
    """
    analysis = graph_service.get_peer_analysis(student_id)
    if not analysis:
        raise HTTPException(status_code=404, detail="Student network relation not found.")
    return analysis

# --- Issue 3: Interventions ---

@app.post("/recommend-intervention", response_model=InterventionResponse)
async def recommend_intervention(req: InterventionRequest):
    """
    Issue 3 Fix: ML Prediction for Success Probability
    """
    try:
        return intervention_service.recommend_best_intervention(req.student_id)
    except Exception as e:
        logger.error(f"Recommendation failed: {e}")
        raise HTTPException(status_code=500, detail="Intervention model inference error.")

# --- Legacy & Navigation Support ---

@app.get("/students", response_model=List[Student])
async def list_students():
    return get_students()

@app.get("/students/{student_id}", response_model=Student)
async def read_student(student_id: str):
    return get_student(student_id)

@app.get("/predict/trajectory/{student_id}")
async def get_trajectory(student_id: str):
    return timeseries_service.get_trajectory(student_id)

@app.get("/graph/full")
async def get_full_graph():
    return graph_service.get_full_graph()

# --- Automation ---

@app.post("/trigger-workflow")
async def trigger_alerts(background_tasks: BackgroundTasks):
    background_tasks.add_task(automation_service.check_and_trigger_alerts)
    return {"status": "Background alert audit started."}

@app.get("/alerts")
async def list_alerts():
    from db_service import supabase
    resp = supabase.table("alerts").select("*").order("created_at", desc=True).execute()
    return resp.data

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
