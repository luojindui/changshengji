import {discovered} from './legacy'
import {reviewLoot} from './loot'
import type {State} from './engine'

export const affinities=['金','木','水','火','土','金木']
export const rootsInfo=['攻击 +2','气血上限 +20','打坐每 5 秒额外 1 修为','攻击 +1，气血上限 +10','防御 +1','沿用初章属性']
export const talents=['剑心通明','不动如山','天生道体','初章传承']
export const talentsInfo=['攻击 +3','防御 +2','打坐每 5 秒额外 2 修为','沿用初章属性']
export function legacyProfile(){
 return {name:'洛尘',root:5,talent:3,guide:false}
}
export type Profile=ReturnType<typeof legacyProfile>
export function validProfile(p:Profile){
 return !!p&&typeof p.name==='string'&&p.name.trim().length>0&&p.name.length<=10&&
 Number.isInteger(p.root)&&p.root>=0&&p.root<affinities.length&&
 Number.isInteger(p.talent)&&p.talent>=0&&p.talent<talents.length&&typeof p.guide==='boolean'
}
export function bonuses(p:Profile){
 return {atk:(p.root===0?2:p.root===3?1:0)+(p.talent===0?3:0),
  def:Number(p.root===4)+(p.talent===1?2:0),hp:p.root===1?20:p.root===3?10:0,
  study:Number(p.root===2)+(p.talent===2?2:0)}
}
export function guide(s:State){
 const steps=[
  [s.arts.crops>0||s.arts.field>0,'竹舍初逢','林晚舟留下一包青露草种。去洞府播种，照料灵田时修行照常进行。','洞府'],
  [s.rank>=1,'引气入体','积满 120 修为进入炼气。'+(s.plan==='持续历练'?'你选择了持续历练，途中也能积累修为。':'留在洞府也会自动积累修为。'),'历练'],
  [s.sect.title>0,'青云来信','苏长老已递来名帖。去宗门拜入外门，领取入门灵石。','宗门'],
  [s.kills>0,'山中试剑',s.plan==='潜心修炼'?'切换到准备筑基或持续历练，击败第一只妖兽。':'计划会自动挑战妖兽，无需切换。山鼠、青狼之后的石傀掉落灵砂。','历练'],
  [s.arts.cycles>0,'一炉丹香',s.arts.furnace?'丹炉正在炼制，稍候片刻即可开炉。':s.arts.grass>=2?'已备好灵草，去丹炉炼一炉回春丹。':'在洞府种植青露草，收齐两株灵草后可炼回春丹。','洞府'],
  [s.rank>=4,'问道筑基',s.plan==='准备筑基'?'击败石傀收集三份灵砂、首胜赤焰狼后，修满手动突破。':'切回准备筑基，自动收集灵砂并挑战赤焰狼。','历练']
 ] as const
 // At a breakthrough, keep optional chores out of the critical path.
 const order=s.rank>=4?[2]:s.rank===3?[5,2,3]:s.rank?[2,3,0,4,5]:[0,1]
 const current=order.map(i=>steps[i]).find(v=>!v[0])
 return {current,done:steps.filter(v=>v[0]).length,total:steps.length}
}
export function mark(s:State){
 return {at:s.t,echoes:s.ascent.echoes,warmth:s.artifact.seconds,legacy:discovered(s.annals.ends),chapters:s.annals.done,points:s.annals.points,karma:{...s.karma},counts:s.encounters.totals.slice(),done:s.encounters.done,spring:s.spring.stage,rank:s.rank,xp:s.xp,gold:s.gold,kills:s.kills,sand:s.sand,ore:s.arts.ore,
  herbs:s.herb,gear:s.bag.slice(),relics:{...s.relics,stored:s.relics.stored.slice()},serial:s.realm.serial,crops:s.arts.crops,cycles:s.arts.cycles}
}
export function summarize(s:State,b:ReturnType<typeof mark>,seconds:number){
 const events=s.realm.history.filter(e=>e.id>b.serial)
 const items=s.bag.map((n,i)=>n-b.gear[i])
 const top=events.filter(e=>e.kind===2||e.kind===3)
 // Prefer the latest chapter of Lin's story, then a fellow cultivator's breakthrough.
 // Both must come from this absence, even if the report is opened again later.
 const friendUpdate=events.filter(e=>e.person===0&&e.kind<=2).at(-1)
  ??top.filter(e=>e.person>0&&e.kind===2).at(-1)
 const karma=[s.karma.conflicts-b.karma.conflicts,s.karma.settled-b.karma.settled,s.karma.loans-b.karma.loans,s.karma.repaid-b.karma.repaid]
 const trip=s.companions.active
 return {victories:s.kills-b.kills,income:s.gold-b.gold,acquired:items.reduce((n,item)=>n+item,0),echoes:s.ascent.echoes-b.echoes,battle:s.ascent.last&&s.ascent.last.at>b.at?s.ascent.last:null,trip:trip&&trip.end<=s.t?trip:null,warmth:Math.max(0,s.artifact.seconds-b.warmth),legacy:discovered(s.annals.ends)-b.legacy,chapters:s.annals.done-b.chapters,points:s.annals.points-b.points,ending:s.annals.last,karma,consequence:s.karma.last,counts:s.encounters.totals.map((n,i)=>n-b.counts[i]),meetings:s.encounters.done-b.done,latest:s.encounters.last,who:s.encounters.lastActor,spring:s.spring.stage!==b.spring?s.spring.stage:0,seconds,from:b.rank,to:s.rank,experience:s.xp,changes:[
  ['击败妖兽',s.kills-b.kills],['灵石',s.gold-b.gold],['灵砂',s.sand-b.sand],
  ['玄铁',s.arts.ore-b.ore],['百年灵芝',s.herb-b.herbs],['收获茬数',s.arts.crops-b.crops],
  ['开炉完成',s.arts.cycles-b.cycles],['新增见闻',s.realm.serial-b.serial]
 ] as [string,number][],items,loot:reviewLoot(s,items,b.gear,b.relics),
 friendUpdate,news:(top.length?top:events).slice(-3).reverse()}
}
export function duration(n:number){
 return [Math.floor(n/3600)+' 时',Math.floor(n%3600/60)+' 分',n%60+' 秒'].filter(x=>!x.startsWith('0 ')).join(' ')
}
