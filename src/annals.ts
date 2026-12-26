import {echo} from './ascent'
import {benefits,legacies,stages,progress} from './legacy'
import type {State} from './engine'
import {names,record} from './world'
export const stories=[
 ['夜渡灯火','山洪卷走渡桥，夜里还有人在对岸点灯。','竹筏只够往返一趟，先接人还是先拉缆？','接回最后一家渔户，渡口多了一间粥铺。','铁缆横江，商队捎回一车药材。'],
 ['云市失印','坊市的秤印失窃，药农守着空摊。','旧印在当铺现身，掌柜愿用一纸契约换它。','挨户核账，药农领回了欠款。','重铸公秤，三家商号重开市集。'],
 ['寒潭来鹤','一群白鹤落进冰缝，翅上沾着银砂。','冰下有暖泉，泉眼正压在矿脉上。','凿冰引泉，幼鹤循着水声归巢。','另开冰道，运砂的雪橇也捎回了伤鹤。'],
 ['赤渊炉火','地火改道，山脚的瓦窑一夜熄灭。','最后一炉炭能烧瓦，也能修引火阵。','新瓦铺上学堂，孩子们又能听雨读书。','引火阵复燃，窑工把火种分往邻村。'],
 ['谷雨遗方','雨水冲出半张丹方，墨迹只剩三行。','老药师认出药引，山民却只凑齐一篮。','煎成药汤，病家把方子刻上石碑。','留种育苗，山谷多了一片药田。'],
 ['断简归山','山门外堆着一箱无人认领的竹简。','残页上既有失传的步法，也有流民的家书。','按家书寻亲，山门多了几盏团圆灯。','修复步法，弟子沿旧驿道送还家书。']
]
const sites=[2,1,4,5,3,0]
export const policies=['随缘','济世','兴业']
export function annals(t=0){
 return {next:t+120,phase:0,policy:0,actor:0,story:0,path:0,done:0,points:0,ends:Array(12).fill(0) as number[],last:''}
}
export function validAnnals(s:State){
 const a=s.annals
 const int=(v:number,max:number)=>Number.isSafeInteger(v)&&v>=0&&v<=max
 return !!a&&int(a.next,s.t+1800)&&a.next>s.t&&int(a.phase,2)&&int(a.policy,2)&&int(a.path,1)&&int(a.actor,3)&&
 !!a.actor===!!a.phase&&int(a.story,5)&&int(a.done,s.t)&&int(a.points,a.done*3)&&
 Array.isArray(a.ends)&&a.ends.length===12&&a.ends.every(n=>int(n,a.done))&&a.ends.reduce((x,y)=>x+y,0)===a.done&&
 typeof a.last==='string'&&a.last.length<180
}
export function choose(s:State,i:number){
 if(Number.isInteger(i)&&i>=0&&i<policies.length)s.annals.policy=i
}
export function redeem(s:State,herbs:boolean){
 if(s.annals.points<6)return
 s.annals.points-=6
 const bonus=benefits(s.annals.ends)
 if(herbs)s.arts.grass+=4+bonus.grass
 else s.gold+=40+bonus.gold
}
export function annalTick(s:State){
 const a=s.annals
 if(s.t!==a.next)return
 if(!a.phase){
  a.story=(a.done+Math.abs(s.realm.people[1].root))%stories.length
  a.actor=1+(a.done+Math.floor(a.done/6))%3
 }
 const p=s.realm.people[a.actor],story=stories[a.story]
 const part=a.phase
 let line=story[part+1]
 if(part===1){
  a.path=a.policy?a.policy-1:(p.goal+p.trait+Math.floor(a.done/6))%2
  line+=' 决定'+policies[a.path+1]+'。'
 }
 if(part===2){
  const key=a.story*2+a.path
  const points=a.ends[key]===0?3:2
  a.ends[key]++;a.done++;a.points+=points
  line='【'+policies[a.path+1]+'】'+story[3+a.path]+' 乡望 +'+points
  const stage=stages.indexOf(progress(a.ends,a.story))
  if(stage>=0)line+=' · 后记：'+legacies[a.story][stage]
  line+=echo(s)
  a.last=names[a.actor]+' · '+story[0]+' · '+line
 }
 record(s,'「'+story[0]+'」'+names[a.actor]+' · '+line,a.actor,sites[a.story],6)
 a.phase=(part+1)%3
 if(!a.phase)a.actor=0
 a.next+=[180,300,1320][part]
}
