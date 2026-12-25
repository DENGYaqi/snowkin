import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {pets} from '../src/stories.ts'
const browser=await chromium.launch({channel:'msedge',headless:true})
try{
 const ctx=await browser.newContext({serviceWorkers:'block',viewport:{width:375,height:812},hasTouch:true,isMobile:true})
 const tab=await ctx.newPage()
 const base='http://127.0.0.1:'+(Number(process.env.SNOWKIN_PORT)||4768)+'/'
 const errors=[]
 tab.setDefaultTimeout(4500)
 tab.on('pageerror',e=>errors.push(e.message))
 const tap=async key=>tab.locator('[data-do="'+key+'"]').first().tap()
 await tab.goto(base+'cards.html')
 const links=await tab.locator('#gallery a').evaluateAll(a=>a.map(el=>el.href))
 assert.equal(links.length,8)
 for(const [i,url] of links.entries()){
  await tab.goto(url)
  await tab.waitForSelector('#egg')
  await tab.tap('#knock');await tab.waitForTimeout(230)
  if(i===0){await tab.reload();await tab.waitForSelector('#knock');assert.match(await tab.locator('#knock').innerText(),/再敲/)}
  await tab.tap('#knock');await tab.waitForTimeout(230);await tab.tap('#knock')
  await tab.locator('#egg').hover();await tab.mouse.down();await tab.mouse.move(135,450,{steps:12});await tab.waitForTimeout(2350);await tab.mouse.up()
  await tab.waitForSelector('.headline');assert.ok((await tab.locator('.headline').innerText()).includes(pets[i][0]))
  await tab.waitForTimeout(1450)
  await tap('meet');await tap('name');await tap('gift:'+i%3)
  await tab.fill('#name',pets[i][4]);await tab.fill('#owner','雪梨')
  await tap('sign');assert.equal(await tab.locator('#printed').evaluate(e=>e.naturalWidth),1080)
  await tap('home');await tap('event');await tap('pick:1');await tap('close')
  await tab.reload();await tab.waitForSelector('.name');assert.equal(await tab.locator('.name').innerText(),pets[i][4])
  console.log(pets[i][0]+' 通过')
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
