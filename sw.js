const CACHE='iqra-v18';
self.addEventListener('install',e=>{ self.skipWaiting(); });
self.addEventListener('activate',e=>{ e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET') return;
  if(new URL(req.url).origin!==location.origin) return;
  // الصفحة نفسها: نجيبها من الشبكة الأول عشان التحديثات توصل
  if(req.mode==='navigate' || req.destination==='document'){
    e.respondWith(
      fetch(req).then(function(res){
        if(res && res.status===200){ const copy=res.clone(); caches.open(CACHE).then(function(c){ c.put(req,copy); }); }
        return res;
      }).catch(function(){ return caches.match(req); })
    );
    return;
  }
  e.respondWith(
    caches.match(req).then(function(hit){
      if(hit) return hit;
      return fetch(req).then(function(res){
        if(res && res.status===200){ const copy=res.clone(); caches.open(CACHE).then(function(c){ c.put(req,copy); }); }
        return res;
      });
    })
  );
});
