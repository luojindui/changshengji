import {ascent,validAscent} from './ascent'
import {companions,validCompanions} from './companions'
import {artifact,validArtifact} from './artifact'
import {annals,validAnnals} from './annals'
import {karma,validKarma} from './karma'
import {encounters,validEncounters} from './encounters'
import {springState,validSpring} from './spring'
import {validRelics,relicState} from './relics'
import {fresh, type State} from './engine'
import {legacyProfile,validProfile} from './journey'
import {workshop,validateArts} from './arts'
import {sectState,validSect} from './sect'
import {createWorld,record,realms,threshold,places} from './world'
export function check(raw:unknown):State{
 const source=raw as State
 if(!source||source.version!==1)throw Error('不支持的存档版本')
 const s={guard:true,opening:true,...raw as Partial<State>} as State
 const fail=()=>{throw Error('存档损坏或版本不支持')}
 if(!('relics' in source))s.relics=relicState(s.anchor-s.t*1000)
 if(!('profile' in source))s.profile=legacyProfile()
 if(!validProfile(s.profile))fail()
 if(!('visits' in source))s.visits=[0,0,0,0]
 if(!Array.isArray(s.visits)||s.visits.length!==4||
 s.visits.some(n=>!Number.isInteger(n)||n<0||n>3))fail()
 const legacy=!('realm' in source)
 if(!('arts' in source))s.arts=workshop()
 if(!('spring' in source))s.spring=springState()
 if(!validateArts(s.arts)||!validSpring(s))fail()
 if(!('sect' in source))s.sect=sectState()
 if(!validSect(s.sect))fail()
 if(!('ascent' in source)){
  if(s.rank>7||s.foe>=6)fail()
  s.ascent=ascent()
 }
 if(!('companions' in source))s.companions=companions()
 if(!('artifact' in source))s.artifact=artifact()
 if(!validArtifact(s))fail()
 if(!('annals' in source))s.annals=annals(s.t)
 if(!('karma' in source))s.karma=karma()
 if(!('encounters' in source))s.encounters=encounters(s.t)
 if(legacy)s.realm=createWorld(s.anchor-s.t*1000,s.t)
 for(const [key,v] of Object.entries(fresh())){
  const x=s[key as keyof State]
  if(typeof x!==typeof v||Array.isArray(x)!==Array.isArray(v))fail()
  if(typeof x==='number'&&(!Number.isSafeInteger(x)||x<(key==='foe'?-1:0)))fail()
 }
 if(!places.includes(s.loc)||(s.dest!==''&&!places.includes(s.dest))||(s.action==='赶路'&&!s.dest)||
 !['准备筑基','潜心修炼','持续历练'].includes(s.plan)||
 !['打坐','交战','寻敌','撤退','赶路','疗伤','采药'].includes(s.action)||
 !s.anchor||s.rank>10||s.stage>4||s.foe>7||s.seq>2||![15,30].includes(s.risk)||s.bag.length!==7||
 s.bag.some(n=>!Number.isSafeInteger(n)||n<0)||
 [s.wear,s.equip].some(a=>a.length!==3||a.some((n,i)=>![-1,i,i+3,i===0?6:-1].includes(n)))||
 !s.events.length||s.events.some(e=>!Number.isSafeInteger(e.t)||typeof e.msg!=='string')||
 s.report.some(m=>typeof m!=='string'))fail()
 if(!validRelics(s))fail()
 if(legacy){
  for(const e of s.events){
   const lin=/林晚舟|结金丹/.test(e.msg)
   const entry=record(s,e.msg,lin?0:-1,lin?(/金丹/.test(e.msg)?0:3):-1,/突破|晋入/.test(e.msg)?2:0)
   entry.t=e.t
  }
 }
 if(s.encounters&&typeof s.encounters==='object'&&!Object.hasOwn(s.encounters,'totals')&&!Object.hasOwn(s.encounters,'prior')){
  s.encounters={...s.encounters,prior:s.encounters.done,totals:[0,0,0]}
 }
 if(!validEncounters(s))fail()
 const w=s.realm
 const valid=(x:number,lo:number,hi=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=lo&&x<=hi
 if(!w||!valid(w.serial,1)||!valid(w.harvest,0)||(w.harvest&&w.harvest<=s.t)||
 !Array.isArray(w.people)||w.people.length!==4||w.people.some((p,i)=>!p||
 typeof p.thanksDue!=='boolean'||!valid(p.root,0,4)||!valid(p.trait,0,2)||!valid(p.goal,0,2)||!valid(p.level,0,realms.length-1)||
 !valid(p.job,0,3)||!valid(p.end,i?s.t+1:0)||!valid(p.count,0)||!valid(p.grass,0,2)||
 !valid(p.xp,0,threshold(p))||!valid(p.favor,0,100)||!Array.isArray(p.bonds)||p.bonds.length!==4||
 p.bonds.some(n=>!valid(n,0,100)))||!Array.isArray(w.history)||!w.history.length||w.history.length>400||
 w.history.some((e,i)=>!e||!valid(e.id,i?w.history[i-1].id+1:1,w.serial)||!valid(e.t,0,s.t)||
 !valid(e.person,-1,3)||!valid(e.other,-1,3)||!valid(e.kind,0,8)||!valid(e.place,-1,5)||
 !valid(e.from,0,e.id-1)||typeof e.msg!=='string'))fail()
 if(!validAnnals(s)||!validCompanions(s)||!validKarma(s)||!validAscent(s))fail()
 if(s.gift&&w.people[0].favor===40)w.people[0].favor=55
 return s
}
export async function openSave(){
 const db=await new Promise<IDBDatabase>((ok,no)=>{
  const req=indexedDB.open('changshengji-v1',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('game')
  req.onsuccess=()=>ok(req.result)
  req.onerror=()=>no(req.error)
 })
 return (key:string,s?:State,activate=false)=>new Promise<unknown>((ok,no)=>{
  const tx=db.transaction('game',s?'readwrite':'readonly')
  const store=tx.objectStore('game')
  const req=s?store.put(s,key):store.get(key)
  if(s&&activate)store.put(key,'current')
  tx.oncomplete=()=>ok(s?undefined:req.result)
  tx.onabort=()=>no(tx.error)
  // Start committing writes now, even when a navigation immediately follows the tap.
  if(s)tx.commit?.()
 })
}
