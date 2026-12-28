
const cacheId='snowkin-'+1798439516167,files=["/snowkin/cozy.webp","/snowkin/cozyday.webp","/snowkin/cues.mp3","/snowkin/day.webp","/snowkin/fire.mp3","/snowkin/FONT-LICENSE.txt","/snowkin/index.html","/snowkin/pixel.woff2","/snowkin/room.webp","/snowkin/star.svg","/snowkin/town.webp","/snowkin/winter.mp3","/snowkin/assets/index-B8zVEE6p.js","/snowkin/assets/index-WjznqGp1.css"]
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(cacheId)
 await c.addAll(files.map(x=>new Request(x,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('snowkin-')&&key!==cacheId)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url),key=u.pathname==='/snowkin/'?'/snowkin/index.html':u.pathname
 if(e.request.method!=='GET'||u.origin!==self.location.origin||!files.includes(key))return
 e.respondWith((async()=>{
  const cache=await caches.open(cacheId),item=await cache.match(key)
  if(!item)return fetch(e.request)
  const range=e.request.headers.get('range')
  if(range&&key.endsWith('.mp3')){
   const b=await item.blob(),parts=range.slice(6).split('-')
   const a=Number(parts[0]),z=Math.min(b.size-1,Number(parts[1]||b.size-1))
   if(a>=0&&a<=z)return new Response(b.slice(a,z+1),{status:206,headers:{'Content-Type':'audio/mpeg','Content-Range':'bytes '+a+'-'+z+'/'+b.size,'Content-Length':String(z-a+1)}})
  }
  return item
 })())
})