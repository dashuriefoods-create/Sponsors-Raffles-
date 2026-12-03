const C='raffle-v4';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','manifest.webmanifest','icon.svg'])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith('/api/'))return;e.respondWith(fetch(r).then(x=>{const cp=x.clone();caches.open(C).then(c=>c.put(r,cp));return x}).catch(()=>caches.match(r)))});
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(_){d={title:'Free Raffle',body:e.data?e.data.text():''}}
 e.waitUntil(self.registration.showNotification(d.title||'Free Raffle',{body:d.body||'',icon:'icon.svg',badge:'icon.svg',data:{url:d.url||'/'},tag:'raffle',renotify:true}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=new URL(e.notification.data.url||'/',self.location.origin).href;
 e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{for(const c of l){if(c.url.startsWith(self.location.origin)&&'focus' in c){return c.focus().then(w=>{try{return w.navigate(u)}catch(_){return w}}).catch(()=>clients.openWindow(u))}}return clients.openWindow(u)}))});
