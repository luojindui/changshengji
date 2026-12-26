import {dispute,feuding,reconcile,repay} from './karma'
import type {State} from './engine'

export const names=['林晚舟','赵无极','苏长老','沈青禾']
export const places=['青云宗','青云山','栖云居','百草谷','寒月峡','赤龙渊']
export const jobs=['采集月露草','山中历练','静坐修炼','闭关突破']
export const roots=['金','木','水','火','土']
export const traits=['好战','勤勉','谨慎']
export const goals=['磨砺剑心','研习丹道','参悟心法']
export const realms=['炼气初期','炼气中期','炼气圆满','筑基初期','筑基中期','筑基圆满','金丹初期','金丹中期','金丹圆满','元婴初期']
export const kinds=['行迹','机缘','突破','往来','同行','恩怨','纪事','故人','天关']
export type RecordEntry={t:number,msg:string,id:number,person:number,other:number,place:number,kind:number,from:number}
export type Cultivator={
 root:number,trait:number,goal:number,level:number,xp:number,grass:number,
 favor:number,job:number,end:number,bonds:number[],count:number,thanksDue:boolean
}
export function createWorld(seed:number,t:number){
 function draw(n:number){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  return Math.floor(seed*n/4294967296)
 }
 const people=names.map((_,i):Cultivator=>({
  root:i?draw(5):1,trait:i?draw(3):2,goal:i?draw(3):1,level:[5,2,6,1][i],
  xp:0,grass:0,favor:i?10:40,job:[2,1,2,0][i],end:t+[0,48,65,35][i],
  bonds:[0,0,0,0],count:0,thanksDue:false
 }))
 return {people,harvest:0,serial:0,history:[] as RecordEntry[]}
}

export function record(s:State,msg:string,person=-1,place=places.indexOf(s.loc),kind=0,other=-1){
 const w=s.realm
 let from=0
 for(let i=w.history.length-1;i>=0;i--)if(w.history[i].person===person){from=w.history[i].id;break}
 const event={t:s.t,msg,person,place,kind,other,from,id:++w.serial}
 w.history.push(event)
 if(w.history.length>400){
  // Lin's story, breakthroughs and NPC relationships have bounded milestones.
  // Player errands (including repeated contracts) must rotate too.
  const i=w.history.findIndex(e=>(e.person!==0||e.kind===7)&&e.kind!==2&&(e.person<0||e.kind<2||e.kind>=4))
  w.history.splice(i<0?0:i,1)
 }
 return event
}
// The opening ranks finish within a short play session. Higher tiers span days.
export function threshold(p:Cultivator){
 return [40,60,80,900,2400,4600,14500,37000,98000,200000][p.level]
}
export function location(s:State,id:number){
 if(!id)return s.stage<2?3:0
 return [3,1,0,0][s.realm.people[id].job]
}
export function needed(p:Cultivator){return p.goal===1?2:1}
export function decide(s:State,id:number){
 const w=s.realm,p=w.people[id]
 const full=p.xp>=threshold(p)
 if(p.level===realms.length-1)p.job=p.count%2?1:2
 else if(full&&p.grass>=needed(p))p.job=3
 else if(!w.harvest&&p.grass<needed(p)&&(full||p.goal===1||p.trait===2))p.job=0
 else p.job=(p.goal===0||p.trait===0)&&p.count%3!==2?1:2
 p.end=s.t+[35,48,65,100][p.job]+p.level*5
}
export function offer(s:State,id:number){
 const p=s.realm.people[id]
 if(!id||!p||s.herb<1||p.favor>=100||p.level===realms.length-1||p.grass>=needed(p))return
 s.herb--;p.grass=needed(p);p.favor=Math.min(100,p.favor+15);p.thanksDue=true
 record(s,s.profile.name+'赠予'+names[id]+'一株灵芝，补齐突破药材。',id,location(s,id),3)
 if(p.job===0||p.xp>=threshold(p))decide(s,id)
}

export function progressWorld(s:State){
 const w=s.realm
 for(let i=0;i<3;i++)if(s.karma.ties[i].until===s.t)reconcile(s,i,s.t,false)
 if(w.harvest===s.t){w.harvest=0;s.karma.picker=0}
 for(let id=1;id<w.people.length;id++){
  const p=w.people[id]
  if(p.end!==s.t)continue
  const name=names[id],place=location(s,id)
  p.count++
  if(p.job===0){
   if(!w.harvest){
    w.harvest=s.t+120;s.karma.picker=id;p.grass++
    record(s,name+'采得月露草，谷中药圃暂空。',id,place,1)
   }else {record(s,name+'采药扑空，改修其他功课。',id,place);dispute(s,id)}
  }else if(p.job===3){
   p.grass-=needed(p);p.xp=0;p.level++
   record(s,name+'消耗药材，突破至'+realms[p.level]+'。',id,place,2)
   if(p.thanksDue){
    p.thanksDue=false
    s.gold+=12
    record(s,name+'谢过赠药之恩，寄来 12 灵石。',id,place,3)
   }
  }else{
   const partner=w.people.findIndex((q,j)=>j>0&&j!==id&&q.job===p.job&&!feuding(s,id,j))
   const gain=10+(p.trait===1?4:0)+((p.root===0||p.root===3)===(p.job===1)?5:0)
   const bonus=partner<0?0:p.bonds[partner]>=50?6:3
   p.xp=Math.min(threshold(p),p.xp+gain+bonus)
   let milestone=false
   if(partner>=0){
    repay(s,id,partner,place)
    const q=w.people[partner]
    milestone=p.bonds[partner]===48
    p.bonds[partner]=q.bonds[id]=Math.min(100,p.bonds[partner]+2)
   }
   if(milestone)record(s,name+'与'+names[partner]+'结为挚友，今后切磋额外修为翻倍。',id,place,3,partner)
   else if(p.count<=3||partner>=0&&p.bonds[partner]<=10||p.level<realms.length-1&&p.xp===threshold(p)&&!p.grass&&p.count%5===0)
    record(s,name+(partner>=0?'与'+names[partner]+'切磋，交情加深。':jobs[p.job]+'，精进修为。'),id,place,partner>=0?3:0,partner)
  }
  decide(s,id)
 }
}
