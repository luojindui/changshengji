import {expect,it} from 'vitest'
import {advance,applyKit,caps,fresh,ready,retreat,rise,spar,stats,step,type State,type Strike} from './engine'
import {ascent,challenge} from './ascent'
import {depart,claim} from './companions'
import {mark,summarize} from './journey'
import {refine} from './artifact'
import {raid} from './sect'
import {check} from './save'

function wait(s:State,seconds:number){
 advance(s,s.anchor+1000*seconds)
}
function until(s:State,done:()=>boolean){
 for(let n=0;n<180&&!done();n++)step(s)
 expect(done()).toBe(true)
}
function reload(s:State){return check(JSON.parse(JSON.stringify(s)))}
function golden(ally=-1){
 const s=fresh(1)
 s.rank=7;s.hp=stats(s).max;s.plan='潜心修炼'
 s.gold=120;s.arts.ore=4
 depart(s,ally)
 wait(s,600)
 expect(claim(s,1)).toBe(true)
 expect(refine(s,1)).toBe(true)
 return s
}
function complete(s:State,index:number,ally:number){
 expect(challenge(s,index,ally)).toBe(true)
 until(s,()=>s.foe===index+6)
 until(s,()=>s.foe<0)
 expect(s.ascent.last).toMatchObject({index,ally,won:true})
}

it('前版金丹档从原进度续修，同行、法宝、境界和交情分别把关',()=>{
 const {ascent:_,...old}=fresh(1)
 old.rank=7;old.hp=640;old.gold=120;old.arts.ore=4
 const s=check(old)
 expect(s.ascent).toEqual(ascent())
 expect(challenge(s,0,0)).toBe(false)
 depart(s,3);wait(s,600)
 expect(claim(s,1)).toBe(true)
 expect(challenge(s,0,3)).toBe(false)
 expect(refine(s,1)).toBe(true)
 expect(challenge(s,0,1)).toBe(false)
 expect(challenge(s,1,3)).toBe(false)
 complete(s,0,3)
 expect(challenge(s,1,3)).toBe(false)
 wait(s,5400)
 expect(s.rank).toBe(8)
 expect(challenge(s,1,3)).toBe(true)
 expect(reload(s)).toEqual(s)
})

it('独行和四种护法的逐回合伤害、承伤和剩余气血与试剑一致',()=>{
 const runs=[]
 for(const ally of [-1,0,1,2,3]){
  const s=golden(ally)
  const before=structuredClone(s)
  const trial=spar(s.equip,s.guard,6,s.rank,s.risk,s.arts,s.profile,s.relics.saved,0,0,2,ally)
  expect(s).toEqual(before)
  expect(challenge(s,0,ally)).toBe(true)
  expect(challenge(s,0,0)).toBe(false)
  expect(raid(s,0)).toBe(false)
  until(s,()=>s.foe===6)
  expect(s.shield).toBe(ally===2?150:0)
  const moves:Strike[]=[]
  for(let n=0;n<120&&s.foe>=0;n++)step(s,e=>moves.push(e))
  // 试剑的私有掉落随机数与当前存档无关。
  const combat=({move,hit,hurt}:Strike)=>[move,hit,hurt]
  expect(moves.map(combat)).toEqual(trial.moves.map(combat))
  expect(s.ascent.last).toMatchObject({ally,won:trial.won,hp:trial.hp,rounds:trial.moves.length})
  expect(reload(s).ascent.ally).toBe(-1)
  runs.push(trial)
 }
 const [solo,lin,zhao,su,shen]=runs
 expect(solo.won).toBe(false)
 expect(lin.won).toBe(true)
 expect(zhao.moves[1].hit).toBeGreaterThan(solo.moves[1].hit)
 expect(su.moves[1].hurt).toBe(0)
 expect(shen.moves[2].hurt).toBe(solo.moves[2].hurt-10)
})

it('新换玉佩在开战时生效，天关按新上限满血入场',()=>{
 const s=golden()
 const oldMax=stats(s).max
 s.bag[2]=1
 expect(applyKit(s,[-1,-1,2],true)).toBe(true)
 expect(challenge(s,0,0)).toBe(true)
 until(s,()=>s.foe===6)
 expect(s.hp).toBe(oldMax+20)
 expect(s.hp).toBe(stats(s).max)
})

it('主动撤退无战利品，重试成功后改形重战不覆盖首胜',()=>{
 const s=golden()
 expect(challenge(s,0,0)).toBe(true)
 until(s,()=>s.foe===6)
 const gold=s.gold
 retreat(s);retreat(s)
 expect(s.ascent.last).toMatchObject({won:false,ally:0})
 expect([s.gold,s.ascent.first.length,s.ascent.ally]).toEqual([gold,0,-1])
 const restored=reload(s)
 complete(restored,0,0)
 const first=structuredClone(restored.ascent.first)
 expect(applyKit(restored,restored.equip,true,restored.relics.saved,0,1)).toBe(true)
 wait(restored,5400)
 complete(restored,0,-1)
 expect(restored.ascent.wins).toEqual([2,0])
 expect(restored.ascent.last?.form).toBe(1)
 expect(reload(restored).ascent.first).toEqual(first)
})

it('交战中换形和重载不改变当前法宝，八小时一次归来与分段一致',()=>{
 const s=golden()
 expect(challenge(s,0,0)).toBe(true)
 until(s,()=>s.foe===6)
 expect(applyKit(s,s.equip,true,s.relics.saved,0,2)).toBe(true)
 let split=reload(s)
 wait(s,28800)
 for(const seconds of [2,28,3570,25200]){
  wait(split,seconds)
  split=reload(split)
 }
 expect(split).toEqual(s)
 expect(s.ascent.first[0]).toMatchObject({form:0,level:2,ally:0})
 expect([s.rank,s.xp,ready(s)]).toEqual([9,caps[9],false])
})

it.each([0,1])('手动立愿 %i 仅结算一次，结婴后挂机和再战不改旧历程',choice=>{
 const s=golden()
 complete(s,0,0)
 wait(s,28800)
 complete(s,1,0)
 const first=structuredClone(s.ascent.first)
 expect(first.map(b=>b.index)).toEqual([0,1])
 s.plan='准备筑基'
 wait(s,600)
 expect(s.action).toBe('打坐')
 expect(ready(s)).toBe(true)
 const before=structuredClone(s)
 rise(s);rise(s,-1);rise(s,2)
 expect(s).toEqual(before)
 rise(s,choice)
 expect([s.rank,s.xp,s.hp]).toEqual([10,0,stats(s).max])
 expect(s.arts.grass-before.arts.grass).toBe(choice===0?12:0)
 expect(s.arts.ore-before.arts.ore).toBe(choice===1?8:0)
 const after=reload(s),beforeTrip=mark(s)
 rise(s,1-choice)
 expect(s).toEqual(after)
 expect(s.ascent.ending).toMatchObject({choice,name:s.profile.name,at:s.t,trips:1,chapters:s.annals.done})
 s.plan='持续历练'
 wait(s,28800)
 expect(s.kills).toBeGreaterThan(after.kills)
 expect(s.ascent.echoes).toBeGreaterThan(0)
 expect(summarize(s,beforeTrip,28800).echoes).toBe(s.ascent.echoes)
 if(choice===0)expect(s.arts.grass-after.arts.grass).toBe(s.ascent.echoes*2)
 else expect(s.arts.ore-after.arts.ore).toBe(s.sand-after.sand+s.ascent.echoes)
 complete(s,1,-1)
 const copy=reload(s)
 expect(copy.ascent.first).toEqual(first)
 expect(copy.ascent.ending).toEqual(after.ascent.ending)
 expect(copy.ascent.wins).toEqual([1,2])
})

it('拒绝伪造首胜、错序、非法助阵与缺失的结婴记录',()=>{
 const s=golden()
 for(const patch of [{wins:[1,0]},{queued:1},{ally:0},{queued:0,ally:4},{ending:{choice:1}}]){
  expect(()=>check({...s,ascent:{...s.ascent,...patch}})).toThrow()
 }
 expect(()=>check({...s,rank:10})).toThrow()
 const {ascent:_,...legacy}=s
 expect(()=>check({...legacy,rank:9})).toThrow()
 expect(()=>check({...legacy,foe:6})).toThrow()
})

it('默认计划在筑基满修为后外出，未满时回府',()=>{
 const s=fresh(1)
 s.rank=6;s.hp=stats(s).max
 step(s)
 expect(s.action).toBe('打坐')
 s.xp=caps[6]
 step(s)
 expect(s.dest).toBe('青云山')
})

it('问雷关的流光剑直接起手可对准第三回合落雷，护体起手会错拍',()=>{
 const s=fresh(1)
 const fight=(guard:boolean)=>spar([3,-1,-1],guard,7,8,30,s.arts,s.profile,[0,0,0],1,0,2,-1)
 expect(fight(false)).toMatchObject({won:true,firstBurst:3})
 expect(fight(false).moves[2].effect).toContain('眩晕')
 expect(fight(true)).toMatchObject({won:false,firstBurst:4})
})
