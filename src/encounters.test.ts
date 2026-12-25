import {expect,it} from 'vitest'
import {encounterTick,support} from './encounters'
import {fresh,advance} from './engine'
import {mark,summarize} from './journey'
import {threshold} from './world'
import {check} from './save'

it('缺药优先，有库存的同伴调剂一株，不创造药材',()=>{
 const s=fresh(1),[,a,b,c]=s.realm.people
 c.goal=0;c.grass=0;c.xp=threshold(c)
 c.bonds[1]=a.bonds[3]=80
 b.grass=1
 s.t=90;encounterTick(s)
 expect([s.encounters.actor,s.encounters.partner,s.encounters.task]).toEqual([3,2,0])
 s.t=180;encounterTick(s)
 expect([c.grass,b.grass,c.job]).toEqual([1,0,3])
})
it('闭关锁定的药材不得转赠',()=>{
 const s=fresh(1),[,a,b]=s.realm.people
 a.xp=threshold(a);b.grass=1
 s.t=90;encounterTick(s)
 b.job=3
 s.t=180;encounterTick(s)
 expect([a.grass,b.grass]).toEqual([0,1])
 expect(s.encounters.last).toContain('未能调到')
})
it.each([0,1,2])('目标 %i 决定邀约，同伴优先熟人，支援只扣一次',goal=>{
 const s=fresh(1),[,a,,c]=s.realm.people
 a.goal=goal;a.bonds[3]=c.bonds[1]=46
 s.t=90;encounterTick(s)
 expect([s.encounters.task,s.encounters.partner]).toEqual([goal?2:1,3])
 s.arts.grass=2
 support(s,0);expect(s.arts.grass).toBe(2)
 support(s,1);support(s,1)
 expect(s.arts.grass).toBe(1)
 s.t=180;encounterTick(s);encounterTick(s)
 expect([a.favor,a.bonds[3],c.bonds[1]]).toEqual([14,52,52])
 expect(s.encounters.last).toContain('挚友')
})
it('八小时自然结伴，归来统计按时间段，读档不中断也不重领',()=>{
 const s=fresh(1),start=mark(s)
 advance(s,90001)
 s.arts.grass=1;support(s,1)
 const reload=check(structuredClone(s))
 advance(s,28800001)
 advance(reload,180001)
 const middle=mark(reload)
 advance(reload,28800001)
 expect(check(reload)).toEqual(s)
 expect(summarize(s,start,28800).meetings).toBe(48)
 expect(summarize(s,middle,28620).meetings).toBe(47)
 expect(s.realm.history.length).toBeLessThanOrEqual(400)
})
it('迁移旧存档，拒绝伪造同行',()=>{
 const {encounters,...old}=fresh(1)
 expect(check(old).encounters).toEqual(encounters)
 const s=fresh(1)
 advance(s,90001)
 for(const patch of [{partner:s.encounters.actor},{next:181},{task:3},{done:1},{supported:1}]){
  expect(()=>check({...s,encounters:{...s.encounters,...patch}})).toThrow()
 }
})
it('挚友额外切磋修为，双满时不消耗灵草',()=>{
 const s=fresh(1),[,a,b]=s.realm.people
 a.favor=a.bonds[2]=b.bonds[1]=100
 a.goal=0;s.arts.grass=1
 s.t=90;encounterTick(s);support(s,1)
 s.t=180;encounterTick(s)
 expect([s.arts.grass,a.xp,b.xp]).toEqual([1,15,9])
 expect(s.encounters.totals).toEqual([0,1,0])
})
it('首版同行存档保留原总数，后续分类独立统计',()=>{
 const s=fresh(1)
 advance(s,180001)
 const {totals,prior,...old}=s.encounters
 const copy=check({...s,encounters:old})
 const before=mark(copy)
 advance(copy,780001)
 expect(copy.encounters.done).toBe(2)
 expect(summarize(copy,before,600).counts.reduce((a,b)=>a+b,0)).toBe(1)
 expect(check(copy)).toEqual(copy)
})
