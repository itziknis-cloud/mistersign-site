/* MisterSign offline cache. Bump VERSION on every release. */
const VERSION='ms-v15';
const SHELL=['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png',
'i18n/en.js','i18n/ar.js','i18n/ru.js','i18n/es.js','i18n/fr.js','i18n/de.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
const ok=u.origin===location.origin||/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);if(!ok)return;
e.respondWith(caches.open(VERSION).then(async c=>{const hit=await c.match(r,{ignoreSearch:u.origin===location.origin});
const net=fetch(r).then(res=>{if(res.ok||res.type==='opaque')c.put(r,res.clone());return res}).catch(()=>hit);
return hit||net}))});
