import {chromium} from 'playwright-core'
import {mkdirSync,writeFileSync} from 'node:fs'
import {seed,adopt,advance,day,interact,decide} from '../src/life.ts'
import {pack} from '../src/vault.ts'
import {pets} from '../src/stories.ts'
import assert from 'node:assert/strict'
mkdirSync('试玩截图',{recursive:true})
const cards=['wish314','wish300','wish86','wish234','wish95','wish358','wish185','wish88']
const base='http://127.0.0.1:'+(Number(process.env.SNOWKIN_PORT)||4768)+'/'
const browser=await chromium.launch({channel:'msedge',headless:true})
try{
const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,serviceWorkers:'block'})
page.setDefaultTimeout(3200)
const errors=[]
page.on('pageerror',e=>{console.log(e);errors.push(e.message)})
page.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,130))})
const act=async k=>page.locator('[data-do="'+k+'"]').first().click()
const pause=ms=>page.waitForTimeout(ms)
const snap=async name=>{await pause(260);await page.screenshot({path:'试玩截图/'+name+'.png'})}
await page.goto(base);await page.waitForSelector('#egg');await page.evaluate(()=>document.fonts.ready);await snap('01-初遇')
await page.setViewportSize({width:1366,height:768});await snap('00-桌面')
await page.setViewportSize({width:390,height:844})
for(let j=0;j<3;j++){await act('egg');await pause(230)}
await page.locator('#knock').hover();await page.mouse.down();await pause(2400);await page.mouse.up();await pause(1400)
await snap('02-破壳')
await act('meet');await snap('03-新伙伴')
await act('name');await act('sign');await snap('04-领养证')
await act('home');await snap('05-小屋')
await act('feed');await snap('06-食物');await act('meal:1')
await act('pat');await act('sleep');await snap('07-晚安')
await act('sleep');await act('event');await act('pick:0');await act('close')
await act('play');await act('start:2');await snap('08-找一找')
for(let j=1;j<=4;j++)await page.keyboard.press(String(j))
await act('home')
await act('play');await act('start:0');await pause(5100)
if(await page.locator('[data-do="quit"]').count())await act('quit');else await act('home')
await act('play');await act('start:1');await pause(900);await snap('09-接星星');await act('quit')
await act('book');await act('book:1');await snap('10-图鉴')
await act('close');await page.reload();await page.waitForSelector('.name');assert.equal(await page.locator('.name').innerText(),'饭团')
await act('settings');await act('restore')
let d=page.waitForEvent('download');await act('export');let file=await (await d).path()
await page.locator('#file').setInputFiles(file);await page.waitForSelector('[data-do=apply]')
await Promise.all([page.waitForURL(base+'?card=wish300'), act('apply')])
await page.waitForSelector('.name')
assert.equal(await page.locator('.name').innerText(),'饭团')
console.log('通过初遇、领养、照料、事件、小游戏入口、重复扫描、备份和恢复')
for(let j=0;j<cards.length;j++){
 const p=seed(cards[j]),now=Date.now();p.name=pets[j][4];adopt(p,now-8*day)
 for(let i=0;i<=8;i++){advance(p,now-(8-i)*day);for(const e of [...p.queue])decide(p,e,j%2);for(let k=0;k<4;k++)interact(p,k)}
 p.sleep=0;p.light=true;p.blanket=false;p.history=j===1?[72]:[];p.visitor=(j+1)%8
 const value=pack(p)
 await page.evaluate(async ({card,value})=>{
  // Replace both parts of this test card so a pending save can't shadow the fixture.
  localStorage.removeItem('snowkin:pending:'+card)
  await new Promise(resolve=>{const r=indexedDB.open('snowkin-1',1);r.onsuccess=()=>{const t=r.result.transaction('cards','readwrite');t.objectStore('cards').put([value],card);t.oncomplete=()=>{r.result.close();resolve()}}})
 },{card:p.card,value})
 await page.goto(base+'?card='+cards[j]);await page.waitForSelector('.name')
 assert.match(await page.locator('.dayno').innerText(),/成年期/)
 if(j===1){await act('read');await snap('11-人类领养证');await act('book:3');await act('close')}
 await snap('成长-'+pets[j][0])
 await act('book');await act('book:1');await act('bio:'+j)
 await snap('图鉴-'+pets[j][0])
 await act('book:1');await act('close')
}
assert.equal(errors.length,0)
console.log('全部成年场景和 24 种成长图鉴已截图')
}finally{await browser.close()}
