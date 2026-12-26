import {it,expect} from 'vitest'
import {fresh,advance} from './engine'
import {companions,preview,depart,claim,goods} from './companions'
import {check} from './save'
import {mark,summarize} from './journey'

it('独行和四位故人各有所得，交情降低耗时，出发后不改约',()=>{
 const s=fresh(1)
 const choices=[-1,0,1,2,3].map(id=>preview(s,id))
 expect(new Set(choices.map(t=>JSON.stringify(goods(t)))).size).toBe(5)
 expect(choices.map(t=>t.end)).toEqual([300,240,300,300,300])
 s.realm.people[1].favor=60
 expect(depart(s,1)).toBe(true)
 expect(depart(s,2)).toBe(false)
 expect(s.companions.active?.end).toBe(180)
 s.annals.ends[0]=1
 s.realm.people[1].favor=90
 expect(s.companions.active).toMatchObject({favor:60,aid:false})
 expect(preview(s,1).aid).toBe(true)
})
it('旧档迁移、离线八小时与分段重载一致，归来可追溯',()=>{
 const {companions:_,...old}=fresh(1)
 const s=check(old)
 expect(s.companions).toEqual(companions())
 depart(s,3)
 const before=mark(s)
 let copy=structuredClone(s)
 for(const sec of [299,300,3600,28800]){
  advance(copy,sec*1000+1)
  copy=check(JSON.parse(JSON.stringify(copy)))
 }
 advance(s,28800001)
 expect(copy).toEqual(s)
 expect(summarize(s,before,28800).trip?.ally).toBe(3)
 expect(claim(copy,1)).toBe(true)
 expect(check(copy).companions.history[0].gained).toBe(6)
})
it('未到、重领和上一轮过期指令无效，交情有上限',()=>{
 const s=fresh(1)
 s.realm.people[2].favor=98
 expect(depart(s,4)).toBe(false)
 depart(s,2)
 advance(s,179001)
 expect(claim(s,1)).toBe(false)
 advance(s,180001)
 const dust=s.relics.dust
 expect(claim(s,1)).toBe(true)
 expect(s.relics.dust-dust).toBe(5)
 expect(s.companions.history[0].gained).toBe(2)
 const after=structuredClone(s)
 expect(claim(s,1)).toBe(false)
 expect(s).toEqual(after)
 depart(s,-1)
 advance(s,480001)
 expect(claim(s,1)).toBe(false)
 expect(claim(s,2)).toBe(true)
 expect(check(s).companions.done).toBe(2)
})
it('损坏的时限、人选、序号或虚构的纪事奖励不能导入',()=>{
 const s=fresh(1)
 depart(s,1)
 for(const patch of [{ally:null},{end:9},{ally:99},{serial:0},{aid:true},{favor:-1},{mission:2}]){
  const copy=structuredClone(s)
  Object.assign(copy.companions.active!,patch)
  expect(()=>check(copy)).toThrow()
 }
})
it('完成多轮后保留近十二次，切换方针不抹掉两路回报',()=>{
 const s=fresh(1)
 for(let n=1;n<=14;n++){
  depart(s,n%4)
  advance(s,s.anchor+300000)
  claim(s,n)
  check(s)
 }
 expect(s.companions.history.map(t=>t.serial)).toEqual(Array.from({length:12},(_,i)=>14-i))
 s.annals.ends[8]=s.annals.ends[9]=1
 expect(goods(preview(s,1))).toMatchObject({gold:30,grass:1,ore:2})
})
it('独行保留灵石专长，按任务选人另有回报',()=>{
 const s=fresh(1)
 s.annals.ends.fill(1)
 expect(goods(preview(s,-1)).gold*12).toBeGreaterThan(goods(preview(s,0)).gold*20)
 expect(goods(preview(s,1)).ore).toBe(3)
 s.companions.done++
 expect(goods(preview(s,2)).dust).toBe(7)
 s.companions.done++
 expect(goods(preview(s,3)).grass).toBe(3)
})
