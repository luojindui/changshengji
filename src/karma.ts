import type {State} from './engine'
import {names,record,threshold} from './world'

export const pairs=[[1,2],[1,3],[2,3]]
export function karma(){
 return {picker:0,conflicts:0,settled:0,loans:0,repaid:0,last:'',
  ties:pairs.map(()=>({until:0,debtor:0}))}
}
export function validKarma(s:State){
 const k=s.karma
 const int=(v:number,max:number)=>Number.isSafeInteger(v)&&v>=0&&v<=max
 if(!k||!int(k.picker,3)||(k.picker&&!s.realm.harvest)||!int(k.conflicts,s.t*3)||!int(k.settled,k.conflicts)||
 !int(k.loans,s.encounters.done)||!int(k.repaid,k.loans)||typeof k.last!=='string'||k.last.length>180||
 !Array.isArray(k.ties)||k.ties.length!==3)return false
 return k.ties.every((r,i)=>r&&int(r.until,s.t+600)&&(!r.until||r.until>s.t)&&
  (r.debtor===0||pairs[i].includes(r.debtor)))&&
 k.conflicts-k.settled===k.ties.filter(r=>r.until).length&&k.loans-k.repaid===k.ties.filter(r=>r.debtor).length
}
export function pairIndex(a:number,b:number){return a+b-3}
export function feuding(s:State,a:number,b:number){
 return s.karma.ties[pairIndex(a,b)].until>s.t
}
function note(s:State,a:number,b:number,line:string,place:number){
 s.karma.last=line
 record(s,line,a,place,5,b)
}
function shift(s:State,a:number,b:number,n:number){
 const p=s.realm.people
 const old=p[a].bonds[b],value=Math.max(0,Math.min(100,old+n))
 p[a].bonds[b]=p[b].bonds[a]=value
 return '交情 '+old+' → '+value+(old>=50&&value<50?'，不再是挚友':old<50&&value>=50?'，结为挚友':'')
}
export function dispute(s:State,a:number){
 const k=s.karma,b=k.picker
 if(!b||a===b||feuding(s,a,b))return
 k.ties[pairIndex(a,b)].until=s.t+600
 k.conflicts++
 note(s,a,b,names[a]+'晚到一步，因最后一株月露草与'+names[b]+'失和。'+shift(s,a,b,-12)+'，暂避切磋。',3)
}
export function reconcile(s:State,i:number,deadline:number,help=true){
 const k=s.karma,r=k.ties[i]
 if(!r||!r.until||r.until!==deadline||(help?(!s.arts.grass||s.t>=r.until):s.t<r.until))return
 const [a,b]=pairs[i]
 if(help)s.arts.grass--
 r.until=0;k.settled++
 note(s,a,b,names[a]+'与'+names[b]+(help?'收下你送的灵草，煮茶言和。':'重谈采药之事，一笑泯恩仇。')+shift(s,a,b,help?12:4)+'。',help?2:3)
}
export function lend(s:State,a:number,b:number){
 const k=s.karma,r=k.ties[pairIndex(a,b)]
 if(r.debtor)return
 r.debtor=a;k.loans++
 note(s,a,b,names[a]+'收下'+names[b]+'的月露草，欠下一份人情。',3)
}
export function repay(s:State,a:number,b:number,place:number){
 const k=s.karma,r=k.ties[pairIndex(a,b)]
 if(!r.debtor||r.until)return
 const from=r.debtor,to=from===a?b:a,p=s.realm.people[to]
 const gain=Math.min(8,threshold(p)-p.xp)
 if(gain<=0)return
 p.xp+=gain;r.debtor=0;k.repaid++
 note(s,from,to,names[from]+'切磋时倾囊相授，还了赠药之情。'+names[to]+'修为 +'+gain+'。',place)
}
