const CACHE_NAME = 'project-saiyan-stage43-profile-settings-enter';
const APP_SHELL = ["./", "./index.html", "./app.css", "./app.js", "./manifest.json", "./icons/icon-192.png", "./icons/icon-512.png", "./images/celebrations/male_quest.gif", "./images/celebrations/female_quest.gif", "./images/celebrations/male_powerup.gif", "./images/celebrations/female_powerup.gif"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith("project-saiyan-") && key !== CACHE_NAME).map(key => caches.delete(key))))
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const coreFiles = ["./", "./index.html", "./app.js", "./app.css", "./manifest.json", "./sw.js"];
  const isCore = coreFiles.some(path => new URL(path, self.location.href).pathname === url.pathname);
  if (isCore) {
    event.respondWith(fetch(request).then(response => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
      }
      return response;
    }).catch(() => caches.match(request).then(cached => cached || caches.match("./index.html"))));
    return;
  }
  event.respondWith(
    caches.match(request).then(cached => cached || fetch(request).then(response => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
      }
      return response;
    }).catch(() => caches.match("./index.html")))
  );
});
