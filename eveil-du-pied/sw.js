// Ancienne adresse de l'appli Éveil du pied : ce script efface l'ancienne copie hors ligne,
// se retire, et renvoie vers la nouvelle adresse ../eveil/
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>{e.waitUntil((async()=>{
  for(const k of await caches.keys()){if(/^eveil-v\d+$/.test(k))await caches.delete(k)}
  await self.registration.unregister();
  for(const c of await self.clients.matchAll({type:"window"})){try{c.navigate(c.url)}catch(err){}}
})())});
