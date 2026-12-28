import {seed,dna,hash,type Life} from './life.ts'
export const cardOK=(s:string)=>/^[a-zA-Z0-9_-]{1,64}$/.test(s)
export function pack(p:Life){
 const data=JSON.stringify(p)
 return JSON.stringify({snow:1,data,check:hash(data)})
}
export function unpack(text:string,card?:string):Life{
 const fail=()=>{throw Error('搬家箱有损坏或版本不兼容，原存档未改动。')}
 if(text.length>1500000)fail()
 const b=JSON.parse(text)
 if(b.snow!==1||typeof b.data!=='string'||hash(b.data)!==b.check)fail()
 const p:Life=JSON.parse(b.data)
 const inRange=(n:number,max:number,min=0)=>Number.isInteger(n)&&n>=min&&n<=max
 const array=(a:number[],n:number,max:number,min=0)=>Array.isArray(a)&&a.length<=n&&a.every(x=>inRange(x,max,min))
 if(!p||p.version!==1||!cardOK(p.card)||card&&card!==p.card)fail()
 for(const [k,v] of Object.entries(seed(p.card))){
  const value=p[k as keyof Life]
  if(typeof v!==typeof value||value==null||Array.isArray(value)!==Array.isArray(v))fail()
  if(typeof value==='number'&&(!Number.isFinite(value)||value>9e14))fail()
  if(typeof value==='string'&&value.length>400)fail()
 }
 for(const [k,v] of Object.entries(dna(p.card)))if(p[k as keyof Life]!==v)fail()
 if(!inRange(p.phase,4)||!inRange(p.gift,2)||!inRange(p.visitor,7,-1)||!inRange(p.rev,1e10)||
    !inRange(p.firstFood,9,-1)||!inRange(p.warm,100)||!inRange(p.stars,1e10)||
    ![p.joy,p.food,p.bond].every(n=>n>=0&&n<=100)||[p.born,p.age,p.sleep,p.last,p.pending].some(n=>n<0)||
    p.name.length>24||p.place.length>36||p.owner.length>24||p.phase===4&&(!p.name.trim()||!p.born))fail()
 for(const [a,len] of [[p.meals,10],[p.counts,4],[p.today,4],[p.plays,3]] as const)
  if(a.length!==len||!array(a,len,1e10,a===p.today?-1:0))fail()
 if(!array(p.queue,2,47)||!array(p.items,32,31)||!array(p.taps,3,9e14)||!array(p.room,3,23)||
    !array(p.unlocked,24,23)||!array(p.met,8,7)||!array(p.art,8,7)||!array(p.history,12,78,70))fail()
 if(p.logs.length>240||p.logs.some(l=>!l||!inRange(l.level,2)||!inRange(l.date,9e14)||!inRange(l.kind,90,-1)||typeof l.title!=='string'||typeof l.line!=='string'||l.title.length>80||l.line.length>600))fail()
 if([...p.seen,...p.recent].some(l=>typeof l!=='string'||l.length>600))fail()
 for(const [k,v] of Object.entries(p.choices))if(!inRange(+k,47)||!inRange(v,2))fail()
 return p
}
let db:IDBDatabase|undefined
let rev=-1,failed=false
// Keep the latest command while its IndexedDB transaction is in flight.
const journal=(card:string)=>'snowkin:pending:'+card
function forget(key:string,text:string){
 try{if(localStorage.getItem(journal(key))===text)localStorage.removeItem(journal(key))}catch{}
}
// Publish the connection only after the entire read succeeds. A late open
// must never attach a temporary game to the player's real save.
function readCard(card:string){
 return new Promise<{connection:IDBDatabase,list:string[]}>((resolve,reject)=>{
  let done=false,connection:IDBDatabase|undefined,tx:IDBTransaction|undefined
  function fail(){
   if(done)return
   done=true;clearTimeout(timer)
   try{tx?.abort()}catch{}
   connection?.close()
   reject(Error('无法读取本地存档'))
  }
  const timer=setTimeout(fail,5000)
  try{
   const req=indexedDB.open('snowkin-1',1)
   req.onupgradeneeded=()=>{
    if(done){req.transaction?.abort();return}
    req.result.createObjectStore('cards')
   }
   req.onerror=req.onblocked=fail
   req.onsuccess=()=>{
    const conn=req.result
    if(done){conn.close();return}
    connection=conn
    try{
     tx=conn.transaction('cards','readwrite')
     const o=tx.objectStore('cards')
     o.put(1,'@test');o.delete('@test')
     const r=o.get(card)
     tx.onabort=fail
     tx.oncomplete=()=>{
      if(done)return
      done=true;clearTimeout(timer)
      resolve({connection:conn,list:r.result??[]})
     }
    }catch{fail()}
   }
  }catch{fail()}
 })
}
export async function open(card:string) {
 const {connection,list}=await readCard(card)
 db=connection
 const valid:Life[]=[]
 for(const t of list)try{valid.push(unpack(t,card))}catch{}
 rev=valid[0]?.rev??-1
 const repaired=valid.length>0&&pack(valid[0])!==list[0]
 try{
  const text=localStorage.getItem(journal(card))
  if(text){
   const draft=unpack(text,card)
   if(draft.rev>rev)valid.unshift({...draft,rev:rev+1})
   else forget(card,text)
  }
 }catch{}
 failed=list.length>0&&!valid.length
 return {valid:valid.slice(0,3),repaired,damaged:failed}
}
export function write(p:Life,onerror:(s:string)=>void) {
 if(failed||!db)return
 const expected=rev,key=p.card
 p.rev=++rev
 const text=pack(p)
 try{
  const cached=localStorage.getItem(journal(key))
  if(!cached||unpack(cached,key).rev<=expected)localStorage.setItem(journal(key),text)
 }catch{}
 try{
  const tx=db.transaction('cards','readwrite'),o=tx.objectStore('cards'),read=o.get(key)
  let conflict=false
  read.onsuccess=()=>{
   const valid=(read.result??[]).filter((s:string)=>{try{unpack(s,key);return true}catch{return false}})
   if((valid.length?unpack(valid[0]).rev:-1)!==expected){conflict=true;tx.abort();return}
   o.put([text,...valid.slice(0,2)],key)
  }
  tx.oncomplete=()=>forget(key,text)
  tx.onabort=()=>{if(conflict)forget(key,text);if(!failed)onerror(conflict?'另一页已更新进度。请先导出，再刷新此页。':'保存失败，请先导出搬家箱。');failed=true}
 }catch{failed=true;onerror('无法保存，请先导出搬家箱。')}
}
export function transfer(p:Life,ok:()=>void,fail:(s:string)=>void){
 if(!db)return fail('本地存储不可用，请换到普通浏览器再导入。')
 const tx=db.transaction('cards','readwrite'),o=tx.objectStore('cards'),r=o.get(p.card)
 r.onsuccess=()=>{
  const old=(r.result??[]).filter((s:string)=>{try{unpack(s,p.card);return true}catch{return false}})
  p.rev=old.length?unpack(old[0]).rev+1:0
  o.put([pack(p),...old.slice(0,2)],p.card)
 }
 tx.oncomplete=()=>{try{localStorage.removeItem(journal(p.card))}catch{};ok()};tx.onabort=()=>fail('导入失败，已保留原存档。')
}
