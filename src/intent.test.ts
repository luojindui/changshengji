import {expect,it} from 'vitest'
import {advance,encounter,fresh,gift,outlook,retreat,step} from './engine'
import {check} from './save'
import {record} from './world'

it('自动升阶保留溢出，手动关口仍封顶',()=>{
 const s=fresh(1)
 s.xp=119
 step(s)
 expect([s.rank,s.xp]).toEqual([1,1])
 s.rank=3;s.xp=899;s.plan='潜心修炼'
 step(s)
 expect([s.rank,s.xp]).toEqual([3,900])
})
it('读取行意不消耗采药指令或战利品随机数',()=>{
 const s=fresh(1)
 s.pick=true
 const before=structuredClone(s)
 expect(outlook(s)).toContain('百草谷')
 expect(s).toEqual(before)
 step(s)
 expect(s.dest).toBe('百草谷')
})
it('主动撤退可断点恢复，回府疗伤后恢复原计划',()=>{
 const s=fresh(1)
 s.loc='青云山';s.hp=80;s.plan='持续历练'
 encounter(s,2)
 s.life=1
 retreat(s);retreat(s)
 const copy=check(structuredClone(s))
 advance(copy,10001)
 expect([copy.loc,copy.gold,copy.kills,copy.sand]).toEqual(['栖云居',0,0,0])
 advance(copy,30001)
 expect(copy.hp).toBe(100)
 step(copy)
 expect(copy.dest).toBe('青云山')
})
it('大量玩家日常不挤掉林晚舟赠药与突破因果',()=>{
 const s=fresh(1)
 s.pick=true;advance(s,30001);gift(s);advance(s,10900001)
 const life=s.realm.history.filter(e=>e.person===0)
 for(let i=0;i<900;i++)record(s,'交付悬赏',-1,0,3)
 expect(check(s).realm.history.filter(e=>e.person===0)).toEqual(life)
 expect(s.realm.history).toHaveLength(400)
})
