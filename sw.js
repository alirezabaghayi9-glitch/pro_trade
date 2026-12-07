
"use strict";

const CACHE_NAME = "pro-trade-cache-v1";

const APP_FILES = [
  "./",
  "./index.html",
  "./manifest.json"
];

// نصب و ذخیره فایل‌های اصلی
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_FILES))
      .then(() => self.skipWaiting())
  );
});

// فعال‌سازی و پاک‌سازی نسخه‌های قدیمی
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

// مدیریت درخواست‌ها
self.addEventListener("fetch", event => {
  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // فقط درخواست‌های هم‌مبدأ
  if (url.origin !== self.location.origin) return;

  // برای صفحات HTML ابتدا شبکه، سپس نسخه ذخیره‌شده
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then(response => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then(cache => {
              cache.put("./index.html", copy);
            });
          }
          return response;
        })
        .catch(async () => {
          return await caches.match(request)
            || await caches.match("./index.html")
            || new Response("اتصال اینترنت برقرار نیست.", {
              status: 503,
              headers: { "Content-Type": "text/plain; charset=utf-8" }
            });
        })
    );
    return;
  }

  // برای فایل‌های داخلی ابتدا حافظه ذخیره‌شده
  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) return cached;

      return fetch(request).then(response => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => {
            cache.put(request, copy);
          });
        }
        return response;
      });
    })
  );
});
