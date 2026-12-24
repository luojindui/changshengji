import type {State} from './engine'
import {names,record,threshold} from './world'

export const calls=[
 {title:'丹成还愿',line:'金丹已成。那年百草谷的事，我还记得。丹房里留了些东西，你挑一样吧。',choices:['收下药匣 · 灵草 +8','收下谢礼 · 灵石 +60']},
 {title:'山中论剑',line:'听闻你已斩妖三只。借我半日拆招，还是一起去石壁寻矿？',choices:['与他拆招 · 他获至多 30 修为','同寻矿脉 · 玄铁 +2']},
 {title:'筑基贺礼',line:'筑基之后山高路远。这两样东西，哪件合你心意？',choices:['云纹衣 ×1','回春佩 ×1']},
 {title:'竹篱夜话',line:'我在谷中拾到一包草种。你若愿意指点吐纳，我也想早日破境。',choices:['指点吐纳 · 她获至多 30 修为','收下草种 · 灵草 +3']}
]
export function invite(s:State){
 if(s.t%10)return
 const open=[s.stage===4,s.kills>=3,s.rank>=4,s.t>=120]
 open.forEach((yes,id)=>{
  if(!yes||s.visits[id])return
  s.visits[id]=1
  record(s,names[id]+'向栖云居递来拜帖「'+calls[id].title+'」。',id,2,3)
 })
}
export function answer(s:State,id:number,choice:number){
 if(s.visits[id]!==1||![0,1].includes(choice))return
 const p=s.realm.people[id]
 const teach=!choice&&(id===1||id===3)
 if(teach&&p.xp>=threshold(p))return
 s.visits[id]=choice+2
 if(teach)p.xp=Math.min(threshold(p),p.xp+30)
 else if(id===0){
  if(choice)s.gold+=60
  else s.arts.grass+=8
 }else if(id===1)s.arts.ore+=2
 else if(id===2)s.bag[4+choice]++
 else s.arts.grass+=3
 p.favor=Math.min(100,p.favor+(teach?15:5))
 record(s,s.profile.name+'回应'+names[id]+'的拜帖，'+calls[id].choices[choice]+'。交情升至 '+p.favor+'。',id,2,3)
}
