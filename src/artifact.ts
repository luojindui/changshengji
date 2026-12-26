import type {State} from './engine'
import {record} from './world'

export const forms=['照夜剑','镇岳印','引星铃']
export function artifact(){
 return {form:0,level:1,seconds:0,active:0,power:0}
}
export type Artifact=ReturnType<typeof artifact>
export function chimeDamage(level:number){return 6*level}
export function openingCharge(level:number){return level===4?6:level+1}
export function effect(form:number,level:number){
 return ['攻击 +'+(level*5),'开场护盾 +'+(level*32),'开场蓄势 +'+openingCharge(level)][form]
}
export const soulCost=(level:number)=>({seconds:[0,600,3600,14400,0][level],gold:level*120,ore:level*4})
export function cultivate(s:State){
 const a=s.artifact
 if(s.rank>=7&&a.level<4)a.seconds=Math.min(soulCost(a.level).seconds,a.seconds+1)
}
export function refine(s:State,level:number){
 const a=s.artifact
 if(s.rank<7||level!==a.level||level>=4)return false
 const cost=soulCost(level)
 if(a.seconds<cost.seconds||s.gold<cost.gold||s.arts.ore<cost.ore)return false
 s.gold-=cost.gold;s.arts.ore-=cost.ore
 a.level++;a.seconds=0
 record(s,'本命法宝淬炼至第 '+a.level+' 重，三形同进。',-1,2,1)
 return true
}
export function validArtifact(s:State){
 const a=s.artifact
 const int=(n:number,max:number)=>Number.isSafeInteger(n)&&n>=0&&n<=max
 return !!a&&int(a.level,4)&&a.level>0&&int(a.form,2)&&int(a.active,2)&&int(a.power,a.level)&&
  int(a.seconds,soulCost(a.level).seconds)&&(s.rank>=7||a.level===1&&!a.form&&!a.seconds&&!a.active&&!a.power)
}
