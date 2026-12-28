// Éveil du pied — hors ligne. La page est toujours redemandée au réseau (copie gardée en secours si le réseau ou le site ne répond pas) ;
// les sons et icônes viennent de la copie gardée. Changer CACHE à chaque modification des sons ou icônes.
const CACHE="pied-v1";
const FILES=["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png", "v00.mp3", "v03.mp3", "v04.mp3", "v05.mp3", "v06.mp3", "v07.mp3", "v08.mp3", "v09.mp3", "v10.mp3", "v11.mp3", "v12.mp3", "v13.mp3", "v14.mp3", "v15.mp3", "v16.mp3", "v17.mp3", "v18.mp3", "v19.mp3"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:"reload"})))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("pied-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  const u=new URL(e.request.url);
  if(u.origin!==location.origin)return;
  const page=e.request.mode==="navigate"||u.pathname.endsWith("/")||u.pathname.endsWith("/index.html");
  if(page){e.respondWith(fetch(u.pathname.endsWith("/")?u.pathname:u.pathname,{cache:"no-store"}).then(n=>{if(n.ok){const c=n.clone();caches.open(CACHE).then(x=>x.put("index.html",c));return n}return caches.match("index.html").then(r=>r||n)}).catch(()=>caches.match("index.html")));return}
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)));
});
