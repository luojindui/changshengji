import {expect,it} from 'vitest'
import {fresh,advance,step,stats,encounter,spar,caps,type State} from './engine'
import {execute,upgrade,toggleBook,total,water} from './arts'
import {check} from './save'
function act(s:State,id:number){return execute(s,id,stats(s).max,caps[s.rank])}
it('队列等待成熟，开炉后恢复日常规则',()=>{
 const s=fresh(1),a=s.arts
 a.queue=[1,0,3];a.automatic=true
 advance(s,60001)
 expect(a.queue).toEqual([0,3])
 advance(s,62001)
 expect(a.queue).toEqual([])
 expect(a.recipe).toBe(1)
 expect(a.field).toBe(0)
 step(s);expect(a.field).toBe(123)
})
it('升级增加打坐灵气加成，不重复扣费',()=>{
 const s=fresh(1);s.gold=80
 upgrade(s,'building',0);upgrade(s,'building',0)
 advance(s,10001)
 expect([s.xp,s.gold]).toEqual([21,0])
})

it('每茬只浇灌一次，成熟后只收一次，留田不丢失',()=>{
 const s=fresh(1)
 expect(act(s,1)).toBe(true)
 water(s);water(s)
 expect(s.arts.field).toBe(45)
 advance(s,44001)
 expect(act(s,0)).toBe(false)
 advance(s,46001)
 expect(act(s,0)).toBe(true)
 expect(act(s,0)).toBe(false)
 expect(s.arts.grass).toBe(3)
})
it('在炉丹药成功率固定，重新载入不重复炼制',()=>{
 const s=fresh(1);s.arts.grass=8;s.gold=200
 expect(act(s,2)).toBe(true)
 expect(act(s,3)).toBe(false)
 upgrade(s,'building',1)
 expect(s.arts.chance).toBe(85)
 advance(s,19001)
 const loaded=check(structuredClone(s))
 advance(loaded,20001);advance(loaded,20001)
 expect(loaded.arts.cycles).toBe(1)
 expect(loaded.arts.grass).toBe(6)
 expect(loaded.seed).toBe(1234)
})
it.each([[1800,0],[0,1],[1972,2]])('丹炉抽取 %i', (seed,expected)=>{
 const s=fresh(1);s.arts.seed=seed;s.arts.grass=2
 act(s,2);advance(s,20001)
 expect(s.arts.stock[0]+2*s.arts.stock[1]).toBe(expected)
})
it('聚气持续 60 秒，拒绝叠加与满血服药',()=>{
 const s=fresh(1)
 s.arts.stock=[1,0,1,1];s.plan='潜心修炼'
 expect(act(s,4)).toBe(false);expect(act(s,5)).toBe(true);expect(act(s,5)).toBe(false)
 advance(s,60001)
 expect(s.xp).toBe(60)
 expect(total(s.arts,1)).toBe(1)
})
it('跳过缺料规则，遵守优先级和暂停',()=>{
 const s=fresh(1),a=s.arts
 a.rules=[3,2,1].map(d=>({when:0,value:0,do:d,enabled:true}))
 a.automatic=true;a.grass=2
 step(s);expect(a.furnace).toBe(21);expect(a.field).toBe(0)
 a.automatic=false;step(s);expect(a.field).toBe(0)
 a.automatic=true;step(s);expect(a.field).toBe(63)
})
it('强化和功法参与实战与试剑，战中不能升级',()=>{
 const s=fresh(1);s.gold=500;s.arts.ore=3;s.bag[3]=1;s.equip[0]=3;s.rank=3
 upgrade(s,'forge',3);upgrade(s,'forge',3)
 for(const i of [0,1,2]){upgrade(s,'book',i);toggleBook(s,i)}
 expect(s.arts.active).toEqual([0,1])
 expect(s.arts.ore).toBe(2)
 encounter(s,3)
 expect(stats(s)).toEqual({atk:30,def:10,max:220})
 const before=s.gold
 upgrade(s,'book',2);toggleBook(s,0);expect(s.gold).toBe(before)
 const trial=spar(s.equip,true,3,3,30,s.arts)
 expect(trial.stats).toEqual(stats(s))
})
it('旧存档迁移并拒绝损坏的规则',()=>{
 const {arts,...old}=fresh(1)
 expect(check(old).arts).toEqual(arts)
 arts.rules[0].do=99
 expect(()=>check({...old,arts})).toThrow()
})
it('八小时分批恢复与一次补算一致，保留灵芝与灵砂',()=>{
 const a=fresh(1)
 a.arts.automatic=true;a.herb=1;a.sand=5;a.plan='潜心修炼'
 let b=structuredClone(a)
 advance(a,28800001)
 for(let i=1;i<=8;i++){advance(b,1+i*3600000);b=check(structuredClone(b))}
 expect(b).toEqual(a);expect(a.herb).toBe(1);expect(a.sand).toBe(5)
 expect(a.arts.crops).toBeGreaterThan(400)
 expect(a.arts.cycles).toBeGreaterThan(0)
})
