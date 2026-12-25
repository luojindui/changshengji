import type {State} from './engine'
import {record} from './world'

export const springTitle='百草谷 · 断泉'
export const replies=[
 '沈青禾来信：山洪冲断了水渠。你能匀一株青露草给我护住幼苗吗？若要留着炼丹，我便去请赵师兄寻水。',
 '沈青禾用你赠的青露草护住了苗根，正等新芽。',
 '沈青禾请赵无极循着石缝寻找泉眼。',
 '沈青禾：新芽冒头了！我分了四株送去栖云居。灵草 +4，与你的交情 +12。',
 '赵无极：泉水通了！凿渠得的两块玄铁归你。玄铁 +2，我与你的交情 +6，与青禾的交情 +10。'
]
export function springState(){return {stage:0,due:0}}
export function validSpring(s:State){
 const r=s.spring
 if(!r||!Number.isInteger(r.stage)||r.stage<0||r.stage>5||!Number.isSafeInteger(r.due))return false
 if(r.stage&&!s.arts.crops)return false
 return r.stage===2||r.stage===3?r.due>s.t&&r.due<=s.t+(r.stage===2?180:300):r.due===0
}
export function respond(s:State,donate:boolean){
 if(s.spring.stage!==1||donate&&s.arts.grass<1)return
 if(donate)s.arts.grass--
 s.spring={stage:donate?2:3,due:s.t+(donate?180:300)}
 record(s,replies[s.spring.stage-1],3,3,3,donate?-1:1)
}
export function springTick(s:State){
 const r=s.spring
 if(!r.stage&&s.arts.crops){
  r.stage=1
  record(s,replies[0],3,3,3)
 }
 if(!r.due||s.t<r.due)return
 const p=s.realm.people
 const donate=r.stage===2
 const id=donate?3:1
 if(donate)s.arts.grass+=4
 else{
  s.arts.ore+=2
  const old=p[1].bonds[3]
  p[3].bonds[1]=p[1].bonds[3]=Math.min(100,old+10)
  if(old<50&&old>=40)record(s,'赵无极与沈青禾一起修渠，结为挚友。今后切磋额外修为翻倍。',1,3,3,3)
 }
 p[id].favor=Math.min(100,p[id].favor+(donate?12:6))
 r.stage+=2
 r.due=0
 record(s,replies[r.stage-1],3,3,3,donate?-1:1)
}
