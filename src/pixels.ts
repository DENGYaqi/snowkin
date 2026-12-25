// Integer scan lines keep the same outlines on the stage, in the album and on paper.
export const ink='#42243a',cream='#fff4ce',white='#fffdf1',pink='#ff9184',red='#dd3947',gold='#ffb532',mint='#3fb494',blue='#4e80bb'
export function pixels(c:CanvasRenderingContext2D) {
 const b=(x:number,y:number,w:number,h:number,f:string)=>{c.fillStyle=f;c.fillRect(Math.round(x),Math.round(y),w,h)}
 const oval=(x:number,y:number,w:number,h:number,f:string)=>{
  for(let i=-h;i<=h;i++){const v=Math.round(w*Math.sqrt(1-(i/(h+.35))**2));b(x-v,y+i,v*2+1,1,f)}
 }
 const o=(x:number,y:number,w:number,h:number,f:string,s=ink)=>{oval(x,y,w,h,s);oval(x,y,w-1,h-1,f)}
 const line=(x:number,y:number,X:number,Y:number,w:number,f:string)=>{
  const n=Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y),1))
  for(let i=0;i<=n;i++)b(x+(X-x)*i/n,y+(Y-y)*i/n,w,w,f)
 }
 function box(x:number,y:number,w:number,h:number,f:string,s=ink){
  b(x+1,y,w-2,h,s);b(x,y+1,w,h-2,s);b(x+1,y+1,w-2,h-2,f)
 }
 const spark=(x:number,y:number,r:number,f=cream)=>{b(x-r,y,2*r+1,1,f);b(x,y-r,1,r*2+1,f);if(r>2)b(x-1,y-1,3,3,f)}
 const star=(x:number,y:number,f=gold)=>{
  ;[1,3,3,11,9,7,7,9,4,2].forEach((w,i)=>{if(i<8)b(x-(w>>1),y-5+i,w,1,f);else for(const k of [-1,1])b(x+k*(i-5)-(w>>2),y-5+i,w/2,1,f)})
  b(x-2,y-2,4,1,cream);b(x-1,y-3,1,4,white)
 }
 const heart=(x:number,y:number,f=red)=>{
  b(x-3,y-3,3,2,f);b(x+1,y-3,3,2,f);b(x-4,y-2,9,3,f)
  for(let i=1;i<5;i++)b(x-4+i,y+i,9-2*i,1,f);b(x-2,y-2,2,1,white)
 }
 const bow=(x:number,y:number,f=red)=>{
  for(const k of [-1,1]){line(x,y,x+5*k,y+5,2,f);o(x+4*k,y,4,3,f);b(x+k*5-1,y-2,2,1,pink)}
  o(x,y,2,2,gold)
 }
 return {b,oval,o,line,box,spark,star,heart,bow}
}
// A shared native-size buffer prevents seams between transformed scan lines.
const sheet=document.createElement('canvas')
sheet.width=sheet.height=80
const brush=sheet.getContext('2d')!
function stamp(c:CanvasRenderingContext2D,paint:()=>void){
 brush.resetTransform();brush.clearRect(0,0,80,80);paint()
 c.imageSmoothingEnabled=false;c.drawImage(sheet,0,0)
}
export function egg(c:CanvasRenderingContext2D,n:number,warm:number,t:number) {
 if(c!==brush)return stamp(c,()=>egg(brush,n,warm,t))
 const {b,oval,o,line,box,spark,heart,bow}=pixels(c)
 // Knitted scarf, tucked into a little parcel.
 o(40,61,33,10,'#91243b');oval(40,59,31,7,red)
 const frost=n>=3&&warm<70
 const shell=frost?'#daedff':'#fff0bb'
 for(let y=0;y<=51;y++){
  const d=(y-25.5)/26,r=Math.round(22*Math.sqrt(1-d*d)*(1+.17*d))
  b(40-r,y+6,r*2+1,1,ink)
  if(y>=2&&y<50){
   b(42-r,y+6,r*2-3,1,frost?'#829bcc':'#cf7648')
   if(y<47)b(42-r,y+6,Math.max(1,r*2-6),1,frost?'#a9c9ee':'#f8bb6a')
   if(y<43)b(43-r,y+6,Math.max(1,r*2-10),1,shell)
  }
 }
 oval(34,23,9,11,frost?'#edfaff':'#fff8d9')
 oval(31,17,3,3,white);b(26,21,3,4,white);b(29,20,3,2,white)
 for(const [x,y,r] of [[49,18,2],[23,35,2],[54,40,3],[31,44,2],[39,12,1],[50,29,1],[27,28,1]])oval(x,y,r,r,frost?'#86b9dc':'#ffcb71')
 heart(40,32,'#c35134');heart(40,31,'#ff7051')
 spark(32,24,2,white);spark(52,24,2,white)
 for(let i=0;i<(100-warm)/12&&frost;i++)spark(29+(i*11)%24,17+((i*7)%23),3,white)
 if(n>0){line(41,7,38,13,2,ink);line(38,13,43,16,2,ink);line(43,16,39,21,1,ink)}
 if(n>1){line(58,26,54,29,2,ink);line(54,29,57,32,1,ink);line(57,32,50,36,1,ink)}
 if(n>=3){line(18,33,25,36,2,ink);line(25,36,23,40,2,ink);line(23,40,30,44,1,ink)}
 if(warm>40){
  o(40,32,12,6,ink)
  for(const k of [-1,1]){oval(40+k*5,32,2,3,white);b(40+k*5,32,2,2,ink)}
 }
 // Twisted ribbing and little gold tassels.
 box(9,55,62,14,'#a9233c');box(7,53,66,11,'#ec3840');b(10,54,60,2,'#ff7960')
 for(let i=0;i<10;i++){const x=11+6*i;b(x,58,3,2,i%2?gold:cream);b(x+1,57,1,4,cream);b(x+2,65,2,2,red)}
 for(const k of [-1,1]){
  o(40+22*k,53,10,6,'#c22638');oval(40+22*k,52,9,4,red);b(37+k*22,49,6,2,'#ff8060')
  line(40+k*18,49,40+k*18,55,2,cream)
 }
 box(51,57,11,17,'#bd2c3b');b(53,58,7,12,red);b(52,67,9,2,cream)
 for(let i=0;i<4;i++)b(52+i*3,73,2,3,gold)
 bow(48,56);o(47,61,4,4,gold);b(45,59,3,2,cream);b(45,63,5,1,ink)
 for(let i=0;i<5;i++)spark([10,65,72,6,55][i],[18,11,32,40,4][i],1+Math.round((1+Math.sin(t*.004+i*2))*1.4),i%2?gold:cream)
}
export type Pose='idle'|'walk'|'pet'|'eat'|'jump'|'sleep'|'trick'|'wow'|'hug'|'hatch'|'letter'
export function drawPet(c:CanvasRenderingContext2D,id:number,l:number,q:number,pose:Pose='idle',frame=0,gift=-1,route=-1) {
 if(c!==brush)return stamp(c,()=>drawPet(brush,id,l,q,pose,frame,gift,route))
 const {b,oval,o,line,box,star,spark,heart,bow}=pixels(c)
 const blink=frame===99
 if(blink)frame=0
 const s=Math.round(Math.sin(frame*Math.PI/4)*2)
 const sleep=pose==='sleep',trick=pose==='trick'||pose==='hatch',hug=pose==='hug',eat=pose==='eat'
 const happy=pose==='pet'||hug||pose==='jump',wave=happy||trick||pose==='letter',walk=pose==='walk'
 const wool=q===2?'#86efe2':cream,shade=q===2?'#8f79cc':'#c6825a'
 const body=[q===2?'#dcaaee':'#d98950',q===2?'#5065ae':'#333553',q===2?'#389eaf':'#369666','#e6f8ff',q===2?'#e78a7b':'#d88743','#ff7055',q===2?'#b793fb':'#709de5',q===2?'#acebcc':'#ffc86f'][id]
 const trim=q===2?'#563e89':['#974832','#20213c','#15635a','#8cbbdd','#97452e','#bb3142','#4c5ca5','#d7804b'][id]
 const dip=sleep?5:eat?2+Math.abs(s):pose==='pet'?2:0
 const y=32+dip+Math.round(s/2)-l*2+(id===7?2:0)
 const face=y+(id===2?3:0)
 const foot=55-l,eyes=pose==='wow'?4:3
 const spots=(x:number,Y:number)=>{b(x,Y,2,1,white);b(x+3,Y-2,1,1,cream)}
 const paw=(x:number,Y:number,r=4)=>{o(x,Y,r,4,body);b(x-1,Y-2,3,1,wool)}
 const arm=(k:number,from:number,Y:number,dx:number,dy:number)=>{
  line(from-2,Y-2,dx-2,dy-2,6,ink);line(from-1,Y-1,dx-1,dy-1,4,body);paw(dx,dy,3)
 }
 const cap=(x:number,Y:number,f:string)=>{
  box(x-9,Y-4,19,7,f);box(x-11,Y+1,23,4,trim);b(x-6,Y-3,9,1,pink);b(x-1,Y-2,3,3,gold)
 }
 // Feet and the parts behind the face
 if(id<5&&id!==3){
  for(const k of [-1,1]){const u=foot+(walk?s*k:0);o(32+k*(7+l),u,6,4,id===1?gold:trim);b(30+k*(7+l),u-2,4,2,id===1?'#ffdc72':body)}
 }
 if(id===5){
  box(12-l,14-l*3,41+l*2,30+l*3,'#c52e47');box(10-l,12-l*3,45+l*2,10,'#ff5f68');b(29,13-l*3,6,21,gold)
  bow(32+s,11-l*3);for(const k of [-1,1])for(let j=0;j<3;j++)line(30+k*11,47+j*2,30+k*(22-j*3),51+j*3+k*s,3,trim)
 }
 if(id===6){
  const h=24+s*2
  if(l>0){o(53,17+s,5,7,trim);oval(54,15+s,3,5,'#9ce4fb')}
  o(52,h,6,6,body);o(57,h+7,6,5,body);oval(50,34,5,8,body)
  for(let i=0;i<3;i++)o(13+i*6,19-i*6+s,2,2,'#bfeefa',blue)
 }
 if(id===7){
  box(29,22-l*2,26,30,'#c93842');o(42,23-l*2,13,10,'#e24346')
  box(38,20-l*2,15,5,ink);box(41,27-l,11,8,wool);line(42,28-l,46,31-l,1,red);line(50,28-l,46,31-l,1,red)
  if(trick){box(46,14-s,14,9,wool);heart(53,18-s,red)}
  o(22,46,9,10,trim);oval(22,46,7,9,body)
  o(34,53,25,6,trim);oval(32,52,23,5,body);b(22,55,25,2,wool)
 }
 if(id===0||id===1||id===4){
  o(32,46-l,12+l,10+l,trim);oval(32,45-l,11+l,9+l,body)
  if(id!==4)oval(32,48-l,8,6,wool)
  else for(let i=0;i<2;i++)o(32,46+i*5,2,2,i?mint:red)
 }
 if(id===3){o(32,47-l,17+l,12+l,trim);oval(32,46-l,16+l,11+l,white);for(const k of [-1,1])o(32,50+k*3,2,2,ink)}
 if(id===2){
  for(let j=0;j<3;j++){
   const w=22-j*4,base=54-j*12-l
   for(let i=0;i<17;i++){const r=4+Math.round((w-4)*i/16);b(32-r,base-17+i,2*r+1,2,ink);b(34-r,base-17+i,2*r-3,1,i>12?trim:body)}
   for(let x=-w+3;x<w-2;x+=7){oval(32+x,base-2,3,2,trim);b(31+x,base-5,2,2,j%2?gold:cream)}
  }
  if(l===2)for(const k of [-1,1])o(32+k*17,47,4,4,gold)
 }
 if(id===0)for(const k of [-1,1]){
  const x=32+k*11+s
  line(30+k*10,y-9,x-2,y-21-l,5,ink);line(x,y-14,x+6*k,y-19,4,ink)
  line(31+k*10,y-11,x-1,y-20-l,3,'#a55c38');line(x+1,y-13,x+6*k+1,y-18,2,gold)
  o(32+k*18,y-6,7,5,body);oval(32+k*19,y-5,4,2,pink)
 }
 if(id===1)for(const k of [-1,1]){
  for(let i=0;i<10;i++){const x=32+k*(11-i*.4),r=Math.round(i*.75);b(x-r,y-19+i,1+2*r,1,ink);if(i>2)b(x-r+2,y-19+i,2*r-3,1,i>5?pink:body)}
 }
 const x=id===7?23:32
 if(id!==2){
  const w=[17,17,0,15,16,17,21,13][id],h=id===6?16:id===7?13:14
  o(x,y,w+1,h+1,trim);oval(x,y-1,w,h-1,body)
  oval(x-3,y-5,w-6,7,body)
  if(id===1){for(const k of [-1,1])oval(32+k*6,y+2,9,10,white);oval(32,y+6,13,7,white)}
  if(id===0)oval(x,y+6,9,6,wool)
  if(id===3)oval(x-1,y-2,14,12,white)
  if(id===4){
   for(let i=-2;i<=2;i++)b(x+i*4-2,y-10+Math.abs(i)*2,5,2,cream)
   for(let i=0;i<3;i++)oval(x+12+i*2,y-9+i*3,2,2,trim)
  }
  if(id===6){
   oval(32,y+9,16,6,'#acf0fc');oval(32,y+10,10,5,cream);star(32,y+11,trick&&s>0?white:gold)
  }
  spots(x-9,y-9)
 }else{
  oval(32,face,13,8,'#6bc07b');star(32+(trick?s*2:0),10-l*2)
 }
 if(id===7){for(const k of [-1,1]){line(x+k*7,y-9,x+k*10,y-16+s,2,ink);o(x+k*10,y-16+s,2,2,body)}cap(x+s,y-12,blue)}
 if(id===3)cap(32-s,y-13,'#df4651')
 if(id===1&&l>0){b(31,y-16,3,3,body);b(34,y-18,4,3,body);bow(18,y-10,l===2?red:mint)}
 if(id===0&&l>0){for(const k of [-1,1]){o(32+k*16,y-12,3,3,gold);b(31+k*16,y-14,2,2,cream)}}
 if(id===7&&l>0){box(42,33,15,9,'#a45b48');b(44,34,11,2,gold);b(48,36,3,3,cream)}
 if(id===7&&l===2){line(53,9,53,25,2,ink);box(51,5,12,8,red);b(54,7,5,2,wool);star(22,11)}
 if(id===5&&l>0){for(const k of [-1,1]){b(31+k*18,14,3,11,gold);o(32+k*18,18,3,3,mint)}}
 if(id===5&&l===2){for(let i=0;i<4;i++)box(9+12*i,5,12,8,i%2?cream:pink);star(32,7)}
 if(id===6&&l>0){line(28,y-15,25,y-21,2,'#88f4ed');line(31,y-15,36,y-21,2,'#88f4ed');oval(25,y-21,2,2,cream);oval(36,y-21,2,2,cream)}
 if(id===6&&l===2){for(let i=0;i<3;i++)star(24+i*8,y-14-(i%2)*3);spots(46,y-6)}
 if(id===3&&l>0){o(33,y-17,4,4,wool);b(25,y-13,15,2,white)}
 if(id===3&&l===2)for(const k of [-1,1])o(32+k*15,y-2,4,6,red)
 if(id===2&&l>0){for(let j=0;j<3;j++)o(23+j*9,22-j*2,3,3,[red,gold,blue][j])}
 if(id===0&&l===2)bow(46,y-15)
 if(id===4&&l>0)star(20,y-10)
 for(const k of [-1,1]){
  const X=x+k*(id===7?5:7),Y=face
  oval(X+k*3,Y+4,3,1,id===5?'#ffb076':'#ff9789')
  if(sleep||happy||blink){
   b(X-2,Y,5,1,ink);b(X-1,Y+(happy?-1:1),3,1,ink)
  }else{
   oval(X,Y,2,eyes,ink);b(X-1,Y-2,2,2,white);b(X+1,Y+1,1,1,q===2?mint:'#af7164')
  }
 }
 if(id===0)o(x,face+3,4,3,red)
 else if(id===1){oval(x,face+3,3,eat?3:2,'#df6934');b(x-2,face+2,5,2,gold)}
 else if(id===3){line(x,face+3,x+6,face+2,2,'#fa8037');b(x,face+2,4,1,gold)}
 else if(eat||pose==='wow'){o(x,face+5,3,3,pink)}
 else {b(x-2,face+4,1,1,ink);b(x+2,face+4,1,1,ink);b(x-1,face+5,3,1,ink)}
 if((gift===0&&l>=1||id===3||l===2&&id===4)&&id!==7){
  const Y=Math.min(45,y+12)
  box(18,Y,29,5,red);box(37,Y+1,7,10,red);b(38,Y+7,5,2,cream);b(20,Y+1,19,1,pink)
 }
 if(id===0){box(28,45+s,10,9,trick?mint:cream);b(30,46+s,6,1,red);b(30,49+s,3,3,shade)}
 if(id===3&&trick){box(20,39-s,26,8,red);b(21,40-s,24,2,pink);b(36,41-s,5,13,red)}
 if(id===5)for(const k of [-1,1]){
  const Y=41+(wave?s*2-6:s)
  o(32+22*k,Y,6,6,red);o(32+25*k,Y-4,3,4,body);o(32+19*k,Y-4,2,3,pink)
 }
 if(id<5||id===6)for(const k of [-1,1]){
  let dx=32+k*(eat?5:hug?9:id===6?19:16),dy=eat?face+7:wave?35+k*s*2:46+(walk?k*s:0)
  if(trick&&id===1){dx=32+k*9;dy=face+5+k*s*2}
  if(trick&&id===2)dy-=9
  arm(k,32+k*(id===6?15:10),id===6?y+8:44,dx,dy)
  if(id===4&&k===1){box(dx-1,dy-16,4,15,'#ead99a');box(dx-4,dy-5,10,4,gold)}
  if(id===4&&l===2&&k<0){o(dx,dy,6,7,shade);star(dx,dy)}
 }
 if(id===1&&trick&&frame>2){box(11,42,42,18,'#c17b40');box(9,40,46,7,'#ffc67a');b(29,41,6,18,'#ffe5ad');heart(32,51)}
 if(id===6&&trick)for(let i=0;i<3;i++)spark(8+i*21,13+s*3,3)
 if(l===2&&id===2){for(const k of [-1,1]){o(32+17*k,47,5,6,gold);spots(32+17*k,46)}}
 if(l===2&&id===1){for(const k of [-1,1]){line(32+10*k,face+6,32+18*k,face+4,1,shade);line(32+10*k,face+7,32+18*k,face+9,1,shade)}}
 if(l===2&&id===4){box(24,45,16,6,'#955142');b(25,47,14,1,gold);heart(31,49,gold)}
 if(l===2&&route>=0){
  const X=id===7?35:46,Y=face-8
  if(route===0)star(X,Y);else if(route===1)bow(X,Y,mint);else heart(X,Y)
 }
 if(q>=1)spark(x-10,face-6,2,q===2?'#afffe4':white)
 if(q===2)for(let j=0;j<3;j++)spark(5+j*25,13+Math.abs((j*8+s)*2)%23,2,j===1?pink:'#8efbf3')
 if(hug||happy)heart(47+s,10-s)
 if(sleep){b(46,15,6,1,cream);line(51,15,46,20,1,cream);b(46,20,6,1,cream)}
}


// Twenty-four pixel grid used by the action bar and collectible shelf.
export function icon(c:CanvasRenderingContext2D,id:number){
 if(c!==brush)return stamp(c,()=>icon(brush,id))
 const {b,o,oval,line,star,box,heart,spark,bow}=pixels(c)
 const leaf=()=>{line(12,6,15,2,2,ink);oval(9,4,3,1,mint)}
 const f=[red,gold,mint,blue,pink,'#9872ca'][id%6]
 const bell=()=>{o(12,16,3,4,gold);o(12,11,6,7,gold);box(4,14,17,4,'#f9bf4d');b(9,7,2,4,cream);bow(12,4)}
 const yarn=()=>{line(10,16,21,20,2,ink);o(11,11,9,9,red);for(let i=0;i<3;i++)line(10+i*3,5+i,5+i*3,12+i*2,1,pink);line(12,16,17,10,2,'#ff9e77')}
 const mug=()=>{o(18,13,5,5,cream);box(3,7,15,13,red);oval(10,8,6,2,ink);heart(10,13,cream);b(9,2,1,3,white)}
 switch(id){
 case 0: box(3,10,18,10,'#da8043');b(4,14,16,2,cream);box(2,8,20,5,white);line(10,6,16,3,3,'#ee7636');b(8,3,3,4,mint);break
 case 1: box(2,8,7,9,gold);o(13,12,9,7,'#ed9043');b(16,10,2,2,ink);b(12,7,4,1,cream);line(6,10,9,14,1,cream);break
 case 2: o(12,17,10,4,cream);box(5,7,15,11,'#ffcb67');oval(12,7,7,3,'#aa4634');oval(12,4,3,2,white);break
 case 3: line(6,21,15,5,2,shadeColor);o(11,12,6,5,pink);o(14,7,5,5,white);break
 case 4: o(12,12,8,8,red);leaf();for(let j=0;j<5;j++)b(9+j%3*3,10+j%2*4,1,2,cream);break
 case 5: o(12,12,9,9,'#e2974a');oval(12,11,7,7,'#ffd177');for(const [x,y] of [[8,9],[13,6],[15,12],[10,15]])b(x,y,3,3,'#995039');break
 case 6:case 12: star(11,12);spark(17,5,3,cream);spark(18,16,2,gold);break
 case 7: o(12,12,9,8,red);oval(11,11,7,6,cream);leaf();b(12,12,2,3,ink);break
 case 8:mug();break
 case 9:o(12,13,10,7,'#d2793b');oval(11,11,8,5,'#f9b858');for(let x=7;x<18;x+=4)line(x,8,x-2,12,1,cream);break
 case 10:box(3,7,18,12,red);b(4,9,16,3,pink);b(5,14,14,2,cream);for(let x=5;x<20;x+=4)b(x,19,2,3,gold);break
 case 11:yarn();break
 case 13:o(12,13,9,8,mint);oval(12,10,7,4,cream);b(11,4,2,9,ink);break
 case 14:case 19:oval(12,15,6,5,id===19?cream:'#a55339');for(let x=0;x<4;x++)oval(4+x*5,x===0||x===3?9:5,2,3,id===19?cream:'#a55339');break
 case 15: o(12,12,10,10,red);oval(12,11,8,8,cream);oval(12,11,5,7,blue);b(4,11,16,3,gold);b(9,12,4,2,white);break
 case 16:o(11,12,9,9,gold);oval(15,8,7,7,'#fff0cd');star(17,7);break
 case 17:case 18:box(2,5,20,15,id===17?'#d15345':mint);b(5,6,2,13,cream);b(10,9,9,2,cream);b(10,13,6,1,cream);break
 case 20:bell();break
 case 21:box(4,9,17,12,red);box(3,7,19,5,pink);b(11,8,3,12,gold);bow(12,5);break
 case 22:box(4,8,17,11,woolColor);heart(12,13,pink);break
 case 23:icon(c,16);break
 case 24:box(8,11,9,10,cream);o(12,9,10,6,red);b(7,7,4,3,white);b(15,9,3,2,white);break
 case 25:box(5,2,3,20,shadeColor);box(7,3,14,9,f);star(13,8);break
 case 26:o(12,11,9,9,'#82dcff');star(12,10);box(4,18,16,4,red);break
 case 27:box(7,3,10,8,gold);box(2,6,21,14,'#b86740');b(6,7,2,12,gold);b(16,7,2,12,gold);break
 case 28:box(2,3,20,18,shadeColor);b(4,5,16,14,cream);heart(12,11);break
 case 29:box(10,9,4,13,shadeColor);box(3,4,18,11,red);b(5,7,12,3,ink);break
 case 30:bow(12,12);break
 case 31:for(let i=0;i<4;i++){line(3,12,21,12,2,blue);c.translate(12,12);c.rotate(Math.PI/4);c.translate(-12,-12)}break
 case 32:for(let k=-1;k<2;k++)oval(12+5*k,9+Math.abs(k)*2,4,6,mint);box(6,13,13,8,red);break
 case 33:oval(11,9,6,6,cream);oval(6,12,5,4,white);oval(16,11,6,5,cream);star(13,15);break
 case 34:yarn();box(3,12,18,8,shadeColor);break
 case 35:o(12,13,10,8,'#fc803b');leaf();b(7,11,3,3,ink);b(14,11,3,3,ink);b(10,16,5,1,ink);break
 case 36:o(12,9,7,6,blue);line(12,14,14,21,2,blue);spark(9,8,2);break
 case 37:box(8,2,9,6,red);box(5,6,15,16,pink);heart(12,13);break
 case 38:for(const x of [4,12,20]){line(x,6,12,17,4,gold);o(x,6,2,2,red)}box(4,15,18,5,gold);break
 case 39:box(7,10,10,11,red);oval(12,6,3,4,gold);b(11,6,2,3,cream);break
 case 40:mug();oval(11,6,5,4,cream);break
 case 41:for(const x of [5,19])o(x,6,4,4,shadeColor);o(12,13,9,8,'#c47946');oval(12,16,4,3,cream);b(7,11,2,2,ink);b(16,11,2,2,ink);break
 case 42:for(let i=0;i<5;i++)o(6+3*i,7+i,3,3+i,pink);break
 case 43:o(12,13,9,8,gold);leaf();spark(9,10,3);break
 default:o(12,12,8,8,f);if(id%3)star(12,12);else heart(12,12,cream)
 }
}
const shadeColor='#985735',woolColor='#ffdfbc'
export function tile(size:number,draw:(c:CanvasRenderingContext2D)=>void){
 const el=document.createElement('canvas');el.width=el.height=size;draw(el.getContext('2d')!);return el
}
const cache=new Map<string,string>()
export function sprite(i:number,l=-1,q=0,g=-1,r=-1){
 const key=[i,l,q,g,r].join('.')
 if(!cache.has(key))cache.set(key,tile(l<0?24:64,c=>l<0?icon(c,i):drawPet(c,i,l,q,'idle',0,g,r)).toDataURL())
 return cache.get(key)!
}
