import {spar,type State} from './engine'

// Compare one replacement at a time, with the player's saved opening and retreat line.
export function reviewLoot(s:State,items:number[],prior:number[]){
 const target=s.rank<4?3:s.rank===4||!s.sect.wins[0]?4:5
 const duel=(kit:number[])=>spar(kit,s.guard,target,s.rank,s.risk,s.arts,s.profile)
 const base=duel(s.equip)
 const slots=new Map<number,{id:number,reason:string,rounds:number,hp:number}>()
 let duplicates=0
 items.forEach((n,id)=>{
  if(n<=0)return
  duplicates+=prior[id]?n:n-1
  if(s.equip[id%3]===id)return
  const kit=s.equip.slice()
  kit[id%3]=id
  const trial=duel(kit)
  if(!trial.won)return
  const faster=base.moves.length-trial.moves.length
  const hp=trial.hp-base.hp
  const reason=!base.won?'撤退转胜':faster>0?'少 '+faster+' 回合'+(hp<0?'，剩余气血 '+hp:''):
   !faster&&hp>0?'剩余气血 +'+hp:''
  const best=slots.get(id%3)
  const rounds=trial.moves.length
  if(reason&&(!best||rounds<best.rounds||(rounds===best.rounds&&trial.hp>best.hp))){
   slots.set(id%3,{id,reason,rounds,hp:trial.hp})
  }
 })
 const candidates=Array.from(slots.values()).sort((a,b)=>a.id%3-b.id%3).map(({id,reason})=>({id,reason}))
 return {target,candidates,duplicates}
}
