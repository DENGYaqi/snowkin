import Phaser from 'phaser'
import {egg,drawPet,icon,pixels,cream,gold,ink,red,mint,type Pose} from './pixels.ts'
import {type Life,stage,nap,path} from './life.ts'
export const fx={pose:'idle' as Pose,until:0,food:-1,start:0,quiet:false,trigger(pose:Pose,ms=1800,food=-1){
 fx.pose=pose;fx.start=performance.now();fx.until=fx.start+ms;fx.food=food
}}
export const body={x:120,y:300,w:80,h:80}
export const game={id:-1,time:0,score:0,x:120,y:285,px:60,py:285,safe:0,hide:0,stars:[] as {x:number,y:number,s:number}[],running:false}
export const hiding=[[25,232],[207,227],[34,155],[177,327]]
export function begin(id:number){
 Object.assign(game,{id,time:0,score:0,x:120,y:285,px:58,py:282,safe:0,hide:Math.floor(Math.random()*4),stars:[],running:false})
}
const pins=Array.from({length:78},()=>[Math.random()*240,Math.random()*150,Math.random()*15+4])
function at(c:CanvasRenderingContext2D,x:number,y:number,scale:number,draw:()=>void){
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(scale,scale);draw();c.restore()
}
export function item(c:CanvasRenderingContext2D,id:number,x:number,y:number,s=1){at(c,x-12*s,y-12*s,s,()=>icon(c,id))}
function play(c:CanvasRenderingContext2D,p:Life,t:number,dt:number,end:()=>void){
 const g=game
 if(!g.running)return
 g.time+=dt;g.safe=Math.max(0,g.safe-dt)
 const {b,o,box,spark,line}=pixels(c)
 if(g.id===0){
  const dx=g.x-g.px,dy=g.y-g.py,d=Math.hypot(dx,dy)
  if(g.safe<=0&&d<17){
   g.score++;g.safe=.55;g.x=g.px>120?34:206;g.y=205+Math.random()*100
  }else if(d>0){
   const stride=[Math.sin(g.time*4)>.7?30:116,100+Math.cos(g.time*6)*35,94,88,120,98,110,65][p.id]
   const speed=Math.min(1,stride*dt/d)
   g.px+=dx*speed;g.py+=dy*speed
  }
  item(c,11,g.x,g.y,1.25)
 }else if(g.id===1){
  g.px=g.x;g.py=324
  if(g.time<23&&(!g.stars.length||g.stars.at(-1)!.y>167))g.stars.push({x:22+Math.random()*196,y:102,s:92+Math.random()*40})
  for(const star of g.stars){
   star.y+=dt*star.s
   spark(star.x,star.y-11,2,gold);item(c,6,star.x,star.y,1.25)
   if(star.y>=277&&star.y<=312&&Math.abs(star.x-g.x)<26){star.y=500;g.score++;g.safe=.35}
  }
  g.stars=g.stars.filter(a=>a.y<355)
  box(g.x-23,285,47,13,'#d27738');box(g.x-25,283,51,5,gold)
  for(let i=-20;i<=20;i+=8)b(g.x+i,290,3,5,cream)
 }else{
  const [x,y]=hiding[g.hide],shift=fx.quiet?0:Math.round(Math.sin(t/230)*2)
  at(c,x-16,y-27+shift,.5,()=>drawPet(c,p.id,stage(p),p.rare))
  box(x-21,y-6,43,21,g.hide===3?'#ae5633':'#994340');b(x-19,y-4,39,3,gold)
  if(g.time>9||g.score>2)spark(x,y-29,4)
  return
 }
 const s=g.id===0?.85:.72
 const lift=g.id===0?(p.id===6?Math.sin(t/150)*12:p.id===1?5:-Math.abs(Math.sin(t/150))*4):0
 at(c,g.px-32*s,g.py-46*s+lift,s,()=>drawPet(c,p.id,stage(p),p.rare,g.safe?'jump':'walk',t/100,p.gift))
 if(g.id===0&&p.id===1)line(g.px-15,g.py+12,g.px+16,g.py+12,2,'#aadeff')
 if(g.safe>0)o(g.px,g.py-55,3,3,gold)
 if((g.id===0&&g.score>=3)||g.time>=(g.id===0?40:25))end()
}
function furniture(c:CanvasRenderingContext2D,id:number){
 const {b,o,box,line,star,oval}=pixels(c)
 switch(id){
 case 0:line(2,4,13,22,5,ink);line(3,4,13,22,3,red);box(12,20,20,5,gold);line(10,28,25,17,2,ink);line(14,17,27,28,2,ink);break
 case 1:box(0,10,34,20,'#d8884c');box(1,7,32,8,'#ffc67a');b(15,8,5,21,'#e7a162');o(16,23,7,7,ink);break
 case 2:line(16,8,11,30,2,ink);o(16,9,16,7,red);oval(16,9,6,6,cream);break
 case 3:o(17,19,16,12,'#9cccff');o(17,22,7,9,blueNight);star(14,10);break
 case 4:case 5:box(2,9,31,21,id===5?red:mint);for(let j=3;j<32;j+=10)box(j,4,8,11,gold);box(13,18,9,12,ink);break
 case 6:for(let j=0;j<4;j++)star(6+j*8,10+6*(j%2));break
 case 7:item(c,29,16,15,1.5)
 }
}
const blueNight='#1b2149'
let ratio=1

export function boot(p:Life,end:()=>void,hud:()=>void,paused:()=>boolean){
 const el=document.getElementById('world')!
 const resize=()=>{ratio=Math.min(1.08,Math.max(.8,el.offsetWidth*400/240/el.offsetHeight))}
 resize();window.addEventListener('resize',resize)
 class Cabin extends Phaser.Scene {
  layer!:Phaser.Textures.CanvasTexture
  tick=0
  create(){
   this.layer=this.textures.createCanvas('life',240,400)!
   this.add.image(0,0,'life').setOrigin(0)
  }
  update(_time:number,delta:number){
   const now=performance.now(),t=fx.quiet?0:now,dt=Math.min(.06,delta/1000),c=this.layer.context
   const {b,oval,heart,spark,line,box}=pixels(c)
   c.imageSmoothingEnabled=false;c.clearRect(0,0,240,400)
   const playing=game.id>=0
   if(!fx.quiet)for(const [x,y,r] of pins){
    const h=30+(y+r*t/1500)%148
    if((x-120)**2/10600+(h-116)**2/8200>1||h>165&&(x<55||x>184))continue
    const X=x+Math.cos(y+t/2300)*4
    c.globalAlpha=.3+r/35;b(X,h,r>16?2:1,r>16?2:1,cream);c.globalAlpha=1
   }
   if(!p.light){b(0,0,240,400,'#101333a3')}
   if(p.phase===4){
    if(p.festival)for(let j=0;j<7;j++)spark(20+(j*9)%24,136+j*6,1+Math.round(Math.sin(j+t*.003)),j%2?gold:cream)
    p.room.forEach((v,i)=>item(c,20+v,[68,158,177][i],[177,176,237][i],1.12))
    if(p.gift!==0||stage(p)===0)item(c,10+p.gift,193,285,1.3)
    if(stage(p)===2)at(c,16,259,1.27,()=>furniture(c,p.id))
    for(let j=0;j<Math.min(3,p.logs.length);j++){
     const x=57+j*20
     box(x,207,18,23,cream);b(x+2,209,14,15,['#6c829d','#94baa4','#d08373'][j]);heart(x+9,216,j%2?red:gold);b(x+6,206,6,2,'#d0a66b')
    }
    if(p.visitor>=0&&!playing)at(c,164,119+Math.round(Math.sin(t*.003)),.85,()=>drawPet(c,p.visitor,0,0,'idle',t/110))
    if(p.items.length)item(c,44+p.items.at(-1)!,29,315)
    if(p.counts[0]>1&&p.counts[0]%3===0){oval(185,318,14,4,cream);item(c,p.firstFood,185,313,.7)}
    if(p.gift===2||p.light){const g=c.createRadialGradient(210,165,2,210,165,36);g.addColorStop(0,'#fff1a678');g.addColorStop(1,'#ffc96600');c.fillStyle=g;c.fillRect(170,128,70,80)}
   }
   if(playing){
    if(!paused())play(c,p,t,dt,end)
    if(this.tick++%6===0)hud()
    return
   }
   const active=now<fx.until,elapsed=now-fx.start,frame=Math.floor(t/115)%8
   const motion=Math.sin(t*.004),burst=active&&fx.pose==='hatch'
   if(p.phase<3){
    oval(120,300,66,10,'#6121338a');oval(120,296,55,9,'#712236')
    const glow=c.createRadialGradient(120,235,4,120,235,90)
    glow.addColorStop(0,'#ffde7fb2');glow.addColorStop(1,'#ffe68700');c.fillStyle=glow;c.fillRect(28,145,184,175)
    const kick=active&&!fx.quiet?Math.sin(elapsed/36)*Math.max(0,1-elapsed/620):0
    c.save();c.translate(120,298-55*ratio+Math.round(motion*2));c.rotate(kick*.16+Math.sin(t*.0025)*.022);c.scale(1.69,1.6*ratio);c.translate(-40,-40);egg(c,p.taps.length,p.warm,t);c.restore()
    return
   }
   const l=stage(p),sleep=nap(p),free=p.phase===4&&!sleep&&!active&&!paused()
   const cycle=(t*[1,.89,.73,1.12,1.15,.62][p.trait])%35000,walk=free&&cycle>19000&&cycle<31000
   const progress=(cycle-19000)/12000
   const x=sleep?41:walk?120+Math.sin(progress*Math.PI*2)*56:120
   let pose:Pose=sleep?'sleep':active?fx.pose:walk?'walk':cycle>13000&&cycle<16200?'trick':'idle'
   const scale=p.phase===3?1.91:sleep?1.13:pose==='hug'?2.2:1.55+l*.20
   let y=sleep?251:p.phase===3?297:303
   if(!fx.quiet){
    if(p.id===6)y+=Math.sin(t*.002)*6-6
    if(walk)y-=Math.abs(Math.sin(t*.014))*(p.id===7?1:p.id===1?2:5)
    if(pose==='jump')y-=Math.abs(Math.sin(elapsed*.008))*16
    if(pose==='pet'&&p.trait===0)y+=5
    if(pose==='pet'&&p.trait===5)y+=7
    if(pose==='trick'&&p.id===6)y-=Math.abs(motion)*10
   }
   const shift=fx.quiet?0:pose==='pet'?[0,20,12,-6,0,0][p.trait]*Math.sin(Math.min(1,elapsed/1400)*Math.PI):0
   const X=x+shift
   Object.assign(body,{x:X,y,w:47*scale,h:50*scale*ratio})
   oval(X,sleep?251:p.phase===3?297:303,Math.round(scale*20),6,'#58223a99')
   if(p.id===6||p.rare===2){const g=c.createRadialGradient(X,y-34,1,X,y-34,74);g.addColorStop(0,'#a1faffad');g.addColorStop(1,'#afccff00');c.fillStyle=g;c.fillRect(X-74,y-108,148,148)}
   const u=burst&&!fx.quiet?Math.min(1,elapsed/1250):1
   if(burst&&u<.48){
    at(c,60,180,1.5,()=>egg(c,3,95,t))
    const i=p.id
    if(i===0){for(const k of [-1,1]){line(120+k*12,205,120+k*16,172,5,ink);line(120+k*16,190,120+k*25,179,4,gold)}}
    if(i===1)line(110,201,128,186,3,ink)
    if(i===2)item(c,32,120,188,1.7)
    if(i===3)item(c,10,158,208+elapsed/9,1.36)
    if(i===4)line(100,234,171,231,3,cream)
    if(i===5)oval(160,224,8,6,red)
    if(i===6)for(let j=0;j<6;j++)spark(75+j*18,185+j%3*10,5)
    if(i===7)item(c,29,126,194,1.25)
   }else{
    c.save()
    const k=(u-.48)/.52,h=Math.sin(k*Math.PI)
    c.translate(X+(p.id===1?35*h:p.id===7?-26*(1-k):0),y-29*scale*ratio-(p.id===7?0:30)*h)
    if(p.id===1&&h>0)c.rotate((k-1)*Math.PI*2)
    if(walk&&p.id===1)c.rotate(Math.cos(progress*Math.PI*2)*.19)
    if(pose==='pet'&&p.trait===4&&!fx.quiet)c.rotate(Math.sin(Math.min(1,elapsed/1500)*Math.PI)*1.3)
    c.scale(scale,scale*ratio);c.translate(-32,-30)
    drawPet(c,p.id,l,p.rare,pose,pose==='idle'&&t%3900>3730?99:frame,p.gift,path(p));c.restore()
    if(burst&&u<1)for(let j=0;j<18;j++)b(120+Math.cos(j*3)*90*k,231+Math.sin(j*3)*86*k+30*k,5,4,j%2?cream:gold)
   }
   if(p.blanket&&sleep){box(15,232,55,22,red);b(16,234,53,5,cream);for(let j=0;j<4;j++)spark(22+j*13,245,3)}
   if(pose==='eat'&&elapsed<1500){
    const k=Math.min(1,elapsed/900)
    item(c,fx.food,X+(1-k)*42,y-20-k*17,1.45-elapsed/1400)
    if(p.id===4&&k>.5)item(c,fx.food,X+33,y-10,.72)
    if(k===1)for(let j=0;j<5;j++)b(X+Math.sin(j*3)*15,y-24+((elapsed*.052+j*17)%23),2,2,cream)
   }
   if(pose==='letter'){
    const hide=fx.quiet?1:Math.min(1,elapsed/2100),u=Math.sin(Math.PI*hide)
    if(hide<1){
     const dx=X+60*hide,dy=y-44+37*hide-13*u
     box(dx-15,dy-10,31,21,cream);line(dx-13,dy-8,dx,dy+1,1,'#935437')
     line(dx+13,dy-8,dx,dy+1,1,'#935437');heart(dx,dy,red)
    }
   }
   if(pose==='trick'&&p.id===5){item(c,21,X+45,y-16+Math.round(motion*4),1.38)}
   if(pose==='trick'&&p.id===7){item(c,17,X+30,y-35+Math.round(motion*3),1.22)}
   if(pose==='trick'&&p.id===6){for(let j=0;j<3;j++)spark(X+Math.sin(t/500+j*2)*50,y-28+Math.cos(t/500+j*2)*45,3,'#fff493')}
   if((pose==='pet'||pose==='hug'||pose==='jump')&&!fx.quiet)for(let j=0;j<4;j++)heart(X+Math.sin(j*3+1)*40,y-65-(elapsed*.04+j*15)%48,j%2?red:cream)
  }
 }
 return new Phaser.Game({parent:'world',type:Phaser.CANVAS,transparent:true,width:240,height:400,scene:Cabin,pixelArt:true,roundPixels:true,banner:false,audio:{noAudio:true},input:{keyboard:false,mouse:false,touch:false},fps:{target:60}})
}
