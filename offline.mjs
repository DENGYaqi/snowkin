import {readdirSync,readFileSync,writeFileSync} from 'node:fs'
const html=['index','cards'].map(n=>readFileSync('dist/'+n+'.html','utf8')).join('')
const files=readdirSync('dist',{recursive:true,withFileTypes:true})
 .filter(d=>d.isFile()&&d.name!=='sw.js'&&(d.parentPath==='dist'||html.includes(d.name))).map(d=>'/'+(d.parentPath==='dist'?'':'assets/')+d.name)
writeFileSync('dist/sw.js',`
const cacheId='snowkin-'+${Date.now()},files=${JSON.stringify(files)}
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(cacheId)
 await c.addAll(files.map(x=>new Request(x,{cache:'reload'})))
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('snowkin-')&&key!==cacheId)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url),key=u.pathname==='/'?'/index.html':u.pathname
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
})`)
