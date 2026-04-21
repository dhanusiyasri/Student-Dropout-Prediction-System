from db_service import supabase

class AutomationService:
    def check_and_trigger_alerts(self):
        """Standard background task to find high risk students and log alerts"""
        # 1. Fetch current students
        students = supabase.table("students").select("*").execute().data
        
        triggered = []
        for s in students:
            # Simple threshold for alert
            risk = (1 - s["attendance"]) * 5 + s["failures"] * 2
            
            if risk > 3.0:
                alert_data = {
                    "student_id": s["id"],
                    "risk_level": "High",
                    "message": f"Critical risk detected for {s['name']}. Attendance at {int(s['attendance']*100)}% with {s['failures']} failures.",
                    "channel": "Dashboard",
                    "is_sent": True
                }
                supabase.table("alerts").insert(alert_data).execute()
                triggered.append(alert_data)
        
        return triggered

automation_service = AutomationService()
