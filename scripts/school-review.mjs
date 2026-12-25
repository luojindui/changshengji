// Run from repository root. No saves or browser storage are involved.
import {createServer} from 'vite'

const vite=await createServer({
  configFile:false,server:{middlewareMode:true,hmr:false,watch:null},
  optimizeDeps:{noDiscovery:true}
})
try {
  const {spar,schools,fresh,enemies,ranks}=await vite.ssrLoadModule('/src/engine.ts')
  for(const enemy of [3,4,5]){
    // Each enemy's index coincides with the intended challenge rank.
    const rows=schools.map(name=>({name,wins:0,fastest:0,healthiest:0}))
    for(let root=0;root<5;root++)
    for(const weapon of [0,3,6])
    for(const guard of [true,false])
    for(const code of [0,7,8,9]){
      const profile={...fresh(1).profile,root}
      const runs=schools.map((_,i)=>spar([weapon,4,5],guard,enemy,enemy,30,
        undefined,profile,[code,code,code],i))
      runs.forEach((s,i)=>{
        if(!s.won)return
        rows[i].wins++
        if(runs.every(t=>!t.won||t.moves.length>=s.moves.length))rows[i].fastest++
        if(runs.every(t=>!t.won||t.hp<=s.hp))rows[i].healthiest++
      })
    }
    console.log(enemies[enemy],ranks[enemy],'120 cases per school, ties included')
    console.table(rows)
  }
} finally {
  await vite.close()
}
