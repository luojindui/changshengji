import {expect,it} from 'vitest'
import {advance,fresh,gift,step} from './engine'
import {offer,threshold,progressWorld} from './world'
import {check} from './save'

it('同时采药只发放一份，落空的修士另行安排',()=>{
 const s=fresh(1),[a,b]=s.realm.people.slice(1)
 a.job=b.job=0;a.end=b.end=1
 step(s)
 expect([a.grass,b.grass]).toEqual([1,0])
 expect(b.job).not.toBe(0)
 expect(s.realm.harvest).toBe(121)
 expect(s.regen).toBe(0)
})
it('赠药改变修士计划，重复请求不多扣',()=>{
 const s=fresh(1),p=s.realm.people[3]
 s.herb=2;p.xp=threshold(p)
 offer(s,3);offer(s,3)
 expect([s.herb,p.favor,p.job]).toEqual([1,25,3])
 advance(s,1+p.end*1000)
 expect([p.level,p.grass]).toEqual([2,0])
 const last=s.realm.history.filter(e=>e.person===3&&e.kind===2).at(-1)!
 expect(s.realm.history.find(e=>e.id===last.from)?.msg).toContain('赠予')
 expect(p.thanksDue).toBe(false)
 expect(s.realm.history.at(-1)?.from).toBe(last.id)
 expect(s.gold).toBeGreaterThanOrEqual(12)
 const copy=check(structuredClone(s))
 advance(copy,copy.anchor+28800000)
 expect(copy.realm.history.filter(e=>e.msg.includes('寄来'))).toHaveLength(1)
})
it('切磋双方同步交情，挚友有额外修为',()=>{
 const s=fresh(11),[,a,b]=s.realm.people
 a.job=b.job=1;a.end=1
 a.bonds[2]=b.bonds[1]=48
 step(s)
 expect(a.bonds[2]).toBe(50)
 expect(b.bonds[1]).toBe(50)
 expect(s.realm.history.at(-1)?.msg).toContain('挚友')
 const gain=a.xp
 a.end=2;a.job=1
 step(s)
 expect(a.xp-gain).toBe(gain+3)
})
it('旧档补齐人物并保留原有采药记忆，重载不重复迁移',()=>{
 const s=fresh(1)
 s.pick=true;advance(s,30001);gift(s)
 const {realm,...old}=s
 const loaded=check(old)
 expect(loaded.realm.history.map(e=>e.msg)).toEqual(s.events.map(e=>e.msg))
 expect(loaded.realm.people[3].end).toBe(65)
 expect(check(structuredClone(loaded))).toEqual(loaded)
})
it('拒绝无效修士和循环记录',()=>{
 const s=fresh(1)
 s.realm.people[1].end=0
 expect(()=>check(s)).toThrow()
 const b=fresh(1)
 b.realm.history[0].from=1
 expect(()=>check(b)).toThrow()
})
it.each([1,9,1777])('八小时分段恢复并校验境界，种子 %i',seed=>{
 const a=fresh(seed)
 let b=fresh(seed)
 advance(a,seed+28800000)
 for(let i=1;i<=8;i++){
  advance(b,seed+i*3600000)
  b=check(structuredClone(b))
 }
 expect(a).toEqual(b)
 expect(a.realm.people.slice(1).every(p=>p.level<9)).toBe(true)
 expect(a.realm.people[1].level).toBeGreaterThan(2)
 expect(a.realm.history.some(e=>e.person===0&&e.kind===2)).toBe(true)
})
it('独立世界推进不消耗玩家战利品随机数',()=>{
 const s=fresh(1)
 for(s.t=1;s.t<=18000;s.t++)progressWorld(s)
 expect(s.seed).toBe(1234)
})
