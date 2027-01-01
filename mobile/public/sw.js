const CACHE='openinvest-v9';
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['/offline.html','/icon-192.png?v=9','/icon-512.png?v=9','/icon-maskable-512.png?v=9'])));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('openinvest-')&&k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim();});
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith('/api')||/^(?:\/login|\/signin-with-chatgpt|\/signout-with-chatgpt|\/callback)(?:\/|$)/.test(u.pathname)||u.searchParams.get('tab')==='portfolio')return;
 if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(()=>caches.match('/offline.html')));return;}
 if(u.pathname.startsWith('/_next/static/')||u.pathname.endsWith('.png')||u.pathname.startsWith('/news/'))e.respondWith(caches.match(e.request).then(c=>c||fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(cache=>cache.put(e.request,copy));}return r;})));
});
