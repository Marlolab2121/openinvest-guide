const CACHE = 'openinvest-v10';
const OFFLINE = '/offline.html';
const ICONS = ['/icon-192.png?v=10', '/icon-512.png?v=10', '/icon-maskable-512.png?v=10'];
const LAUNCH_TIMEOUT = 8000;
const fallbackHTML = '<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>OpenInvest — восстановление</title><body style="background:#0b1115;color:#edf3f0;font:18px system-ui;padding:24px"><h1>OpenInvest</h1><p>Не удалось подключиться к серверу. Проверьте интернет и повторите попытку.</p><a style="color:#a7dfb0" href="/">Открыть снова</a></body></html>';

self.addEventListener('install', event => {
  // A missing icon or blocked storage must never prevent the worker installing.
  event.waitUntil((async () => {
    try {
      const cache = await caches.open(CACHE);
      await Promise.allSettled([OFFLINE, ...ICONS].map(async url => {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), LAUNCH_TIMEOUT);
        try {
          const response = await fetch(url, {cache:'reload', signal:controller.signal});
          if (response.ok && response.type !== 'opaque') await cache.put(url, response);
        } finally {clearTimeout(timer);}
      }));
    } catch {}
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    try {
      const keys = await caches.keys();
      await Promise.allSettled(keys.filter(key => key.startsWith('openinvest-') && key !== CACHE).map(key => caches.delete(key)));
    } catch {}
    await self.clients.claim();
  })());
});
async function offlineResponse() {
  try {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(OFFLINE);
    if (cached) return cached;
  } catch {}
  return new Response(fallbackHTML,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
}
async function navigate(request) {
  // Never reuse cached HTML: after a deploy, it could reference removed JS chunks.
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), LAUNCH_TIMEOUT);
    try {
      const response = await fetch(request,{signal:controller.signal,cache:'no-store'});
      if (response.status < 500 && response.status !== 408) return response;
    } finally {clearTimeout(timer);}
  } catch {}
  return offlineResponse();
}
async function staticAsset(request) {
  let cache;
  try {
    cache = await caches.open(CACHE);
    const hit = await cache.match(request);
    if (hit) return hit;
  } catch {}
  const response = await fetch(request);
  if (cache && response.ok && response.type !== 'opaque') {
    try { await cache.put(request,response.clone()); } catch {}
  }
  return response;
}
self.addEventListener('fetch', event => {
  const request = event.request, url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin ||
      /^\/(?:api|login|signin-with-chatgpt|signout-with-chatgpt|callback)(?:\/|$)/.test(url.pathname)) return;
  if (request.mode === 'navigate') {
    // Recovery utility bypasses normal navigation intercept.
    if (url.pathname === '/recovery.html') return;
    if (url.pathname === '/' || url.pathname === OFFLINE) event.respondWith(navigate(request));
    return;
  }
  // Scope offline caching to known public assets only. Account/API responses never enter Cache Storage.
  if (url.pathname.startsWith('/_next/static/') ||
      /^\/(?:icon-192|icon-512|icon-maskable-512|apple-touch-icon(?:-precomposed)?)\.png$/.test(url.pathname) ||
      url.pathname.startsWith('/news/')) event.respondWith(staticAsset(request));
});
