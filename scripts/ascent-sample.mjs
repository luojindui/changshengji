import {createServer} from 'vite'
const vite=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,watch:null,ws:false},optimizeDeps:{noDiscovery:true}})
try{
 const {spar,fresh,enemies,ranks}=await vite.ssrLoadModule('/src/engine.ts')
 const s=fresh(1)
 for(const enemy of [6,7])for(const rank of [enemy+1,9]){
  const results=[]
  for(const ally of [-1,0,1,2,3]){
   let wins=0,total=0
   for(const sword of [-1,3,6])for(const guard of [false,true])for(const form of [0,1,2])
   for(const level of [2,3,4])for(let school=0;school<5;school++){
    total++
    const duel=spar([sword,-1,-1],guard,enemy,rank,30,s.arts,s.profile,[0,0,0],school,form,level,ally)
    if(duel.won)wins++
   }
   results.push(wins+'/'+total)
  }
  console.log(enemies[enemy],ranks[rank],'独行、林、赵、苏、沈',results.join(' '))
 }
}finally{await vite.close()}
