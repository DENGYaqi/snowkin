import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {seed,adopt,advance,day,interact} from '../src/life.ts'
import {pack} from '../src/vault.ts'
import {mkdirSync} from 'node:fs'
mkdirSync('试玩截图',{recursive:true})
const url='http://127.0.0.1:'+(Number(process.env.SNOWKIN_PORT)||4768)+'/'
const browser=await chromium.launch({channel:'msedge',headless:true})
try{
const ctx=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true})
const page=await ctx.newPage()
page.setDefaultTimeout(7000)
const errors=[]
page.on('pageerror',e=>{errors.push(e);console.log(e)})
const tap=async id=>page.locator('[data-do="'+id+'"]').first().tap()
const snap=async name=>{await page.waitForTimeout(330);await page.screenshot({path:'试玩截图/'+name+'.png'})}
await page.goto(url)
await page.waitForSelector('#egg')
await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
await snap('12-小屏')
await page.goto(url+'cards.html')
await page.waitForSelector('#gallery a')
assert.equal(await page.locator('#gallery a').count(),8)
await page.setViewportSize({width:1240,height:960})
await snap('13-八张礼物卡')
await page.locator('#address').fill('https://example.org/')
await page.waitForSelector('#both:visible')
await page.setViewportSize({width:390,height:844})
await page.goto(url+'?card=wish314')
await page.waitForSelector('#egg')
await ctx.setOffline(true);await page.reload()
await page.waitForSelector('#egg')
for(let j=0;j<3;j++){await page.tap('#egg');await page.waitForTimeout(260)}
await page.touchscreen.tap(180,496)
for(let j=0;j<8;j++)await page.tap('#knock')
await page.waitForSelector('[data-do=meet]');await page.waitForTimeout(1600)
await tap('meet');await tap('name');await tap('gift:2');await tap('sign');await tap('home')
await page.locator('.bar [data-do=pat]').tap()
await tap('feed');await tap('meal:0')
await tap('decor');await tap('festival');await page.waitForSelector('#home.cozy')
await page.reload();await page.waitForSelector('.name')
assert.equal(await page.locator('.name').innerText(),'小满')
await page.waitForSelector('#home.cozy');await snap('14-日常小屋')
await tap('profile')
assert.match(await page.locator('.content').innerText(),/亲密度\s+4 /)
await tap('close')
await tap('play');await tap('start:1')
await page.touchscreen.tap(50,510)
await page.waitForSelector('[data-do=home]',{timeout:48000})
await tap('home')
console.log('小屏、触摸、已缓存后断网刷新、重开、星星游戏通过')
await ctx.setOffline(false)
const now=Date.now(),p=seed('year');p.name='绒球';adopt(p,now-366*day);advance(p,now);p.history=[]
const second=await ctx.newPage()
const confirm=async (data,card)=>{await page.evaluate(async ({data,card})=>new Promise(resolve=>{
 const s=indexedDB.open('snowkin-1',1)
 s.onsuccess=()=>{const t=s.result.transaction('cards','readwrite')
 t.objectStore('cards').put(data,card);t.oncomplete=()=>{s.result.close();resolve()}}
}),{data,card})}
await confirm(['broken',pack(p)],p.card)
await page.goto(url+'?card=year');await page.waitForSelector('.name')
assert.equal(await page.locator('.name').innerText(),'绒球')
await tap('book');await tap('book:3')
for(const i of [1,2,3]){await tap('cert:'+i);await snap('纪念证-'+i);await tap('book:3')}
await tap('close')
await second.goto(url+'?card=year');await second.waitForSelector('.name')
await page.waitForTimeout(200);await page.locator('.bar [data-do=pat]').tap();await page.waitForSelector('.warning')
assert.match(await page.locator('.warning').innerText(),/另一页/)
assert.equal(errors.length,0)
console.log('损坏回退、长期纪念证、跨标签页冲突拦截通过')
}finally{await browser.close()}
