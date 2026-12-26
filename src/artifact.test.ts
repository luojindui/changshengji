import {it,expect} from 'vitest'
import {fresh,advance,applyKit,encounter,stats,spar,step} from './engine'
import {forms,refine,soulCost,artifact} from './artifact'
import {check} from './save'
import {mark,summarize} from './journey'

function golden(){
 const s=fresh(1)
 s.rank=7;s.hp=640
 return s
}
it.each(forms)('%s 的四个等级在熔岩巨像试剑与实战逐回合相同',name=>{
 const form=forms.indexOf(name)
 for(let level=1;level<=4;level++){
  const s=golden()
  s.artifact.level=level
  const preview=spar(s.equip,true,5,7,30,s.arts,s.profile,s.relics.saved,0,form,level)
  expect(applyKit(s,s.equip,true,s.relics.saved,0,form)).toBe(true)
  encounter(s,5)
  expect(stats(s).atk).toBe(70+(form===0?level*5:0))
  expect(s.shield).toBe(form===1?level*32:0)
  expect(s.swords).toBe(form===2?[2,3,4,6][level-1]:0)
  const moves:typeof preview.moves=[]
  for(let t=0;t<200&&s.foe>=0;t++)step(s,e=>moves.push(e))
  expect(moves).toEqual(preview.moves)
  expect(s.hp).toBe(preview.hp)
 }
})
it('只在开战时读取形态与重数，中途切换和淬炼均不影响本场',()=>{
 const s=golden()
 s.artifact.seconds=600;s.gold=120;s.arts.ore=4
 encounter(s,5)
 expect(applyKit(s,s.equip,true,s.relics.saved,0,1)).toBe(true)
 expect(refine(s,1)).toBe(true)
 const copy=check(structuredClone(s))
 expect(stats(copy).atk).toBe(75)
 expect(copy.shield).toBe(0)
 encounter(copy,5)
 expect(stats(copy).atk).toBe(70)
 expect(copy.shield).toBe(64)
})
it('温养八小时中途重载不改变结果，满后不代扣',()=>{
 const s=golden(),copy=golden(),before=mark(s)
 advance(s,28800001)
 advance(copy,300001)
 const restored=check(structuredClone(copy))
 advance(restored,28800001)
 expect(restored).toEqual(s)
 expect(summarize(s,before,28800).warmth).toBe(600)
 expect(s.artifact.level).toBe(1)
})
it('淬炼计时、缺料、重复点击与封顶',()=>{
 const s=golden()
 for(let l=1;l<=3;l++){
  const c=soulCost(l)
  s.arts.ore=c.ore;s.gold=c.gold
  expect(refine(s,l)).toBe(false)
  s.artifact.seconds=c.seconds;s.gold--
  expect(refine(s,l)).toBe(false)
  s.gold++;s.arts.ore--
  expect(refine(s,l)).toBe(false)
  s.arts.ore++
  expect(refine(s,l)).toBe(true)
  expect(refine(s,l)).toBe(false)
  expect([s.gold,s.arts.ore,s.artifact.seconds]).toEqual([0,0,0])
 }
 expect(refine(s,4)).toBe(false)
 step(s)
 expect(s.artifact.seconds).toBe(0)
})
it('旧档从一重开始，提前预演不会启用法宝，非法导入被拒绝',()=>{
 const {artifact:unused,...old}=golden()
 expect(check(old).artifact).toEqual(artifact())
 const s=fresh(1)
 expect(applyKit(s,s.equip,true,s.relics.saved,0,2)).toBe(false)
 advance(s,10001)
 expect(s.artifact).toEqual(artifact())
 for(const patch of [{seconds:601},{level:0},{level:5},{power:2},{active:3},{form:-1},{seconds:1.5}]){
  const g=golden()
  expect(()=>check({...g,artifact:{...g.artifact,...patch}})).toThrow()
 }
})
it('赤纹剑搭配引星铃抢先取胜，四重直接进攻可起手绝技',()=>{
 const s=golden()
 const trial=(form:number,level=1,guard=true)=>spar([6,-1,-1],guard,5,7,30,s.arts,s.profile,[0,0,0],0,form,level)
 expect(trial(2).moves.length).toBeLessThan(trial(0).moves.length)
 expect(trial(1).hp).toBeGreaterThan(trial(2).hp)
 expect(trial(2,2).moves[3].hit-trial(2).moves[3].hit).toBe(6)
 expect(trial(2,4,false).firstBurst).toBe(1)
 expect(trial(2,4).firstBurst).toBe(2)
})
