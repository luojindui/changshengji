// Each chapter returns every three hours. Keep discoveries derivable from the ending ledger.
export const stages=[8,24,48]
export const legacies=[
 ['渡口粥铺旁立起了水尺，船家轮流守夜。','旧桥木做成第一艘义渡船，两岸孩童同舟求学。','当年被救的孩子接过桨，摆渡人从此不再收钱。'],
 ['云市开张那天，秤旁多了一本赊账簿。','当铺拆下旧匾，改做供行商歇脚的茶寮。','药农合资买下街角铺面，首枚公秤印挂在梁上。'],
 ['暖泉边冒出一丛白芦，鹤群回来筑巢。','鹤羽夹着北地的种子，冰岸第一次开花。','老鹤把雏鸟领到山门，弟子循它们的足迹绘成雪路图。'],
 ['窑工用余火烘干药草，学堂夜夜有灯。','村里烧出第一批青瓦，瓦背刻着每位窑工的名字。','第一名学徒独自开窑，把新火送去了更远的村落。'],
 ['谷口搭起草棚，来求药的人也能避雨。','老药师收了两名徒弟，一人抄方，一人巡山。','旧方旁添了十页新注，最后一页专记误用之戒。'],
 ['弟子在驿道旁修了信亭，每月送信下山。','失散的两家人在亭中相认，留下一盏长明灯。','当年的送信人编成山道志，竹简终于有了归处。']
]
export function progress(ends:number[],i:number){
 return ends[i*2]+ends[i*2+1]
}
export function discovered(ends:number[]){
 return legacies.reduce((sum,_,i)=>sum+stages.filter(n=>progress(ends,i)>=n).length,0)
}
export function benefits(ends:number[]){
 let grass=0,gold=0
 for(let i=0;i<6;i++){
  if(ends[i*2]>=8)grass++
  if(ends[i*2+1]>=8)gold+=10
 }
 return {grass,gold}
}
