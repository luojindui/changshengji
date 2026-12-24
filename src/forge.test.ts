import {expect,it} from 'vitest'
import {fresh,applyKit,spar,advance,encounter} from './engine'
import {check} from './save'

it('预演快剑与空装，不消耗物品或影响实战随机数',()=>{
 const s=fresh(1), snapshot=structuredClone(s)
 const fast=spar([3,-1,-1],true,3,3,30)
 const bare=spar(s.equip,true,3,3,30)
 expect([fast.firstBurst,fast.moves.length,fast.hp]).toEqual([4,7,158])
 expect([bare.firstBurst,bare.moves.length,bare.hp]).toEqual([5,9,124])
 expect(s).toEqual(snapshot)
})
it('未持有或槽位错误不可应用',()=>{
 const s=fresh(1)
 s.bag[4]=1
 expect(applyKit(s,[4,-1,-1],false)).toBe(false)
 expect(applyKit(s,[3,4,-1],false)).toBe(false)
 expect(s.guard).toBe(true)
})
it('切换装备不改变当前战斗，下场以新方案出招',()=>{
 const s=fresh(1)
 s.rank=3;s.hp=220;s.bag[3]=1
 encounter(s,3)
 expect(applyKit(s,[3,-1,-1],false)).toBe(true)
 advance(s,2001)
 expect(s.shield).toBe(23)
 expect(s.wear[0]).toBe(-1)
 encounter(s,3)
 advance(s,4001)
 expect(s.swords).toBe(3)
 expect(s.report[0]).toContain('流光剑')
 expect(s.shield).toBe(0)
})
it('兼容旧档并验证起手字段',()=>{
 const {guard,opening,...legacy}=fresh(1)
 expect(check(legacy)).toEqual(fresh(1))
 expect(()=>check({...legacy,guard:1})).toThrow()
})
it('试剑与实战在所有武器及起手下保持一致',()=>{
 for(const sword of [-1,0,3,6])for(const guard of [true,false]){
  const s=fresh(1)
  s.rank=3;s.hp=220;s.guard=guard;s.equip=[sword,4,-1]
  const result=spar(s.equip,guard,3,s.rank,s.risk)
  encounter(s,3)
  advance(s,1+result.moves.length*2000)
  expect(s.won).toBe(result.won)
  expect(s.hp).toBe(result.hp)
 }
})
