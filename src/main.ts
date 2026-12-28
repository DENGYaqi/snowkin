import './style.css'
import {events,foods,finds,moods,rarity,stages,pets,gifts,talents,games,decor,voice,temper} from './stories.ts'
import {hour,day,seed,dna,stage,days,nap,path,advance,adopt,interact,choose,log,talk,decide,type Life} from './life.ts'
import {pack,unpack,open,write,transfer,cardOK} from './vault.ts'
import {sprite} from './pixels.ts'
import {boot,fx,body,game,begin,hiding} from './world.ts'
import {date,print,titles} from './paper.ts'

const $=(q:string)=>document.querySelector(q) as HTMLElement
const home=$('#home'),ui=$('#ui'),panel=$('#panel'),shade=$('#shade'),bubble=$('#bubble'),toastEl=$('#toast')
const query=new URLSearchParams(location.search),key=query.get('card')||'wish300'
const p=seed(cardOK(key)?key:'wish300')
let warning='',old:Life[]=[],timer=0,notice=0,lastPlay=Date.now(),modal='',suspended=false,locked=true,dragging=false,temporary=false
const base=import.meta.env.BASE_URL,pref=base==='/'?'':'snowkin:'
let audioOn=false
try{audioOn=localStorage.getItem(pref+'music')==='on';fx.quiet=(localStorage.getItem(pref+'motion')??(matchMedia('(prefers-reduced-motion:reduce)').matches?'low':'full'))==='low'}catch{}
const music=new Audio(),air=new Audio(),cues=new Audio()
let endCue=0
function sound(){
 if(audioOn&&!document.hidden){
  if(!music.src){music.src=base+'winter.mp3';air.src=base+'fire.mp3';music.loop=air.loop=true;music.volume=.23;air.volume=.8;cues.src=base+'cues.mp3'}
  for(const a of [music,air])a.play().catch(()=>{})
 }else for(const a of [music,air,cues])a.pause()
}
function cue(i:number){
 if(!audioOn||document.hidden)return
 if(!music.src||music.paused)sound()
 const t=[0,1.45,2.1,6.06,14.46,9.94,11.81,13.84,3.4,18,20.15,22,23.86,25.84][i]
 clearTimeout(endCue);cues.currentTime=t;cues.volume=i===10||i===11?.25:.9
 cues.play().catch(()=>{});endCue=window.setTimeout(()=>cues.pause(),[400,460,700,560,470,890,540,490,730,750,1080,430,800,800][i])
}
const esc=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;')
const pic=(id:number,l=-1,q=0,g=-1,r=-1)=>`<img draggable="false" class="pix ${l>=0?'portrait':''}" alt="" src="${sprite(id,l,q,g,r)}">`
const pet=(l=stage(p))=>pic(p.id,l,p.rare,p.gift,path(p))
const button=(k:string,label:string,cls='note',extra='')=>`<button class="${cls}" data-do="${k}" ${extra}>${label}</button>`
const pict:Record<string,string>={
 sound:'M4 10h4l5-5v14l-5-5H4z M16 9q3 3 0 6 M19 6q6 6 0 12',
 muted:'M3 10h4l5-5v14l-5-5H3z M16 10l5 5m0-5-5 5',
 settings:'M9 5l1-3h4l1 3 3 1 2-1 2 4-2 2v2l2 2-2 4-3-1-2 1-1 3h-4l-1-3-2-1-3 1-2-4 2-2v-2L2 9l2-4 3 1z M15 12a3 3 0 1 0-6 0 3 3 0 0 0 6 0',
 close:'M6 6l12 12M6 18L18 6',book:'M12 6q-5-3-10-1v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14 M6 9l2 0 M16 9h2',
 back:'M15 4l-8 8 8 8'
}
const svg=(name:string)=>`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round"><path d="${pict[name]}"/></svg>`
const round=(k:string,title:string,ico:string,extra='')=>button(k,svg(ico),'round '+extra,`aria-label="${title}" title="${title}"`)
const top=(left=round('audio',audioOn?'关闭声音':'开启声音',audioOn?'sound':'muted'))=>`<div class="top">${left}${temporary?button('restore','试玩不自动保存 · 备份','trial'):''}${round('settings','设置与搬家箱','settings')}</div>`
const foot=(html:string)=>'<div class="foot">'+html+'</div>'
const primary=(k:string,t:string)=>button(k,t,'primary')
const row=(...html:string[])=>'<div class="row">'+html.join('')+'</div>'
function toast(msg:string){clearTimeout(notice);toastEl.textContent=msg;notice=window.setTimeout(()=>toastEl.textContent='',3100)}
function say(msg='',ms=4300){
 clearTimeout(timer);bubble.textContent=msg
 bubble.style.top=game.id>=0?'34%':p.phase<3?'43%':p.phase===3?'37%':'35%'
 if(ms)timer=window.setTimeout(()=>bubble.textContent='',ms)
}
function sheet(id:string,title:string,html:string,back='close'){
 modal=id;shade.hidden=false;shade.className=['meet','confirm','badge','event','story','result','visit','transfer','clock'].includes(id)?'welcome':''
 ui.inert=true
 panel.innerHTML=`<header><h2>${esc(title)}</h2>${back?button(back,svg(back==='close'?'close':'back'),'close',`aria-label="${back==='close'?'关闭':'返回'}"`):''}</header><div class="content">${html}</div>`
 panel.focus({preventScroll:true})
}
function close(){modal='';shade.hidden=true;ui.inert=false;panel.replaceChildren();lastPlay=Date.now();render()}
function alertSave(text:string){warning=text;render()}
function save(){if(!temporary)write(p,alertSave)}
function progress(){advance(p);if(p.pending&&modal!=='clock')clock()}
function clock(){
 sheet('clock','时间走得有些快',`<p>手机显示已经过了 ${Math.floor(p.pending/day)} 天。是带着这段时间回来，还是跳过这次时钟变化？</p>`+primary('accept','时间没错，继续')+button('ignore','只校准时钟'),'')
}
function render(){
 const h=new Date().getHours()
 home.className=p.phase<4?'':h<6?'deep':h<10?'dawn':h<17?'day':h<20?'dusk':''
 home.classList.toggle('cozy',p.phase===4&&!p.festival)
 if(game.id>=0){
  ui.innerHTML=`<div class="top">${button('quit','退出','tag')}<span id="playinfo"></span></div>${foot(button('quit','结束玩耍','link'))}`
  hud();return
 }
 if(p.phase<3){
  ui.innerHTML=top()+`<div class="brand"><div class="couplet">圣诞失物招领处</div><h1>捡到一只<span>电子生命</span></h1><div class="slogan">${p.taps.length===3?'来回抚摸蛋壳，帮它暖一暖':p.taps.length?'听，它在回应你。':'雪夜里，有一颗蛋在等你。'}</div></div>`+button('egg','','','id="egg" aria-label="触摸神秘蛋"')+foot(button('egg',p.taps.length<3?['轻轻敲一下','再敲一下','最后一下'][p.taps.length]:'按住暖一暖 · '+p.warm+'%','big','id="knock"')+button('restore',temporary?'如何保存试玩进度？':'已有小伙伴？从搬家箱找回','link'))
 }else if(p.phase===3){
  ui.innerHTML=top()+`<div class="headline">${pets[p.id][0]}<p class="intro">${pets[p.id][1]}</p></div>`+foot(button('meet','认识一下','big')+button('hello','再听它说一句','link'))
 }else{
  const info=[['饱',p.food,'#ebad48'],['乐',p.joy,'#7dd1a0'],['亲',p.bond,'#ff7f94']]
  const iconBtn=(k:string,i:number,name:string,active=false)=>button(k,pic(i),'round '+(active?'new':''),`aria-label="${name}" title="${name}"`)
  ui.innerHTML=top(round('book','回忆手册','book',p.history.length?'new':''))+`<div class="stat">${button('profile',esc(p.name),'name')}<div class="dayno">${stages[stage(p)]} · 相识第 ${days(p)+1} 天</div>${button('profile',info.map(([label,n,color])=>`${label}<i><span style="width:${n}%;background:${color}"></span></i>`).join(''),'stats','aria-label="查看伙伴状态"')}</div>
  <div class="shortcuts">${p.history.length?iconBtn('story',17,'成长回信',true):''}${p.visitor>=0?iconBtn('visit',29,'窗外的访客',true):''}${p.queue.length?iconBtn('event',21,'今天的故事',true):''}${iconBtn('decor',28,'布置小屋')}</div>
  ${button('pat','','hot','aria-label="抚摸伙伴"')}
  <div class="bar">${['喂食','摸摸','玩耍',nap(p)?'唤醒':'睡觉'].map((s,i)=>button(['feed','pat','play','sleep'][i],pic([13,14,15,16][i])+s,'')).join('')}</div>`
 }
 if(warning)ui.innerHTML+=button('restore',esc(warning),'warning')
}
function labels(...list:string[]){return '<div class="labels">'+list.map(x=>'<span>'+esc(x)+'</span>').join('')+'</div>'}
function meet(){
 const a=pets[p.id]
 sheet('meet','刚刚破壳',`<div class="center"><div class="hero" style="margin:auto">${pet().replace('pix','pix hero').replace('class=', 'style="width:100%" class=')}</div><h3>${a[0]}</h3><p>${a[1]}</p></div>`+
 labels(moods[p.trait],talents[p.skill][0],rarity[p.rare]+'级')+`<p>体重约${a[3]}。<br>小小心愿是${a[2]}。</p>`+primary('name','给它取个名字'))
}
const input=(id:string,label:string,value:string,placeholder:string,max=12)=>`<label>${label}<input class="input" autocomplete="off" maxlength="${max}" id="${id}" value="${esc(value)}" placeholder="${esc(placeholder)}"></label>`
const val=(id:string)=>($(id) as HTMLInputElement).value.trim().replace(/[\u0000-\u001f]/g,'')
function naming(rename=false){
 sheet('name',rename?'换个昵称':'它该叫什么呢？',input('name','小家伙的名字',p.name||pets[p.id][4],'给它一个名字')+input('owner','你的昵称（可留空）',p.owner,'你')+
 (rename?'':input('place','在哪里捡到它？',p.place,'沙发缝',18)+row(...['沙发缝','圣诞树下','书架旁'].map((x,i)=>button('place:'+i,x,'tab')))+
 '<h3>第一份礼物</h3><div class="grid">'+gifts.map((s,i)=>button('gift:'+i,pic(10+i)+s,'note gift '+(i===p.gift?'selected':''))).join('')+'</div>')+primary(rename?'renameOK':'sign',rename?'保存新昵称':'按下爪印，正式领养'),rename?'settings':'meet')
}
function profile(){
 const a=pets[p.id],l=stage(p)
 sheet('profile',p.name,`<div class="center">${pet().replace('pix','pix hero')}<h3>${a[0]} · ${stages[l]}</h3><p>${a[1]}</p></div>`+labels(moods[p.trait],rarity[p.rare],talents[p.skill][0])+`<p>${talents[p.skill][1]}。最喜欢${foods[p.id]}。</p><div class="line">饱腹度　${Math.round(p.food)} / 100　${p.food<45?'肚子有点空':'吃得很满足'}<br>心　情　${Math.round(p.joy)} / 100　${p.joy<65?'想一起玩':'心情不错'}<br>亲密度　${p.bond} / 100　${p.bond>=100?'最好的搭档':p.bond>=60?'好信任你':'慢慢熟悉中'}</div><p>${l===0?'出生满 48 小时、亲密度达到 8 就能长大一点。':l===1?'相识满 7 天、亲密度达到 24 就能成年。':'心愿成真，房间里有了自己的'+a[7]+'。'}${nap(p)?'正在睡觉，约 '+Math.ceil((p.sleep-p.age)/hour)+' 小时后睡醒。':''}</p><p class="muted">每天第一次喂食、摸头、玩耍、哄睡都会加深感情。离开时它会自己生活。</p><p class="muted">长按抱抱，试着摸摸不同部位。点墙上照片看相册，点台灯开关灯，沿小床向上滑盖好被子。窗户还记得你敲蛋的节奏。</p>`+row(button('cert:0','领养证'),button('book','回忆手册')))
}
function book(which=0){
 let html=row(...['相册','图鉴','收藏','证书'].map((x,i)=>button('book:'+i,x,'tab '+(which===i?'on':''))))
 if(which===0)html+=`<p class="muted">相遇于 ${date(p.born)} · ${esc(p.place)}　共 ${p.logs.length} 份回忆</p>`+p.logs.map((l,i)=>button('photo:'+i,pic(l.kind>=0&&l.kind<48?l.kind%24+20:l.kind===53?13:l.kind===56?16:18)+`<span class="flex"><strong>${esc(l.title)}</strong><small>${date(l.date)} · ${stages[l.level]}</small></span> ›`,'bookrow')).join('')
 if(which===1)html+=`<p>已遇见 ${p.met.length} / 8 位小伙伴。新朋友偶尔会来敲窗。</p><div class="grid two">`+pets.map((a,i)=>button('bio:'+i,pic(i,0)+a[0]+'<small>'+(i===p.id?'正在一起生活':p.met.includes(i)?'来过家里':'尚未来访')+'</small>','note')).join('')+'</div>'
 if(which===2)html+=`<h3>口袋里的宝贝 · ${p.items.length}/32</h3><p>离开八小时以上，小家伙会出门找宝贝。</p><div class="grid">`+finds.map((s,i)=>`<div class="center">${p.items.includes(i)?pic(44+i)+s:'·  ·  ·'}</div>`).join('')+'</div>'+button('decor','布置小屋')
 if(which===3)html+=titles.map((s,i)=>button('cert:'+i,s+(days(p)<[0,7,30,365][i]?' · 第 '+[0,7,30,365][i]+' 天后':''),'note',days(p)<[0,7,30,365][i]?'disabled':'')).join('')+'<p class="muted">证书可以分享。换手机续养请另存搬家箱。</p>'+button('restore','准备搬家箱')
 sheet('book','回忆手册',html)
}
function bio(id:number){
 const a=pets[id]
 sheet('bio',a[0],`<p>${a[1]}</p><div class="grid">${stages.map((n,l)=>`<div class="center">${pic(id,l,id===p.id?p.rare:0)}${n}</div>`).join('')}</div><p>「${voice[id][0]}」</p><p>梦想　${a[2]}<br>爱吃　${foods[id]}<br>拿手动作　${a[6]}<br>长大后的珍藏　${a[7]}</p>`+(id===p.id?button('profile','看看我的伙伴'):''),'book:1')
}
let paperData=''
function paper(doc:number,photo=-1,first=false){
 const l=p.logs[photo]
 const canvas=print(p,doc,l)
 paperData=canvas.toDataURL()
 sheet('badge',l?'纪念照片':titles[doc],`<img alt="纪念图片" class="frame" id="printed"><p class="muted center">长按图片或截图留念。图片不含存档。</p>`+row(button('download','保存图片'),button('share','分享图片'))+(first?primary('home','带它回家')+button('restore','备份领养进度'):''),first?'':l?'book':'book:3')
 ;($('#printed') as HTMLImageElement).src=paperData
}
function download(src:string,name:string){
 const a=document.createElement('a');a.href=src;a.download=name;a.click()
}
async function share(){
 try{
  const file=new File([await (await fetch(paperData)).blob()],'纪念照.png',{type:'image/png'})
  if(!navigator.canShare?.({files:[file]}))return toast('这里不支持分享，请长按图片或截图保存。')
  await navigator.share({files:[file]})
 }catch(e){if((e as Error).name!=='AbortError')toast('可长按图片或截图留念。')}
}
function decorMenu(){
 sheet('decor','布置小屋',`<p>摆件 ${p.room.length} / 3　·　星星 ${p.stars} 颗</p><p class="muted">完成故事或用 5 颗星星解锁一件。点已摆放的物件收起来。</p><div class="grid">`+decor.map((s,i)=>button('dress:'+i,pic(20+i)+s+'<small>'+(p.room.includes(i)?'已摆放':p.unlocked.includes(i)?'放到屋里':'5 星解锁')+'</small>','note '+(p.room.includes(i)?'selected':''))).join('')+'</div>'+button('festival',p.festival?'收起圣诞布置，换成日常小屋':'换回圣诞小屋'))
}
function eventMenu(id=p.queue[0]){
 const e=events[id]
 if(!e)return close()
 sheet('event',e[0],`<div class="center">${pet().replace('pix','pix hero')}</div><p>${e[1]}</p>`+e.slice(2).map((s,i)=>i%2?'':button('pick:'+i/2,s)).join('')+(p.queue.length>1?button('other:'+p.queue.find(n=>n!==id),'另一件小事','tab'):''))
 panel.dataset.event=String(id)
}
function story(){
 const kind=p.history[0],l=p.logs.find(v=>v.kind===kind)
 if(!l){p.history.shift();save();return close()}
 sheet('story',l.title,`<div class="center">${pet().replace('pix','pix hero')}</div><p>${esc(l.line)}</p>`+primary('read',kind===72?'收下人类领养证':kind===75||kind===76?'打开纪念证书':'收进相册')+([70,71,75].includes(kind)?button('restore','更新搬家箱'):''))
 cue(5)
}
function visitor(){
 const i=p.visitor
 sheet('visit','有人敲窗',`<div class="center">${pic(i,0).replace('pix','pix hero')}<h3>${pets[i][0]}</h3><p>「${voice[i][0]}」</p></div>`+primary('welcome','请它进来喝热可可'))
}
function settings(){
 sheet('settings','小屋设置',button('audio','声音　'+(audioOn?'开':'关'))+button('motion','减少动效　'+(fx.quiet?'开':'关'))+(p.phase===4?button('lamp',p.light?'关掉台灯':'打开台灯')+button('rename','修改昵称')+button('book:3','领养与纪念证书'):'')+primary('restore','搬家箱 · 备份与恢复')+`<p class="muted">${temporary?'试玩进度不会自动保存，离开前请导出搬家箱。':'进度只保存在本浏览器。'}微信、其他浏览器和新手机不自动同步。清除网站数据可能丢失进度。<br>本地礼物卡　${esc(p.card)}</p>`)
}
let incoming:Life|null=null
function backup(){
 const exports=primary('export','保存备份文件')+button('copy','复制备份文字')
 if(temporary){
  sheet('restore','保存这次试玩',`<p>试玩不会自动保存，也不会覆盖旧存档。离开前请保存文件，或把备份文字粘贴到备忘录。</p>`+
   exports+'<textarea id="restoreCode" readonly aria-label="备份文字">'+esc(pack(p))+'</textarea>'+
   '<p>存储恢复后，用原卡打开小屋，先核对旧进度，再决定是否从「搬家箱」导入试玩备份。</p>')
  return
 }
 sheet('restore','给它准备搬家箱',`<p>保存进度、照片和你们的回忆。换机时用原卡打开，导入这里保存的文件或文字。</p>`+
 (p.phase>0||p.taps.length?exports:'')+
 `<div class="line"><h3>找回小伙伴</h3><label>选取备份文件<input type="file" accept=".json,application/json" class="input" id="file"></label><textarea id="restoreCode" placeholder="或在这里粘贴完整的备份文字" aria-label="备份文字"></textarea></div>`+
 button('paste','查看备份内容')+(old.length?'<h3>打开游戏前的快照</h3>'+old.map((o,i)=>button('old:'+i,esc(o.name||'神秘蛋')+' · '+new Date(o.last).toLocaleString())).join(''):'')+
 '<p class="muted">备份包含昵称与记忆，请自己保管。同一设备上的快照也可能随浏览器数据一起清除。</p>')
 $('#file').onchange=async()=>{
  const file=($('#file') as HTMLInputElement).files?.[0]
  if(!file)return
  if(file.size>1800000)return toast('文件过大，请选择游戏导出的文件。')
  try{preview(unpack(await file.text()))}catch{toast('无法读取这份备份，原进度已保留。')}
 }
}
function preview(o:Life){
 incoming=o
 sheet('transfer','确认搬家',`<div class="center">${pic(o.id,stage(o),o.rare).replace('pix','pix hero')}<h3>${esc(o.name||'神秘蛋')} · ${pets[o.id][0]}</h3><p>${stages[stage(o)]}，相识 ${days(o)} 天<br>${new Date(o.last).toLocaleString()}</p></div><p>会替换卡号 ${esc(o.card)} 在此浏览器的当前进度。建议先导出旧进度。</p>`+primary('apply','确认恢复此进度')+button('restore','保留原进度'),'restore')
}
function hatch(){
 if(p.phase>=3)return
 p.phase=3;p.warm=100
 save();fx.trigger('hatch',1750);cue(1);render()
 say(pets[p.id][5],2400)
 locked=true
 window.setTimeout(()=>{locked=false;if(!modal){cue(6+p.id);say(voice[p.id][0])}},1500)
}
function knock(step=0){
 if(p.phase>=3)return
 if(!step&&p.taps.length<3){
  const t=Date.now();if(t-(p.taps[p.taps.length-1]??0)<180){say('轻一点啦！',1200);return}
  p.taps.push(t);p.phase=p.taps.length===3?2:1
  cue(0);fx.trigger('wow',660);say(['……谁啊？','叩、叩、叩。','有一点点冷……'][p.taps.length-1],1600)
  save();render()
 }else if(p.taps.length===3){
  p.warm=Math.min(100,p.warm+(step||12));if(p.warm>=100)return hatch()
  $('#knock').textContent='按住暖一暖 · '+p.warm+'%'
  if(p.warm%20<step)save()
 }
}
function awake(){if(!nap(p))return true;say('它睡得正香。想玩的话，先轻轻唤醒它吧。');return false}
function feedMenu(){
 if(!awake())return
 sheet('feed','想吃点什么？',`<p>饱腹度 ${Math.round(p.food)} / 100　·　点一下或拖到它嘴边</p><div class="grid">`+foods.map((s,i)=>button('meal:'+i,pic(i)+s+(p.id===i?'<small>最喜欢</small>':''))).join('')+'</div>')
}
function feed(i:number){
 close();progress()
 if(!interact(p,0,i))return say('肚子已经圆滚滚啦，帮我留到下一顿吧。')
 cue(3);fx.trigger('eat',1600,i);say(p.id===i?'最喜欢的'+foods[i]+'！'+talk(p,1):talk(p,1));save();render()
}
let lastPat=0
function pat(part='head',hug=false){
 if(nap(p)){say(choose(voice[p.id].slice(20,25)));return}
 if(Date.now()-lastPat<400)return
 lastPat=Date.now();progress();interact(p,1);cue(hug?6+p.id:2)
 fx.trigger(hug?'hug':part==='special'?'trick':part==='foot'?'jump':'pet',1800)
 let line=hug?(p.bond>=100?'啪！最好的搭档，击个掌吧。':talk(p,7)):part==='special'?['工牌歪了，赶快扶正。','别碰！这可是猫耳朵。','呀，星星又歪了！','围巾缠住啦。','小剑出鞘！','我的蝴蝶结！','亮给你看。','邮戳，盖好了。'][p.id]:part==='foot'?'脚底也会痒！':part==='tummy'?'哈哈哈，轻一点！':part==='cheek'?'脸颊暖呼呼的。':talk(p,2)
 if(p.counts[1]===100)line='今天轮到我摸摸你了。'
 say(line);save();render()
}
function sleep(){
 progress()
 if(nap(p)){p.sleep=0;p.blanket=false;p.light=true;say('唔……我醒啦。');cue(6+p.id);fx.trigger('wow')}
 else{interact(p,3);p.light=false;cue(4);say(talk(p,4))}
 save();render()
}
function playMenu(){
 if(!awake())return
 sheet('play','一起玩一会儿',games.map((s,i)=>button('start:'+i,pic([11,6,21][i]).replace('class=', 'width="48" class=')+' '+s+'<small>'+['拖动毛线球，让它扑中 3 次','左右移动篮子，接住落下的星星','仔细找找哪里露出了小脑袋'][i]+'</small>')).join('')+`<p class="muted">已经攒了 ${p.stars} 颗星星，可以用来换小屋摆件。</p>`)
}
function hud(){
 if(game.id<0||!$('#playinfo'))return
 const g=game
 $('#playinfo').textContent=[`抓到了 ${g.score} / 3　${Math.ceil(40-g.time)} 秒`,`星星 ${g.score}　${Math.ceil(25-g.time)} 秒`,g.time>9?'有亮光的地方……':'藏在哪里呢？'][g.id]
}
function finish(){
 const id=game.id;if(id<0)return
 game.id=-1;game.running=false
 progress();interact(p,2,id)
 const reward=id===1?game.score:id===2?3:game.score+1
 p.stars+=reward
 fx.trigger('jump');render();save();cue(5)
 sheet('result',id===2?'找到啦！':'一起玩的时光',`<div class="center">${pet().replace('pix','pix hero')}<p>「${esc(id===2?'不可能。我明明已经闭上眼睛了。':talk(p,3))}」</p><h3>获得 ${reward} 颗星星</h3></div>`+primary('home','带它回家')+button('start:'+id,'再玩一次'))
}
const pausePlay=()=>modal!==''||document.hidden
function back(){
 if(modal){const b=panel.querySelector('header button') as HTMLButtonElement|null;b?.click()}
 else if(game.id>=0)act('quit')
}
function act(str:string){
 const [a,z]=str.split(':'),i=Number(z||0)
 lastPlay=Date.now()
 if(locked)return
 switch(a){
 case 'close':close();return
 case 'home':close();if(p.counts.every(x=>!x))fx.trigger('letter',2400);say(p.counts.every(x=>!x)?'那张纸……先放我这。':talk(p,6));return
 case 'settings':return settings()
 case 'audio':
  audioOn=!audioOn;sound()
  try{if(!temporary)localStorage.setItem(pref+'music',audioOn?'on':'off')}catch{}
  if(modal)settings();else render()
  if(audioOn)cue(5)
  return
 case 'motion':
  fx.quiet=!fx.quiet;try{if(!temporary)localStorage.setItem(pref+'motion',fx.quiet?'low':'full')}catch{}return settings()
 case 'egg':return knock()
 case 'meet':return meet()
 case 'hello':cue(6+p.id);fx.trigger('trick');say(talk(p,0));return
 case 'name':case 'rename':return naming(a==='rename')
 case 'place':($('#place') as HTMLInputElement).value=['沙发缝','圣诞树下','书架旁'][i];return
 case 'gift':p.gift=i;panel.querySelectorAll('.gift').forEach((b,j)=>b.classList.toggle('selected',i===j));return
 case 'sign':case 'renameOK':
  if(!val('#name'))return toast('给它取个名字吧。')
  p.name=val('#name');p.owner=val('#owner')
  if(a==='sign'){p.place=val('#place')||'家里';adopt(p,Date.now());cue(5)}
  save();close()
  if(a==='sign'){paper(0,-1,true)}else toast('已经记住新名字了。')
  return
 case 'profile':return profile()
 case 'feed':return feedMenu()
 case 'meal':return feed(i)
 case 'pat':return pat()
 case 'sleep':return sleep()
 case 'play':return playMenu()
 case 'start':
  if(!awake())return close()
  begin(i);close();game.running=true;say(['在地毯上拖动毛线球','左右拖动，接住星星','点一点可疑的藏身处'][i],2100);return
 case 'quit':game.id=-1;game.running=false;close();say('下次再玩！');return
 case 'book':return book(i)
 case 'bio':return bio(i)
 case 'photo':return paper(0,i)
 case 'cert':return paper(i)
 case 'download':download(paperData,p.name+'的纪念照.png');toast('若下载未启动，请长按图片保存。');return
 case 'share':return void share()
 case 'decor':return decorMenu()
 case 'dress':
  if(!p.unlocked.includes(i)){
   if(p.stars<5)return toast('再收集 '+(5-p.stars)+' 颗星星就能解锁。')
   p.stars-=5;p.unlocked.push(i);cue(5);toast('解锁了'+decor[i]+'，再点一下摆放。')
  }else if(p.room.includes(i))p.room=p.room.filter(v=>v!==i)
  else if(p.room.length<3)p.room.push(i)
  else return toast('先收起一件摆件吧。')
  {const y=$('.content').scrollTop;save();decorMenu();$('.content').scrollTop=y}
  return
 case 'festival':p.festival=!p.festival;save();return close()
 case 'lamp':p.light=!p.light;save();return close()
 case 'event':return eventMenu()
 case 'other':return eventMenu(i)
 case 'pick':{
  const id=Number(panel.dataset.event),before=p.stars,result=decide(p,id,i)
  if(!result)return close()
  save();render();cue(5)
  return sheet('result',events[id][0],`<div class="center">${pic(20+id%24).replace('pix','pix hero')}<p>${result}</p><p class="muted">已放进相册 · ${before===p.stars?'解锁了'+decor[id%24]:'星星 +2'}</p></div>`+primary('close','记住这一刻')+button('decor','布置小屋'))
 }
 case 'visit':return visitor()
 case 'welcome':{
  const other=p.visitor;if(other<0)return close()
  p.met.push(other);p.visitor=-1;log(p,pets[other][0]+'来做客','我们分了一杯热可可。临走前，它说「'+voice[other][35]+'」',80+other)
  save();close();cue(6+other);return bio(other)
 }
 case 'story':return story()
 case 'read':{
  const kind=p.history.shift()!;save();close()
  if([72,75,76].includes(kind))return paper(kind===72?1:kind-73)
  fx.trigger('hug');say('又多了一件可以一起记得的事。');return
 }
 case 'restore':return backup()
 case 'export':{
  const url=URL.createObjectURL(new Blob([pack(p)],{type:'application/json'}))
  download(url,(p.name||'小生命')+'的搬家箱.json');setTimeout(()=>URL.revokeObjectURL(url),30000)
  toast('请确认文件已保存，或复制备份文字。');return
 }
 case 'copy':{
  const area=$('#restoreCode') as HTMLTextAreaElement;area.value=pack(p);area.focus();area.select()
  if(!navigator.clipboard?.writeText)return toast('请长按文字，选择全部并复制。')
  navigator.clipboard.writeText(area.value).then(()=>toast('已复制，记得粘贴到备忘录。')).catch(()=>toast('请长按文字，选择全部并复制。'));return
 }
 case 'paste':try{return preview(unpack(val('#restoreCode')))}catch{return toast('这份备份不完整。原进度没有改动。')}
 case 'old':return preview(old[i])
 case 'apply':if(incoming){locked=true;suspended=true;transfer(incoming,()=>location.replace(location.pathname+'?card='+incoming!.card),s=>{locked=false;suspended=false;toast(s)})}return
 case 'ignore':case 'accept':
  if(a==='ignore'){p.last=Date.now();p.pending=0}else advance(p,Date.now(),true)
  save();return close()
 }
}

function point(e:PointerEvent){
 const r=home.getBoundingClientRect()
 return [(e.clientX-r.left)/r.width*240,(e.clientY-r.top)/r.height*400]
}
let startY=0,held=0,drag=-1,px=0,py=0,moved=0,pressed='',ignoreClick=0
let knocks:number[]=[]
const hitPet=(x:number,y:number)=>Math.abs(x-body.x)<=body.w*.56&&y>body.y-body.h-8&&y<body.y+7
function tapRoom(x:number,y:number){
 if(p.visitor>=0&&x>162&&x<220&&y<172)return visitor()
 if(y<180&&x>54&&x<184){
  const time=Date.now()
  knocks.push(time);knocks=knocks.slice(-3)
  cue(0)
  if(knocks.length===3&&p.taps.length===3&&[1,2].every(i=>Math.abs(knocks[i]-knocks[i-1]-p.taps[i]+p.taps[i-1])<420)){
   if(!p.echo){p.echo=true;log(p,'第一次的暗号','叩，叩，叩。蛋壳里听见的，是你！',58);save()}
   say('啊，是第一次见面时的声音。');fx.trigger('wow')
  }else say('叩……',900)
 }else if(x>184&&y<194)act('lamp')
 else if(x<53&&y>184&&y<263)act('sleep')
 else if(x<55&&y<180||x>=183&&y>=194)decorMenu()
 else if(x>43&&x<113&&y>188&&y<235)book()
 else if(p.items.length&&x<52&&y>277)book(2)
 else if(y>201&&x>165)playMenu()
 else if(nap(p))say('呼……')
 else {say(talk(p));fx.trigger('trick');cue(6+p.id)}
}
function target(e:Event){return (e.target as HTMLElement).closest<HTMLElement>('[data-do]')?.dataset.do??''}
function moveGame(x:number,y:number){
 if(game.id===0||game.id===1){
  game.x=Math.max(24,Math.min(216,x));game.y=Math.max(144,Math.min(321,y))
 }
}
let pointer=-1
home.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||locked)return
 lastPlay=Date.now();if(audioOn&&music.paused)sound()
 pressed=target(e);ignoreClick=0
 if(modal&&!pressed.startsWith('meal:'))return
 ;[px,py]=point(e);startY=py;moved=0;pointer=e.pointerId
 if(game.id>=0&&!pressed){moveGame(px,py);return}
 if(pressed.startsWith('meal:'))drag=+pressed.split(':')[1]
 else if(p.phase<3&&p.taps.length===3&&pressed==='egg'){
  held=window.setInterval(()=>{if(p.phase>=3)clearInterval(held);else knock(4)},85)
 }else if(!modal&&!nap(p)&&p.phase===4&&game.id<0&&(pressed==='pat'||!pressed)&&hitPet(px,py)){
  held=window.setTimeout(()=>{pat('head',true);ignoreClick=Date.now()+5000},680)
 }
})
home.addEventListener('pointermove',e=>{
 if(pointer!==e.pointerId)return
 const [x,y]=point(e),dist=Math.hypot(x-px,y-py)
 moved+=dist
 if(game.id>=0&&!pressed)moveGame(x,y)
 if(nap(p)&&moved>5)clearTimeout(held)
 if(p.phase===2&&pressed==='egg'&&dist>2)knock(Math.min(8,Math.floor(dist)))
 if(drag>=0&&moved>6){
  if(!dragging){
   dragging=true;shade.classList.add('dragging')
   home.insertAdjacentHTML('beforeend',pic(drag).replace('class=','id="drag" class='))
  }
  $('#drag').style.left='calc('+x/2.4+'% - 26px)';$('#drag').style.top='calc('+y/4+'% - 26px)'
 }
 px=x;py=y
})
function release(e:PointerEvent){
 if(pointer!==e.pointerId)return
 clearTimeout(held);pointer=-1
 const [x,y]=point(e),cancel=e.type==='pointercancel'
 if(dragging){
  $('#drag')?.remove();shade.classList.remove('dragging');dragging=false;ignoreClick=Date.now()+500
  if(!cancel&&hitPet(x,y))feed(drag)
  drag=-1;return
 }
 drag=-1
 if(cancel||locked||modal||ignoreClick>Date.now())return
 if(game.id>=0){
  if(game.id===2&&!pressed){
   const [a,b]=hiding[game.hide]
   if(Math.abs(x-a)<30&&Math.abs(y-b)<30)finish()
   else{game.score++;say('再找找，哪里在动？',1200)}
  }
  return
 }
 if(p.phase===4&&(!pressed||pressed==='pat')){
  if(pressed==='pat'&&y>330)return
  ignoreClick=Date.now()+460
  if(nap(p)&&x<74&&startY>184&&Math.abs(y-startY)>8){
   p.blanket=y<startY
   if(p.blanket&&!p.seen.includes('盖被子')){p.seen.push('盖被子');log(p,'一角小被子','我睡着的时候，有人替我掖好了被角。',56)}
   say(p.blanket?'暖乎乎……':'呼……把脚伸出来透透气。');save();return
  }
  if(hitPet(x,y)){
   const dy=(body.y-y)/body.h
   pat(dy>.83?'special':dy>.56?'head':dy>.4?'cheek':dy>.18?'tummy':'foot')
  }else if(moved<12)tapRoom(x,y)
 }
}
window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release)
home.addEventListener('click',e=>{
 if(e.detail&&Date.now()<ignoreClick){ignoreClick=0;return}
 const action=target(e);if(action)act(action)
 else if(e.target===shade&&panel.querySelector('header button'))back()
})
document.addEventListener('keydown',e=>{
 if(locked)return
 if(e.key==='Escape')back()
 if(game.id>=0&&e.key.startsWith('Arrow'))moveGame(game.x+(e.key==='ArrowLeft'?-18:e.key==='ArrowRight'?18:0),game.y+(e.key==='ArrowUp'?-18:e.key==='ArrowDown'?18:0))
 if(game.id===2&&e.key===String(game.hide+1))finish()
})
let bg=false,lastSaved=Date.now()
function suspend(){
 if(bg||suspended)return
 bg=true;clearInterval(held);pointer=-1;sound()
 if(!p.pending){advance(p);save()}
}
function wake(){
 if(!bg||suspended)return
 bg=false;lastPlay=Date.now()
 const gap=Date.now()-p.last
 progress();if(!p.pending)save()
 render();sound()
 if(!modal&&gap>=hour&&p.phase===4)say(greeting(gap))
}
function greeting(gap:number){
 if(gap>=365*day)return '好久好久。你还记得回家的路！'
 if(gap>=30*day)return '你回来啦。我把房间收拾了一下，你的位置一直留着呢。'
 if(gap>=7*day)return '我写了份生活简报，放在相册里了。'
 if(gap>=3*day)return '窗台擦干净了，快来看看。'
 if(nap(p))return '呼……睡得正香。'
 if(p.food<45)return '有点饿了，今天吃什么？'
 if(p.id===1&&days(p)===4)return new Date().getHours()<21?'今天，换我陪你坐一会儿。':'你怎么还没睡？我再陪你坐一会儿。'
 if(p.skill===0&&gap>=8*hour&&p.items.length)return '我捡到了'+finds[p.items[p.items.length-1]]+'。这个送你！'
 if(p.skill===5&&gap>=8*hour&&p.art.length)return '画了一幅画，收进相册了！'
 return talk(p,5)
}
async function start(){
 ui.innerHTML='<div class="loader" role="status">正在读取小屋存档…</div>'
 try{
  const {valid,repaired,damaged}=await open(p.card)
  old=valid
  if(valid.length)Object.assign(p,valid[0])
  if(damaged)warning='存档损坏，已停止保存。点此导入搬家箱。'
  else if(repaired)toast('已从最近完好的快照找回小伙伴。')
 }catch{
  temporary=true
  ui.innerHTML=`<div class="loader" role="alert">
   暂时读不到存档
   <p>可以重新读取，或先孵化一颗蛋。试玩不会自动保存，也不会覆盖旧进度。离开前可导出备份。</p>
   <button onclick="location.reload()">重新读取</button>
   <button id="trial">临时试玩</button>
  </div>`
  await new Promise<void>(resolve=>{$('#trial').onclick=()=>resolve()})
 }
 const gap=Date.now()-p.last
 advance(p)
 boot(p,finish,hud,pausePlay)
 render()
 locked=false
 if(p.pending)clock();else save()
 if(p.phase===4&&!p.pending){
  if(p.history.length)story()
  else say(greeting(gap))
 }
 if(query.has('restore')&&!p.pending)backup()
 document.addEventListener('visibilitychange',()=>document.hidden?suspend():wake())
 window.addEventListener('pagehide',suspend);window.addEventListener('pageshow',wake)
 setInterval(()=>{
  if(suspended||bg||document.hidden||p.phase<4||p.pending)return
  const now=Date.now()
  if(now-lastSaved>=30000&&!dragging&&game.id===-1){lastSaved=now;progress();save();render()}
  if(modal||game.id>=0||now-lastPlay<21000||bubble.textContent)return
  if(nap(p)){
   if(p.blanket&&now-lastPlay>=44000){p.blanket=false;say('被子踢开了……沿着小床向上滑，可以盖回去。');save();lastPlay=now}
   return
  }
  const h=new Date().getHours(),late=h>=23||h<5
  if(p.id===0&&h===17&&!p.seen.includes('下班'+days(p))){
   p.seen=p.seen.filter(x=>!x.startsWith('下班'));p.seen.push('下班'+days(p));fx.trigger('trick');say('工牌翻面。下班快乐！');lastPlay=now;return
  }
  if(!p.seen.includes('陪你坐坐')){
   p.seen.push('陪你坐坐');say('今天什么都不做也可以。')
  }else if(late&&Math.random()<.4)say('还没睡？我再陪你坐一会儿。')
  else if(p.food<40)say('肚子有点空……想吃'+foods[p.id]+'。')
  else if(p.joy<62)say('陪我玩一会儿好不好？')
  else say(talk(p,p.bond>=60&&Math.random()<.4?7:6))
  fx.trigger(choose(['trick','idle','wow']));lastPlay=now
 },1200)
}
start().catch(()=>{locked=true;ui.innerHTML='<div class="loader">小屋还没有准备好。<br><button onclick="location.reload()">点这里重新打开</button></div>'})
if(import.meta.env.PROD&&'serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register(base+'sw.js').catch(()=>{}))
