/* Service worker: works offline after the first visit, always tries the network first for app files so updates arrive. */
const V='tj-v3.2.0';
const SHELL=['./','index.html','manifest.json','js/config.js','js/content.js','js/core.js','js/gk.js','js/learn.js','js/cloud.js','js/writing.js','js/screens.js','icons/icon-192.png','icons/icon-512.png',
 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js','https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js','https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(SHELL.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!=='tj-img').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
  if(u.hostname==='upload.wikimedia.org'){e.respondWith(caches.open('tj-img').then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(res=>{if(res.ok||res.type==='opaque')c.put(e.request,res.clone());return res}))));return}
  if(u.hostname.endsWith('googleapis.com')||u.hostname.endsWith('firebaseapp.com')||u.hostname.includes('wikipedia.org')||u.hostname.includes('wikimedia.org')||u.hostname.includes('time'))return;
  e.respondWith(fetch(e.request).then(res=>{if(res.ok&&(u.origin===location.origin||u.hostname==='www.gstatic.com')){const cl=res.clone();caches.open(V).then(c=>c.put(e.request,cl))}return res}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?caches.match('index.html'):Response.error()))))});
