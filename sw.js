const version='bcp-reader-v7'
const files=['./','index.html','style.css','app.js','book.pdf','vendor/pdf.min.mjs','vendor/pdf.worker.min.mjs','icon.svg','hills.svg','manifest.webmanifest','icon192.png','icon512.png']
self.addEventListener('install',event=>event.waitUntil(
 caches.open(version).then(cache=>cache.addAll(files.map(path=>new Request(path,{cache:'reload'})))).then(()=>self.skipWaiting())
))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys()){
  if(key.startsWith('bcp-reader-')&&key!==version)await caches.delete(key)
 }
 await clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const request=event.request
 if(request.method!=='GET'||request.cache==='reload')return
 event.respondWith((async()=>{
  const cache=await caches.open(version)
  const hit=await cache.match(request,{ignoreVary:true})
  return hit||fetch(request)
 })())
})
