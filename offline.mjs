import {readdirSync,readFileSync,writeFileSync} from 'node:fs'
const pages=process.argv[2]==='pages',dir=pages?'dist-pages':'dist',base=pages?'/snowkin/':'/'
const html=(pages?['index']:['index','cards']).map(n=>readFileSync(dir+'/'+n+'.html','utf8')).join('')
const files=readdirSync(dir,{recursive:true,withFileTypes:true})
 .filter(d=>d.isFile()&&!d.name.startsWith('.')&&d.name!=='sw.js'&&(d.parentPath===dir||html.includes(d.name))).map(d=>base+(d.parentPath===dir?'':'assets/')+d.name)
if(pages)writeFileSync(dir+'/.nojekyll','')
writeFileSync(dir+'/sw.js',`
const cacheId='snowkin-'+${Date.now()},files=${JSON.stringify(files)}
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
 const u=new URL(e.request.url),key=u.pathname==='${base}'?'${base}index.html':u.pathname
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
