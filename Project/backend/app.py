from flask import Flask, request, jsonify, send_file
from report_generator import generate_pdf_report
from flask_cors import CORS
import numpy as np
import joblib
from tensorflow.keras.models import load_model
import os
from dotenv import load_dotenv  # Import load_dotenv

# Load environment variables from .env file
load_dotenv()

# 🔹 MongoDB
from pymongo import MongoClient
from werkzeug.security import generate_password_hash, check_password_hash

# 🔹 Email & Background Tasks
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import threading

app = Flask(__name__)
CORS(app)

# -----------------------------
# MongoDB Connection (Atlas Cloud)
# -----------------------------
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/")
client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)
db = client["fraud_detection_db"]
users_collection = db["users"]
predictions_collection = db["predictions"]

# -----------------------------
# Email Configuration (SECURE)
# -----------------------------
SENDER_EMAIL = os.getenv("SENDER_EMAIL")
SENDER_PASSWORD = os.getenv("SENDER_PASSWORD")
SMTP_SERVER = "smtp.gmail.com"
SMTP_PORT = 587

# -----------------------------
# Load model and scaler
# -----------------------------
MODEL_PATH = os.path.join("models", "fraud_detection_model.h5")
SCALER_PATH = os.path.join("models", "scaler.pkl")

model = load_model(MODEL_PATH)
scaler = joblib.load(SCALER_PATH)

# -----------------------------
# Email helper function
# -----------------------------
def send_alert_email(receiver_email, risk_level, probability):
    subject = "⚠️ Fraud Alert Notification"

    body = f"""
Hello,

You searched a social media account using the Social Media Fraud Detection System.

⚠️ Risk Assessment Result:
Risk Level: {risk_level}
Fraud Probability: {probability:.2f}%

Recommendation:
Please avoid interacting with this account and proceed with caution.

This is an automated alert generated for your safety.

Regards,
Social Media Fraud Detection System
"""
    import requests
    
    url = "https://api.brevo.com/v3/smtp/email"
    headers = {
        "api-key": os.getenv('BREVO_API_KEY'),
        "Content-Type": "application/json",
        "accept": "application/json"
    }
    
    payload = {
        "sender": {"name": "Security Alert", "email": "sanyu.p.singareddy@gmail.com"},
        "to": [{"email": receiver_email}],
        "subject": subject,
        "textContent": body
    }
    
    try:
        response = requests.post(url, json=payload, headers=headers)
        if response.status_code in [200, 201]:
            print(f"📧 Alert email sent to {receiver_email} via Brevo")
        else:
            print(f"❌ Brevo API Error ({response.status_code}):", response.text)
    except Exception as e:
        print(f"❌ Email sending failed ({receiver_email}):", e)

# -----------------------------
# Health check
# -----------------------------
@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "Backend running with ML + MongoDB + Email alerts"
    })

# -----------------------------
# User Registration
# -----------------------------
@app.route("/register", methods=["POST"])
def register():
    data = request.json

    username = data.get("username")
    email = data.get("email")
    password = data.get("password")

    if not username or not email or not password:
        return jsonify({"error": "All fields are required"}), 400

    if users_collection.find_one({"email": email}):
        return jsonify({"error": "User already exists"}), 400

    hashed_password = generate_password_hash(password)

    users_collection.insert_one({
        "username": username,
        "email": email,
        "password": hashed_password
    })

    return jsonify({"message": "User registered successfully"})

# -----------------------------
# User Login
# -----------------------------
@app.route("/login", methods=["POST"])
def login():
    data = request.json

    email = data.get("email")
    password = data.get("password")

    user = users_collection.find_one({"email": email})

    if not user or not check_password_hash(user["password"], password):
        return jsonify({"error": "Invalid credentials"}), 401

    return jsonify({
        "message": "Login successful",
        "username": user["username"],
        "email": user["email"]
    })

# -----------------------------
# AI Provider (Groq-Powered)
# -----------------------------
from ai_helper import get_fraud_insight, get_chat_response

# -----------------------------
# Prediction API
# -----------------------------
@app.route("/predict", methods=["POST"])
def predict():
    data = request.json
    user_email = data.get("user_email")

    features = [
        data["profile pic"],
        data["nums/length username"],
        data["fullname words"],
        data["nums/length fullname"],
        data["name==username"],
        data["description length"],
        data["external URL"],
        data["private"],
        data["#posts"],
        data["#followers"],
        data["#follows"]
    ]

    features = np.array(features).reshape(1, -1)
    features_scaled = scaler.transform(features)

    probability = float(model.predict(features_scaled)[0][0])

    if probability < 0.45:
        risk_level = "Likely Genuine"
        message = "This account appears safe based on behavioral patterns."
    elif probability < 0.60:
        risk_level = "Uncertain / Suspicious"
        message = "This account shows suspicious behavior. Use caution."
    else:
        risk_level = "Likely Fraudulent"
        message = "High fraud risk detected. Avoid interacting with this account."

    # 🤖 Get AI Insights (Groq-Powered)
    ai_insight = get_fraud_insight(data, risk_level, round(probability * 100, 2))

    # 🔔 Send email ONLY if suspicious or fraudulent (Now in BACKGROUND thread for 2s speed!)
    if user_email and risk_level != "Likely Genuine":
        email_thread = threading.Thread(
            target=send_alert_email,
            args=(user_email, risk_level, probability * 100)
        )
        email_thread.daemon = True
        email_thread.start()

    # 💾 Save prediction to MongoDB for analytics
    from datetime import datetime
    predictions_collection.insert_one({
        "timestamp": datetime.now().isoformat(),
        "probability": probability,
        "risk_level": risk_level,
        "features": data,
        "ai_insight": ai_insight
    })

    return jsonify({
        "probability": round(probability * 100, 2),
        "risk_level": risk_level,
        "message": message,
        "ai_insight": ai_insight
    })

# -----------------------------
# AI Chat Helper
# -----------------------------
@app.route("/chat", methods=["POST"])
def chat():
    data = request.json
    user_message = data.get("message")
    history = data.get("history", [])
    context = data.get("context") # Get prediction context if available
    
    if not user_message:
        return jsonify({"error": "Message is required"}), 400
        
    response = get_chat_response(user_message, history, context)
    return jsonify({"response": response})

# -----------------------------
# Analytics API
# -----------------------------
@app.route("/analytics", methods=["GET"])
def get_analytics():
    try:
        # Fetch all predictions
        all_predictions = list(predictions_collection.find({}, {"_id": 0}))
        
        total_analyzed = len(all_predictions)
        
        # Risk Level Breakdown
        risk_counts = {
            "Likely Genuine": 0,
            "Uncertain / Suspicious": 0,
            "Likely Fraudulent": 0
        }
        
        for pred in all_predictions:
            lvl = pred.get("risk_level")
            if lvl in risk_counts:
                risk_counts[lvl] += 1
                
        # Prepare chart data for frontend
        account_distribution = [
            {"name": "Genuine", "value": risk_counts["Likely Genuine"]},
            {"name": "Fraudulent", "value": risk_counts["Likely Fraudulent"] + risk_counts["Uncertain / Suspicious"]}
        ]
        
        return jsonify({
            "total": total_analyzed,
            "risk_counts": risk_counts,
            "distribution": account_distribution
        })
    except Exception as e:
        print("❌ Analytics fetch failed:", e)
        return jsonify({"error": str(e)}), 500

# -----------------------------
# Report Download API
# -----------------------------
@app.route("/download_report", methods=["POST"])
def download_report():
    data = request.json
    
    # Generate PDF
    pdf_buffer = generate_pdf_report(data)
    
    return send_file(
        pdf_buffer,
        as_attachment=True,
        download_name="fraud_detection_report.pdf",
        mimetype="application/pdf"
    )

# -----------------------------
if __name__ == "__main__":
    port = int(os.environ.get("PORT", 7860))
    print(f"🔥 Starting Flask backend on port {port} 🔥")
    app.run(debug=False, host="0.0.0.0", port=port)
