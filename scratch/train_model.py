import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
import pickle

def simulate_data(n=1000):
    np.random.seed(42)
    attendance = np.random.uniform(0.6, 1.0, n)
    marks = np.random.uniform(0.4, 1.0, n)
    study_hours = np.random.uniform(5, 30, n)
    failures = np.random.poisson(0.5, n)
    failures = np.clip(failures, 0, 5)
    activity_score = np.random.uniform(0.2, 1.0, n)
    
    # Logic for dropout
    # Risk factor: lower is worse
    risk_score = (
        (1 - attendance) * 5 + 
        (1 - marks) * 4 + 
        (failures * 2) - 
        (study_hours / 30) - 
        (activity_score * 0.5)
    )
    
    # Normalize risk score to probability
    prob = 1 / (1 + np.exp(-(risk_score - 2)))
    dropout = (np.random.rand(n) < prob).astype(int)
    
    df = pd.DataFrame({
        'attendance': attendance,
        'marks': marks,
        'study_hours': study_hours,
        'failures': failures,
        'activity_score': activity_score,
        'dropout': dropout
    })
    return df

if __name__ == "__main__":
    df = simulate_data()
    X = df.drop('dropout', axis=1)
    y = df['dropout']
    
    model = RandomForestClassifier(n_estimators=100, random_state=42)
    model.fit(X, y)
    
    with open('model.pkl', 'wb') as f:
        pickle.dump(model, f)
    
    print("Model trained and saved.")
    print("Feature Importances:", dict(zip(X.columns, model.feature_importances_)))
