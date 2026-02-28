// Service Worker for Web Push Notifications + PWA Offline Support
// Forest Smart Service Platform v2.0

const CACHE_VERSION = "v2";
const STATIC_CACHE = `forest-static-${CACHE_VERSION}`;
const DYNAMIC_CACHE = `forest-dynamic-${CACHE_VERSION}`;
const OFFLINE_URL = "/";

// Static assets to pre-cache on install
const PRECACHE_ASSETS = [
  "/",
  "/favicon.ico",
  "/icon-192.png",
  "/manifest.json",
];

// URL patterns that should use cache-first strategy (static assets)
const CACHE_FIRST_PATTERNS = [
  /\.(?:js|css|woff2?|ttf|eot|svg|png|jpg|jpeg|gif|ico|webp)$/,
  /^https:\/\/fonts\.googleapis\.com/,
  /^https:\/\/fonts\.gstatic\.com/,
  /^https:\/\/cdn\.jsdelivr\.net/,
];

// URL patterns to skip caching entirely
const NO_CACHE_PATTERNS = [
  /\/api\//,
  /\/trpc\//,
  /\/oauth\//,
  /sockjs-node/,
  /hot-update/,
  /__vite/,
  /\/@vite/,
  /\/@fs/,
  /chrome-extension/,
];

// ─── Install: Pre-cache static assets ───
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => {
      return cache.addAll(PRECACHE_ASSETS).catch((err) => {
        console.warn("[SW] Pre-cache failed for some assets:", err);
      });
    })
  );
  self.skipWaiting();
});

// ─── Activate: Clean old caches ───
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => {
            return (
              name !== STATIC_CACHE &&
              name !== DYNAMIC_CACHE
            );
          })
          .map((name) => caches.delete(name))
      );
    }).then(() => self.clients.claim())
  );
});

// ─── Fetch: Smart caching strategies ───
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== "GET") return;

  // Skip no-cache patterns (API, tRPC, OAuth, HMR)
  if (NO_CACHE_PATTERNS.some((pattern) => pattern.test(request.url))) return;

  // Strategy 1: Cache-first for static assets (JS, CSS, fonts, images)
  if (CACHE_FIRST_PATTERNS.some((pattern) => pattern.test(request.url))) {
    event.respondWith(cacheFirst(request));
    return;
  }

  // Strategy 2: Network-first for navigation (HTML pages)
  if (request.mode === "navigate" || request.headers.get("accept")?.includes("text/html")) {
    event.respondWith(networkFirstNavigation(request));
    return;
  }

  // Strategy 3: Stale-while-revalidate for everything else
  event.respondWith(staleWhileRevalidate(request));
});

// ─── Cache-first: Return cached version, fallback to network ───
async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;

  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(STATIC_CACHE);
      cache.put(request, response.clone());
    }
    return response;
  } catch (err) {
    // Return a basic offline response for assets
    return new Response("", { status: 503, statusText: "Offline" });
  }
}

// ─── Network-first for navigation: Try network, fallback to cache ───
async function networkFirstNavigation(request) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(DYNAMIC_CACHE);
      cache.put(request, response.clone());
    }
    return response;
  } catch (err) {
    // Offline: serve cached page or fallback to root
    const cached = await caches.match(request);
    if (cached) return cached;
    return caches.match(OFFLINE_URL) || new Response(
      offlineHTML(),
      { headers: { "Content-Type": "text/html; charset=utf-8" } }
    );
  }
}

// ─── Stale-while-revalidate: Return cache immediately, update in background ───
async function staleWhileRevalidate(request) {
  const cache = await caches.open(DYNAMIC_CACHE);
  const cached = await cache.match(request);

  const fetchPromise = fetch(request)
    .then((response) => {
      if (response.ok) {
        cache.put(request, response.clone());
      }
      return response;
    })
    .catch(() => cached);

  return cached || fetchPromise;
}

// ─── Offline fallback HTML ───
function offlineHTML() {
  return `<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>ออฟไลน์ - กรมป่าไม้</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Sarabun', sans-serif; background: #f0fdf4; display: flex; align-items: center; justify-content: center; min-height: 100vh; padding: 1rem; }
    .container { text-align: center; max-width: 400px; }
    .icon { font-size: 4rem; margin-bottom: 1rem; }
    h1 { color: #166534; font-size: 1.5rem; margin-bottom: 0.5rem; }
    p { color: #6b7280; margin-bottom: 1.5rem; line-height: 1.6; }
    .btn { display: inline-block; padding: 0.75rem 2rem; background: #16a34a; color: white; border: none; border-radius: 0.5rem; font-size: 1rem; cursor: pointer; text-decoration: none; }
    .btn:hover { background: #15803d; }
    .info { margin-top: 2rem; padding: 1rem; background: #fff; border-radius: 0.5rem; border: 1px solid #e5e7eb; }
    .info p { font-size: 0.875rem; margin-bottom: 0.5rem; }
  </style>
</head>
<body>
  <div class="container">
    <div class="icon">📡</div>
    <h1>ไม่มีการเชื่อมต่ออินเทอร์เน็ต</h1>
    <p>ขณะนี้คุณอยู่ในโหมดออฟไลน์ คุณยังสามารถดูแบบร่างที่บันทึกไว้ได้</p>
    <button class="btn" onclick="location.reload()">ลองใหม่อีกครั้ง</button>
    <div class="info">
      <p>💡 <strong>เคล็ดลับ:</strong></p>
      <p>แบบฟอร์มที่คุณกรอกค้างไว้จะถูกบันทึกอัตโนมัติ และจะส่งไปยังเซิร์ฟเวอร์เมื่อกลับมาออนไลน์</p>
    </div>
  </div>
</body>
</html>`;
}

// ─── Push Notification Handling ───
self.addEventListener("push", (event) => {
  if (!event.data) return;

  try {
    const data = event.data.json();
    const options = {
      body: data.body || "",
      icon: data.icon || "/favicon.ico",
      badge: data.badge || "/favicon.ico",
      tag: data.tag || "default",
      data: data.data || {},
      vibrate: [200, 100, 200],
      actions: [
        { action: "open", title: "เปิดดู" },
        { action: "close", title: "ปิด" },
      ],
      requireInteraction: false,
    };

    event.waitUntil(
      self.registration.showNotification(data.title || "กรมป่าไม้", options)
    );
  } catch (error) {
    console.error("Push event error:", error);
  }
});

// ─── Notification Click Handling ───
self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  if (event.action === "close") return;

  const url = event.notification.data?.url || "/";

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if (client.url.includes(self.location.origin) && "focus" in client) {
          client.navigate(url);
          return client.focus();
        }
      }
      return self.clients.openWindow(url);
    })
  );
});

// ─── Background Sync (for pending form submissions) ───
self.addEventListener("sync", (event) => {
  if (event.tag === "sync-pending-submissions") {
    event.waitUntil(syncPendingForms());
  }
});

async function syncPendingForms() {
  // Notify all clients to trigger sync
  const clients = await self.clients.matchAll({ type: "window" });
  for (const client of clients) {
    client.postMessage({ type: "SYNC_PENDING_SUBMISSIONS" });
  }

  // Show push notification for sync completion
  try {
    const permission = await self.registration.pushManager.permissionState({ userVisibleOnly: true });
    if (permission === "granted") {
      await self.registration.showNotification("กรมป่าไม้ - ซิงค์ข้อมูล", {
        body: "กำลังซิงค์คำขอที่บันทึกไว้ขณะออฟไลน์...",
        icon: "/icon-192.png",
        badge: "/icon-192.png",
        tag: "sync-progress",
        data: { url: "/saved-drafts", type: "sync" },
        silent: false,
      });
    }
  } catch (e) {
    // Notification permission not available, skip silently
  }
}

// ─── Message Handling (from main thread) ───
self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
  if (event.data?.type === "CLEAR_CACHE") {
    caches.keys().then((names) => {
      names.forEach((name) => caches.delete(name));
    });
  }
  // Handle sync result notification from main thread
  if (event.data?.type === "SYNC_RESULT") {
    const { success, failed, total } = event.data;
    const title = success > 0 ? "ซิงค์สำเร็จ" : "ซิงค์ล้มเหลว";
    const body = success > 0
      ? `ส่งคำขอสำเร็จ ${success}/${total} รายการ${failed > 0 ? ` (ล้มเหลว ${failed})` : ""}`
      : `ไม่สามารถส่งคำขอได้ ${total} รายการ กรุณาลองใหม่ภายหลัง`;
    self.registration.showNotification(`กรมป่าไม้ - ${title}`, {
      body,
      icon: "/icon-192.png",
      badge: "/icon-192.png",
      tag: "sync-result",
      data: { url: "/saved-drafts", type: "sync-result" },
      actions: [
        { action: "view", title: "ดูรายการ" },
        { action: "close", title: "ปิด" },
      ],
    }).catch(() => {});
  }
});
