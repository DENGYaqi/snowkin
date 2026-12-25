import QRCode from 'qrcode'
import {egg,pixels,sprite} from './pixels.ts'
import {pets} from './stories.ts'
import {cardOK} from './vault.ts'
const $=(id:string)=>document.getElementById(id)!
const cards=['wish314','wish300','wish86','wish234','wish95','wish358','wish185','wish88']
$('gallery').innerHTML=pets.map((a,i)=>`<a href="/?card=${cards[i]}"><img src="${sprite(i,1)}" alt="">${a[0]}<small>${a[2]}</small></a>`).join('')
const random='snow-'+Array.from(crypto.getRandomValues(new Uint8Array(8))).map(v=>v.toString(16).padStart(2,'0')).join('')
;($('random') as HTMLAnchorElement).href='/?card='+random
const code=$('code') as HTMLInputElement,url=$('address') as HTMLInputElement
code.value=random
$('serial').textContent='随机卡号 '+random+' · 领养后请收藏打开的网址'
const canvases=[...document.querySelectorAll('canvas')]
function base(i:number){
 const c=canvases[i].getContext('2d')!
 c.setTransform(3,0,0,3,0,0);c.imageSmoothingEnabled=false
 const {b,box,star,spark}=pixels(c)
 b(0,0,360,240,'#983644');box(5,5,350,230,i?'#fff1d7':'#19204a','#f4ae64')
 for(const x of [18,342])for(const y of [18,222])star(x,y)
 if(!i)for(let j=0;j<42;j++)spark(13+j*41%334,13+j*89%210,1,'#b08068')
 return {c,line:(s:string,x:number,y:number,n:number)=>{c.fillStyle=i?'#61343a':'#ffecb2';c.textAlign='center';c.font=n+'px winter, sans-serif';c.fillText(s,x,y,325)}}
}
async function draw(){
 const {c,line}=base(0)
 line('圣 诞 失 物 招 领 处',180,35,16)
 c.save();c.translate(120,36);c.scale(1.5,1.5);egg(c,0,0,0);c.restore()
 line('捡到一只电子生命',180,187,26);line('它还没有名字。从今天起，就拜托你啦。',180,215,13)
 const back=base(1)
 back.line('电子生命认领凭证',180,40,22)
 back.line('用微信或浏览器扫码，轻轻敲一敲蛋壳。',180,191,14)
 back.line('请留好这张卡，记得偶尔回来看看它。',180,214,12)
 try{
  const site=new URL(url.value.trim())
  if(!cardOK(code.value)||site.protocol!=='https:'||site.username||site.password||site.pathname!=='/'||site.host==='localhost'||site.hostname.startsWith('127.'))throw Error()
  site.search='?card='+code.value;site.hash=''
  const qr=await QRCode.toCanvas(site.href,{errorCorrectionLevel:'M',width:396,margin:4})
  back.c.drawImage(qr,114,45,132,132)
  $('hint').textContent='请先用实际手机试扫并核验地址。'+site.href
  $('back').hidden=$('both').hidden=false
 }catch{
  back.line('等待填写可访问的网址',180,117,15)
  $('hint').textContent='卡号可用字母、数字、短横线和下划线。'
  $('back').hidden=$('both').hidden=true
 }
}
document.fonts.load('20px winter').finally(draw)
for(const e of [code,url])e.addEventListener('input',draw)
for(const [i,name] of ['front','back'].entries())$(name).onclick=()=>{const a=document.createElement('a');a.download='电子生命卡片'+(i?'背面':'正面')+'.png';a.href=canvases[i].toDataURL();a.click()}
$('both').onclick=()=>window.print()
