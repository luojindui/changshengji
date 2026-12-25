import {feuding,lend,pairIndex,repay} from './karma'
import type {State} from './engine'
import {names,needed,threshold,record,realms,decide} from './world'

export const tasks=['求药','论剑','参悟']
export function encounters(t=0){
 return {prior:0,totals:[0,0,0],next:t+90,serial:0,done:0,actor:0,partner:0,task:0,supported:false,last:'',lastActor:0}
}
export function validEncounters(s:State){
 const e=s.encounters
 const int=(n:number,max:number)=>Number.isSafeInteger(n)&&n>=0&&n<=max
 return !!e&&Array.isArray(e.totals)&&e.totals.length===3&&e.totals.every(n=>int(n,e.done))&&int(e.prior,e.done)&&e.totals.reduce((a,b)=>a+b,e.prior)===e.done&&int(e.next,s.t+510)&&e.next>s.t&&int(e.serial,s.t)&&int(e.done,e.serial)&&
 int(e.actor,3)&&int(e.partner,3)&&int(e.task,2)&&int(e.lastActor,3)&&
 typeof e.last==='string'&&e.last.length<=200&&!!e.done===!!e.last&&!!e.done===!!e.lastActor&&
 typeof e.supported==='boolean'&&(e.actor?e.partner>0&&e.actor!==e.partner&&e.serial===e.done+1&&e.next<=s.t+90:
 !e.partner&&!e.supported&&e.serial===e.done)
}
export function support(s:State,serial:number){
 const e=s.encounters
 if(!e.actor||feuding(s,e.actor,e.partner)||e.serial!==serial||e.supported||!s.arts.grass||s.realm.people[e.actor].favor===100&&s.realm.people[e.actor].bonds[e.partner]>=98)return
 s.arts.grass--
 e.supported=true
 record(s,s.profile.name+'送来一株灵草，助'+names[e.actor]+'与'+names[e.partner]+'同行。',e.actor,2,4,e.partner)
}
export function purpose(s:State){
 const {actor,partner,task}=s.encounters
 return names[actor]+['突破缺药，请','想磨砺剑心，约','想解开心法疑惑，请'][task]+names[partner]+['帮忙调剂月露草。','切磋剑法。','一同参悟。'][task]
}
export function encounterTick(s:State){
 const e=s.encounters
 if(s.t!==e.next)return
 const people=s.realm.people
 if(!e.actor){
  // Rotate ties, but prioritize cultivators blocked by scarce herbs.
  const ids=[0,1,2].map(i=>1+(e.done+i)%3).filter(i=>people[i].level<realms.length-1&&people[i].job!==3)
  if(!ids.length){e.next+=90;return}
  const short=(i:number)=>people[i].grass<needed(people[i])&&people[i].xp>=threshold(people[i])*.75
  const a=e.actor=ids.find(short)??ids[0],p=people[a]
  e.task=short(a)?0:p.goal===0?1:2
  const score=(i:number)=>{
   const q=people[i]
   const debt=s.karma.ties[pairIndex(a,i)].debtor
   return (feuding(s,a,i)?-500:0)+(debt?(e.task===0?-200:150):0)+p.bonds[i]+(e.task===0&&q.grass&&q.job!==3&&q.xp<threshold(q)?120:0)+(q.goal===p.goal?10:0)
  }
  e.partner=[1,2,3].filter(i=>i!==a).sort((i,j)=>score(j)-score(i))[0]
  e.serial++
  e.next+=90
  record(s,purpose(s),a,[3,1,0][e.task],4,e.partner)
  return
 }
 const {actor:a,partner:b,task,supported}=e,p=people[a],q=people[b]
 let result=''
 const strained=feuding(s,a,b)
 const bonus=!strained&&p.bonds[b]>=50?3:0
 const gain=(i:number,n:number)=>{
  const c=people[i],amount=Math.min(n,threshold(c)-c.xp)
  c.xp+=amount
  return amount
 }
 if(strained){
  result='两人因争药失和，暂各自修行'
 }else if(!task){
  if(p.grass>=needed(p)||p.job===3)result='药材已齐，未再取药'
  else if(s.karma.ties[pairIndex(a,b)].debtor)result='前情未还，未再借药'
  else if(q.grass&&q.job!==3&&q.xp<threshold(q)){
   q.grass--;p.grass++;lend(s,a,b)
   result=names[b]+'转赠月露草一株'
   if(p.job===0||p.xp>=threshold(p))decide(s,a)
  }else result='未能调到药材，改为研习，修为 +'+gain(a,6)
 }else{
  repay(s,a,b,task===1?1:0)
  const n=task===1?12:9
  result=(bonus?'挚友切磋，':'')+names[a]+'修为 +'+gain(a,n+bonus)+'，'+names[b]+'修为 +'+gain(b,(task===1?6:9)+bonus)
 }
 if(supported){
  const favor=Math.min(4,100-p.favor)
  p.favor+=favor
  result+='，受你相助'+(favor?'，与你交情 +'+favor:'')
 }
 const old=p.bonds[b],bond=Math.min(100,old+(supported?6:strained?0:2))
 p.bonds[b]=q.bonds[a]=bond
 e.last=names[a]+'与'+names[b]+tasks[task]+'归来：'+result+(old===100?'':'，两人交情 '+old+' → '+bond)+(old<50&&bond>=50?'，结为挚友':'')+'。'
 record(s,e.last,a,[3,1,0][task],4,b)
 e.totals[task]++
 e.lastActor=a;e.done++;e.actor=e.partner=0;e.supported=false;e.next+=510
}
