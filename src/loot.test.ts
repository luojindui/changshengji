import {it,expect} from 'vitest'
import {fresh,spar} from './engine'
import {mark,summarize,guide} from './journey'
it('归来只推荐实际改善对局的单件，不改存档',()=>{
 const s=fresh(1)
 s.rank=3;s.bag[3]=1
 const before=mark(s)
 s.bag[3]+=3;s.bag[6]=2
 const saved=structuredClone(s)
 const r=summarize(s,before,60)
 expect(r.loot.duplicates).toBe(4)
 expect(r.loot.candidates).toEqual([{id:3,reason:'少 2 回合'}])
 expect(s).toEqual(saved)
})
it('修炼计划与问道一致，炼气圆满优先突破',()=>{
 const s=fresh(1)
 s.plan='持续历练';s.arts.field=60
 expect(guide(s).current?.[2]).toContain('持续历练')
 s.rank=3;s.arts.field=0
 expect(guide(s).current?.[1]).toBe('问道筑基')
})
it('赤纹剑后续秘境对照',()=>{
 for(const [enemy,rank] of [[4,4],[5,6]]){
  const trials=[-1,3,6].map(id=>spar([id,-1,-1],true,enemy,rank,30))
  console.log('秘境',enemy,trials.map(t=>[t.won,t.moves.length,t.hp]))
  expect(trials[2].moves[1].hit).toBeGreaterThan(trials[0].moves[1].hit)
 }
})
