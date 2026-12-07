const C='ms-rem';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(clients.claim().then(chk)));
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(x){}e.waitUntil(self.registration.showNotification(d.title||'MySchool',{body:d.body||'Kembali ke MySchool dan kerjakan tugasmu.',icon:'/icon-192.png',badge:'/icon-192.png',vibrate:[400,150,400,150,400],requireInteraction:true,silent:false,lang:'id',data:{url:'/'}}))});
async function chk(){try{const c=await caches.open(C),r=await c.match('/rem.json');if(!r)return;const d=await r.json(),n=Date.now();let ch=false;
 for(const x of d.list){if(!x.done&&x.t<=n){await self.registration.showNotification(x.title,{body:x.body,tag:x.id,icon:'/icon-192.png',badge:'/icon-192.png',vibrate:[400,150,400,150,400,150,400,150,400],requireInteraction:true,renotify:true,silent:false,lang:'id',data:{url:'/'}});
  if(x.rep){const st=(x.rep=='daily'?1:7)*864e5;while(x.t<=n)x.t+=st}else x.done=true;ch=true}}
 if(ch)await c.put('/rem.json',new Response(JSON.stringify(d)))}catch(e){}}
self.addEventListener('periodicsync',e=>{if(e.tag=='ms-rem')e.waitUntil(chk())});
self.addEventListener('message',e=>{if(e.data=='chk')e.waitUntil(chk())});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{for(const w of l)if('focus' in w)return w.focus();return clients.openWindow('/')}))});
