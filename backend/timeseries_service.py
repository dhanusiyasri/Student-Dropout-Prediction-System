import torch
import torch.nn as nn
import torch.optim as optim
import numpy as np
import os
from db_service import supabase

class DropoutLSTM(nn.Module):
    def __init__(self, input_size=5, hidden_size=64, num_layers=2):
        super(DropoutLSTM, self).__init__()
        self.lstm = nn.LSTM(input_size, hidden_size, num_layers, batch_first=True)
        self.fc = nn.Linear(hidden_size, 1)
        self.sigmoid = nn.Sigmoid()

    def forward(self, x):
        _, (hn, _) = self.lstm(x)
        out = self.fc(hn[-1])
        return self.sigmoid(out)

class TimeSeriesService:
    def __init__(self):
        self.model = DropoutLSTM()
        self.model.eval()
        self.is_trained = False

    def train_on_history(self):
        print("Starting Accelerated LSTM Training on actual history...")
        try:
            # 1. Fetch all history data
            resp = supabase.table("student_history").select("*").execute()
            df_list = resp.data
            if not df_list or len(df_list) < 100:
                print("Insufficient data for training. Using base model.")
                return

            # 2. Group by student and create sequences
            student_groups = {}
            for row in df_list:
                sid = row["student_id"]
                if sid not in student_groups: student_groups[sid] = []
                student_groups[sid].append([
                    row["attendance"], 
                    row["marks"], 
                    row["study_hours"]/40.0, 
                    row["failures"]/5.0, 
                    row["activity_score"]
                ])

            X, y = [], []
            for sid, seq in student_groups.items():
                if len(seq) < 5: continue
                # Use first 8 weeks to predict dropout state (proxy: final week marks < 0.4)
                X.append(seq[:8])
                y.append(1.0 if seq[-1][1] < 0.4 else 0.0)

            X_tensor = torch.FloatTensor(X)
            y_tensor = torch.FloatTensor(y).unsqueeze(1)

            # 3. Training Loop (Fast)
            self.model.train()
            optimizer = optim.Adam(self.model.parameters(), lr=0.01)
            criterion = nn.BCELoss()

            for epoch in range(50):
                optimizer.zero_grad()
                outputs = self.model(X_tensor)
                loss = criterion(outputs, y_tensor)
                loss.backward()
                optimizer.step()
                if epoch % 10 == 0:
                    print(f"Epoch {epoch}, Loss: {loss.item():.4f}")

            self.model.eval()
            self.is_trained = True
            print("LSTM Calibration Complete.")
        except Exception as e:
            print(f"Training failed: {e}")

    def get_trajectory(self, student_id: str):
        response = supabase.table("student_history")\
            .select("*")\
            .eq("student_id", student_id)\
            .order("week_number")\
            .execute()
        
        history = response.data
        if not history:
            return {"error": "No history found for student"}

        features = []
        for h in history:
            features.append([
                h["attendance"],
                h["marks"],
                h["study_hours"] / 40.0,
                h["failures"] / 5.0,
                h["activity_score"]
            ])
        
        # Calculate historical risk based on actual trend
        historical_probs = []
        for i in range(1, len(features) + 1):
            with torch.no_grad():
                seq = torch.FloatTensor(features[:i]).unsqueeze(0)
                prob = self.model(seq).item()
                historical_probs.append(float(prob))

        # Predict future 4 weeks
        forecast = []
        current_features = features[-1]
        # Heuristic trend from last 3 weeks
        recent_trend = np.mean(np.diff(np.array(features[-3:]), axis=0), axis=0) if len(features) > 3 else np.zeros(5)

        for i in range(1, 5):
            # Advance features based on trend
            next_feat = np.clip(np.array(current_features) + (recent_trend * i), 0, 1)
            features.append(next_feat.tolist())
            with torch.no_grad():
                seq = torch.FloatTensor(features).unsqueeze(0)
                prob = self.model(seq).item()
                forecast.append(float(prob))

        return {
            "history": historical_probs,
            "forecast": forecast,
            "weeks": [h["week_number"] for h in history] + [history[-1]["week_number"] + i for i in range(1, 5)]
        }

timeseries_service = TimeSeriesService()
