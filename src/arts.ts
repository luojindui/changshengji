import {springTick} from './spring'
import type {State} from './engine'

export const buildings=['灵田','丹炉','锻台','藏书阁']
export const pills=['回春丹','聚气丹']
export const books=['破阵诀','玄甲经','坐忘篇']
export const commands=['收取灵草','播种','炼回春丹','炼聚气丹','服回春丹','服聚气丹']
export const conditions=['随时','气血低于 %','灵草不少于','回春丹少于','聚气丹少于','灵石不少于','修为不足 %']
export type Rule={when:number,value:number,do:number,enabled:boolean}
export function workshop(){
 return {
  buildings:[1,1,1,1],field:0,watered:false,grass:0,ore:0,
  furnace:0,recipe:0,chance:0,seed:8983,stock:[0,0,0,0],boost:0,
  forged:[0,0,0,0,0,0,0],books:[0,0,0],active:[] as number[],
  automatic:false,queue:[] as number[],rules:[
   {when:1,value:55,do:4,enabled:true},
   {when:0,value:0,do:0,enabled:true},
   {when:0,value:0,do:1,enabled:true},
   {when:3,value:2,do:2,enabled:true},
   {when:4,value:2,do:3,enabled:true},
   {when:6,value:80,do:5,enabled:true}
  ] as Rule[],log:[] as string[],cycles:0,crops:0
 }
}
export type Arts=ReturnType<typeof workshop>
export function validateArts(a:Arts){
 const num=(n:number,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=0&&n<=max
 const arr=(v:number[],size:number,max:number)=>Array.isArray(v)&&v.length===size&&v.every(x=>num(x,max))
 return !!a&&arr(a.buildings,4,3)&&a.buildings.every(x=>x>0)&&arr(a.forged,7,3)&&arr(a.books,3,3)&&
 arr(a.stock,4,Number.MAX_SAFE_INTEGER)&&Array.isArray(a.active)&&a.active.length<=2&&new Set(a.active).size===a.active.length&&
 a.active.every(i=>num(i,2)&&a.books[i]>0)&&typeof a.watered==='boolean'&&typeof a.automatic==='boolean'&&
 [a.field,a.grass,a.ore,a.furnace,a.boost,a.cycles,a.crops].every(n=>num(n))&&num(a.recipe,1)&&num(a.chance,100)&&num(a.seed,4294967295)&&
 Array.isArray(a.queue)&&a.queue.length<=8&&a.queue.every(i=>num(i,5))&&
 Array.isArray(a.log)&&a.log.length<=12&&a.log.every(x=>typeof x==='string')&&Array.isArray(a.rules)&&a.rules.length<=10&&
 a.rules.every(r=>r&&num(r.when,6)&&num(r.do,5)&&num(r.value,9999)&&typeof r.enabled==='boolean')
}
function log(s:State,msg:string){
 const a=s.arts
 a.log.unshift('第 '+(Math.floor(s.t/60)+1)+' 日 · '+msg)
 if(a.log.length>12)a.log.pop()
}
export function practice(a:Arts,id:number){return a.active.includes(id)?a.books[id]:0}
export function aura(a:Arts){return a.buildings.reduce((sum,lv)=>sum+lv-1,0)*10}
export function forgeCost(a:Arts,id:number){return (a.forged[id]+1)*30}
export function upgrade(s:State,kind:'building'|'forge'|'book',id:number){
 const a=s.arts
 if(kind==='building'){
  const lv=a.buildings[id]
  if(!lv||lv>=3||s.gold<lv*80)return
  s.gold-=lv*80;a.buildings[id]++
  log(s,buildings[id]+'升至 '+(lv+1)+' 级')
 }else if(kind==='forge'){
  const price=forgeCost(a,id)
  if(s.foe>=0||!s.bag[id]||a.forged[id]>=a.buildings[2]||s.gold<price||a.ore<1)return
  s.gold-=price;a.ore--;a.forged[id]++
  log(s,'强化成功 · +'+a.forged[id])
 }else{
  const lv=a.books[id],price=40*(lv+1)
  if(s.foe>=0||!books[id]||lv>=a.buildings[3]||s.gold<price)return
  s.gold-=price;a.books[id]++
  log(s,books[id]+'修至 '+(lv+1)+' 重')
 }
}
export function toggleBook(s:State,id:number){
 const a=s.arts
 if(s.foe>=0||!a.books[id])return
 if(a.active.includes(id))a.active=a.active.filter(i=>i!==id)
 else if(a.active.length<2)a.active.push(id)
}
export function total(a:Arts,id:number){return a.stock[id*2]+a.stock[id*2+1]}
export function condition(s:State,r:Rule,max:number,cap:number){
 const n=r.value,a=s.arts
 return [true,s.hp*100<max*n,a.grass>=n,total(a,0)<n,total(a,1)<n,s.gold>=n,s.rank<10&&s.xp*100<cap*n][r.when]
}
export function chance(a:Arts,id:number){return 85-10*id+5*(a.buildings[1]-1)}
export function water(s:State){
 const a=s.arts
 if(a.field<=s.t||a.watered)return
 a.watered=true;a.field=Math.max(s.t,a.field-15)
}
export function allowed(s:State,id:number,max:number,cap:number){
 const a=s.arts
 switch(id){
  case 0:return !!a.field&&a.field<=s.t
  case 1:return !a.field
  case 2:case 3:return !a.furnace&&a.grass>=id
  case 4:return s.hp>0&&s.hp<max&&total(a,0)>0&&s.action!=='疗伤'
  case 5:return s.rank<10&&s.xp<cap&&a.boost<=s.t&&total(a,1)>0
  default:return false
 }
}
export function execute(s:State,id:number,max:number,cap:number){
 if(!allowed(s,id,max,cap))return false
 const a=s.arts
 if(id===0){
  const amount=2+a.buildings[0]
  a.field=0;a.grass+=amount;a.crops++;springTick(s);log(s,'收获灵草 × '+amount)
 }else if(id===1){
  a.field=s.t+60;a.watered=false;log(s,a.crops?'播下青露草':'播下林晚舟赠予的青露草种')
 }else if(id<4){
  a.grass-=id;a.recipe=id-2;a.furnace=s.t+20;a.chance=chance(a,a.recipe)
  log(s,'开炉 · '+pills[a.recipe])
 }else{
  const j=(id-4)*2,high=a.stock[j]===0
  a.stock[j+Number(high)]--
  if(id===4)s.hp=Math.min(max,s.hp+(high?100:50))
  else a.boost=s.t+(high?120:60)
  log(s,'服用'+(high?'上品':'普通')+pills[id-4])
 }
 return true
}
export function tend(s:State,max:number,cap:number){
 const a=s.arts
 if(a.furnace&&a.furnace<=s.t){
  a.furnace=0;a.cycles++
  a.seed=(Math.imul(a.seed,1664525)+1013904223)>>>0
  const roll=a.seed/4294967296*100
  if(roll<a.chance){
   const high=roll<15
   a.stock[a.recipe*2+Number(high)]++
   log(s,'丹成 · '+(high?'上品':'普通')+pills[a.recipe])
  }else log(s,'炉火失控，本炉未成丹')
 }
 if(!a.automatic)return
 if(a.queue.length){
  if(execute(s,a.queue[0],max,cap))a.queue.shift()
  return
 }
 for(const r of a.rules){
  if(r.enabled&&condition(s,r,max,cap)&&execute(s,r.do,max,cap))break
 }
}
