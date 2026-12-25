import {expect,it} from 'vitest'
import {finishers,fresh,applyKit,encounter,stats,spar,advance} from './engine'
import {acquire,count,grade,lockStack,recast,salvage,variants} from './relics'
import {check} from './save'
import {mark,summarize} from './journey'

it('旧档普通装备数量与强化不变',()=>{
 const s=fresh(1)
 s.bag[0]=5;s.arts.forged[0]=1
 applyKit(s,[0,-1,-1],true);encounter(s,0)
 const {relics,...legacy}=s
 const migrated=check(legacy)
 expect(migrated).toEqual(s)
 expect(count(migrated.relics,migrated.bag,0,0)).toBe(5)
})
it('锁定和最后一件保护，分解不能超扣',()=>{
 const s=fresh(1)
 s.bag[0]=5;lockStack(s,0,0)
 expect(salvage(s,0,0,1)).toBe(false)
 lockStack(s,0,0)
 expect(salvage(s,0,0,5)).toBe(false)
 expect(salvage(s,0,0,4)).toBe(true)
 expect(salvage(s,0,0,1)).toBe(false)
 expect([s.bag[0],s.relics.dust]).toEqual([1,4])
})
it('再铸保留原件且不允许分解珍品',()=>{
 const s=fresh(1)
 s.bag[0]=1;s.relics.dust=30
 const seed=s.relics.seed
 const c=recast(s,0)!
 expect(grade(c)).toBeGreaterThanOrEqual(3)
 expect(recast(s,0)).toBeUndefined()
 expect([s.bag[0],s.relics.dust]).toEqual([2,0])
 s.relics.seed=seed;acquire(s,0,3)
 expect(salvage(s,0,c,1)).toBe(false)
})
it('试配不影响当前战斗，下一战继承词条，与试剑一致',()=>{
 const s=fresh(1)
 s.rank=3;s.hp=220
 const c=acquire(s,3,6).code
 encounter(s,0)
 const before=stats(s)
 expect(applyKit(s,[3,-1,-1],true,[c,0,0])).toBe(true)
 expect(stats(s)).toEqual(before)
 expect(applyKit(s,[3,-1,-1],true,[0,0,0])).toBe(false)
 const preview=spar(s.equip,true,3,3,30,s.arts,s.profile,s.relics.saved)
 encounter(s,3);s.hp=stats(s).max
 expect(stats(s)).toEqual(preview.stats)
 advance(s,1+preview.moves.length*2000)
 expect(s.hp).toBe(preview.hp)
})
it('拒绝伪造的数量、锁和穿戴词条',()=>{
 const s=fresh(1)
 for(const diff of [{limit:3},{locks:[1]},{saved:[1,0,0]},{stored:Array(126).fill(1)}]){
  expect(()=>check({...s,relics:{...s.relics,...diff}})).toThrow()
 }
})
it('八小时开关分解结果守恒，不影响世界或掉落序列，读档与批量一致',()=>{
 const keep=fresh(1),auto=fresh(1)
 auto.relics.limit=2
 let split=structuredClone(auto)
 const before=mark(auto)
 advance(keep,28800001);advance(auto,28800001)
 for(let i=0;i<8;i++){
  advance(split,split.anchor+3600000)
  split=check(structuredClone(split))
 }
 expect(auto).toEqual(split)
 expect(auto.seed).toBe(keep.seed)
 expect(auto.relics.seed).toBe(keep.relics.seed)
 expect(auto.realm).toEqual(keep.realm)
 const total=(a:number[])=>a.reduce((sum,n)=>sum+n,0)
 expect(total(auto.bag)+auto.relics.recycled).toBe(total(keep.bag))
 const {loot}=summarize(auto,before,28800)
 expect(loot.recycled).toBeGreaterThan(0)
 expect(loot.dust).toBe(auto.relics.dust)
 for(let i=0;i<7;i++)expect(variants(auto.relics,auto.bag,i)).toEqual(variants(keep.relics,keep.bag,i))
 console.log('器尘实测',total(keep.bag),total(auto.bag),loot.recycled,loot.dust)
})
it.each(finishers)('%s 的试剑与实战一致，本场不随换派改变',name=>{
 const s=fresh(1),school=finishers.indexOf(name)
 s.rank=3
 const preview=spar(s.equip,true,3,3,30,s.arts,s.profile,s.relics.saved,school)
 expect(preview.moves.map(m=>m.move)).toContain(name)
 if(school>=1&&school<=3)expect(preview.moves.find(m=>m.move===name)?.effect).toContain(['','眩晕','护盾','回血'][school])
 expect(applyKit(s,s.equip,true,s.relics.saved,school)).toBe(true)
 encounter(s,3);s.hp=stats(s).max
 const next=(school+1)%5
 expect(applyKit(s,s.equip,true,s.relics.saved,next)).toBe(true)
 const moves:string[]=[]
 for(let i=0;i<preview.moves.length*2;i++)advance(s,s.anchor+1000,e=>moves.push(e.move))
 expect(moves).toEqual(preview.moves.map(m=>m.move))
 expect(s.hp).toBe(preview.hp)
 encounter(s,3)
 expect(s.relics.fighting).toBe(next)
})
