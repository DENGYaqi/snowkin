import assert from 'node:assert/strict'
import {voice,temper,pets,events} from '../src/stories.ts'
import {seed,adopt,advance,days,stage,interact,decide,day,hour,nap,talk,path} from '../src/life.ts'
import {pack,unpack} from '../src/vault.ts'
const now=Date.now()
const cards=['wish314','wish300','wish86','wish234','wish95','wish358','wish185','wish88']
assert.equal(events.length,48)
assert.equal(new Set(voice.flat()).size,320)
assert.equal(temper.flat().length,120)
for(const [i,k] of cards.entries()){
 const p=seed(k,now)
 assert.equal(p.id,i);assert.equal(stage(p),0)
 p.name=pets[i][4];adopt(p,now)
 for(let d=0;d<9;d++){
  advance(p,now+d*day)
  for(const e of [...p.queue]){assert.ok(decide(p,e,d%2));assert.equal(decide(p,e,1),undefined)}
  for(const j of [0,1,2,3])interact(p,j,0)
  assert.equal(stage(p),d<2?0:d<7?1:2)
  for(let j=0;j<8;j++)assert.ok(talk(p,j))
  assert.deepEqual(unpack(pack(p)),p)
 }
 assert.notEqual(path(p),-1)
 assert.ok(p.memo)
 assert.equal(p.logs.filter(l=>l.kind===72).length,1)
 const prior=pack(p);advance(p,p.last-24);assert.equal(prior,pack(p))
 advance(p,now+366*day);assert.equal(days(p),366);assert.equal(p.food,60);assert.ok(!nap(p))
 assert.ok(p.history.includes(76)&&p.history.includes(75))
 assert.throws(()=>unpack(prior+'?'));assert.throws(()=>unpack(prior,'otherCard'))
 assert.throws(()=>unpack(pack({...p,meals:[]})))
}
const p=seed('wish300');p.name='饭团';adopt(p,now)
for(const j of [0,1,2,3])interact(p,j)
advance(p,now+12*hour)
assert.deepEqual([p.food,p.joy,p.bond],[65,86,8])
for(let i=0;i<100;i++)interact(p,1)
assert.equal(p.bond,8);assert.ok(p.history.includes(78))
advance(p,now+600*day);assert.ok(p.pending);assert.equal(days(p),0)
advance(p,now+600*day,true);assert.equal(days(p),600)
for(const [id,e] of events.entries()){
 assert.ok(e.length>=6&&e.length%2===0)
 for(let i=0;i<(e.length-2)/2;i++){p.queue=[id];assert.equal(decide(p,id,i),e[3+i*2])}
}
console.log('八种宠物、成长、离线、48 个故事的所有选择、重复结算与存档检查通过。')
