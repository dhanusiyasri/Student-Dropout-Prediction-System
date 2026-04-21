import os
from supabase import create_client, Client
from dotenv import load_dotenv

load_dotenv()

url: str = os.environ.get("SUPABASE_URL")
key: str = os.environ.get("SUPABASE_KEY")

if not url or not key:
    raise ValueError("SUPABASE_URL and SUPABASE_KEY must be set in .env")

supabase: Client = create_client(url, key)

def get_students():
    response = supabase.table("students").select("*").execute()
    return response.data

def get_student(student_id: str):
    response = supabase.table("students").select("*").eq("id", student_id).execute()
    return response.data[0] if response.data else None

def create_student(student_data: dict):
    response = supabase.table("students").insert(student_data).execute()
    return response.data[0]

def update_student(student_id: str, student_data: dict):
    response = supabase.table("students").update(student_data).eq("id", student_id).execute()
    return response.data[0]

def delete_student(student_id: str):
    response = supabase.table("students").delete().eq("id", student_id).execute()
    return response.data

def log_prediction(prediction_data: dict):
    response = supabase.table("predictions").insert(prediction_data).execute()
    return response.data[0]

def get_predictions(student_id: str = None):
    query = supabase.table("predictions").select("*")
    if student_id:
        query = query.eq("student_id", student_id)
    response = query.order("created_at", desc=True).execute()
    return response.data
