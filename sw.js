const CACHE='iqra-v11';
self.addEventListener('install',e=>{ self.skipWaiting(); });
self.addEventListener('activate',e=>{ e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET') return;
  e.respondWith(
    caches.match(req).then(hit=>{
      const net=fetch(req).then(res=>{
        if(res && res.status===200 && new URL(req.url).origin===location.origin){
          const copy=res.clone(); caches.open(CACHE).then(c=>c.put(req,copy));
        }
        return res;
      }).catch(()=>hit);
      return hit || net;
    })
  );
});
