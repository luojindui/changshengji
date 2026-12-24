<script setup lang="ts">
import {shallowRef,triggerRef,ref,computed} from 'vue'
import {fresh,date,ranks,caps,stats,gear,ready,rise,advance,gift,enemies,applyKit,planLabel,type State} from './engine'
import World from './World.vue'
import Court from './Court.vue'
import Sect from './Sect.vue'
import {zones} from './sect'
import {offer,names} from './world'
const start=ref(-1)
function visit(id:number){start.value=id;tab.value='世界'}
function followRaid(){tab.value='历练';window.scrollTo(0,0)}
import Forge from './Forge.vue'
const revision=ref(0)
import {openSave,check} from './save'
import Landscape from './Landscape.vue'
import type {Strike} from './engine'
const strike=shallowRef<Strike>()
const game=shallowRef(fresh()), tab=ref('历练'),mini=ref(false),busy=ref(true),owner=ref(false)
const message=ref(''),status=ref('读取存档中')
const attr=computed(()=>stats(game.value))
let io:Awaited<ReturnType<typeof openSave>>
async function save(){
 if(!owner.value)return
 try{await io(game.value);status.value='已存档'}catch{status.value='无法保存，请导出'}
}
function edit(fn:(s:State)=>void){
 if(!owner.value||busy.value)return
 fn(game.value);triggerRef(game);void save()
}
async function tick(){
 if(busy.value||!owner.value)return
 const s=game.value,now=Date.now(),gap=Math.floor((now-s.anchor)/1000)
 if(gap<1)return
 const gold=s.gold,k=s.kills,serial=s.realm.serial,crops=s.arts.crops,cycles=s.arts.cycles
 busy.value=gap>3600
 while(now-s.anchor>=3600000){
  advance(s,s.anchor+3600000);await save()
 }
 advance(s,now,event=>strike.value=event)
 if(gap>=30){
  const recent=s.realm.history.filter(e=>e.id>serial)
  const highlight=recent.filter(e=>e.kind===2).at(-1)??recent.at(-1)
  message.value='离开 '+gap+' 秒 · 击败 '+(s.kills-k)+' 只 · 灵石 +'+(s.gold-gold)+' · 新增 '+(s.realm.serial-serial)+' 条见闻 '+(highlight?.msg??'')
  if(crops!==s.arts.crops||cycles!==s.arts.cycles)message.value+=' · 收获 '+(s.arts.crops-crops)+' 茬 · 完成 '+(s.arts.cycles-cycles)+' 炉'
 }
 triggerRef(game)
 if(gap>1||s.t%15===0)await save()
 busy.value=false
}
async function boot(write:boolean){
 io=await openSave()
 const raw=await io()
 if(raw)game.value=check(raw)
 owner.value=write;busy.value=false
 status.value=write?'自动存档':'其他页面正在运行 · 只读快照'
 if(!write)return
 await tick();await save()
 setInterval(()=>{if(!document.hidden)void tick()},500)
 document.addEventListener('visibilitychange',()=>document.hidden?void save():void tick())
 window.addEventListener('pagehide',()=>void save())
 await new Promise(()=>{})
}
const init=navigator.locks?navigator.locks.request('csj-main',{ifAvailable:true},l=>boot(!!l)):boot(true)
init.catch(()=>{status.value='存档不可用 · 仅供预览';busy.value=false;owner.value=false})
function download(){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(game.value)]))
 a.download='长生纪-'+game.value.t+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
async function upload(e:Event){
 const input=e.target as HTMLInputElement,file=input.files?.[0];input.value=''
 if(!file||!owner.value)return
 try{
  const next=check(JSON.parse(await file.text()))
  if(busy.value||!confirm('将替换当前进度，是否继续？'))return
  busy.value=true
  try{await io(next);game.value=next;revision.value++}finally{busy.value=false}
  await tick();triggerRef(game)
 }catch{message.value='导入失败，请检查存档版本和内容。'}
}
const objective=computed(()=>{
 const s=game.value
 if(s.rank===7)return '金丹初成 · 第二章完成'
 if(s.sect.expedition>=0)return '已安排前往'+zones[s.sect.expedition]
 if(s.rank>=4){
  if(!s.sect.elixir)return '在宗门完成悬赏，以 40 贡献兑换结金丹'
  if(!s.sect.wins[0])return '前往宗门，挑战寒月峡'
  if(s.rank<5)return '修至筑基中期，开启赤龙渊'
  if(!s.sect.wins[1])return '前往宗门，挑战赤龙渊'
  return ready(s)?'万事俱备，可结金丹':'修至筑基圆满并积满修为'
 }
 if(ready(s))return '万事俱备，可突破筑基'
 if(s.fails>=2)return '两次退避，请换装后重试'
 if(!s.rank)return '先入炼气，再赴青云山'
 if(s.sand<3)return '击败石傀收集灵砂 '+s.sand+' / 3'
 if(s.rank<3)return '灵砂已足，修至炼气圆满'
 return s.won?'积满修为即可筑基':'挑战赤焰狼，取得首胜'
})
</script>
<template>
<main :class="{mini}">
<header><strong :data-chapter="game.rank>=4?'仙途':'初章'">长生纪</strong><span>{{date(game.t)}}</span><button @click="mini=!mini">{{mini?'展开':'迷你模式'}}</button></header>
<div class="land" v-if="mini||tab==='历练'||tab==='人物'">
 <Landscape :key="revision" :state="game" :strike="strike" :remote="zones.includes(game.loc)"/>
 <div class="caption"><b>洛尘 · {{ranks[game.rank]}}</b>
 <span>{{game.action==='赶路'?'前往'+game.dest:game.loc}} · {{game.action}} {{game.left?game.left+'s':''}}</span>
 <span v-if="game.foe>=0">{{enemies[game.foe]}}　气血 {{game.life}}</span></div>
</div>
<div class="meters"><label>修为 {{game.rank===7?'圆满':game.xp+' / '+caps[game.rank]}}<progress :value="game.rank===7?1:game.xp" :max="caps[game.rank]"/></label>
<label>气血 {{game.hp}} / {{attr.max}}<progress :value="game.hp" :max="attr.max"/></label><span>灵石 {{game.gold}}</span></div>
<template v-if="!mini">
<nav><button v-for="t in ['历练','洞府','人物','世界','宗门']" :class="{on:t===tab}" @click="start=-1;tab=t">{{t}}<sup v-if="t==='宗门'&&game.sect.letters.includes(1)">●</sup></button></nav>
<button v-if="message" class="notice" @click="message=''">{{message}}　×</button>
<fieldset :disabled="busy||!owner">
<section v-if="tab==='历练'"><article><h2>修行计划</h2>
<button v-for="p in ['准备筑基','潜心修炼','持续历练']" :class="{on:game.plan===p}" @click="edit(s=>s.plan=p)">{{planLabel(game,p)}}</button>
<small v-if="game.rank>=4&&game.rank<7&&game.plan==='准备筑基'" style="display:block">默认回府修炼，接到巡山或锻台悬赏时外出历练。</small>
<p>{{objective}}</p>
<button v-if="ready(game)" class="on" @click="edit(rise)">{{game.rank===3?'消耗 3 灵砂 · 筑基':'服用结金丹 · 突破'}}</button>
<button v-if="game.sect.enabled||game.sect.letters.includes(1)" @click="tab='宗门'">{{game.sect.enabled?'自动行程开启中':'有同门来信'}} · 查看宗门</button>
<button v-if="game.fails>=2" @click="edit(s=>{s.fails=0;s.plan='准备筑基'})">重试</button>
<p>当前行动完成后执行新计划。气血低于 {{game.risk}}% 自动回府。</p>
<button @click="edit(s=>s.risk=s.risk===30?15:30)">切换至{{game.risk===30?'进取':'谨慎'}}</button></article>
<article><h2>仙界见闻</h2><p>{{game.realm.history.at(-1)?.msg}}</p>
<button @click="visit(game.realm.history.at(-1)?.person??-1)">查看{{names[game.realm.history.at(-1)?.person??-1]||'九州舆图'}} →</button>
<h2>战报 · {{game.kills}} 胜</h2><p>{{game.report[0]||'初入仙途，尚未交锋。'}}</p>
<details><summary>近二十回合</summary><p v-for="line in game.report">{{line}}</p></details></article></section>
<Court v-if="tab==='洞府'" :key="revision" :s="{...game}" @edit="edit"/>
<Sect v-if="tab==='宗门'" :key="revision" :s="{...game}" @edit="edit" @leave="followRaid"/>
<Forge v-if="tab==='人物'" :key="revision" :equip="game.equip" :wear="game.wear" :bag="[...game.bag]"
 :guard="game.guard" :opening="game.opening" :rank="game.rank" :risk="game.risk" :sand="game.sand" :arts="game.arts"
 @apply="(items,guard)=>edit(s=>applyKit(s,items,guard))"/>
<World v-if="tab==='世界'" :key="revision" :s="{...game}" :start="start"
 @give="id=>edit(s=>id?offer(s,id):gift(s))" @pick="edit(s=>s.pick=true)" @plan="goal=>edit(s=>s.plan=goal)"/>
</fieldset>
<footer>{{busy?'同步中…':status}}<button @click="download">导出</button><button :disabled="busy||!owner" @click="($refs.file as HTMLInputElement).click()">导入</button><input hidden ref="file" type="file" accept=".json" @change="upload"></footer>
</template></main>
</template>
