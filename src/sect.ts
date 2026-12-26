import type {State} from './engine'
import {record,names} from './world'

export const titles=['散修','外门弟子','内门弟子','亲传弟子']
export const zones=['寒月峡','赤龙渊']
export const goods=['灵草','玄铁','灵砂']
export const orders=['巡山除妖','药圃补给','锻台备料']
export const requirements=[8,6,3]
export const rewards=[20,15,25]
export const letters=[
 {who:2,title:'青云招贤',text:'山门今日收徒，愿来青云宗修行吗？拜入外门可领取 20 灵石。'},
 {who:3,title:'药圃告急',text:'急需灵草 4 份。可否匀我一些？回赠玄铁 2 块。'},
 {who:1,title:'以铁易砂',text:'我愿用 36 灵石收购 2 块玄铁。'},
 {who:1,title:'寒峡之约',text:'一同前往寒月峡吧！接信后安排一次挑战，赵无极助阵，开场额外获得 60 护盾。'}
]
export const triggers=['灵芝成熟','玄铁不足','灵砂不足','气血低于 %','修为低于 %','随时']
export const trips=['采集灵芝','青云山历练','回府打坐']
export type Route={when:number,limit:number,act:number,on:boolean}
export function sectState(){
 return {
  title:0,credit:0,merit:0,contract:-1,baseline:0,completed:0,elixir:false,
  stock:[12,8,8],cash:600,letters:[0,0,0,0],expedition:-1,escort:false,
  wins:[0,0],enabled:false,routes:[
   {when:0,limit:0,act:0,on:true},{when:1,limit:3,act:1,on:true},
   {when:2,limit:3,act:1,on:true},{when:4,limit:90,act:2,on:true}
  ] as Route[]
 }
}
export type Sect=ReturnType<typeof sectState>
export function validSect(g:Sect){
 const int=(x:number,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=min&&x<=max
 const list=(a:number[],n:number,max:number)=>Array.isArray(a)&&a.length===n&&a.every(x=>int(x,0,max))
 return !!g&&int(g.title,0,3)&&int(g.contract,-1,2)&&int(g.expedition,-1,1)&&
 [g.credit,g.merit,g.baseline,g.completed,g.cash].every(n=>int(n))&&g.merit>=g.credit&&
 list(g.stock,3,40)&&list(g.letters,4,3)&&list(g.wins,2,Number.MAX_SAFE_INTEGER)&&
 [g.enabled,g.escort,g.elixir].every(x=>typeof x==='boolean')&&
 Array.isArray(g.routes)&&g.routes.length<=8&&g.routes.every(r=>r&&int(r.when,0,5)&&int(r.limit,0,999)&&int(r.act,0,2)&&typeof r.on==='boolean')
}
export function price(s:State,id:number){
 const cost=Math.ceil([9,24,17][id]*(1.4-Math.min(20,s.sect.stock[id])*.04))
 return {buy:cost,sell:Math.floor(cost*.65)}
}
export function owned(s:State){return [s.arts.grass,s.arts.ore,s.sand]}
export function trade(s:State,id:number,buy:boolean){
 const g=s.sect
 if(!goods[id])return false
 const value=price(s,id)
 if(buy?(!g.stock[id]||s.gold<value.buy):(!owned(s)[id]||g.cash<value.sell||g.stock[id]>=40))return false
 const delta=buy?1:-1,cost=buy?value.buy:-value.sell
 g.cash+=cost;s.gold-=cost;g.stock[id]-=delta
 if(id===0)s.arts.grass+=delta
 if(id===1)s.arts.ore+=delta
 if(id===2)s.sand+=delta
 return true
}
export function daily(s:State){
 const g=s.sect
 if(s.t%60===0){
  // Each market day one shipment arrives and another good is consumed.
  const id=(s.t/60)%3
  if(g.stock[id]<40)g.stock[id]++
  const out=(id+1)%3
  if(g.stock[out]){g.cash+=price(s,out).buy;g.stock[out]--}
 }
 if(s.rank<1)return
 const ready=[!g.title,s.arts.crops>=1,s.arts.ore>=2,s.rank>=4&&!g.wins[0]]
 for(let i=0;i<letters.length;i++){
  if(g.letters[i]||!ready[i])continue
  g.letters[i]=1
  const mail=letters[i]
  record(s,names[mail.who]+'来信「'+mail.title+'」。',mail.who,0,3)
 }
}
export function join(s:State){
 const g=s.sect
 if(g.title||s.rank<1)return
 g.title=1;g.letters[0]=2;s.gold+=20
 record(s,s.profile.name+'拜入青云宗外门，获灵石 20。',-1,0,3)
}
export function accept(s:State,id:number){
 const g=s.sect
 if(!g.title||g.contract!==-1||!orders[id])return
 g.contract=id;g.baseline=s.kills
}
export function progress(s:State){
 return [s.kills-s.sect.baseline,s.arts.grass,s.arts.ore][s.sect.contract]??0
}
export function turnIn(s:State){
 const g=s.sect,i=g.contract
 if(!g.title||i<0||progress(s)<requirements[i])return
 if(i===1)s.arts.grass-=requirements[i]
 if(i===2)s.arts.ore-=requirements[i]
 g.credit+=rewards[i];g.merit+=rewards[i];s.gold+=15;g.completed++;g.contract=-1
 g.title=g.merit>=100?3:g.merit>=40?2:1
 record(s,'交付「'+orders[i]+'」，贡献 +'+rewards[i]+'，现为'+titles[g.title]+'。',-1,0,3)
}
export function redeem(s:State){
 const g=s.sect
 if(g.title<2||g.credit<40||g.elixir||s.rank>=7)return
 g.elixir=true;g.credit-=40
 record(s,'消耗 40 贡献，领得结金丹。',-1,0,1)
}
export function unlocked(s:State,i:number){
 return i===0?s.rank>=4:i===1&&s.rank>=5&&s.sect.wins[0]>0
}
export function raid(s:State,i:number){
 if(s.ascent.queued>=0||!unlocked(s,i)||s.sect.expedition!==-1||s.foe>=4)return false
 s.sect.expedition=i
 return true
}
export function reply(s:State,i:number,yes:boolean){
 const g=s.sect
 if(g.letters[i]!==1)return
 const sender=letters[i].who
 if(yes){
  if(i===0){join(s);return}
  if(i===1){if(s.arts.grass<4)return;s.arts.grass-=4;s.arts.ore+=2}
  if(i===2){if(s.arts.ore<2)return;s.arts.ore-=2;s.gold+=36}
  if(i===3){if(!raid(s,0))return;g.escort=true}
  const p=s.realm.people[sender]
  p.favor=Math.min(100,p.favor+5)
 }
 g.letters[i]=yes?2:3
 record(s,(yes?'应允':'婉拒')+names[sender]+'「'+letters[i].title+'」。',sender,0,3)
}
export function route(s:State,max:number,cap:number){
 if(!s.sect.enabled)return -1
 for(const r of s.sect.routes){
  const n=r.limit
  if(!r.on||(r.act===0&&s.regen))continue
  if([!s.regen,s.arts.ore<n,s.sand<n,s.hp*100<max*n,s.rank<10&&s.xp*100<cap*n,true][r.when])return r.act
 }
 return -1
}
