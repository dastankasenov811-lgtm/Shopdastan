// Dastan Shop — офлайн-режим. Версия кэша: меняйте при обновлении приложения.
const V="dastan-shop-v61";
const SHELL=[self.registration.scope,'index.html','kassa.html','kassa.webmanifest','icons/kassa-192.png'];
const PRE=['https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js','https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js','https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js','https://www.gstatic.com/firebasejs/10.12.2/firebase-database-compat.js'];
self.addEventListener('install',e=>{
  e.waitUntil((async()=>{
    const c=await caches.open(V);
    await Promise.all(SHELL.map(u=>c.add(u).catch(()=>{})));
    await Promise.all(PRE.map(u=>fetch(u,{mode:'cors'}).then(r=>r.ok&&c.put(u,r)).catch(()=>{})));
    self.skipWaiting();
  })());
});
self.addEventListener('activate',e=>{
  e.waitUntil((async()=>{
    for(const k of await caches.keys())if(k!==V)await caches.delete(k);
    await self.clients.claim();
  })());
});
function skip(u){return /firebaseio\.com|firebasedatabase\.app|workers\.dev|api\.cloudinary\.com|googleapis\.com\/identitytoolkit|lovable\.app/.test(u.href)&&!/\.(css|js)$/.test(u.pathname);}
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);if(!/^https?:$/.test(u.protocol)||skip(u)||u.searchParams.has('_'))return;
  if(r.mode==='navigate'){
    e.respondWith((async()=>{
      const net=fetch(r).then(async n=>{if(n.ok){const c=await caches.open(V);c.put(r,n.clone()).catch(()=>{});}return n;});
      const hit=await caches.match(r,{ignoreSearch:true});
      try{return await (hit?Promise.race([net,new Promise((_,no)=>setTimeout(no,3000))]):net);}
      catch(_){return hit||(await caches.match(self.registration.scope))||(await caches.match('index.html'))||Response.error();}
    })());return;
  }
  // остальное: сначала кэш, параллельно обновляем (stale-while-revalidate)
  e.respondWith((async()=>{
    const c=await caches.open(V),hit=await c.match(r);
    const net=fetch(r).then(n=>{if(n&&(n.ok||n.type==='opaque'))c.put(r,n.clone()).catch(()=>{});return n;}).catch(()=>null);
    return hit||(await net)||Response.error();
  })());
});
