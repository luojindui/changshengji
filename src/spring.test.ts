import {it,expect} from 'vitest'
import {fresh,advance} from './engine'
import {respond,springTick} from './spring'
import {mark,summarize} from './journey'
import {check} from './save'

function firstHarvest(){
 const s=fresh(1)
 s.arts.crops=1
 s.arts.grass=1
 advance(s,1001)
 return s
}
it.each([true,false])('断泉分支 %s 离线与分段读档一致，奖励仅一次',donate=>{
 const s=firstHarvest()
 respond(s,donate)
 const before=mark(s)
 const copy=check(structuredClone(s))
 respond(s,!donate)
 advance(s,28801001)
 advance(copy,60001)
 const restored=check(structuredClone(copy))
 advance(restored,28801001)
 expect(restored).toEqual(s)
 expect(summarize(s,before,28800).spring).toBe(donate?4:5)
 expect(s.arts.grass).toBe(donate?4:1)
 expect(s.realm.people[donate?3:1].favor).toBe(donate?22:16)
 const settled=structuredClone(s)
 respond(s,donate);springTick(s)
 expect(s).toEqual(settled)
})
it('旧档补发，缺草不扣，非法截止时间拒绝',()=>{
 const {spring,...old}=firstHarvest()
 const s=check(old)
 s.arts.grass=0
 springTick(s);respond(s,true)
 expect(s.spring.stage).toBe(1)
 respond(s,false)
 expect(()=>check({...s,spring:{stage:3,due:s.t+301}})).toThrow()
})
it('修渠可促成挚友，双方关系一致',()=>{
 const s=firstHarvest()
 const p=s.realm.people
 p[1].bonds[3]=p[3].bonds[1]=42
 respond(s,false)
 s.t+=300
 springTick(s)
 expect(p[1].bonds[3]).toBe(52)
 expect(p[3].bonds[1]).toBe(52)
 expect(s.arts.ore).toBe(2)
 expect(s.realm.history.at(-2)?.msg).toContain('挚友')
})
