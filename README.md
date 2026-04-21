# 🎓 EduShield AI – Student Dropout Prediction System

EduShield AI is a **full-stack intelligent system** designed to identify students at risk of academic dropout using Machine Learning, Explainable AI, and interactive simulation tools.

The system provides **real-time predictions, root-cause explanations, and intervention strategies** to help educational institutions take proactive actions.

---

## 🚀 Features

### 🔍 Core Features
- 📊 **Dropout Risk Prediction**
  - Predicts student dropout probability using ML models
- 🧠 **Explainable AI (XAI)**
  - Shows key factors influencing each prediction
- 🔮 **What-If Simulation**
  - Modify student parameters and observe risk changes in real time
- 👥 **Student Management**
  - Add, edit, delete, and view student records

---

### ⚡ Advanced Features
- 📈 **Risk Trend Analysis (Time-Series Ready)**
- 🧠 **Influence Index & Contagion Score (Peer Analysis)**
- 🎯 **Intervention Recommendation System**
- 🚨 **Alert System (High-risk detection)**
- 📊 **Interactive Dashboard & Analytics**

---

## 🏗️ Tech Stack

| Layer        | Technology |
|-------------|-----------|
| Frontend    | React (Vite), Tailwind CSS |
| Backend     | FastAPI (Python) |
| Database    | Supabase (PostgreSQL) |
| ML Model    | Scikit-learn (Random Forest) |
| Visualization | Recharts |
| Icons       | Lucide React |

---

## 🧠 Machine Learning

The system uses classification algorithms to predict dropout risk based on:

- Attendance
- Academic performance
- Study habits
- Past failures
- Engagement metrics

Machine learning is widely used to identify at-risk students and support early intervention strategies in education systems :contentReference[oaicite:0]{index=0}.

---

## 🧩 System Architecture
```bash
Frontend (React)
↓
FastAPI Backend
↓
ML Model (Prediction + Explanation + Simulation)
↓
Supabase Database
```

---

## 📂 Project Structure

```bash
project/
│
├── backend/
│ ├── main.py
│ ├── ml_service.py
│ ├── db_service.py
│ ├── models.py
│
├── frontend/
│ ├── components/
│ ├── pages/
│ ├── Dashboard.tsx
│ ├── StudentDetail.tsx
│
├── database/
│ ├── schema.sql
│ ├── seed_data.py
│
└── README.md
```

---

## ⚙️ Installation & Setup

### 1️⃣ Clone Repository
```bash
git clone https://github.com/dhanusiyasri/Student-Dropout-Prediction-System
cd Student-Dropout-Prediction-System
```

### 2️⃣ Backend Setup
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

### 3️⃣ Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### 4️⃣ Supabase Setup

- Create a Supabase project
- Add tables using  ```bash schema.sql```
- Update API keys in backend

### 📊 Key Modules
## 🔹 Risk Prediction
- Uses trained ML model (model.pkl)
- Returns probability + risk level

## 🔹 Explainable AI
- Local sensitivity analysis
- Identifies key influencing factors

## 🔹 Simulation Engine
- Modify inputs dynamically
- Compare original vs simulated risk
  
## 🔹 Intervention Engine
- Suggests actions:
        - Mentoring
        - Tutoring
        - Financial support

 ---
 
### 🧪 Future Enhancements
- 🔮 Time-series prediction (LSTM)
- 🧠 Causal AI (root cause detection)
- 📱 Mobile app (React Native)
- 🔔 WhatsApp / Email alerts
- 🌐 Peer network graph visualization

---

### 🏆 Uniqueness
- Combines Prediction + Explanation + Simulation
- Interactive decision-making system
- Real-time dashboard with actionable insights

---

### 🤝 Contributors
```bash
Dhanusiya Sri M
Arunadevi M
Arulmozhi K
Anline Pranetha P
```
