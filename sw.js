const version='bcp-reader-v6'
const files=['./','index.html','style.css','app.js','book.pdf','vendor/pdf.min.mjs','vendor/pdf.worker.min.mjs','icon.svg','hills.svg','manifest.webmanifest','icon192.png','icon512.png']
self.addEventListener('install',event=>event.waitUntil(
 caches.open(version).then(cache=>cache.addAll(files))
))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys()){
  if(key.startsWith('bcp-reader-')&&key!==version)await caches.delete(key)
 }
 await clients.claim()
})()))
self.addEventListener('fetch',event=>{
 if(event.request.method==='GET')event.respondWith(caches.match(event.request).then(hit=>hit||fetch(event.request)))
})
