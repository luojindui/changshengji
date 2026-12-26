import assert from 'node:assert/strict'
import { createServer } from 'vite'
const vite=await createServer({
 configFile:false,server:{middlewareMode:true,hmr:false,watch:null},
 optimizeDeps:{noDiscovery:true}
})
try {
 const {advance,fresh}=await vite.ssrLoadModule('/src/engine.ts')
 const {check}=await vite.ssrLoadModule('/src/save.ts')
 const {discovered,benefits}=await vite.ssrLoadModule('/src/legacy.ts')
 for(const seed of [1,3,4]){
  let state=fresh(seed)
  for(let hour=1;hour<=168;hour++){
   advance(state,state.anchor+3600000)
   state=check(structuredClone(state))
   if([8,24,72,144,168].includes(hour)){
    const a=state.annals
    console.log(seed,hour,a.done,a.ends.filter(Boolean).length,discovered(a.ends),a.points,benefits(a.ends))
   }
  }
  assert.equal(state.annals.done,336)
  assert.equal(discovered(state.annals.ends),18)
  assert.ok(state.realm.history.length<=400)
 }
} finally { await vite.close() }
