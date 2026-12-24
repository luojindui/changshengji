import {it,expect} from 'vitest'
import {fresh,advance,step,ready,rise,spar,encounter,type State} from './engine'
import {accept,join,raid,turnIn,redeem,reply,trade,price,route,owned} from './sect'
import {check} from './save'
function until(s:State,goal:()=>boolean,limit:number){
 for(let i=0;i<limit&&!goal();i++)step(s)
 expect(goal()).toBe(true)
}
it('新档仅靠默认装备可由凡人走至金丹',()=>{
 const s=fresh(1)
 until(s,()=>s.rank===1,70)
 join(s)
 for(let i=0;i<2;i++){
  const target=s.kills+8
  accept(s,0)
  until(s,()=>s.kills>=target,2400)
  turnIn(s);turnIn(s)
 }
 expect([s.sect.credit,s.sect.title]).toEqual([40,2])
 redeem(s);redeem(s)
 expect(s.sect.credit).toBe(0)
 until(s,()=>ready(s),2400);rise(s)
 expect(s.rank).toBe(4)
 expect(raid(s,1)).toBe(false)
 until(s,()=>s.rank===6,4000)
 for(let i=0;i<2;i++){
  expect(raid(s,i)).toBe(true)
  expect(raid(s,i)).toBe(false)
  until(s,()=>s.sect.wins[i]===1,150)
 }
 until(s,()=>ready(s),5000)
 rise(s);rise(s)
 expect([s.rank,s.sect.elixir,s.sect.wins]).toEqual([7,false,[1,1]])
 expect(check(structuredClone(s))).toEqual(s)
})
it('筑基后自动计划按悬赏切换修炼和历练',()=>{
 const s=fresh(1)
 s.rank=4;s.hp=300;join(s);step(s)
 expect(s.action).toBe('打坐')
 accept(s,0);step(s)
 expect(s.dest).toBe('青云山')
 until(s,()=>s.kills>=8,300)
 turnIn(s)
 until(s,()=>s.action==='打坐',100)
 expect(s.loc).toBe('栖云居')
})
it('坊市交易守恒，拒绝无货、余额不足与即时套利',()=>{
 const s=fresh(1)
 expect(trade(s,0,true)).toBe(false)
 s.gold=500
 const cash=s.gold+s.sect.cash
 for(let i=0;i<3;i++){
  const start=s.gold,stock=s.sect.stock[i]
  expect(trade(s,i,true)).toBe(true)
  expect(owned(s)[i]).toBe(1)
  expect(trade(s,i,false)).toBe(true)
  expect(s.gold).toBeLessThan(start)
  expect(s.sect.stock[i]).toBe(stock)
  expect(s.gold+s.sect.cash).toBe(cash)
 }
 const before=price(s,1).buy
 advance(s,60001)
 expect(price(s,1).buy).not.toBe(before)
 s.sect.stock[1]=0
 expect(trade(s,1,true)).toBe(false)
})
it('物资悬赏不足不能交，累计贡献不因兑换下降',()=>{
 const s=fresh(1)
 s.rank=1;join(s);accept(s,1);turnIn(s)
 expect(s.sect.completed).toBe(0)
 s.arts.grass=6;turnIn(s)
 s.arts.ore=12
 for(let i=0;i<4;i++){accept(s,2);turnIn(s)}
 redeem(s)
 expect([s.sect.title,s.sect.merit,s.sect.credit,s.arts.ore]).toEqual([3,115,75,0])
})
it('来信只结算一次，护盾不延续到下场',()=>{
 const s=fresh(1);s.rank=4;s.arts.ore=2;s.arts.crops=1;s.arts.grass=4
 step(s)
 expect(s.sect.letters).toEqual([1,1,1,1])
 for(let i=0;i<4;i++){reply(s,i,true);reply(s,i,true)}
 expect([s.gold,s.arts.ore,s.arts.grass]).toEqual([56,2,0])
 until(s,()=>s.foe===4,100)
 expect(s.shield).toBe(60)
 encounter(s,4)
 expect(s.shield).toBe(0)
})
it('自动行程先采药，资源不足历练，满足后打坐',()=>{
 const s=fresh(1)
 s.sect.enabled=true
 expect(route(s,100,120)).toBe(0)
 advance(s,20001)
 expect(s.herb).toBe(1)
 expect(route(s,100,120)).toBe(1)
 s.sand=3;s.arts.ore=3
 expect(route(s,100,120)).toBe(2)
})
it('新秘境的试剑不产生真实奖励',()=>{
 for(const id of [4,5]){
  const s=fresh(1);s.rank=6;s.hp=480;s.loc=id===4?'寒月峡':'赤龙渊'
  const preview=spar(s.equip,true,id,6,30,s.arts)
  expect(s.gold).toBe(0)
  encounter(s,id);advance(s,1+preview.moves.length*2000)
  expect(s.hp).toBe(preview.hp)
  expect(s.sect.wins[id-4]).toBe(1)
 }
})
it('旧档补齐宗门、非法行程拒绝、离线行程与坊市分批一致',()=>{
 const {sect,...old}=fresh(1)
 const a=check(old)
 expect(a.sect).toEqual(sect)
 a.sect.enabled=true;a.arts.automatic=true
 let b=structuredClone(a)
 advance(a,28800001)
 for(let i=1;i<=8;i++){advance(b,i*3600000+1);b=check(structuredClone(b))}
 expect(a).toEqual(b)
 b.sect.routes[0].act=10
 expect(()=>check(b)).toThrow()
})
