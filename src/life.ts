import {pets,events,foods,finds,voice,games,temper,gifts} from './stories.ts'
export const hour=3600000,day=24*hour
export function hash(s:string) {
 let n=2166136261
 for(const c of s)n=Math.imul(n^c.charCodeAt(0),16777619)
 n^=n>>>16;n=Math.imul(n,0x7feb352d);n^=n>>>15
 return n>>>0
}
export function dna(card:string){
 const r=hash('snow1:'+card),m=hash('m'+card)%100,q=hash('r'+card)%100
 return {id:r%8, trait:[20,40,55,70,85,100].findIndex(v=>m<v),skill:hash('t'+card)%8,rare:q<70?0:q<95?1:2}
}
export function seed(card:string,now=Date.now()){
 return {version:1,card,rev:0,...dna(card),born:0,last:now,age:0,sleep:0,taps:[] as number[],warm:0,
 phase:0,name:'',owner:'',place:'沙发缝',gift:0,light:true,festival:true,blanket:false,
 food:60,joy:65,bond:0,counts:[0,0,0,0],meals:Array(10).fill(0) as number[],plays:[0,0,0],
 today:[-1,-1,-1,-1],stars:0,room:[] as number[],unlocked:[] as number[],items:[] as number[],met:[] as number[],
 logs:[] as {date:number,title:string,line:string,level:number,kind:number}[],choices:{} as Record<number,number>,queue:[] as number[],recent:[] as string[],generated:-1,visitor:-1,seen:[] as string[],pending:0,art:[] as number[],echo:false,history:[] as number[],memo:'',firstFood:-1}
}
export type Life=ReturnType<typeof seed>
export const days=(p:Life)=>Math.floor(p.age/day)
export const stage=(p:Life)=>days(p)>=7&&p.bond>=24?2:days(p)>=2&&p.bond>=8?1:0
export const nap=(p:Life)=>p.sleep>p.age
export const path=(p:Life)=>p.choices[25+p.id*3]??-1
export const badge=(p:Life)=>'SNOW-'+String(hash(p.card+':'+p.born)%1000000).padStart(6,'0')
export const choose=<T>(a:T[])=>a[Math.floor(Math.random()*a.length)]
const cap=(x:number)=>Math.min(100,x)
export function log(p:Life,title:string,line:string,kind=-1) {
 p.logs.unshift({date:p.last,title,line,kind,level:stage(p)})
 if(p.logs.length>240){
  // Keep letters, firsts and decisions. Discard the oldest routine travel note.
  for(let i=p.logs.length-1;i>=0;i--)if([51,52].includes(p.logs[i].kind)){p.logs.splice(i,1);break}
 }
}
function pickup(p:Life,n:number){
 const found=[]
 for(let i=0;i<n;i++){
  const pool=finds.map((_,j)=>j).filter(j=>!p.items.includes(j))
  if(!pool.length)break
  const id=choose(pool);p.items.push(id);found.push(finds[id])
 }
 if(found.length)log(p,'带回来的小宝贝','今天在门外捡到了'+found.join('、')+'。给你留着！',52)
}
export function daily(p:Life) {
 const d=days(p)
 if(p.generated>=d)return
 p.generated=d
 const roll=hash(p.card+'-'+p.born+'-'+d)
 // Outstanding decisions survive missed days, with only two stories queued.
 const pool=Array.from({length:24},(_,i)=>i).filter(i=>!(i in p.choices)&&!p.queue.includes(i))
 const arc=[0,3,5].findIndex((v,i)=>d>=v&&!(24+p.id*3+i in p.choices))
 if(arc>=0&&!p.queue.includes(24+p.id*3+arc))p.queue.unshift(24+p.id*3+arc)
 if(p.queue.length<2&&pool.length){
   const high=pool.filter(i=>i>=20)
   const set=high.length&&roll%100<(p.skill===4?52:10)?high:pool
   p.queue.push(set[hash('event'+roll)%set.length])
 }
 p.queue=p.queue.slice(0,2)
 if(d>0){
  const visitors=pets.map((_,i)=>i).filter(i=>!p.met.includes(i))
  if(p.visitor<0&&visitors.length&&(roll%100<(p.skill===3?90:46)||d%3===0))p.visitor=visitors[roll%visitors.length]
  if(p.skill===5&&(d%3===1||roll%3===2)&&p.art.length<8){p.art.push((p.id+p.art.length)%8);log(p,'给你的画','今天画了一张小小的你，收在相册里了。',60+p.art[p.art.length-1])}
 }
}
export function milestones(p:Life){
 const d=days(p)
 function unlock(condition:boolean,title:string,note:string,id:number) {
  if(!condition||p.seen.includes(title))return
  p.seen.push(title);log(p,title,note,id);p.history.push(id)
 }
 unlock(stage(p)>=1,'第一次长大','昨天还够不到的窗台，今天站起来就看到了。',70)
 unlock(stage(p)>=2,'长大啦','我有自己的'+pets[p.id][7]+'了！还有一个位置留给你。',71)
 if(d>=7&&!p.memo){
  const lines=[p.counts[1]&&'会把手轻轻放在我头上',p.firstFood>=0&&'分给我'+foods[p.firstFood],p.seen.includes('盖被子')?'在我睡着时替我盖好被子':p.counts[3]&&'哄我睡觉',p.counts[2]&&'陪我玩'+games[p.plays.indexOf(Math.max(...p.plays))],'送了我'+gifts[p.gift],'记得回家的路']
  p.memo=lines.filter(Boolean).slice(0,3).join('，')
 }
 unlock(d>=7,'人类领养证','我在'+p.place+'附近捡到了你。你'+p.memo+'。经慎重考虑，决定长期领养。以后你也有家了。',72)
 unlock(p.bond>=60,'一个小秘密',pets[p.id][8],73)
 if(p.bond>=60&&!p.unlocked.includes(18))p.unlocked.push(18)
 unlock(p.bond>=100,'最好的搭档','我认得你的手。把手放在我头上久一点，我们就能击掌。',74)
 unlock(d>=30,'满月来信','亲爱的'+(p.owner||'你')+'，还记得在'+p.place+'的那晚吗？那时我还没有名字。你把'+gifts[p.gift]+'交给我的时候，我就知道，一起回家一定是件好事。现在我有名字了，我叫'+p.name+'。',75)
 unlock(d>=365,'我们的第一年','一起走完了一整圈四季。'+pets[p.id][8]+' 明年的今天也一起看雪吧。',76)
 const now=new Date(p.last)
 unlock(d>1&&now.getMonth()===11&&now.getDate()===25&&now.getFullYear()>new Date(p.born).getFullYear(),'又一个圣诞节','还记得那天吗？我连自己是什么都不知道。现在我知道了，我是你捡到的那一只。',77)
 unlock(p.counts[1]>=100,'第一百次摸头','今天轮到我摸摸你了。',78)
}
export function adopt(p:Life,now:number) {
 p.born=now;p.last=now;p.phase=4;p.met=[p.id];p.unlocked=[0,1,2];p.room=[p.gift]
 log(p,'第一次回家','在'+p.place+'遇见你，收到了'+gifts[p.gift]+'。我叫'+p.name+'。',50)
 daily(p)
}
export function advance(p:Life,now=Date.now(),confirmed=false){
 const delta=now-p.last
 if(p.phase<4){p.last=now;return}
 if(delta<=0)return
 if(delta>400*day&&!confirmed){p.pending=delta;return}
 p.pending=0
 const asleep=Math.min(delta,Math.max(0,p.sleep-p.age))/hour,awake=delta/hour-asleep
 p.food=Math.max(25,p.food-asleep-3*awake)
 p.joy=Math.max(50,cap(p.joy+(p.skill===2?2*asleep:0))-awake)
 p.age+=delta;p.last=now
 if(!nap(p)){if(p.sleep>0)p.light=true;p.blanket=false;p.sleep=0}
 if(delta>=day){p.food=Math.max(60,p.food);p.joy=Math.max(70,p.joy)}
 if(delta>=8*hour)pickup(p,Math.min(3,Math.floor(delta/(8*hour))+(p.skill===0?1:0)))
 if(delta>=3*day)log(p,delta>=7*day?'写给你的生活简报':'留给你的礼物','这'+Math.floor(delta/day)+'天我照顾好了自己。窗台擦过了，你的位置一直留着呢。',51)
 daily(p);milestones(p)
}
export function interact(p:Life,a:number,id=0){
 if(a===0&&p.food>=96)return false
 if(a!==3&&nap(p))return false
 const first=p.today[a]!==days(p)
 if(first){p.today[a]=days(p);p.bond=cap(p.bond+[2,p.skill===7?3:2,3,1][a])}
 p.counts[a]++
 if(a===0){
  p.food=cap(p.food+30);p.joy=cap(p.joy+(p.id===id?p.skill===1?15:10:5));p.meals[id]++
  if(p.firstFood<0)p.firstFood=id
 }
 if(a===1)p.joy=cap(p.joy+8)
 if(a===2){p.food=Math.max(25,p.food-5);p.joy=cap(p.joy+12);p.plays[id]++}
 if(a===3){p.sleep=p.age+8*hour;p.blanket=true}
 if(p.counts[a]===1)log(p,['第一口'+foods[id],'第一次摸头','第一次玩'+games[id],'第一次睡着'][a],['还给你留了小小的一口。','刚好是我喜欢的力度。','想再和你玩一次。','被窝里有家的味道。'][a],53+a)
 milestones(p);return true
}
export function decide(p:Life,id:number,option:number){
 const e=events[id]
 if(!p.queue.includes(id)||!e[2*option+3])return
 p.queue.splice(p.queue.indexOf(id),1);p.choices[id]=option
 const line=e[3+2*option];log(p,e[0],e[2+2*option]+' · '+line,id)
 if(id===2&&!p.met.includes(7)){p.met.push(7);if(p.visitor===7)p.visitor=-1}
 const gift=id%24
 if(!p.unlocked.includes(gift))p.unlocked.push(gift)
 else p.stars+=2
 p.joy=cap(p.joy+4)
 return line
}
export function talk(p:Life,group=6) {
 let pool=voice[p.id].slice(group*5,group*5+5)
 const index=[-1,1,0,2,-1,3,3,-1][group]
 if(index>=0&&Math.random()<.36)pool=temper[p.trait].slice(index*5,index*5+5)
 if(group===6&&Math.random()<(p.skill===6?.64:.23)){
  const top=p.meals.indexOf(Math.max(...p.meals)),g=p.plays.indexOf(Math.max(...p.plays))
  pool=['要不要再去'+p.place+'看看？','我还留着你给我的'+gifts[p.gift]+'。']
  if(p.counts[0]>1&&p.counts[0]%3===0)pool.push('小碟子里的是你的，我留了一份。')
  if(p.meals[top])pool.push('你最常给我吃'+foods[top]+'。今天还有吗？')
  if(p.plays[g])pool.push('上次的'+games[g]+'，还想再玩！')
  const event=choose(Object.keys(p.choices));if(event)pool.push('还记得「'+events[+event][0]+'」吗？'+events[+event][3+p.choices[+event]*2])
 }
 const fresh=pool.filter(x=>!p.recent.includes(x)),line=choose(fresh.length?fresh:pool)
 p.recent=[line,...p.recent.slice(0,9)];return line
}
