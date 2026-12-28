// L'ancien jeu agricole gardait une copie hors ligne à cette adresse : ce script l'efface et se retire.
// La page d'accueil renvoie ensuite vers l'appli Éveil du pied (eveil/).
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>{e.waitUntil((async()=>{
  for(const k of await caches.keys()){if(k.startsWith("jeu-gestion-agricole-"))await caches.delete(k)}
  await self.registration.unregister();
  for(const c of await self.clients.matchAll({type:"window"})){try{c.navigate(c.url)}catch(err){}}
})())});
