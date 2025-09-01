import os
import json
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from pywebpush import webpush, WebPushException
from dotenv import load_dotenv

# Load env file
load_dotenv()

# Read keys from .env
VAPID_PRIVATE_KEY = os.getenv("VAPID_PRIVATE_KEY")
VAPID_PUBLIC_KEY = os.getenv("VAPID_PUBLIC_KEY")
VAPID_EMAIL = os.getenv("VAPID_EMAIL")

if not VAPID_PRIVATE_KEY or not VAPID_PUBLIC_KEY or not VAPID_EMAIL:
    raise ValueError("VAPID keys or email not set in .env file!")

app = FastAPI()

# CORS allow React (change if frontend is hosted somewhere else)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # frontend ka URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Store subscriptions (in-memory for demo)
subscriptions = []

@app.get("/")
def home():
    return {"message": "FastAPI backend running!"}

@app.post("/subscribe")
async def subscribe(request: Request):
    subscription = await request.json()
    subscriptions.append(subscription)
    return {"message": "Subscription stored."}

@app.post("/send_notification")
async def send_notification(request: Request):
    body = await request.json()
    message = body.get("message", "Hello from FastAPI!")

    for sub in subscriptions:
        try:
            webpush(
                subscription_info=sub,
                data=json.dumps({"title": "FastAPI Push", "body": message}),
                vapid_private_key=VAPID_PRIVATE_KEY,
                vapid_claims={"sub": VAPID_EMAIL},
            )
        except WebPushException as ex:
            print("Web push failed:", repr(ex))

    return {"message": "Notification sent!"}
