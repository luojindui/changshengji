import type {State} from './engine'

export const grades=['凡品','良品','灵品','玄品','地品','天品','仙品']
export const traits=['锋锐','坚壁','长生']
export const grade=(code:number)=>Math.ceil(code/3)
export const trait=(code:number)=>(code-1)%3
export const powers=[0,1,2,3,5,7,10]
export function describe(code:number){
 if(!code)return '凡品'
 const t=trait(code),n=powers[grade(code)]
 return grades[grade(code)]+' · '+traits[t]+' '+['攻 +'+n,'防 +'+Math.ceil(n*.6),'气血 +'+10*n][t]
}
// Code zero is the legacy stack. Identical rolls share a bucket, even after years offline.
const kinds=19
export function relicState(anchor=1){
 return {seed:(73129+Math.imul(anchor-1,2654435761))>>>0,school:0,fighting:0,stored:Array(7*(kinds-1)).fill(0) as number[],locks:[] as number[],
  saved:[0,0,0],active:[0,0,0],limit:-1,dust:0,recycled:0}
}
export type Relics=ReturnType<typeof relicState>
export function key(id:number,code:number){return id*kinds+code}
export function count(r:Relics,bag:number[],id:number,code:number){
 const start=id*(kinds-1)
 if(code)return r.stored[start+code-1]
 let n=bag[id]
 for(let i=0;i<kinds-1;i++)n-=r.stored[start+i]
 return n
}
export function variants(r:Relics,bag:number[],id:number){
 return Array.from({length:kinds},(_,i)=>kinds-1-i).filter(c=>count(r,bag,id,c)>0)
}
export function equippedBonus(codes:number[],kind:number){
 let sum=0
 for(const c of codes)if(c&&trait(c)===kind){
  const n=powers[grade(c)]
  sum+=kind===0?n:kind===1?Math.ceil(n*.6):n*10
 }
 return sum
}
function change(s:State,id:number,code:number,delta:number){
 s.bag[id]+=delta
 if(code)s.relics.stored[id*(kinds-1)+code-1]+=delta
}
export function lockStack(s:State,id:number,code:number){
 const r=s.relics,k=key(id,code)
 if(!variants(r,s.bag,id).includes(code)||grade(code)>=3)return
 const index=r.locks.indexOf(k)
 if(index<0)r.locks.push(k)
 else r.locks.splice(index,1)
}
export function salvage(s:State,id:number,code:number,amount:number){
 const r=s.relics
 if(!Number.isSafeInteger(amount)||amount<1||!variants(r,s.bag,id).includes(code)||
  grade(code)>=3||r.locks.includes(key(id,code))||count(r,s.bag,id,code)<=amount)return false
 change(s,id,code,-amount)
 r.dust+=amount*(grade(code)+1)
 r.recycled+=amount
 return true
}
function draw(r:Relics){
 r.seed=(Math.imul(r.seed,1664525)+1013904223)>>>0
 return r.seed/4294967296
}
export function acquire(s:State,id:number,min=0){
 const r=s.relics
 const roll=draw(r)
 const q=Math.max(min,[.6,.85,.95,.988,.998,.9998,1].findIndex(x=>roll<x))
 const code=q?1+(q-1)*3+Math.floor(draw(r)*3):0
 change(s,id,code,1)
 const recycled=q<=r.limit&&salvage(s,id,code,1)
 return {code,recycled}
}
export function recast(s:State,id:number){
 if(!s.bag[id]||s.relics.dust<30)return
 s.relics.dust-=30
 return acquire(s,id,3).code
}
export function validRelics(s:State){
 const r=s.relics
 const int=(x:number,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=0&&x<=max
 if(!r||!int(r.school,4)||!int(r.fighting,4)||!int(r.seed,4294967295)||!int(r.dust)||!int(r.recycled)||![-1,0,1,2].includes(r.limit)||
  !Array.isArray(r.stored)||r.stored.length!==126||!r.stored.every(x=>int(x))||
  !Array.isArray(r.locks)||r.locks.length>49||new Set(r.locks).size!==r.locks.length)return false
 if(s.bag.some((_,id)=>count(r,s.bag,id,0)<0))return false
 if(!r.locks.every(k=>int(k,132)&&grade(k%kinds)<3&&count(r,s.bag,Math.floor(k/kinds),k%kinds)>0))return false
 return [r.saved,r.active].every((a,j)=>Array.isArray(a)&&a.length===3&&a.every((c,i)=>{
  const id=(j?s.wear:s.equip)[i]
  return int(c,18)&&(id===-1?c===0:count(r,s.bag,id,c)>0)
 }))
}
