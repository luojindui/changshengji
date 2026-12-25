import {expect,it} from 'vitest'
import {fresh,advance,step} from './engine'
import {check} from './save'
import {feuding,reconcile,repay} from './karma'
import {threshold} from './world'
import {encounterTick} from './encounters'
import {mark,summarize} from './journey'

function contested(){
 const s=fresh(1),[,a,b]=s.realm.people
 a.bonds[2]=b.bonds[1]=54
 a.job=b.job=0;a.end=b.end=1
 step(s)
 return s
}
it('争夺一株草，双方关系跌破挚友，暂避切磋',()=>{
 const s=contested(),[,a,b,c]=s.realm.people
 expect([a.grass,b.grass,a.bonds[2],b.bonds[1]]).toEqual([1,0,42,42])
 a.job=b.job=1;c.job=2;a.end=2
 step(s)
 expect(a.bonds[2]).toBe(42)
 expect(feuding(s,1,2)).toBe(true)
})
it('过期、重复与缺草调停不扣费，和解恢复双向交情',()=>{
 const s=contested(),until=s.karma.ties[0].until
 reconcile(s,0,until)
 expect(s.karma.settled).toBe(0)
 s.arts.grass=2
 reconcile(s,0,until+1)
 expect(s.arts.grass).toBe(2)
 reconcile(s,0,until);reconcile(s,0,until)
 expect([s.arts.grass,s.karma.settled,s.realm.people[1].bonds[2],s.realm.people[2].bonds[1]]).toEqual([1,1,54,54])
})
it('无人介入十分钟自行和解',()=>{
 const s=contested()
 for(let i=0;i<599;i++)step(s)
 expect(feuding(s,1,2)).toBe(true)
 step(s)
 expect(feuding(s,1,2)).toBe(false)
 expect(s.karma.settled).toBeGreaterThan(0)
})
it('借药后仅能还一次，修满顺延，修为封顶',()=>{
 const s=fresh(1),[,a,b]=s.realm.people
 a.xp=threshold(a);b.grass=1
 s.t=90;encounterTick(s);s.t=180;encounterTick(s)
 expect([s.karma.loans,s.karma.ties[0].debtor,b.grass]).toEqual([1,1,0])
 b.xp=threshold(b);repay(s,2,1,1)
 expect(s.karma.repaid).toBe(0)
 b.xp-=4;repay(s,1,2,1);repay(s,2,1,1)
 expect([b.xp,s.karma.repaid,s.karma.ties[0].debtor]).toEqual([threshold(b),1,0])
})
it('离线统计和中途恢复一致，拒绝无效关系与伪造到期时间',()=>{
 const s=fresh(1),start=mark(s)
 advance(s,310001)
 const copy=check(structuredClone(s))
 advance(s,28800001)
 advance(copy,28800001)
 expect(check(copy)).toEqual(s)
 expect(summarize(s,start,28800).karma.every(n=>n>0)).toBe(true)
 for(const diff of [{debtor:3},{until:s.t+601}]){
  const bad=structuredClone(s)
  Object.assign(bad.karma.ties[0],diff)
  expect(()=>check(bad)).toThrow()
 }
})
it('旧档不追溯失和',()=>{
 const {karma,...old}=fresh(1)
 expect(check(old).karma).toEqual(karma)
})
it('自然和解仅恢复四点，过期按钮不能补领',()=>{
 const s=contested()
 const due=s.karma.ties[0].until
 s.t=due;s.arts.grass=1
 reconcile(s,0,due,false)
 reconcile(s,0,due)
 expect([s.realm.people[1].bonds[2],s.realm.people[2].bonds[1],s.arts.grass]).toEqual([46,46,1])
})
