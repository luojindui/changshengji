import {expect,it} from 'vitest'
import {advance,fresh,gift,ready,rise,step,type State} from './engine'
import {accept,join,raid,turnIn,redeem} from './sect'
import {check} from './save'

function waitFor(s:State,goal:()=>boolean,limit:number){
 const until=s.t+limit
 while(s.t<until&&!goal())step(s)
 expect(goal(),JSON.stringify([s.profile,s.t,s.rank,s.action,s.fails])).toBe(true)
 return s.t
}

const origins=Array.from({length:15},(_,i)=>({
 name:'问道',root:Math.floor(i/3),talent:i%3,guide:true
}))
it.each(origins)('灵根 $root 天赋 $talent 默认计划与零换装两章通关',p=>{
 const s=fresh(1,p)
 const first=waitFor(s,()=>s.rank===1,60)
 const foundation=waitFor(s,()=>ready(s),2100-first)
 expect(foundation).toBeGreaterThanOrEqual(900)
 const sand=s.sand
 rise(s);rise(s)
 expect([s.rank,s.sand]).toEqual([4,sand-3])
 join(s)
 for(let n=0;n<2;n++){
  accept(s,0)
  waitFor(s,()=>s.kills-s.sect.baseline>=8,900)
  turnIn(s)
 }
 redeem(s)
 waitFor(s,()=>s.rank===6,4000)
 for(let i=0;i<2;i++){
  expect(raid(s,i)).toBe(true)
  waitFor(s,()=>s.sect.wins[i]===1,200)
 }
 waitFor(s,()=>ready(s),5000)
 rise(s);rise(s)
 expect([s.rank,s.sect.elixir]).toEqual([7,false])
 expect(check(structuredClone(s))).toEqual(s)
 console.log('通关秒数',p.root,p.talent,first,foundation,s.t)
})

it.each([[0,5500],[1,7320],[2,5430]])('林晚舟路线 %i 读档后保持炼丹和突破时间',(id,brew)=>{
 const s=fresh(1,origins[7])
 s.pick=id!==0
 advance(s,30001)
 if(id===2)gift(s)
 expect(s.herb).toBe(Number(id===1))
 const copy=check(structuredClone(s))
 advance(copy,brew*1000)
 expect(copy.stage).toBe(2)
 step(copy)
 expect(copy.stage).toBe(3)
 advance(copy,(brew+5400)*1000)
 expect(copy.stage).toBe(3)
 step(copy)
 expect(copy.stage).toBe(4)
 expect(copy.gift).toBe(id===2)
})

it('水灵根道体连续八小时、批量补算、逐小时恢复全状态一致',()=>{
 const live=fresh(1,origins[8]),batch=structuredClone(live)
 let split=structuredClone(live)
 for(let i=0;i<28800;i++)step(live)
 advance(batch,28800001)
 for(let h=1;h<=8;h++){
  advance(split,h*3600000+1)
  split=check(JSON.parse(JSON.stringify(split)))
  expect(advance(split,split.anchor)).toBe(0)
 }
 expect(split).toEqual(batch)
 expect(batch).toEqual(live)
})
