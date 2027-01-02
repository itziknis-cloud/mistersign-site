/* MisterSign offline cache. Bump VERSION on every release, together with APP_VERSION in index.html. */
const VERSION='ms-v46';
const SHELL=['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png',
'i18n/en.js','i18n/ar.js','i18n/ru.js','i18n/es.js','i18n/fr.js','i18n/de.js'];
const WAIT=4000; // on a slow connection, show the saved copy after this long
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// Pages and scripts (translations, libraries): the network first, so a new release shows on the first visit. The saved copy is for offline, errors and slow connections.
async function fresh(e,r){const c=await caches.open(VERSION),hit=await c.match(r,{ignoreSearch:true});
const net=fetch(r,{cache:'no-cache'}).then(async res=>{if(res.ok)await c.put(r.url.split(/[?#]/)[0],res.clone()).catch(()=>{});return res});
e.waitUntil(net.catch(()=>{}));if(!hit)return net;
return Promise.race([net.then(res=>res.status>=500?hit:res,()=>hit),new Promise(ok=>setTimeout(ok,WAIT,hit))])}
// Icons and fonts: the saved copy first, refreshed in the background.
async function saved(e,r,own){const c=await caches.open(VERSION),hit=await c.match(r,{ignoreSearch:own});
const net=fetch(r).then(async res=>{if(res.ok||res.type==='opaque')await c.put(r,res.clone()).catch(()=>{});return res});
e.waitUntil(net.catch(()=>{}));return hit||net}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url),own=u.origin===location.origin;
if(!own&&!/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))return;if(own&&u.pathname.endsWith('/sw.js'))return;
e.respondWith(own&&(r.mode==='navigate'||u.pathname.endsWith('.js'))?fresh(e,r):saved(e,r,own))});
