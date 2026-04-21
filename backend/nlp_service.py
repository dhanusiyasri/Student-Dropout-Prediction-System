from transformers import pipeline
import torch

class NLPService:
    def __init__(self):
        # Using a very small, fast sentiment model
        try:
            self.classifier = pipeline("sentiment-analysis", model="distilbert-base-uncased-finetuned-sst-2-english")
            print("NLP Sentiment model loaded.")
        except Exception as e:
            print(f"Error loading NLP model: {e}")
            self.classifier = None

    def analyze_feedback(self, text: str):
        if not self.classifier:
            return {"sentiment": "Neutral", "score": 0.5, "risk_boost": 0.0}

        result = self.classifier(text)[0]
        label = result['label']
        score = result['score']

        # Determine risk boost
        risk_boost = 0.0
        if label == "NEGATIVE":
            risk_boost = 0.2 * score
        elif label == "POSITIVE":
            risk_boost = -0.1 * score

        return {
            "sentiment": label,
            "confidence": float(score),
            "risk_boost": float(risk_boost),
            "analysis": f"Detected {label.lower()} sentiment with {score:.2f} confidence."
        }

nlp_service = NLPService()
