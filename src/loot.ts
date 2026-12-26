import {count,grade,variants,type Relics} from './relics'
import {spar,type State} from './engine'

export function reviewLoot(s:State,items:number[],prior:number[],before:Relics){
 const target=s.rank<4?3:s.rank===4||!s.sect.wins[0]?4:5
 const duel=(kit:number[],codes:number[])=>spar(kit,s.guard,target,s.rank,s.risk,s.arts,s.profile,codes,s.relics.school,s.artifact.form,s.artifact.level)
 const base=duel(s.equip,s.relics.saved)
 const slots=new Map<number,{id:number,code:number,reason:string,rounds:number,hp:number}>()
 const finds:{id:number,code:number,n:number}[]=[]
 let duplicates=0
 items.forEach((amount,id)=>{
  if(amount<=0)return
  for(const code of variants(s.relics,s.bag,id)){
   const old=count(before,prior,id,code)
   const n=count(s.relics,s.bag,id,code)-old
   if(n<=0)continue
   finds.push({id,code,n})
   duplicates+=old?n:n-1
   const slot=id%3
   if(s.equip[slot]===id&&s.relics.saved[slot]===code)continue
   const kit=s.equip.slice(),codes=s.relics.saved.slice()
   kit[slot]=id;codes[slot]=code
   const trial=duel(kit,codes)
   if(!trial.won)continue
   const rounds=trial.moves.length,faster=base.moves.length-rounds,hp=trial.hp-base.hp
   const reason=!base.won?'撤退转胜':faster>0?'少 '+faster+' 回合'+(hp<0?'，剩余气血 '+hp:''):
    !faster&&hp>0?'剩余气血 +'+hp:''
   const best=slots.get(slot)
   if(reason&&(!best||rounds<best.rounds||(rounds===best.rounds&&trial.hp>best.hp))){
    slots.set(slot,{id,code,reason,rounds,hp:trial.hp})
   }
  }
 })
 const candidates=Array.from(slots.values()).sort((a,b)=>a.id%3-b.id%3).map(({id,code,reason})=>({id,code,reason}))
 finds.sort((a,b)=>grade(b.code)-grade(a.code))
 return {target,candidates,duplicates,finds,dust:s.relics.dust-before.dust,recycled:s.relics.recycled-before.recycled}
}
