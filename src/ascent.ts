import type {State} from './engine'
import {forms} from './artifact'
import {names,record} from './world'

export const trials=[
 {title:'归潮关',boss:'负山玄龟',place:'寒月峡',token:'潮生玉',
  tale:'渡口一夜无水。循着干涸的河床向上，竟有一座青山在呼吸。',
  danger:'玄甲厚重，每四回合掀起怒潮，额外伤害 30。',
  victory:'玄龟翻身入海，渡口重新响起船工的号子。'},
 {title:'问雷关',boss:'九霄雷鹏',place:'赤龙渊',token:'雷羽',
  tale:'潮生玉照出云上的旧路。若要护住山脚的万家灯火，须把劫雷引向赤渊。',
  danger:'每三回合落雷，额外伤害 72。迅速破敌或用眩晕打断。',
  victory:'你将劫雷引入地火，最后一片紫羽落在掌中。'}
]
export const wards=['丹心 · 每四回合回复 54 气血','破军 · 每击攻击 +12','护山 · 开场护盾 +150','青藤 · 每回合防御 +10']
export type Battle={index:number,ally:number,level:number,form:number,at:number,rounds:number,hp:number,won:boolean}
export type Memory={at:number,name:string,form:number,level:number,trips:number,chapters:number,gift:boolean,choice:number}
export function ascent(){
 return {echoes:0,queued:-1,ally:-1,wins:[0,0],first:[] as Battle[],last:null as Battle|null,ending:null as Memory|null}
}
export function canInvite(s:State,id:number){
 return Number.isInteger(id)&&(id===-1||id>=0&&id<names.length&&s.realm.people[id].favor>=16)
}
export function blocked(s:State,i:number){
 if(i!==0&&i!==1||s.rank<7)return '金丹初期开启'
 if(s.ascent.queued>=0||s.foe>=4||s.sect.expedition>=0)return '正在挑战，稍后再约'
 if(!s.companions.done)return '先在故人同行完成一程并领取报酬，独行也可'
 if(s.artifact.level<2)return '先将本命法宝淬炼至二重'
 if(i===1&&!s.ascent.wins[0])return '先过归潮关'
 if(i===1&&s.rank<8)return '金丹中期开启'
 return ''
}
export function challenge(s:State,i:number,ally:number){
 if(blocked(s,i)||!canInvite(s,ally))return false
 s.ascent.queued=i;s.ascent.ally=ally
 return true
}
export function fightingAlly(s:State){return s.foe>=6?s.ascent.ally:-1}
export function battleLine(b:Battle){
 return trials[b.index].title+' · '+(names[b.ally]||'独行')+' · '+forms[b.form]+b.level+'重 · '+b.rounds+' 回合 · '+(b.won?'胜':'撤回')+' · 余血 '+b.hp
}
export function finishTrial(s:State,won:boolean){
 const a=s.ascent,index=s.foe-6,ally=a.ally
 const b:Battle={index,ally,level:s.artifact.power,form:s.artifact.active,at:s.t,rounds:s.round,hp:s.hp,won}
 a.last=b
 if(won&&a.wins[index]++===0)a.first.push(b)
 record(s,battleLine(b)+(won?'。'+trials[index].victory:'。回府休整，可再次挑战。'),-1,index+4,8,ally)
 a.ally=-1
}
export function prepared(s:State){
 return s.rank===9&&s.ascent.first.length===2&&s.artifact.level>=2
}
export const vows=[
 ['守渡','你留下一缕元神为渡船掌灯。从此大雾之夜，迟归的人也找得到岸。','济世 · 灵草 +12'],
 ['开道','你把雷羽炼成一枚路引。往来药商沿着新开的山路，将谷中药材送到更远的地方。','兴业 · 玄铁 +8']
]
export const legacies=['此后《夜渡灯火》每次收尾，渡口药童送来灵草 ×2。','此后《赤渊炉火》每次收尾，行商捎来玄铁 ×1。']
export function echo(s:State){
 const a=s.ascent,m=a.ending
 if(!m||s.annals.story!==(m.choice===0?0:3))return ''
 a.echoes++
 if(m.choice===0){
  s.arts.grass+=2
  return ' · 渡灯犹明，药童平安归来，送来灵草 ×2'
 }
 s.arts.ore++
 return ' · 雷羽引路，行商经新路捎来玄铁 ×1'
}
export function conclude(s:State,choice:number){
 if(!prepared(s)||choice!==0&&choice!==1||s.ascent.ending)return
 const ending={choice,at:s.t,name:s.profile.name,form:s.artifact.form,level:s.artifact.level,trips:s.companions.done,chapters:s.annals.done,gift:s.gift}
 s.ascent.ending=ending
 if(choice===0)s.arts.grass+=12
 else s.arts.ore+=8
 record(s,ending.name+'碎丹成婴，立愿「'+vows[choice][0]+'」。'+vows[choice][1],-1,2,2)
}
export function validAscent(s:State){
 const a=s.ascent
 const int=(n:number,lo:number,hi=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=lo&&n<=hi
 if(!a||!int(a.echoes,0)||!int(a.queued,-1,1)||!int(a.ally,-1,3)||!Array.isArray(a.wins)||a.wins.length!==2||
  !a.wins.every(n=>int(n,0,s.t))||!Array.isArray(a.first)||a.first.length!==a.wins.filter(Boolean).length)return false
 const validBattle=(b:Battle)=>b&&int(b.index,0,1)&&int(b.ally,-1,3)&&int(b.form,0,2)&&int(b.level,2,s.artifact.level)&&
  int(b.at,0,s.t)&&int(b.rounds,0)&&int(b.hp,0)&&typeof b.won==='boolean'&&(!b.won||b.rounds>0&&a.wins[b.index]>0)
 if(a.last!==null&&!validBattle(a.last)||a.first.some((b,i)=>!validBattle(b)||b.index!==i||!b.won)||
    a.first.length&&!a.last||a.wins[1]&&!a.wins[0])return false
 const underway=a.queued>=0||s.foe>=6
 if((underway||a.last)&&(s.rank<7||!s.companions.done||s.artifact.level<2))return false
 if((a.queued===1||s.foe===7||a.last?.index===1||a.wins[1])&&(s.rank<8||!a.wins[0]))return false
 if(underway?(!canInvite(s,a.ally)||s.sect.expedition>=0||a.queued>=0&&s.foe>=4):a.ally!==-1)return false
 if(s.foe>=6&&(s.action!=='交战'||s.artifact.power<2||!s.left||!s.life))return false
 const m=a.ending
 if(s.rank!==10)return m===null&&!a.echoes
 return !!m&&a.first.length===2&&int(m.choice,0,1)&&int(m.at,a.first[1].at,s.t)&&
  m.name===s.profile.name&&int(m.level,2,s.artifact.level)&&int(m.form,0,2)&&int(m.trips,1,s.companions.done)&&
  int(m.chapters,0,s.annals.done)&&a.echoes<=Math.ceil((s.annals.done-m.chapters)/6)&&typeof m.gift==='boolean'
}
