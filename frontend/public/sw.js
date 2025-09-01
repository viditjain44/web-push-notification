self.addEventListener("push", (event) => {
  const data = event.data ? event.data.json() : {};
  const title = data.title || "Notification";
  const options = {
    body: data.body || "You got a new message!",
    icon: "/icon.png" // optional
  };

  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});
