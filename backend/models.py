from pydantic import BaseModel, ConfigDict
from typing import Optional, List, Dict

class StudentBase(BaseModel):
    name: str
    attendance: float
    marks: float
    study_hours: float
    failures: int
    activity_score: float
    parent_income: Optional[float] = 0.0
    other_reasons: Optional[str] = ""

class StudentCreate(StudentBase):
    pass

class Student(StudentBase):
    id: str
    created_at: str

class Prediction(BaseModel):
    student_id: str
    risk_level: str
    probability: float
    factors: Dict[str, float]
    created_at: str

class SimulationInput(BaseModel):
    attendance: float
    marks: float
    study_hours: float
    failures: int
    activity_score: float
    parent_income: Optional[float] = 0.0

class ModifiedFeatures(BaseModel):
    attendance: Optional[float] = None
    marks: Optional[float] = None
    study_hours: Optional[float] = None
    failures: Optional[int] = None
    activity_score: Optional[float] = None

class SimulationRequest(BaseModel):
    student_id: str
    modified_features: ModifiedFeatures

class SimulationResponse(BaseModel):
    old_risk: float
    new_risk: float
    change: float
    risk_level: str
    top_impact_feature: str
    optimization_suggestion: Optional[str] = None

# --- New Models for Fixes ---

class RiskAnalysisResponse(BaseModel):
    risk_score: float
    risk_level: str
    factors: Dict[str, float]
    xai_explanations: Optional[List[str]] = []
    xai_preventions: Optional[List[str]] = []

class PeerAnalysisResponse(BaseModel):
    influence_index: float
    contagion_score: float
    risk_cluster: str
    
# trigger reload

class InterventionRequest(BaseModel):
    student_id: str

class AlternativeIntervention(BaseModel):
    action: str
    score: float

class InterventionResponse(BaseModel):
    recommended_action: str
    alternatives: List[AlternativeIntervention]
