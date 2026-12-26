import type {State} from './engine'
import {names,record} from './world'

export const missions=[
 {title:'重系渡舟',intro:'山洪退去，渡口的最后一盏灯还在水面打旋。岸边缺一根系船的长缆。',place:2,story:0,expert:1,extra:'破礁 · 玄铁 +1',
  endings:['你打下木桩，渡船终于靠岸。','林晚舟以药藤编缆，舟上还多了只急救药箱。','赵无极一剑破开暗礁，大船也能夜航了。','苏长老刻下镇水符，渡口自此不惧涨潮。','沈青禾沿堤种柳，明春就能在树荫下候船。']},
 {title:'寒潭寻羽',intro:'最后一只雏鹤没有跟上鹤群。雪上散着几枚湿透的羽毛。',place:4,story:2,expert:2,extra:'引鹤 · 器尘 +2',
  endings:['你循着爪印寻到幼鹤，送它越过雪线。','林晚舟为幼鹤接好断翅，鹤群在峰顶盘旋相候。','赵无极凿穿薄冰，潭底藏着一窝鹤卵。','苏长老以笛声为引，母鹤飞回寒潭接走幼鹤。','沈青禾铺开干草，温泉旁多了一处越冬的巢。']},
 {title:'药谷传方',intro:'一场春雨浸花了药方。药童还记得火候，唯独忘了最后一味。',place:3,story:4,expert:3,extra:'识种 · 灵草 +1',
  endings:['你走遍三户人家，终于补齐药方。','林晚舟尝出一味陈皮，病家当天就喝上了药。','赵无极翻过断崖，带回老药师刻方的石板。','苏长老誊下三份新方，托驿使分送邻村。','沈青禾认出草籽，药圃又添一畦新苗。']}
]
export const skills=['辨药 · 灵草 +2','开山 · 玄铁 +2','铭文 · 器尘 +5','育种 · 灵草 +1、玄铁 +1']
export type Trip={serial:number,mission:number,ally:number,favor:number,aid:boolean,trade:boolean,start:number,end:number,gained?:number}
export function companions(){
 return {active:null as Trip|null,history:[] as Trip[],done:0}
}
function seconds(favor:number){return favor>=60?180:favor>=30?240:300}
export function preview(s:State,ally:number):Trip{
 const {done}=s.companions,mission=done%missions.length
 const key=missions[mission].story*2
 const favor=s.realm.people[ally]?.favor??0
 return {serial:done+1,mission,ally,favor,start:s.t,end:s.t+seconds(favor),
  aid:s.annals.ends[key]>0,trade:s.annals.ends[key+1]>0}
}
export function goods(t:Trip){
 return {gold:(t.ally<0?45:20)+(t.trade?10:0),grass:[0,2,0,0,1][t.ally+1]+Number(t.aid)+Number(t.mission===2&&t.ally===3),
  ore:t.ally===1?(t.mission===0?3:2):t.ally===3?1:0,dust:t.ally===2?(t.mission===1?7:5):0}
}
export function reward(t:Trip){
 const {gold,grass,ore,dust}=goods(t)
 return ['灵石 +'+gold,grass?'灵草 +'+grass:'',ore?'玄铁 +'+ore:'',dust?'器尘 +'+dust:''].filter(Boolean).join(' · ')
}
export function outcome(t:Trip){return missions[t.mission].endings[t.ally+1]}
function log(s:State,t:Trip,line:string){
 const m=missions[t.mission]
 record(s,'「'+m.title+'」'+s.profile.name+(t.ally<0?'独行':'与'+names[t.ally]+'同行')+'。'+line,t.ally,m.place,7)
}
export function depart(s:State,ally:number){
 if(s.companions.active||!Number.isInteger(ally)||ally< -1||ally>=names.length)return false
 const t=s.companions.active=preview(s,ally)
 log(s,t,'相约 '+(t.end-t.start)/60+' 分钟后交差。')
 return true
}
export function tripTick(s:State){
 const t=s.companions.active
 if(t&&t.end===s.t)log(s,t,outcome(t)+'归来时尚未领取报酬。')
}
export function claim(s:State,serial:number){
 const c=s.companions,t=c.active
 if(!t||t.serial!==serial||s.t<t.end)return false
 const {gold,grass,ore,dust}=goods(t)
 s.gold+=gold;s.arts.grass+=grass;s.arts.ore+=ore;s.relics.dust+=dust
 const ally=s.realm.people[t.ally]
 const gained=ally?Math.min(6,100-ally.favor):0
 if(ally)ally.favor+=gained
 c.history.unshift({...t,gained})
 if(c.history.length>12)c.history.pop()
 c.done++;c.active=null
 log(s,t,'已领 '+reward(t)+(ally?' · 交情 +'+gained:'')+'。')
 return true
}
export function validCompanions(s:State){
 const c=s.companions
 const int=(n:number,max:number)=>Number.isSafeInteger(n)&&n>=0&&n<=max
 if(!c||!int(c.done,Math.floor(s.t/180))||!Array.isArray(c.history)||c.history.length!==Math.min(c.done,12))return false
 function valid(t:Trip,serial:number,latest:number,paid:boolean){
  if(!t||t.serial!==serial||t.mission!==(serial-1)%missions.length||!Number.isInteger(t.ally)||!int(t.ally+1,4)||
   !int(t.favor,100)||(t.ally<0&&t.favor)||!int(t.start,s.t)||t.end!==t.start+seconds(t.favor))return false
  const key=missions[t.mission].story*2
  return typeof t.aid==='boolean'&&typeof t.trade==='boolean'&&(!t.aid||s.annals.ends[key]>0)&&(!t.trade||s.annals.ends[key+1]>0)&&
   (paid?t.end<=latest&&int(t.gained!,t.ally<0?0:6):t.gained===undefined)
 }
 if(c.active!==null&&!valid(c.active,c.done+1,s.t,false))return false
 return c.history.every((t,i)=>valid(t,c.done-i,i?c.history[i-1].start:c.active?.start??s.t,true))
}
