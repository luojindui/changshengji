import {it,expect} from 'vitest'
import {fresh,step,advance,ready,rise,gift,encounter,linHarvested} from './engine'
it('结算首胜仅发送一次实伤和战利品，补算不重播',()=>{
 const s=fresh(0)
 s.rank=3;s.hp=220;s.loc='青云山'
 encounter(s,3)
 const frames:unknown[]=[]
 const receive=(event:unknown)=>frames.push(event)
 advance(s,17000,receive)
 expect(frames).toHaveLength(0)
 advance(s,18000,receive)
 advance(s,18000,receive)
 expect(frames).toEqual([{foe:3,move:'万剑归宗',hurt:0,hit:55,loot:'灵石 +30 · 赤纹剑'}])
})
it('挂机筑基只扣一次',()=>{
 const s=fresh(0);advance(s,60000);expect(s.rank).toBe(1)
 while(!ready(s)&&s.t<2101)step(s)
 expect(ready(s)).toBe(true);expect(s.t).toBeGreaterThanOrEqual(900)
 console.log('筑基条件达成',s.t)
 const sand=s.sand;rise(s);rise(s);expect(s.sand).toBe(sand-3)
})
it.each([[0,10900],[1,12720],[2,10830]])('百草谷路线 %i',(id,end)=>{
 const s=fresh(0);s.pick=!!id;advance(s,30000);if(id===2)gift(s)
 advance(s,end*1000-1);expect(s.stage).toBe(3);step(s);expect(s.stage).toBe(4)
 expect(s.gift).toBe(id===2)
})
it('同时采集',()=>{
 const s=fresh(0);advance(s,80000);s.pick=true;advance(s,100000)
 expect([s.herb,s.stage]).toEqual([1,1])
})
it.each([[-1,9,124],[3,7,158]])('赤焰狼 %i',(weapon,n,hp)=>{
 const s=fresh(0);s.rank=3;s.hp=220;s.equip[0]=weapon;encounter(s,3)
 advance(s,n*2000);expect(s.won).toBe(true);expect(s.hp).toBe(hp)
})
it('8 小时恢复与逐秒一致',()=>{
 const a=fresh(0),b=fresh(0);let c=fresh(0)
 for(let i=0;i<28800;i++)step(a)
 advance(b,28800000)
 for(let i=1;i<=8;i++){advance(c,i*3600000);c=JSON.parse(JSON.stringify(c))}
 expect(advance(c,28800000)).toBe(0);expect(a).toEqual(b);expect(b).toEqual(c)
})

it('地图只在林晚舟本轮抢先采走时提示她，成熟后清除',()=>{
 const s=fresh(1)
 advance(s,100001)
 expect(linHarvested(s)).toBe(true)
 advance(s,1900001)
 expect(linHarvested(s)).toBe(false)
 const early=fresh(1)
 early.pick=true
 advance(early,100001)
 expect(early.herb).toBe(1)
 expect(linHarvested(early)).toBe(false)
})
