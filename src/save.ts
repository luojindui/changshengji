import {fresh, type State} from './engine'
export function check(raw:unknown):State{
 const source=raw as State
 if(!source||source.version!==1)throw Error('不支持的存档版本')
 const s={guard:true,opening:true,...raw as Partial<State>} as State
 const fail=()=>{throw Error('存档损坏或版本不支持')}
 for(const [key,v] of Object.entries(fresh())){
  const x=s[key as keyof State]
  if(typeof x!==typeof v||Array.isArray(x)!==Array.isArray(v))fail()
  if(typeof x==='number'&&(!Number.isSafeInteger(x)||x<(key==='foe'?-1:0)))fail()
 }
 if(!s.anchor||s.rank>4||s.stage>4||s.foe>3||s.seq>2||![15,30].includes(s.risk)||s.bag.length!==7||
 s.bag.some(n=>!Number.isSafeInteger(n)||n<0)||
 [s.wear,s.equip].some(a=>a.length!==3||a.some((n,i)=>![-1,i,i+3,i===0?6:-1].includes(n)))||
 !s.events.length||s.events.some(e=>!Number.isSafeInteger(e.t)||typeof e.msg!=='string')||
 s.report.some(m=>typeof m!=='string'))fail()
 return s
}
export async function openSave(){
 const db=await new Promise<IDBDatabase>((ok,no)=>{
  const req=indexedDB.open('changshengji-v1',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('game')
  req.onsuccess=()=>ok(req.result)
  req.onerror=()=>no(req.error)
 })
 return (s?:State)=>new Promise<State|undefined>((ok,no)=>{
  const tx=db.transaction('game',s?'readwrite':'readonly')
  const store=tx.objectStore('game')
  const req=s?store.put(s,'main'):store.get('main')
  tx.oncomplete=()=>ok(s?undefined:req.result)
  tx.onabort=()=>no(tx.error)
 })
}
