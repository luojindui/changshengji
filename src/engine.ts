import {ascent,conclude,prepared,fightingAlly,finishTrial,trials} from './ascent'
import {companions,tripTick} from './companions'
import {artifact,cultivate,openingCharge,chimeDamage} from './artifact'
import {annals,annalTick} from './annals'
import {karma} from './karma'
import {encounters,encounterTick} from './encounters'
import {springState,springTick} from './spring'
import {relicState,acquire,count,equippedBonus,describe} from './relics'
import {invite} from './visits'
import {createWorld,record,progressWorld,places} from './world'
import {legacyProfile,bonuses,type Profile} from './journey'
import {workshop,tend,practice,aura,type Arts} from './arts'
import {daily,route,sectState,zones} from './sect'
export const ranks=['凡人','炼气初期','炼气中期','炼气圆满','筑基初期','筑基中期','筑基圆满','金丹初期','金丹中期','金丹圆满','元婴初期']
export const caps=[120,300,480,900,2400,4800,9600,10800,14400,21600,1]
export const enemies=['山鼠','青狼','石傀','赤焰狼','霜角灵鹿','熔岩巨像',...trials.map(t=>t.boss)]
export const vitality=[40,65,90,260,510,920,1580,2450]
export const gear=['木剑','布衣','玉佩','流光剑','云纹衣','回春佩','赤纹剑']
export const effects=['攻 +2','防 +2','气血 +20','攻 +2 · 多一剑','防 +2 · 盾 +15','气血 +20 · 疗伤快 5 秒','攻 +5']
export const schools=['剑修','雷修','体修','丹修','五行修']
export const finishers=['万剑归宗','惊雷破','玄武震','回元诀','五行轮转']
export const enemyRoots=[1,2,4,3,1,0,2,3]
export function counters(root:number,enemy:number){
 return [1,4,3,0,2][root]===enemyRoots[enemy]
}
export const npc=['前往百草谷','等待灵芝再生','准备炼丹','闭关凝丹','金丹初期']
export function fresh(anchor=Date.now(),profile=legacyProfile()){
 const realm=createWorld(anchor,0)
 const first='林晚舟动身前往百草谷，寻找百年灵芝。'
 realm.history.push({t:0,msg:first,id:++realm.serial,person:0,other:-1,place:3,kind:0,from:0})
 return {version:1,ascent:ascent(),companions:companions(),artifact:artifact(),annals:annals(),karma:karma(),encounters:encounters(),spring:springState(),relics:relicState(anchor),visits:[0,0,0,0],profile,realm,arts:workshop(),sect:sectState(),anchor,t:0,seed:1234,rank:0,xp:0,hp:100+bonuses(profile).hp,gold:0,sand:0,herb:0,
 bag:gear.map(()=>0),equip:[-1,-1,-1],wear:[-1,-1,-1],guard:true,opening:true,plan:'准备筑基',risk:30,
 loc:'栖云居',dest:'',action:'打坐',left:0,pick:false,won:false,fails:0,seq:0,
 foe:-1,life:0,round:0,shield:0,swords:0,report:[] as string[],kills:0,
 stage:0,due:100,regen:0,gift:false,events:[{t:0,msg:first}]}
}
export type State=ReturnType<typeof fresh>
export function date(t:number){
 const d=Math.floor(t/60)+60
 return '天元 '+(123+Math.floor(d/360))+' 年 '+(Math.floor(d/30)%12+1)+' 月 '+(d%30+1)+' 日'
}
export function planLabel(s:State,plan=s.plan){
 return plan==='准备筑基'&&s.rank>=4?(s.rank>=7?(s.rank===10?'元婴游历':'准备结婴'):'准备结丹'):plan
}
export function stats(s:State){
 const bonus=bonuses(s.profile)
 const [a,b,c]=s.wear
 const plus=(id:number)=>s.arts.forged[id]??0
 return {max:equippedBonus(s.relics.active,2)+bonus.hp+[100,140,180,220,300,380,480,640,780,940,1180][s.rank]+(c<0?0:20)+10*plus(c),
 atk:(s.artifact.active===0?s.artifact.power*5:0)+equippedBonus(s.relics.active,0)+bonus.atk+[12,16,20,24,32,41,53,70,88,106,136][s.rank]+(a<0?0:a===6?5:2)+2*plus(a)+2*practice(s.arts,0),
 def:equippedBonus(s.relics.active,1)+bonus.def+[3,5,7,9,12,16,21,28,34,42,54][s.rank]+(b<0?0:2)+plus(b)+practice(s.arts,1)}
}
function note(s:State,msg:string,person=-1,place=places.indexOf(s.loc),kind=0){
 s.events.push({t:s.t,msg})
 record(s,msg,person,place,kind)
}
function rand(s:State){
 s.seed=(Math.imul(1664525,s.seed)+1013904223)>>>0
 return s.seed/4294967296
}
const herbCycle=1800,brewTime=5400
function prepare(s:State){s.stage=2;s.due=s.t+brewTime}
export function linHarvested(s:State){
 return s.regen>0&&!s.gift&&s.stage===2&&s.due-brewTime===s.regen-herbCycle
}
export function gift(s:State){
 if(!s.herb||s.stage>=2)return
 s.herb--;s.gift=true;s.realm.people[0].favor=Math.min(100,s.realm.people[0].favor+15);prepare(s);note(s,'赠药林晚舟，交情 +15。她开始准备炼丹。',0,3,3)
}
function world(s:State){
 if(s.regen===s.t){
  s.regen=0
  if(s.stage===1){s.stage=0;s.due=s.t+100}
 }
 if(s.t!==s.due)return
 if(s.stage===0){
  if(s.regen){s.stage=1;note(s,'林晚舟到谷时灵芝已被采走，只得改期。',0,3)}
  else {s.regen=s.t+herbCycle;prepare(s);note(s,'林晚舟采得灵芝，回宗备丹。',0,3,1)}
 }else if(s.stage===2){
  s.stage=3;s.due+=5400;note(s,'林晚舟炼成结金丹，开始闭关。',0,0,1)
 }else if(s.stage===3){
  s.stage=4;note(s,'林晚舟突破金丹！',0,0,2)
  if(s.gift)note(s,'林晚舟来信「若无当日赠药，怎有今日丹成。多谢道友！」',0,0,3)
 }
}
export function ready(s:State){
 return s.rank===3&&s.xp===900&&s.sand>=3&&s.won||
  s.rank===6&&s.xp===caps[6]&&s.sect.elixir&&s.sect.wins.every(n=>n>0)||
  prepared(s)&&s.xp===caps[9]&&s.foe<0&&s.ascent.queued<0&&s.sect.expedition<0
}
export function rise(s:State,choice?:number){
 if(!ready(s))return
 if(s.rank===9){
  if(choice!==0&&choice!==1)return
  conclude(s,choice)
  s.rank=10;s.xp=0;s.hp=stats(s).max
  return
 }
 if(s.rank===3)s.sand-=3
 else s.sect.elixir=false
 s.rank++;s.xp=0;s.hp=stats(s).max;note(s,s.rank===4?'筑基成功，第一章完成。':'丹成九转，晋入金丹初期。',-1,undefined,2)
}
export function encounter(s:State,id:number){
 const relic=s.artifact
 relic.active=relic.form
 relic.power=s.rank>=7?relic.level:0
 s.relics.fighting=s.relics.school
 s.relics.active=s.relics.saved.slice()
 s.wear=s.equip.slice()
 s.opening=s.guard
 s.hp=id>=6?stats(s).max:Math.min(s.hp,stats(s).max)
 s.foe=id;s.life=vitality[id];s.shield=s.wear[1]===4?15:0
 if(id===4&&s.sect.escort){s.shield+=60;s.sect.escort=false}
 s.action='交战';s.left=2;s.round=0;s.swords=relic.active===2&&relic.power?openingCharge(relic.power):0
 if(relic.active===1)s.shield+=32*relic.power
 if(fightingAlly(s)===2)s.shield+=150
}
export type Strike={foe:number,move:string,hit:number,hurt:number,loot:string,effect?:string}
function round(s:State,emit?:(event:Strike)=>void){
 const before=s.hp, gold=s.gold, sand=s.sand
 let drop=''
 function award(item:number,min=0){
  const {code,recycled}=acquire(s,item,min)
  drop=gear[item]+' · '+describe(code)+(recycled?' · 已分解':'')
 }
 const id=s.foe,ally=fightingAlly(s),base=stats(s),max=base.max
 const atk=base.atk+(ally===1?12:0),def=base.def+(ally===3?10:0)
 s.round++
 const school=s.relics.fighting
 let move='灵风护体',hit=0,stunned=false,healed=0
 if(id>=3&&s.round===1&&s.opening)s.shield+=40
 else{
  const burst=s.rank>=2&&s.swords===6
  move=burst?finishers[school]:s.rank?'御剑术':'普攻'
  let factor=1
  if(burst){
   factor=[4,3,2.5,2.5,counters(s.profile.root,id)?5:3][school]
   if(school===1)stunned=true
   if(school===2)s.shield+=def*2
   if(school===3){
    healed=Math.min(max-s.hp,Math.floor(max*.08))
    s.hp+=healed
   }
  }
  const chime=burst&&s.artifact.active===2?chimeDamage(s.artifact.power):0
  hit=Math.min(s.life,chime+Math.max(1,Math.floor(atk*factor*(s.rank?110:100)/100)-[1,3,6,8,12,17,34,24][id]))
  s.life-=hit
  s.swords=burst||!s.rank?0:Math.min(6,s.swords+(s.wear[0]===3?3:2))
 }
 if(ally===0&&s.round%4===0){
  const restore=Math.min(54,max-s.hp)
  s.hp+=restore;healed+=restore
 }
 const special=id===5&&s.round%3===0?16:id===6&&s.round%4===0?30:id===7&&s.round%3===0?72:0
 const dmg=s.life&&!stunned?Math.max(1,[7,10,13,26,33,45,62,75][id]+special-def):0
 if(s.life&&!stunned&&id===4&&s.round%4===0)s.swords=Math.max(0,s.swords-1)
 s.hp=Math.max(0,s.hp-Math.max(0,dmg-s.shield));s.shield=Math.max(0,s.shield-dmg)
 s.report.unshift(enemies[id]+' · 第'+s.round+'回合 · '+(gear[s.wear[0]]||'徒手')+' · '+move+' 伤害 '+hit+' · 承伤 '+(before+healed-s.hp)+' · 盾 '+s.shield+' · 势 '+s.swords+(healed?' · 回复 '+healed:'')+(stunned&&s.life?' · 眩晕':special&&s.life?' · '+(id===7?'落雷':id===6?'怒潮':'震击'):''))
 s.report.length=Math.min(20,s.report.length)
 if(!s.life){
  s.gold+=[2,3,5,30,45,75,100,150][id];s.kills++
  if(id>=6){
   award(6,id===6?2:3)
   finishTrial(s,true)
  }else if(id>=4){
   award(6,id===4?1:2)
   const n=++s.sect.wins[id-4]
   record(s,'击败'+enemies[id]+'，第 '+n+' 次通关'+zones[id-4]+'。',-1,id,1)
  }else if(id===3){s.won=true;s.bag[6]++;drop=gear[6];note(s,'击败赤焰狼，获得赤纹剑。')}
  else{
   if(id===2){s.sand++;s.arts.ore++}
   s.seq=(id+1)%3
   if(rand(s)<.2)award(Math.floor(rand(s)*3)+(rand(s)<.25?3:0))
  }
  s.foe=-1;s.left=4;s.action='寻敌'
 }else if(s.hp*100<max*s.risk){
  if(id===3)s.fails++
  if(id>=6)finishTrial(s,false)
  else if(id>=4)record(s,'挑战'+enemies[id]+'失利，撤回洞府。',-1,id)
  s.foe=-1;s.left=0;s.action='撤退'
 }else s.left=2
 if(emit){
  const loot=[s.gold>gold?'灵石 +'+(s.gold-gold):'',s.sand>sand?'灵砂、玄铁 +1':'',drop].filter(Boolean).join(' · ')
  const effect=[stunned&&s.life?'眩晕':'',healed?'回血 +'+healed:'',move===finishers[2]?'护盾 +'+def*2:''].filter(Boolean).join(' · ')
  emit({foe:id,move,hit,hurt:before+healed-s.hp,loot,...(effect?{effect}:{})})
 }
}
export function applyKit(s:State,items:number[],guard:boolean,codes=[0,0,0],school=s.relics.school,form=s.artifact.form){
 if(!Number.isInteger(form)||form<0||form>(s.rank>=7?2:0))return false
 if(!Number.isInteger(school)||!schools[school])return false
 if(items.length!==3||codes.length!==3||!items.every((id,i)=>{
  const c=codes[i]
  return Number.isInteger(c)&&c>=0&&c<=18&&(id===-1?c===0:id%3===i&&count(s.relics,s.bag,id,c)>0)
 }))return false
 s.artifact.form=form
 s.relics.school=school
 s.relics.saved=codes.slice()
 s.equip=items.slice()
 s.guard=guard
 return true
}

// A fixed-rank duel uses a private world, including its own drops and RNG.
export function spar(items:number[],guard:boolean,enemy:number,rank:number,risk:number,arts?:Arts,profile?:Profile,codes=[0,0,0],school=0,form=0,level=1,ally=-1){
 const duel=fresh(0,profile)
 if(arts)duel.arts={...arts}
 duel.artifact.form=form;duel.artifact.level=level
 duel.ascent.ally=ally
 duel.rank=rank
 duel.risk=risk
 duel.relics.school=school
 duel.relics.saved=codes.slice()
 duel.equip=items.slice()
 duel.guard=guard
 duel.hp=Infinity
 encounter(duel,enemy)
 const moves:Strike[]=[]
 while(duel.foe>=0)round(duel,e=>moves.push(e))
 return {moves,hp:duel.hp,won:duel.life===0,stats:stats(duel),
  firstBurst:moves.findIndex(e=>finishers.includes(e.move))+1}
}
function travel(s:State,to:string){
 s.dest=to;s.action='赶路';s.left=10
}
export function retreat(s:State){
 if(s.foe<0)return
 if(s.foe>=6)finishTrial(s,false)
 note(s,'主动撤离'+s.loc+'，放弃本场与'+enemies[s.foe]+'的交锋。')
 s.foe=-1;s.life=s.shield=s.swords=0
 s.action='撤退';s.dest='栖云居';s.left=s.loc===s.dest?0:10
}

// The HUD and the simulator use the same priorities. Reading intent never spends a trip.
export function intent(s:State){
 const max=stats(s).max
 const heal={to:'栖云居',action:'疗伤',reason:'气血不足',enemy:-1}
 if(s.action==='撤退')return {...heal,reason:'撤离后休整'}
 if(s.hp*100<max*s.risk)return heal
 if(!s.pick&&s.ascent.queued>=0){
  if(s.hp<max)return {...heal,reason:'满血再赴天关'}
  return {to:trials[s.ascent.queued].place,action:'闯关',reason:'应约闯关',enemy:6+s.ascent.queued}
 }
 if(!s.pick&&s.sect.expedition>=0){
  const id=s.sect.expedition
  if(s.hp<max)return {...heal,reason:'满血再入秘境'}
  return {to:zones[id],action:'挑战秘境',reason:'已接下挑战',enemy:id+4}
 }
 const next=route(s,max,caps[s.rank])
 if(s.pick||next===0)return {to:'百草谷',action:'采药',reason:s.pick?'已安排采药':'宗门行程',enemy:-1}
 const auto=next<0&&s.plan==='准备筑基'
 const boss=auto&&s.rank===3&&s.sand>=3&&!s.won&&s.fails<2
 const study=s.rank>=4&&s.rank<10&&s.xp<caps[s.rank]&&s.sect.contract!==0&&s.sect.contract!==2
 const train=next===2||(next<0&&s.plan==='潜心修炼')||(auto&&(!s.rank||(s.rank<3&&s.sand>=3)||study||prepared(s)))
 const reason=next>=0?'宗门行程':!auto?s.plan:boss?'争取首胜':train?'积累修为':
  s.rank<4&&s.sand<3?(s.seq===2?'收集灵砂':'清路寻石傀'):s.sect.contract===0?'巡山悬赏':s.sect.contract===2?'收集玄铁':'历练寻宝'
 return {to:train?'栖云居':'青云山',action:train?'打坐':'历练',reason,enemy:train?-1:boss?3:s.seq}
}
export function outlook(s:State){
 if(s.foe>=0)return '第 '+(s.round+1)+' 回合 · '+(s.foe>=3&&!s.round&&s.opening?'灵风护体':s.rank>=2&&s.swords===6?finishers[s.relics.fighting]:s.rank?'御剑术':'普攻')
 if(s.left&&s.action==='疗伤')return '疗伤结束后恢复计划'
 if(s.left&&s.action==='采药')return '采集结束后恢复计划'
 const task=intent(s)
 if(task.action==='打坐'&&s.action==='打坐')return '正在打坐 · '+task.reason
 const goal=task.to+' · '+(task.enemy<0?task.action:enemies[task.enemy])
 if(s.left&&s.action==='赶路'&&s.dest!==task.to)return '先抵达'+s.dest+'，再前往'+task.to
 return task.reason+' → '+goal
}
function choose(s:State){
 const task=intent(s)
 if(task.action==='采药')s.pick=true
 if(task.to!==s.loc)return travel(s,task.to)
 if(task.enemy>=0){
  if(task.enemy>=6)s.ascent.queued=-1
  else if(task.enemy>=4)s.sect.expedition=-1
  return encounter(s,task.enemy)
 }
 s.action=task.action
 if(s.action==='疗伤')s.left=s.wear[2]===5?15:20
 if(s.action==='采药')s.left=10
}
export function step(s:State,emit?:(event:Strike)=>void){
 if(!s.left)choose(s)
 s.t++;s.anchor+=1000
 cultivate(s)
 const bonus=(s.t%10===0?aura(s.arts)/10:0)+(s.t%5===0?bonuses(s.profile).study:0)
 const gain=(s.action==='打坐'?2+practice(s.arts,2)+bonus:1)+Number(s.arts.boost>=s.t)
 if(s.left&&!--s.left){
  if(s.foe>=0)round(s,emit)
  else if(s.action==='赶路'||s.action==='撤退')s.loc=s.dest
  else if(s.action==='疗伤')s.hp=stats(s).max
  else if(s.action==='采药'){
   s.pick=false
   if(!s.regen){s.herb++;s.regen=s.t+herbCycle;note(s,'你采得百年灵芝，可在世界页赠药。')}
   else note(s,'灵芝已被采走，本次空手而归。')
  }
 }
 world(s)
 progressWorld(s)
 encounterTick(s)
 annalTick(s)
 tripTick(s)
 invite(s)
 springTick(s)
 daily(s)
 tend(s,stats(s).max,caps[s.rank])
 if(s.rank<10)s.xp=s.rank===3||s.rank===6||s.rank===9?Math.min(caps[s.rank],s.xp+gain):s.xp+gain
 if((s.rank<3||s.rank===4||s.rank===5||s.rank===7||s.rank===8)&&s.xp>=caps[s.rank]){
  s.xp-=caps[s.rank];s.rank++;s.hp=stats(s).max;note(s,'晋入'+ranks[s.rank],-1,undefined,2)
 }
}
export function advance(s:State,now:number,emit?:(event:Strike)=>void){
 const n=Math.max(0,Math.floor((now-s.anchor)/1000))
 for(let i=0;i<n;i++)step(s,n===1?emit:undefined)
 return n
}
