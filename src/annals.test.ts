import {it,expect} from 'vitest'
import {fresh,advance} from './engine'
import {choose,redeem} from './annals'
import {check} from './save'
import {mark,summarize} from './journey'

it('八小时十六篇，旧档迁移后中途重载不改变结果',()=>{
 const {annals,...old}=fresh(3)
 const s=check(old),before=mark(s)
 expect(s.annals).toEqual(annals)
 const copy=fresh(3)
 advance(s,28800003)
 for(let i=1;i<=8;i++){
  advance(copy,i*3600000+3)
  check(copy)
 }
 expect(copy).toEqual(s)
 expect(s.annals.done).toBe(16)
 expect(summarize(s,before,28800).chapters).toBe(16)
 expect(s.annals.ends.filter(Boolean).length).toBeGreaterThanOrEqual(6)
})
it('转折时锁定路线，兑换不透支',()=>{
 const s=fresh(3)
 choose(s,1)
 advance(s,300003)
 const id=s.annals.story
 choose(s,2)
 advance(s,600003)
 expect(s.annals.ends[id*2]).toBe(1)
 redeem(s,true)
 expect(s.arts.grass).toBe(0)
 advance(s,2400003)
 expect(s.annals.ends[s.annals.story*2+1]).toBe(1)
 redeem(s,true);redeem(s,true)
 expect([s.annals.points,s.arts.grass]).toEqual([0,4])
})
it('拒绝伪造图鉴、积分、时间及方针',()=>{
 const s=fresh(1)
 for(const patch of [{points:6},{ends:[]},{next:0},{policy:4},{actor:2}]){
  expect(()=>check({...s,annals:{...s.annals,...patch}})).toThrow()
 }
})
it.each([1,2])('三日后固定路线 %i 解锁十二段后记并改变兑换',policy=>{
 const s=fresh(3)
 choose(s,policy)
 const b=mark(s)
 advance(s,259200003)
 expect(summarize(s,b,259200).legacy).toBe(12)
 const {gold}=s,grass=s.arts.grass
 redeem(s,true);redeem(s,false)
 expect([s.arts.grass-grass,s.gold-gold]).toEqual(policy===1?[10,40]:[4,100])
 expect(check(s)).toEqual(s)
})
