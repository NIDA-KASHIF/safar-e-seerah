const C='seerah-v4';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(['./','three.min.js','manifest.webmanifest','icon-192.png'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x.startsWith('seerah-')).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// page: network first; everything else (voice, 3D library, fonts): cache first
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
 const put=x=>{if(x.status===200){const y=x.clone();e.waitUntil(caches.open(C).then(c=>c.put(r.url,y)))}return x};
 if(r.mode==='navigate'){e.respondWith(fetch(r).then(x=>{const y=x.clone();e.waitUntil(caches.open(C).then(c=>c.put('./',y)));return x}).catch(()=>caches.match('./')));return}
 const own=r.url.startsWith(self.registration.scope);if(!own&&!/fonts\.(googleapis|gstatic)\.com/.test(r.url))return;
 const full=caches.match(r.url).then(h=>h||fetch(own?new Request(r.url):r).then(put)),g=r.headers.get('range');
 // Safari plays sound only from a partial answer
 e.respondWith(!g?full:full.then(async x=>{if(x.status!==200)return x;const b=await x.arrayBuffer(),m=/bytes=(\d+)-(\d*)/.exec(g);if(!m)return new Response(b,{headers:x.headers});const a=+m[1],z=m[2]?Math.min(+m[2],b.byteLength-1):b.byteLength-1;return new Response(b.slice(a,z+1),{status:206,headers:{'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Content-Range':`bytes ${a}-${z}/${b.byteLength}`,'Content-Length':String(z-a+1)}})}))});
