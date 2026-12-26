import {afterEach,expect,test,vi} from 'vitest'
import {pixels} from './pixels'

afterEach(()=>vi.unstubAllGlobals())

// Record the painted pixels without requiring a browser or image snapshots.
function fox(frame:number,waiting:boolean){
 const painted=new Set<number>()
 const canvas={width:0,height:0,getContext:()=>({
  fillRect(x:number,y:number){painted.add(y*canvas.width+x)}
 })}
 vi.stubGlobal('document',{createElement:()=>canvas})
 pixels(waiting?'foxIdle':'fox',frame)
 const w=canvas.width
 const feet=[...painted].filter(p=>Math.floor(p/w)>=canvas.height-5)
 const body=[...painted].filter(p=>Math.floor(p/w)<canvas.height-5)
 const connected=new Set(body)
 for(const p of connected){
  for(const n of [p-1,p+1,p-w,p+w])if(painted.has(n))connected.add(n)
 }
 expect(feet.length).toBeGreaterThan(0)
 expect(feet.every(p=>connected.has(p))).toBe(true)
 return feet.sort((a,b)=>a-b).join()
}

test('白狐停留时四爪不移位，赶路时逐帧与身体相连',()=>{
 const frames=[0,1,2,3]
 expect(new Set(frames.map(f=>fox(f,true))).size).toBe(1)
 expect(new Set(frames.map(f=>fox(f,false))).size).toBeGreaterThan(1)
})
