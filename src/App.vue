<script setup lang="ts">
import {shallowRef,triggerRef,ref,computed} from 'vue'
import {fresh,date,ranks,caps,stats,npc,gear,effects,ready,rise,advance,gift,enemies,type State} from './engine'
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
 const gold=s.gold,k=s.kills
 busy.value=gap>3600
 while(now-s.anchor>=3600000){
  advance(s,s.anchor+3600000);await save()
 }
 advance(s,now,event=>strike.value=event)
 if(gap>=30)message.value='离开 '+gap+' 秒 · 击败 '+(s.kills-k)+' 只 · 灵石 +'+(s.gold-gold)+' · '+s.events.at(-1)?.msg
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
  try{await io(next);game.value=next}finally{busy.value=false}
  await tick();triggerRef(game)
 }catch{message.value='导入失败，请检查存档版本和内容。'}
}
const objective=computed(()=>{
 const s=game.value
 if(s.rank===4)return '筑基成功 · 本章已完成'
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
<header><strong>长生纪</strong><span>{{date(game.t)}}</span><button @click="mini=!mini">{{mini?'展开':'迷你模式'}}</button></header>
<div class="land">
 <Landscape :state="game" :strike="strike"/>
 <div class="caption"><b>洛尘 · {{ranks[game.rank]}}</b>
 <span>{{game.action==='赶路'?'前往'+game.dest:game.loc}} · {{game.action}} {{game.left?game.left+'s':''}}</span>
 <span v-if="game.foe>=0">{{enemies[game.foe]}}　气血 {{game.life}}</span></div>
</div>
<div class="meters"><label>修为 {{game.rank===4?'圆满':game.xp+' / '+caps[game.rank]}}<progress :value="game.rank===4?900:game.xp" :max="caps[game.rank]"/></label>
<label>气血 {{game.hp}} / {{attr.max}}<progress :value="game.hp" :max="attr.max"/></label><span>灵石 {{game.gold}}</span></div>
<template v-if="!mini">
<nav><button v-for="t in ['历练','洞府','人物','世界']" :class="{on:t===tab}" @click="tab=t">{{t}}</button></nav>
<button v-if="message" class="notice" @click="message=''">{{message}}　×</button>
<fieldset :disabled="busy||!owner">
<section v-if="tab==='历练'"><article><h2>修行计划</h2>
<button v-for="p in ['准备筑基','潜心修炼','持续历练']" :class="{on:game.plan===p}" @click="edit(s=>s.plan=p)">{{p}}</button>
<p>{{objective}}</p>
<button v-if="ready(game)" class="on" @click="edit(rise)">消耗 3 灵砂 · 筑基</button>
<button v-if="game.fails>=2" @click="edit(s=>{s.fails=0;s.plan='准备筑基'})">重试</button>
<p>当前行动完成后执行新计划。气血低于 {{game.risk}}% 自动回府。</p>
<button @click="edit(s=>s.risk=s.risk===30?15:30)">切换至{{game.risk===30?'进取':'谨慎'}}</button></article>
<article><h2>仙界见闻</h2><p>{{game.events.at(-1)?.msg}}</p>
<button @click="tab='世界'">查看林晚舟 →</button>
<h2>战报 · {{game.kills}} 胜</h2><p>{{game.report[0]||'初入仙途，尚未交锋。'}}</p>
<details><summary>近二十回合</summary><p v-for="line in game.report">{{line}}</p></details></article></section>
<section v-if="tab==='洞府'"><article><h2>栖云居</h2><p>打坐每秒获得 2 修为，其他行动每秒 1 点。修至圆满后需手动筑基。</p>
<button @click="edit(s=>s.plan='潜心修炼')">回府潜修</button>
<button @click="edit(s=>s.plan='准备筑基')">恢复筑基计划</button><p>当前计划 · {{game.plan}}</p></article>
<article><h2>置办装备</h2><p>每件 60 灵石，购入后在人物页穿戴。</p>
<button v-for="i in [0,1,2]" :disabled="game.gold<60||game.loc!=='栖云居'" @click="edit(s=>{s.gold-=60;s.bag[i]++})">{{gear[i]}} × {{game.bag[i]}}</button>
<p v-if="game.loc!=='栖云居'">请先回府。</p></article></section>
<section v-if="tab==='人物'"><article><h2>洛尘 · 金木双灵根</h2><p>攻击 {{attr.atk}}　防御 {{attr.def}}　灵砂 {{game.sand}}</p>
<p>御剑积攒飞剑。炼气中期起，满六柄自动释放万剑归宗。首领战起手护体。</p>
<p>当前穿戴 · {{game.wear.map(i=>gear[i]||'空').join(' / ')}}</p></article>
<article><h2>行囊 · 下次交战生效</h2>
<div v-for="(count,i) in game.bag"><button v-if="count" :class="{on:game.equip[i%3]===i}" @click="edit(s=>s.equip[i%3]=i)">{{gear[i]}} × {{count}}　{{effects[i]}}</button></div>
<p v-if="!game.bag.some(Boolean)">历练有机会获得装备。</p></article></section>
<section v-if="tab==='世界'"><article><h2>百草谷</h2>
<p>{{game.regen?'再生还需 '+(game.regen-game.t)+' 秒':'百年灵芝已成熟'}} · 持有 {{game.herb}} 株</p>
<button :disabled="!!game.regen||game.pick" @click="edit(s=>s.pick=true)">{{game.pick?'采药已安排':'插队采药 · 约 20 秒'}}</button>
<h2>林晚舟 · 交情 {{game.gift?55:40}}</h2>
<p>{{npc[game.stage]}} {{game.due>game.t?'· '+(game.due-game.t)+' 秒':''}}</p>
<button :disabled="!game.herb||game.stage>=2" @click="edit(gift)">赠予一株</button></article>
<article><h2>九州编年史</h2><p v-for="e in [...game.events].reverse()"><small>{{date(e.t)}}</small><br>{{e.msg}}</p></article></section>
</fieldset>
<footer>{{busy?'同步中…':status}}<button @click="download">导出</button><button :disabled="busy||!owner" @click="($refs.file as HTMLInputElement).click()">导入</button><input hidden ref="file" type="file" accept=".json" @change="upload"></footer>
</template></main>
</template>
