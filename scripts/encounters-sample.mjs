// Run from repository root. No saves or browser storage are involved.
import {createServer} from 'vite'

const vite=await createServer({
  configFile:false,server:{middlewareMode:true,hmr:false,watch:null},
  optimizeDeps:{noDiscovery:true}
})
try {
  const {fresh,step}=await vite.ssrLoadModule('/src/engine.ts')
  const {check}=await vite.ssrLoadModule('/src/save.ts')
  const {tasks}=await vite.ssrLoadModule('/src/encounters.ts')
  const outcomes={conflicts:0,settled:0,loans:0,repaid:0}
  let peaceful=0
  const totals=[0,0,0]
  let donations=0,friends=0
  for(let seed=1;seed<=20;seed++){
    const state=fresh(seed)
    for(let i=0;i<28800;i++){
      const e=state.encounters,done=e.done
      step(state)
      if(done!==e.done){
        totals[e.task]++
        if(e.last.includes('转赠'))donations++
        if(e.last.includes('挚友切磋'))friends++
      }
    }
    check(structuredClone(state))
    if(!state.karma.conflicts)peaceful++
    for(const key of Object.keys(outcomes))outcomes[key]+=state.karma[key]
    if(state.encounters.done!==48)throw Error('Unexpected event count at seed '+seed)
  }
  console.log({peaceful,...outcomes})
  console.table(tasks.map((task,i)=>({task,count:totals[i]})))
  console.log('NPC transfers:',donations,'Friend sessions:',friends)
} finally {
  await vite.close()
}
