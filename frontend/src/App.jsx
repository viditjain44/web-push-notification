import { useState } from "react";

// Import env variables
const VAPID_PUBLIC_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY;
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding)
    .replace(/-/g, "+")
    .replace(/_/g, "/");

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

function App() {
  const [subscribed, setSubscribed] = useState(false);

  async function subscribeToNotifications() {
    try {
      // Register service worker
      const registration = await navigator.serviceWorker.register("/sw.js");
      console.log("Service Worker registered:", registration);

      // Ask for permission
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        alert("Permission denied for notifications!");
        return;
      }

      // Subscribe to push manager
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
      });

      console.log("Subscription object:", subscription);

      // Send subscription to backend
      await fetch(`${BACKEND_URL}/subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(subscription),
      });

      setSubscribed(true);
      alert("Subscribed successfully!");
    } catch (error) {
      console.error("Error subscribing:", error);
    }
  }

  async function sendTestNotification() {
    await fetch(`${BACKEND_URL}/send_notification`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: "Hello from React + FastAPI!" }),
    });
  }

  return (
    <div style={{ textAlign: "center", marginTop: "40px" }}>
      <h1>Web Push Notifications Demo</h1>
      {!subscribed ? (
        <button onClick={subscribeToNotifications}>
          Subscribe to Notifications
        </button>
      ) : (
        <button onClick={sendTestNotification}>Send Test Notification</button>
      )}
    </div>
  );
}

export default App;
