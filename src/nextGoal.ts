import {ready,caps,type State} from './engine'
import {trials} from './ascent'
import {names} from './world'
import {soulCost} from './artifact'
import {zones} from './sect'

export function nextGoal(s:State){
 if(s.ascent.queued>=0)return '满血后挑战'+trials[s.ascent.queued].boss
 if(s.foe>=6)return '正闯'+trials[s.foe-6].title+' · '+(names[s.ascent.ally]||'独行')+' · '+trials[s.foe-6].danger
 if(s.rank===10)return '元婴初成 · 可重闯天关、收集宝物，或再邀故人同行'
 if(s.rank>=7){
  if(!s.companions.done)return '完成一程故人同行并领取报酬，独行也可'
  if(s.artifact.level<2)return s.artifact.seconds===soulCost(s.artifact.level).seconds?'温养已满，前往人物页手动淬炼至二重':'温养本命法宝满 10 分钟后手动淬炼至二重'
  if(!s.ascent.wins[0])return '邀故人护法，挑战归潮关'
  if(s.rank===7)return '修至金丹中期，开启问雷关'
  if(!s.ascent.wins[1])return '问雷关已开，若遇强敌可先修至金丹圆满'
  if(s.rank<9||s.xp<caps[9])return '信物已齐，修至金丹圆满并积满修为'
  return ready(s)?'修为已满，立愿结婴前不再增长':'结束当前交锋后立愿结婴'
 }
 if(s.sect.expedition>=0)return '已安排前往'+zones[s.sect.expedition]
 if(s.rank>=4){
  if(!s.sect.title)return '前往宗门拜入青云宗，开启悬赏和秘境'
  if(!s.sect.elixir)return '在宗门完成悬赏，以 40 贡献兑换结金丹'
  if(!s.sect.wins[0])return '前往宗门，挑战寒月峡'
  if(s.rank<5)return '修至筑基中期，开启赤龙渊'
  if(!s.sect.wins[1])return '前往宗门，挑战赤龙渊'
  return ready(s)?'修为已满，结丹前不再增长':'修至筑基圆满并积满修为'
 }
 if(ready(s))return '修为已满，筑基前不再增长'
 if(s.fails>=2)return '两次退避，请换装后重试'
 if(s.plan==='潜心修炼'&&(!s.won||s.sand<3))return '打坐无法获取灵砂或挑战赤焰狼，切回准备筑基可自动前往。'
 if(s.plan==='持续历练'&&!s.won&&s.sand>=3)return '切回准备筑基，炼气圆满后自动挑战赤焰狼。'
 if(!s.rank)return s.plan==='持续历练'?'历练途中也能积累修为，满 120 进入炼气。':'正在自动修行，修为满 120 后进入炼气'
 if(s.sand<3)return '击败石傀收集灵砂 '+s.sand+' / 3'
 if(s.rank<3)return '灵砂已足，修至炼气圆满'
 return s.won?'积满修为即可筑基':'挑战赤焰狼，取得首胜'
}
