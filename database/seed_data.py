import os
import random
from supabase import create_client, Client
from dotenv import load_dotenv

# Load ENV from backend folder
load_dotenv(dotenv_path="backend/.env")

url: str = os.environ.get("SUPABASE_URL")
key: str = os.environ.get("SUPABASE_KEY")

if not url or not key:
    raise ValueError("SUPABASE_URL and SUPABASE_KEY must be set in backend/.env")

supabase: Client = create_client(url, key)

def generate_seed_data(n=20):
    first_names = ["Arun", "Bhavya", "Chitra", "Deepak", "Esha", "Farhan", "Gauri", "Hari", "Isha", "Jatin"]
    last_names = ["Kumar", "Sharma", "Verma", "Gupta", "Singh", "Patel", "Reddy", "Nair", "Das", "Jain"]
    
    students = []
    for _ in range(n):
        name = f"{random.choice(first_names)} {random.choice(last_names)}"
        attendance = round(random.uniform(0.5, 1.0), 2)
        marks = round(random.uniform(0.3, 1.0), 2)
        study_hours = round(random.uniform(5, 35), 1)
        failures = random.randint(0, 4)
        activity_score = round(random.uniform(0.1, 1.0), 2)
        
        students.append({
            "name": name,
            "attendance": attendance,
            "marks": marks,
            "study_hours": study_hours,
            "failures": failures,
            "activity_score": activity_score
        })
    return students

def seed_db():
    print("Generating seed data...")
    students = generate_seed_data(25)
    
    print(f"Inserting {len(students)} students into Supabase...")
    try:
        response = supabase.table("students").insert(students).execute()
        print("Successfully seeded students!")
    except Exception as e:
        print(f"Error seeding data: {e}")
        print("Make sure you have created the 'students' table in Supabase first.")

if __name__ == "__main__":
    seed_db()
