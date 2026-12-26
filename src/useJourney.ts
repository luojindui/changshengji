import {ref,shallowRef,triggerRef,watch} from 'vue'
import {advance,fresh,type State,type Strike} from './engine'
import {check,openSave} from './save'
import {mark,summarize} from './journey'

export const keys=['main','second','third']
export type Slot={name:string,rank:number,anchor:number,broken?:boolean}|null
export function useJourney(){
 const game=shallowRef(fresh()),strike=shallowRef<Strike>(),summary=shallowRef<ReturnType<typeof summarize>>()
 const slots=ref<Slot[]>([null,null,null]),active=ref(-1),revision=ref(0),owner=ref(false),busy=ref(true)
 const panel=ref(''),message=ref(''),status=ref('读取存档中')
 const config=ref({interval:15,motion:true,fps:30})
 try{
  const c=JSON.parse(localStorage.getItem('csj-settings')||'null')
  if(c&&[0,15,30,60].includes(c.interval)&&[15,30,60].includes(c.fps)&&typeof c.motion==='boolean')config.value=c
 }catch{}
 watch(config,v=>{
  try{localStorage.setItem('csj-settings',JSON.stringify(v))}catch{message.value='设置仅在本次游玩期间有效'}
 },{deep:true})
 let io:Awaited<ReturnType<typeof openSave>>
 function describe(s:State){return {name:s.profile.name,rank:s.rank,anchor:s.anchor}}
 let latestWrite=0
 async function save(){
  if(!owner.value||active.value<0)return false
  const index=active.value,s=game.value,write=++latestWrite
  status.value='正在存档…'
  try{
   await io(keys[index],s)
   slots.value[index]=describe(s)
   if(write===latestWrite)status.value='已存档'
   return true
  }catch{if(write===latestWrite)status.value='保存失败，请导出';return false}
 }
 function edit(fn:(s:State)=>void){
  if(!owner.value||busy.value||active.value<0)return
  fn(game.value);triggerRef(game);void save()
 }
 async function catchUp(s:State,now:number,live:boolean){
  const gap=Math.floor((now-s.anchor)/1000)
  const before=gap>=30?mark(s):null
  while(now-s.anchor>=3600000){
   advance(s,s.anchor+3600000)
   await new Promise(resolve=>setTimeout(resolve,0))
  }
  advance(s,now,live?e=>strike.value=e:undefined)
  return before?summarize(s,before,gap):undefined
 }
 const clockWarning='系统时间早于存档，已暂停推演。请检查设备时间，追上存档时间后会自动继续。'
 let clockBehind=false
 let ticking=false
 async function tick(){
  if(ticking||busy.value||!owner.value||active.value<0)return
  const s=game.value,now=Date.now(),gap=Math.floor((now-s.anchor)/1000)
  if(now<s.anchor){
   if(!clockBehind)message.value=clockWarning
   clockBehind=true
   return
  }
  if(message.value===clockWarning)message.value=''
  clockBehind=false
  if(gap<1)return
  ticking=true
  if(gap>1)busy.value=true
  try{
   const report=await catchUp(s,now,true)
   if(report){summary.value=report;panel.value='归来'}
   triggerRef(game)
   if(gap>1||config.value.interval&&s.t%config.value.interval<gap)await save()
  }finally{if(gap>1)busy.value=false;ticking=false}
 }
 let switching=false
 async function select(index:number,created?:State,initial=false){
  if(!keys[index]||(!initial&&(!owner.value||busy.value)))return
  switching=true;busy.value=true;message.value=''
  try{
   if(active.value>=0&&!(await save()))throw Error('当前进度未能保存，已取消切换')
   const next=created??check(await io(keys[index]))
   const report=owner.value?await catchUp(next,Date.now(),false):undefined
   if(owner.value)await io(keys[index],next,true)
   clockBehind=false
   active.value=index;slots.value[index]=describe(next);game.value=next
   strike.value=undefined;revision.value++
   summary.value=report;panel.value=report?'归来':''
   status.value=owner.value?'已存档':'另一页面正在运行 · 只读'
   window.scrollTo(0,0)
  }catch{panel.value='存档';message.value='存档读取或写入失败，已取消切换。请检查浏览器存储空间。'}
  finally{switching=false;busy.value=false}
 }
 async function boot(write:boolean){
  io=await openSave()
  owner.value=write
  const current=await io('current')
  for(const [i,k] of keys.entries()){
   const raw=await io(k)
   if(raw!==undefined)try{slots.value[i]=describe(check(raw))}
   catch{slots.value[i]={name:'存档异常，已保留',rank:0,anchor:0,broken:true}}
  }
  const preferred=keys.indexOf(String(current))
  const i=slots.value[preferred]&&!slots.value[preferred]?.broken?preferred:slots.value.findIndex(v=>v&&!v.broken)
  if(i>=0)await select(i,undefined,true)
  else {busy.value=false;panel.value='存档'}
  if(write&&active.value<0)status.value='等待创建角色'
  if(!write){status.value='另一页面正在运行 · 只读';return}
  setInterval(()=>{if(!document.hidden)void tick()},500)
  // 切档事务已经保存旧卷。此时后台事件再次写入会覆盖刚导入的同卷存档。
  function background(){if(!switching)void save()}
  document.addEventListener('visibilitychange',()=>document.hidden?background():void tick())
  window.addEventListener('pagehide',background)
  await new Promise(()=>{})
 }
 const init=navigator.locks?navigator.locks.request('csj-main',{ifAvailable:true},l=>boot(!!l)):boot(true)
 init.catch(()=>{message.value='无法打开存档库，请允许浏览器使用本地存储后刷新。';busy.value=false;owner.value=false})
 function download(){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(game.value)],{type:'application/json'}))
  a.download='长生纪-'+game.value.profile.name+'-'+game.value.t+'.json';a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
 async function upload(e:Event){
  const input=e.target as HTMLInputElement,file=input.files?.[0];input.value=''
  if(!file||!owner.value||busy.value)return
  try{
   const before=revision.value
   const next=check(JSON.parse(await file.text()))
   if(before!==revision.value||busy.value){message.value='当前进度已变化，请重新选择导入文件。';return}
   const vacant=slots.value.indexOf(null)
   const target=vacant>=0?vacant:active.value
   if(target<0||!confirm('导入「'+next.profile.name+'」到第 '+(target+1)+' 档'+(vacant>=0?'？':'，将替换当前进度，建议先导出。继续吗？')))return
   await select(target,next)
  }catch{message.value='导入失败，请检查存档版本和内容。'}
 }
 return {game,strike,summary,slots,active,revision,owner,busy,panel,message,status,config,save,edit,select,download,upload}
}
