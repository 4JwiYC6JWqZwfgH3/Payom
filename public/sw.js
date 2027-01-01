self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { title: "Новое сообщение", body: "Вам отправили сообщение в Payom" };
  }
  event.waitUntil(
    self.registration.showNotification(data.title || "Payom", {
      body: data.body || "Новое сообщение",
      icon: "/favicon.ico",
      badge: "/favicon.ico",
      data: { url: data.url || "/" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
      if (clients.length) {
        clients[0].focus();
        clients[0].navigate(event.notification.data.url || "/");
      } else {
        self.clients.openWindow(event.notification.data.url || "/");
      }
    }),
  );
});
