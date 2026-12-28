import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {unpack} from '../src/vault.ts'

const base=process.env.SNOWKIN_BASE||'http://127.0.0.1:'+(process.env.SNOWKIN_PORT||4768)+'/'
const card='snow-startup',url=base+'?card='+card
const browser=await chromium.launch({channel:'msedge',headless:true})
try{
 const page=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,serviceWorkers:'block'})
 page.setDefaultTimeout(12000)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const script=/\/assets\/index-[^/]+\.js$/
 await page.route(script,r=>r.abort(),{times:1})
 await page.goto(url)
 await page.waitForSelector('#retry button')
 assert.match(await page.innerText('#stage'),/没有加载成功/)
 await page.tap('#retry button')
 await page.waitForSelector('#egg')
 assert.equal(page.url(),url)
 await page.tap('#knock')
 await page.waitForFunction(key=>!localStorage.getItem(key),'snowkin:pending:'+card)
 console.log('主脚本失败后重试保留原卡号，通过')

 let release
 const delay=new Promise(resolve=>{release=resolve})
 await page.route(script,async r=>{await delay;await r.continue()},{times:1})
 await page.goto(url,{waitUntil:'commit'})
 await page.waitForSelector('#retry button')
 assert.match(await page.innerText('#stage'),/有点慢/)
 release()
 await page.waitForSelector('#knock')
 assert.match(await page.innerText('#knock'),/再敲/)
 console.log('慢网络显示重试，加载完成后自动进入原进度，通过')

 await page.addInitScript(()=>{
  const mode=sessionStorage.getItem('failure')
  if(mode==='open'){
   const open=indexedDB.open.bind(indexedDB)
   indexedDB.open=(...args)=>{
    const request=open(...args),held={}
    request.onsuccess=()=>{
     held.result=request.result
     window.resume=()=>held.onsuccess()
    }
    return held
   }
  }
  if(mode==='read'){
   // Hold the completion callback after a real transaction has run.
   Object.defineProperty(IDBTransaction.prototype,'oncomplete',{set(fn){window.resume=fn}})
  }
  if(mode==='denied')indexedDB.open=()=>{throw new DOMException('denied','SecurityError')}
  Array.prototype.at=undefined
  String.prototype.replaceAll=undefined
 })
 async function reopen(mode){
  await page.evaluate(v=>sessionStorage.setItem('failure',v),mode)
  await page.reload({waitUntil:'domcontentloaded'})
 }
 for(const mode of ['open','read']){
  await reopen(mode)
  await page.waitForSelector('#trial',{timeout:7500})
  assert.ok(await page.evaluate(()=>performance.now()>=4900))
  const journal=()=>page.evaluate(k=>localStorage.getItem(k),'snowkin:pending:'+card)
  const before=await journal()
  if(before)assert.equal(unpack(before,card).phase,1)
  await page.tap('#trial')
  await page.waitForSelector('.trial')
  assert.match(await page.innerText('.trial'),/不自动保存/)
  await page.evaluate(()=>window.resume())
  for(let i=0;i<3;i++){await page.tap('#knock');await page.waitForTimeout(230)}
  for(let i=0;i<9;i++)await page.tap('#knock')
  await page.waitForSelector('.headline')
  await page.waitForTimeout(1600)
  await page.tap('.trial')
  assert.equal(await page.locator('#file').count(),0)
  await page.tap('[data-do=copy]')
  const backup=await page.inputValue('#restoreCode')
  assert.equal(unpack(backup,card).phase,3)
  assert.equal(await journal(),before)
  await reopen('')
  await page.waitForSelector('#knock')
  assert.match(await page.innerText('#knock'),/再敲/)
  await page.tap('[data-do=restore]')
  await page.fill('#restoreCode',backup)
  await page.tap('[data-do=paste]')
  await page.waitForSelector('[data-do=apply]')
  await page.getByText('保留原进度',{exact:true}).tap()
  await page.waitForSelector('#file')
  await page.reload()
  assert.match(await page.innerText('#knock'),/再敲/)
  console.log(mode+' 超时、迟到回调、临时孵化、备份预览及取消、原存档保护通过')
 }
 await reopen('denied')
 await page.waitForSelector('#trial',{timeout:3000})
 await page.evaluate(()=>sessionStorage.removeItem('failure'))
 await page.getByText('重新读取',{exact:true}).tap()
 assert.match(await page.innerText('#knock'),/再敲/)
 assert.deepEqual(errors,[])
 console.log('存储拒绝后重试通过')
}finally{await browser.close()}
