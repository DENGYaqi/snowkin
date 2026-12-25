import {type Life,badge,path,stage} from './life.ts'
import {pets,rarity,moods,talents,gifts} from './stories.ts'
import {drawPet,icon,pixels,ink,red,cream} from './pixels.ts'
export const titles=['电子生命领养证','人类领养证','满月纪念证','周年纪念证']
export const date=(x:number)=>new Date(x).toLocaleDateString('zh-CN')
export function print(p:Life,doc:number,photo?:Life['logs'][number]) {
 const cv=document.createElement('canvas');cv.width=1080;cv.height=1440
 const c=cv.getContext('2d')!;c.scale(3,3);c.imageSmoothingEnabled=false
 const {b,box,star,heart,oval,spark}=pixels(c)
 const foreground=doc===1?'#315c59':'#923a35',isPic=!!photo
 function text(s:string,y:number,size=15,color=ink,x=180,max=284,pixel=false){
  c.fillStyle=color;c.textAlign='center';c.font=(pixel?'':'bold ')+size+'px '+(pixel?'winter,':'')+'"Microsoft YaHei",sans-serif';c.fillText(s,x,y,max)
 }
 function paragraph(s:string,y:number,size=14){
  let row='',lines=[]
  c.font='bold '+size+'px "Microsoft YaHei",sans-serif'
  for(const ch of s){if(c.measureText(row+ch).width>276){lines.push(row);row=''}row+=ch}
  lines.push(row)
  lines.slice(0,6).forEach((l,i)=>text(l,y+i*(size+6),size))
 }
 b(0,0,360,480,foreground);box(7,7,346,466,'#fff2d4','#efbf76');box(13,13,334,454,'#ffeecb',foreground)
 for(let x=22;x<340;x+=8){b(x,18,4,1,foreground);b(x,462,4,1,foreground)}
 for(const x of [34,326])for(const y of [32,448])star(x,y)
 text('✦  圣 诞 失 物 招 领 处  ✦',45,12,foreground,180,265,true)
 text(photo?.title??titles[doc],85,30,foreground,180,277,true)
 text((isPic?'MEMORY  /  ':['ADOPTION  /  ','MY HUMAN  /  ','ONE MONTH  /  ','ONE YEAR  /  '][doc])+badge(p),105,10,'#9e6655')
 const art=photo&&photo.kind>=60&&photo.kind<68
 const kind=photo?.kind??-1
 const visitor=kind>=80&&kind<88?kind-80:kind===2?7:-1
 const sky=['#303464','#376981','#735184','#954a55','#3b6c65','#314270']
 box(40,121,280,132,art?'#fffaf0':photo?sky[Math.abs(kind)%6]:doc%2?'#28526a':'#243455',foreground)
 for(let j=0;j<29;j++)spark(51+(j*37)%258,128+j*17%99,j%3+1,j%2?'#f7b954':cream)
 if(art){
  const f=['#f88667','#608fbc','#de4548','#7c98ae','#67ad71','#edbd66','#485784','#ab75bf'][photo.kind-60]
  oval(179,179,32,34,f);oval(179,181,28,29,cream);heart(165,181);heart(193,181)
  for(let i=0;i<25;i++)b(167+i,191+Math.round(Math.sin(i/24*Math.PI)*7),2,3,f)
  star(70,182);star(290,190)
 }else{
  b(41,224,278,28,'#cef0ec')
  if(photo){
   for(let i=0;i<6;i++){
    const x=52+i*45,h=14+(i*19+kind*9)%46
    b(x,223-h,33,h+1,'#243053')
    for(let j=0;j<4;j++)b(x+4+j%2*15,225-h+Math.floor(j/2)*10,6,6,j%2?'#f9c575':'#536992')
   }
   if(kind%2===0){oval(269,152,15,15,cream);oval(274,148,12,12,sky[Math.abs(kind)%6])}
   if(kind===6||kind===21||kind===23)for(let i=0;i<3;i++)star(78+i*40,161-i*12)
  }
  const x=visitor>=0?124:180,sc=visitor>=0?1.56:1.88
  oval(x,232,48,6,'#94bbd0')
  c.save();c.translate(x-32*sc,232-59*sc);c.scale(sc,sc)
  drawPet(c,p.id,photo?.level??(doc===0?0:stage(p)),p.rare,
   kind===56?'sleep':kind===53?'eat':kind===54?'pet':kind===55?'jump':doc===1?'hug':photo?(['jump','idle','trick','wow','pet'] as const)[Math.abs(kind)%5]:'idle',0,p.gift,doc===0&&!photo?-1:path(p));c.restore()
  if(visitor>=0){
   oval(238,232,47,6,'#94bbd0');c.save();c.translate(190,143);c.scale(1.52,1.52);drawPet(c,visitor,1,0,'pet');c.restore()
  }
  c.save();c.translate(visitor>=0?166:242,200);c.scale(1.3,1.3)
  icon(c,visitor>=0?8:kind===53?p.firstFood:kind===55?11:kind===56?16:kind>=0&&kind<48?20+kind%24:10+p.gift);c.restore()
 }
 if(photo)paragraph(photo.line,282,13)
 else if(doc===0){
  text(p.name,282,22,foreground)
  text([pets[p.id][0],moods[p.trait],rarity[p.rare]].join('   ·   '),307,15)
  text('天赋  /  '+talents[p.skill][0],331,13)
  text('初遇在'+p.place+'   ·   礼物是'+gifts[p.gift],354,13)
  text('从今天起，世界上多了一只记得你的小生命。',378,12,foreground)
 }else{
  const msg=doc===1?'我在'+p.place+'附近捡到一名人类。经观察，这名人类'+p.memo+'。经慎重考虑，决定长期领养。以后你也有家了。':p.logs.find(x=>x.kind===doc+73)?.line??pets[p.id][8]
  paragraph(msg,278,msg.length>90?11:13)
 }
 text(photo?date(photo.date):date(doc===0?p.born:p.logs.find(x=>x.kind===[50,72,75,76][doc])?.date??p.last),417,12,foreground,100,125)
 text(doc===1?'领养人  '+p.name:'领养人  '+(p.owner||'你'),417,13,foreground,221,104)
 c.save();c.translate(284,394);c.scale(1.65,1.65);icon(c,14);c.restore()
 text('SNOWKIN     •     '+p.name+'   &   '+(p.owner||'你'),448,11,foreground)
 return cv
}
