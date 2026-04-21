import os
import random
import uuid
import numpy as np
from supabase import create_client, Client
from dotenv import load_dotenv

# Load ENV from backend folder
load_dotenv(dotenv_path="backend/.env")

url: str = os.environ.get("SUPABASE_URL")
key: str = os.environ.get("SUPABASE_KEY")

if not url or not key:
    raise ValueError("SUPABASE_URL and SUPABASE_KEY must be set in backend/.env")

supabase: Client = create_client(url, key)

def wipe_data():
    print("Cleaning database for Next-Gen seed...")
    # Order matters due to FKs
    supabase.table("peer_network").delete().neq("id", uuid.uuid4()).execute()
    supabase.table("alerts").delete().neq("id", uuid.uuid4()).execute()
    supabase.table("interventions").delete().neq("id", uuid.uuid4()).execute()
    supabase.table("student_history").delete().neq("id", uuid.uuid4()).execute()
    supabase.table("students").delete().neq("id", uuid.uuid4()).execute()

def seed_nextgen(n_students=200, n_weeks=12):
    print(f"Seeding {n_students} students with {n_weeks} weeks of history...")
    
    first_names = ["Arun", "Bhavya", "Chitra", "Deepak", "Esha", "Farhan", "Gauri", "Hari", "Isha", "Jatin", "Kavya", "Lokesh", "Manya", "Nitin", "Ojas", "Priya"]
    last_names = ["Kumar", "Sharma", "Verma", "Gupta", "Singh", "Patel", "Reddy", "Nair", "Das", "Jain", "Mehta", "Joshi", "Chawla", "Bose", "Rao"]
    
    # 1. Create students
    students_batch = []
    for _ in range(n_students):
        students_batch.append({
            "name": f"{random.choice(first_names)} {random.choice(last_names)}",
            "attendance": 1.0,
            "marks": 0.8,
            "study_hours": 20,
            "failures": 0,
            "activity_score": 0.5
        })
    
    resp = supabase.table("students").insert(students_batch).execute()
    created_students = resp.data
    student_ids = [s["id"] for s in created_students]

    # 2. Create History Snapshots
    print("Generating history snapshots...")
    history_batch = []
    for sid in student_ids:
        # Each student has a "personality" trait (growth or decline)
        trend = random.uniform(-0.05, 0.02) 
        base_attendance = random.uniform(0.7, 1.0)
        base_marks = random.uniform(0.5, 0.9)
        
        for week in range(1, n_weeks + 1):
            # Apply trend + noise
            attendance = np.clip(base_attendance + (trend * week) + random.uniform(-0.02, 0.02), 0.1, 1.0)
            marks = np.clip(base_marks + (trend * week) + random.uniform(-0.03, 0.03), 0.1, 1.0)
            failures = 0 if marks > 0.4 else random.randint(1, 3)
            
            history_batch.append({
                "student_id": sid,
                "week_number": week,
                "attendance": float(attendance),
                "marks": float(marks),
                "study_hours": float(max(5, 25 - (week * trend * 10))),
                "failures": failures,
                "activity_score": float(random.uniform(0.2, 0.9))
            })
            
            # Sync the latest week back to the student record for the "current" view
            if week == n_weeks:
                supabase.table("students").update({
                    "attendance": float(attendance),
                    "marks": float(marks),
                    "failures": failures
                }).eq("id", sid).execute()

        if len(history_batch) > 500:
            supabase.table("student_history").insert(history_batch).execute()
            history_batch = []
            
    if history_batch:
        supabase.table("student_history").insert(history_batch).execute()

    # 3. Create Peer Network (Social Graph)
    print("Building Peer Network...")
    peer_batch = []
    for _ in range(n_students * 2): # Avg 2 friends per student
        a, b = random.sample(student_ids, 2)
        peer_batch.append({
            "student_a_id": a,
            "student_b_id": b,
            "relationship_type": random.choice(["classmate", "friend", "study_group"]),
            "weight": float(random.uniform(0.2, 0.9))
        })
    
    # Insert ignore duplicates
    try:
        supabase.table("peer_network").insert(peer_batch).execute()
    except:
        pass # Handle unique constraint silently for seed

    # 4. Create sample interventions and alerts
    print("Seeding interventions and alerts...")
    interventions = [
        {"student_id": random.choice(student_ids), "intervention_type": "Mentoring", "status": "Active", "impact_score": 0.85},
        {"student_id": random.choice(student_ids), "intervention_type": "Tutoring", "status": "Completed", "impact_score": 0.7}
    ]
    supabase.table("interventions").insert(interventions).execute()

    print("Next-Gen Seeding Complete!")

if __name__ == "__main__":
    wipe_data()
    seed_nextgen()
