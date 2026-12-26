<script setup lang="ts">
import {nextTick,watch,ref,computed} from 'vue'
import {outlook,retreat,date,ranks,caps,stats,gear,ready,rise,gift,enemies,applyKit,planLabel} from './engine'
import Ascent from './Ascent.vue'
import {battleLine,challenge,trials} from './ascent'
import World from './World.vue'
import Court from './Court.vue'
import Sect from './Sect.vue'
import {zones} from './sect'
import {depart,claim,missions,reward,outcome} from './companions'
import {forms,soulCost} from './artifact'
import {choose,redeem as claimRenown} from './annals'
import {reconcile} from './karma'
import {support,purpose} from './encounters'
import {offer,names} from './world'
const emblems=[
 'M7 14 18 3l3-1-1 4L10 17M4 12l8 8M8 16l-5 5',
 'M2 11l10-8 10 8H2M5 11v9h14v-9M10 20v-6h4v6',
 'M8 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0M3 21c0-10 18-10 18 0H3M8 14l5 6 3-6',
 'M1 19 9 5l8 14H1M13 12l4-5 6 12h-6M6 11l3 2 3-2',
 'M12 2v3M3 9l9-4 9 4H3M5 10l-3 4h20l-3-4M6 14v7m12-7v7M3 21h18M12 14v7'
]
const start=ref(-1),visitId=ref(0)
function visit(id:number){visitId.value++;start.value=id;tab.value='世界'}
function followRaid(){tab.value='历练';window.scrollTo(0,0)}
import {describe} from './relics'
import Forge from './Forge.vue'
import Landscape from './Landscape.vue'
import {replies,respond,springTitle} from './spring'
import {calls,answer} from './visits'
import {threshold} from './world'
import Origin from './Origin.vue'
import {useJourney} from './useJourney'
import {guide,affinities,talents,rootsInfo,talentsInfo,duration} from './journey'
import './journey.css'
const {game,strike,summary,slots,active,revision,owner,busy,panel,message,status,config,save,edit,select,download,upload}=useJourney()
const tab=ref('历练'),mini=ref(false),file=ref<HTMLInputElement>()
const flying=ref(false)
let impactTimer=0
watch(strike,hit=>{
 clearTimeout(impactTimer)
 flying.value=!!hit?.hit&&config.value.motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches
 if(flying.value)impactTimer=window.setTimeout(()=>flying.value=false,380)
})
const attr=computed(()=>stats(game.value))
const quest=computed(()=>guide(game.value))
watch(revision,()=>{tab.value='历练';mini.value=false;start.value=-1})
watch(tab,()=>window.scrollTo(0,0))
async function showChapter(){
 close();mini.value=false;tab.value='历练'
 await nextTick()
 document.querySelector('.ascent')?.scrollIntoView({block:'start'})
}
function fight(i:number,ally:number){
 edit(s=>{if(challenge(s,i,ally))window.scrollTo(0,0)})
}
function openCompanions(){close();mini.value=false;visit(-3)}
async function openArtifact(){
 close();mini.value=false;tab.value='人物'
 await nextTick()
 document.querySelector('.soul')?.scrollIntoView({block:'center'})
}
async function openAnnals(){
 close();mini.value=false;visit(-1)
 await nextTick()
 document.querySelector('.annals')?.scrollIntoView({block:'center'})
}
async function openDispute(){
 close();mini.value=false;visit(-1)
 await nextTick()
 document.querySelector('.vendetta')?.scrollIntoView({block:'center'})
}
async function openSpring(){
 close()
 mini.value=false
 tab.value='历练'
 await nextTick()
 document.getElementById('spring')?.scrollIntoView({block:'center'})
}
function close(){if(active.value>=0&&!busy.value)panel.value=''}
const riseButton=ref<HTMLButtonElement>()
const selectedDrop=ref(-1),selectedCode=ref(0),previewId=ref(0)
async function locateRise(){
 if(busy.value)return
 close();mini.value=false;tab.value='历练'
 await nextTick()
 riseButton.value?.scrollIntoView({block:'center'})
 riseButton.value?.focus({preventScroll:true})
}
function tryDrop(id:number,code:number){
 if(busy.value)return
 selectedCode.value=code;previewId.value++
 selectedDrop.value=id
 close();mini.value=false;tab.value='人物'
}
watch(tab,t=>{if(t!=='人物')selectedDrop.value=-1})
const documentFullscreen=document.fullscreenEnabled
async function fullscreen(){
 try{
  if(document.fullscreenElement)await document.exitFullscreen()
  else await document.documentElement.requestFullscreen()
 }catch{message.value='此浏览器暂不支持全屏'}
}
const direction=computed(()=>outlook(game.value))
const visitor=computed(()=>game.value.visits.indexOf(1))
const light=computed(()=>['晨','昼','暮','夜'][Math.floor(game.value.t/15)%4])
const ascent=ref('')
let fade=0
watch(()=>[game.value.rank,revision.value,game.value.t] as const,([rank,id,t],[prev,lastId,lastTime])=>{
 if(id!==lastId){ascent.value='';return}
 if(t-lastTime>2){ascent.value='';return}
 if(rank<=prev)return
 ascent.value=ranks[rank]
 clearTimeout(fade)
 fade=window.setTimeout(()=>ascent.value='',3200)
})
const milestones=computed(()=>{
 const s=game.value
 const full=(s.rank===3||s.rank===6)&&s.xp===caps[s.rank]
 return s.rank<4?[
  ['炼气圆满',s.rank===3],['灵砂 '+Math.min(3,s.sand)+'/3',s.sand>=3],
  ['首胜赤焰狼',s.won],['修为满',full]
 ]:[
  ['结金丹',s.sect.elixir],['寒月峡',!!s.sect.wins[0]],['赤龙渊',!!s.sect.wins[1]],['筑基圆满 · 满修为',full]
 ]
})
const objective=computed(()=>{
 const s=game.value
 if(s.ascent.queued>=0)return '满血后挑战'+trials[s.ascent.queued].boss
 if(s.foe>=6)return '正闯'+trials[s.foe-6].title+' · '+(names[s.ascent.ally]||'独行')+' · '+trials[s.foe-6].danger
 if(s.rank===10)return '元婴初成 · 可重闯天关、收集宝物，或再邀故人同行'
 if(s.rank>=7){
  if(!s.companions.done)return '完成一程故人同行并领取报酬，独行也可'
  if(s.artifact.level<2)return s.artifact.seconds===soulCost(s.artifact.level).seconds?'温养已满，前往人物页手动淬炼至二重':'温养本命法宝满 10 分钟后手动淬炼至二重'
  if(!s.ascent.wins[0])return '邀故人护法，挑战归潮关'
  if(s.rank===7)return '修至金丹中期，开启问雷关'
  if(!s.ascent.wins[1])return '问雷关已开，若遇强敌可先修至金丹圆满'
  if(s.rank<9||s.xp<caps[9])return '信物已齐，修至金丹圆满并积满修为'
  return ready(s)?'择一立愿，亲手结婴':'结束当前交锋后立愿结婴'
 }
 if(s.sect.expedition>=0)return '已安排前往'+zones[s.sect.expedition]
 if(s.rank>=4){
  if(!s.sect.title)return '前往宗门拜入青云宗，开启悬赏和秘境'
  if(!s.sect.elixir)return '在宗门完成悬赏，以 40 贡献兑换结金丹'
  if(!s.sect.wins[0])return '前往宗门，挑战寒月峡'
  if(s.rank<5)return '修至筑基中期，开启赤龙渊'
  if(!s.sect.wins[1])return '前往宗门，挑战赤龙渊'
  return ready(s)?'万事俱备，可结金丹':'修至筑基圆满并积满修为'
 }
 if(ready(s))return '万事俱备，可突破筑基'
 if(s.fails>=2)return '两次退避，请换装后重试'
 if(s.plan==='潜心修炼'&&(!s.won||s.sand<3))return '打坐无法获取灵砂或挑战赤焰狼，切回准备筑基可自动前往。'
 if(s.plan==='持续历练'&&!s.won&&s.sand>=3)return '切回准备筑基，炼气圆满后自动挑战赤焰狼。'
 if(!s.rank)return s.plan==='持续历练'?'历练途中也能积累修为，满 120 进入炼气。':'正在自动修行，修为满 120 后进入炼气'
 if(s.sand<3)return '击败石傀收集灵砂 '+s.sand+' / 3'
 if(s.rank<3)return '灵砂已足，修至炼气圆满'
 return s.won?'积满修为即可筑基':'挑战赤焰狼，取得首胜'
})
</script>
<template>
<main v-if="active>=0" :class="{mini}" :inert="!!panel">
<header><strong :data-chapter="game.rank>=7?'结婴':game.rank>=4?'仙途':'初章'">长生纪</strong><span>{{date(game.t)}} · {{light}}<b v-if="!mini&&tab!=='历练'"> · {{game.foe>=0?'迎战'+enemies[game.foe]:game.action}}</b></span><button v-if="!mini" @click="panel='存档'">存档</button><button v-if="!mini" @click="panel='设置'">设置</button><button @click="mini=!mini">{{mini?'展开':'迷你'}}</button></header>
<div class="land" :data-light="light" :class="{calm:!config.motion}" v-if="mini||tab==='历练'">
 <Landscape :key="[revision,config.motion,config.fps].join()" :motion="config.motion" :fps="config.fps" :state="game" :strike="strike" :remote="zones.includes(game.loc)"/>
 <div v-if="ascent&&game.foe<0" class="ascend" role="status" :key="ascent">破境 · {{ascent}}</div>
 <div class="caption"><i class="portrait"/><b>{{game.profile.name}} · {{ranks[game.rank]}}</b>
 <span>{{game.action==='赶路'?'前往'+game.dest:game.loc}} · {{game.action}} {{game.left?game.left+'s':''}}</span>
 <span v-if="game.foe>=0">{{enemies[game.foe]}}　气血 {{game.life+(flying&&strike?.foe===game.foe?strike.hit:0)}} · 蓄势 {{game.swords}}/6</span></div>
</div>
<div class="meters"><label>修为 {{game.rank===10?'圆满':game.xp+' / '+caps[game.rank]}}<progress :value="game.rank===10?1:game.xp" :max="caps[game.rank]"/></label>
<label>气血 {{game.hp}} / {{attr.max}}<progress :value="game.hp" :max="attr.max"/></label><span>灵石 {{game.gold}}</span></div>
<div v-if="mini||tab==='历练'" class="direction">
 <span><b>行意</b>　{{flying&&strike?.foe===game.foe?'第 '+game.round+' 回合 · '+strike.move:direction}}</span>
 <button v-if="game.foe>=0" :disabled="busy||!owner" @click="edit(retreat)" title="放弃本场收益，回府疗伤后恢复计划">撤退回府</button>
 <button v-else-if="mini&&visitor>=0" @click="mini=false;tab='历练'">{{names[visitor]}}来帖</button>
</div>
<template v-if="!mini">
<nav><button v-for="(t,i) in ['历练','洞府','人物','世界','宗门']" :class="{on:t===tab}" @click="start=-1;tab=t"><svg aria-hidden="true" viewBox="0 0 24 24"><path :d="emblems[i]"/></svg>{{t}}<sup v-if="t==='历练'&&(visitor>=0||game.spring.stage===1)">帖</sup><sup v-if="t==='宗门'&&game.sect.letters.includes(1)">●</sup></button></nav>
<button v-if="message" class="notice" @click="message=''">{{message}}　×</button>
<fieldset :disabled="busy||!owner">
<aside class="scroll" v-if="game.profile.guide&&quest.current&&!ready(game)">
 <div><b>问道 · {{quest.done}} / {{quest.total}}　{{quest.current[1]}}</b><br>{{quest.current[2]}}</div>
 <button class="on" v-if="tab!==quest.current[3]&&quest.current[1]!=='引气入体'" @click="tab=quest.current[3]">去{{quest.current[3]}}</button>
 <button @click="edit(s=>s.profile.guide=false)">收起</button>
</aside>
<aside class="scroll" v-if="tab==='人物'"><div><b>{{game.profile.name}} · {{affinities[game.profile.root]}}灵根</b>　{{rootsInfo[game.profile.root]}}</div>
<div><b>{{talents[game.profile.talent]}}</b>　{{talentsInfo[game.profile.talent]}}</div></aside>
<section v-if="tab==='历练'"><article><h2>修行计划</h2>
<button v-for="p in ['准备筑基','潜心修炼','持续历练']" :class="{on:game.plan===p}" @click="edit(s=>s.plan=p)">{{planLabel(game,p)}}</button>
<small v-if="game.rank<4" style="display:block">准备筑基会自动修炼、收砂和挑战赤焰狼。潜心修炼只打坐，持续历练专注打怪寻宝。</small>
<small v-if="game.rank>=4&&game.rank<7&&game.plan==='准备筑基'" style="display:block">默认回府打坐。修为已满，或接到巡山、锻台悬赏时，会外出历练。</small>
<small v-if="game.rank>=7&&game.rank<10&&game.plan==='准备筑基'" style="display:block">默认打坐，接巡山或锻台悬赏时外出。满修为后会外出历练，集齐信物后回府等待立愿。</small>
<ol v-if="game.rank>0&&game.rank<7" class="pathway" :aria-label="game.rank<4?'筑基条件':'结丹条件'">
 <li v-for="[label,done] in milestones" :class="{met:done}"><i>{{done?'✓':'◇'}}</i>{{label}}</li>
</ol>
<p class="hint">{{objective}}</p>
<button v-if="game.rank>=7" @click="openArtifact">本命法宝 · {{forms[game.artifact.form]}} {{game.artifact.level}} 重 →</button>
<button ref="riseButton" v-if="game.rank<7&&ready(game)" class="on" @click="edit(rise)">{{game.rank===3?'消耗 3 灵砂 · 筑基':'服用结金丹 · 突破'}}</button>
<Ascent v-if="game.rank>=7" :key="revision" :s="{...game}" @fight="fight" @ascend="i=>edit(s=>rise(s,i))" @companions="openCompanions" @forge="openArtifact"/>
<button v-if="game.sect.enabled||game.sect.letters.includes(1)" @click="tab='宗门'">{{game.sect.enabled?'自动行程开启中':'有同门来信'}} · 查看宗门</button>
<button v-if="game.fails>=2" @click="edit(s=>{s.fails=0;s.plan='准备筑基'})">重试</button>
<p>当前行动完成后执行新计划。气血低于 {{game.risk}}% 自动回府。</p>
<button @click="edit(s=>s.risk=s.risk===30?15:30)">切换至{{game.risk===30?'进取 · 低于 15% 撤退':'谨慎 · 低于 30% 撤退'}}</button></article>
<article>
<div v-if="game.spring.stage" class="letter" id="spring">
 <h2><i style="background-position:100% 100%"/>{{springTitle}}</h2>
 <small v-if="game.spring.stage>1">{{game.spring.stage%2?'托赵无极引水':'赠草救苗'}} · {{game.spring.due?'等待回信':'已结缘 · 回礼已入账'}}</small>
 <p>{{replies[game.spring.stage-1]}}</p>
 <template v-if="game.spring.stage===1">
  <small>现有灵草 {{game.arts.grass}} 株 · 回春丹需 2 株，聚气丹需 3 株 · 可稍后答复，交情上限 100</small>
  <button :disabled="!game.arts.grass" @click="edit(s=>respond(s,true))">赠灵草 1 株 · 3 分钟<br>灵草 +4　<span>青禾交情 +12</span></button>
  <button @click="edit(s=>respond(s,false))">请赵无极引水 · 5 分钟<br>玄铁 +2　<span>无极交情 +6</span>　<span>两人交情 +10</span></button>
 </template>
 <small v-else-if="game.spring.due">回信还需 {{game.spring.due-game.t}} 秒 · 离线期间照常推进</small>
 <button @click="visit(3)">查看沈青禾行迹 →</button>
</div>
<div v-if="visitor>=0" class="letter" :key="visitor">
 <h2><i :style="{backgroundPosition:(visitor%2)*100+'% '+Math.floor(visitor/2)*100+'%'}"/>{{names[visitor]}} · {{calls[visitor].title}}</h2>
 <p>「{{calls[visitor].line}}」</p>
 <button v-for="(choice,i) in calls[visitor].choices" @click="edit(s=>answer(s,visitor,i))"
 :disabled="i===0&&(visitor===1||visitor===3)&&game.realm.people[visitor].xp>=threshold(game.realm.people[visitor])">{{choice}}</button>
 <small v-if="visitor%2">指点或拆招更能加深交情，修为已满时无法传授。</small>
</div>
<h2>仙界见闻</h2>
<button @click="openCompanions" :class="{on:game.companions.active&&game.companions.active.end<=game.t}">故人同行 · {{game.companions.active?(game.companions.active.end<=game.t?'领取报酬':duration(game.companions.active.end-game.t)):missions[game.companions.done%missions.length].title}} →</button>
<button @click="openAnnals">山河纪事 · 乡望 {{game.annals.points}} ›</button>
<button v-if="game.karma.ties.some(r=>r.until)" @click="openDispute">百草谷争药 · 前往调停 →</button>
<button v-if="game.encounters.actor" @click="visit(-1)">{{purpose(game)}} 查看同行 →</button>
<button @click="visit(0)">林晚舟 · {{['前往百草谷','灵芝被采，改期','备丹中','闭关中','金丹已成'][game.stage]}} ›</button><p>{{game.realm.history.at(-1)?.msg}}</p>
<button v-if="game.realm.history.at(-1)?.person!==0" @click="visit(game.realm.history.at(-1)?.person??-1)">查看{{names[game.realm.history.at(-1)?.person??-1]||'九州舆图'}} →</button>
<h2>战报 · {{game.kills}} 胜</h2><p>{{game.report[0]||'初入仙途，尚未交锋。'}}</p>
<details><summary>近二十回合</summary><p v-for="line in game.report">{{line}}</p></details></article></section>
<Court @spring="openSpring" @friend="visit(0)" v-if="tab==='洞府'" :key="revision" :s="{...game}" @edit="edit"/>
<Sect v-if="tab==='宗门'" :key="revision" :s="{...game}" @edit="edit" @leave="followRaid"/>
<Forge :artifact="{...game.artifact}" :save-status="status" :relics="{...game.relics}" :drop-code="selectedCode" @edit="edit" :opponent="selectedDrop>=0?summary?.loot.target??3:3" :drop="selectedDrop" :profile="game.profile" v-if="tab==='人物'" :key="revision+'-'+previewId" :equip="game.equip" :wear="game.wear" :bag="[...game.bag]"
 :guard="game.guard" :opening="game.opening" :rank="game.rank" :risk="game.risk" :sand="game.sand" :arts="{...game.arts}" :herb="game.herb" :gold="game.gold"
 @apply="(items,guard,codes,school,form)=>edit(s=>applyKit(s,items,guard,codes,school,form))"/>
<World @depart="i=>edit(s=>depart(s,i))" @claim="id=>edit(s=>claim(s,id))" @policy="i=>edit(s=>choose(s,i))" @reward="h=>edit(s=>claimRenown(s,h))" @peace="(i,d)=>edit(s=>reconcile(s,i,d))" @help="id=>edit(s=>support(s,id))" v-if="tab==='世界'" :key="revision+'-'+visitId" :s="{...game}" :start="start"
 @give="id=>edit(s=>id?offer(s,id):gift(s))" @pick="edit(s=>s.pick=true)" @plan="goal=>edit(s=>s.plan=goal)"/>
</fieldset>
<footer>{{busy?'同步中…':status}}<button :disabled="busy||!owner" @click="save">保存</button><button @click="download">导出</button><button :disabled="busy||!owner" @click="file?.click()">导入</button></footer>
</template></main>
<input hidden ref="file" type="file" accept=".json" @change="upload">
<div v-if="panel||active<0" class="veil" role="dialog" aria-modal="true" :aria-label="panel||status" @keydown.esc="close">
 <div class="paper" :class="{opening:panel==='存档'}">
 <header><strong>长生纪</strong><span>{{panel==='归来'?'久别归山':panel||status}}</span><button v-if="active>=0" :disabled="busy" @click="close">返回</button></header>
 <div v-if="panel==='存档'" class="frontispiece"><strong>长生纪</strong><span>山河有故人</span></div>
 <article>
 <p v-if="message" role="alert">{{message}}</p>
 <p v-if="busy">正在推演仙途…</p><p v-else-if="!owner">{{status}}</p>
 <fieldset v-if="panel==='存档'" :disabled="!owner||busy">
 <Origin :slots="slots" :active="active" @choose="select" @import="file?.click()"/>
 </fieldset>
 <template v-if="panel==='设置'">
 <h2>游玩偏好</h2>
 <label>定时存档<select v-model="config.interval"><option v-for="n in [0,15,30,60]" :value="n">{{n?n+' 秒':'关闭'}}</option></select></label>
 <small>重要操作、切档及切到后台时仍会保存。</small>
 <label>场景帧率<select v-model="config.fps"><option v-for="n in [15,30,60]" :value="n">{{n}} FPS</option></select></label>
 <label>历练动画<input type="checkbox" v-model="config.motion"></label>
 <label>问道引导 · {{quest.done}} / {{quest.total}}<input type="checkbox" :checked="game.profile.guide" :disabled="!owner||busy" @change="edit(s=>s.profile.guide=!s.profile.guide)"></label>
 <button v-if="documentFullscreen" @click="fullscreen">切换全屏</button>
 <button v-if="summary" @click="panel='归来'">回看归来结算</button>
 </template>
 <template v-if="panel==='归来'&&summary">
 <h2>{{game.profile.name}} · 离开 {{duration(summary.seconds)}}</h2>
 <p>{{ranks[summary.from]}} → {{ranks[summary.to]}}　归来时修为 {{summary.experience}}</p>
 <p class="return-gains">本次 {{summary.victories}} 胜 · 灵石 +{{summary.income}} · 新装备 {{summary.acquired}} 件</p>
 <div v-if="ready(game)" class="invitation">
  <b>{{game.rank===9?'信物俱全 · 可立愿结婴':game.rank===3?'已可筑基 · 需 3 灵砂':'已可结丹 · 需结金丹'}}</b>
  <button class="on" :disabled="busy" @click="game.rank===9?showChapter():locateRise()">前往确认突破</button>
 </div>
 <p v-else>当前目标 · {{objective}}</p>
 <div v-if="game.rank>=7">
  <p v-if="summary.echoes&&game.ascent.ending">立愿回响 · {{game.ascent.ending.choice===0?'渡口送来灵草 ×'+summary.echoes*2:'行商捎来玄铁 ×'+summary.echoes}}</p>
  <p v-if="summary.battle">{{battleLine(summary.battle)}}</p>
  <button @click="showChapter">第三章 · {{game.rank===10?'回看此生行卷':'查看天关'}} →</button>
 </div>
 <button v-if="summary.warmth" @click="openArtifact">法宝温养 +{{duration(summary.warmth)}} · 查看 →</button>
 <div class="letter" v-if="summary.trip">
  <h2>{{missions[summary.trip.mission].title}} · {{names[summary.trip.ally]||'独行'}}</h2>
  <p>{{outcome(summary.trip)}}　{{reward(summary.trip)}}</p>
  <button @click="openCompanions">故人同行 · {{game.companions.done>=summary.trip.serial?'查看手记':'前往领取'}} →</button>
 </div>
 <div v-if="summary.spring" class="letter">
  <p>{{springTitle}} · {{replies[summary.spring-1]}}</p>
  <button @click="openSpring">{{game.spring.stage===1?'答复沈青禾':'查看断泉后续'}} →</button>
 </div>
 <div v-if="summary.chapters">
  <h2>山河纪事 · {{summary.chapters}} 篇</h2>
  <b v-if="summary.legacy">新解锁 {{summary.legacy}} 段后记 · 已收入结局图鉴</b>
  <p>{{summary.ending}}</p>
  <button @click="openAnnals">查看纪事 · 本次乡望 +{{summary.points}} →</button>
 </div>
 <div v-if="summary.karma.some(Boolean)">
  <h2>恩怨簿</h2>
  <small>失和 {{summary.karma[0]}} · 和解 {{summary.karma[1]}} · 欠情 {{summary.karma[2]}} · 还情 {{summary.karma[3]}}</small>
  <p>{{summary.consequence}}</p>
  <button v-if="game.karma.ties.some(r=>r.until)" class="on" @click="openDispute">查看待调停争端 →</button>
  <button @click="close();mini=false;visit(-2)">查看恩怨记录 →</button>
 </div>
 <div v-if="summary.meetings">
  <h2>山中同行 · {{summary.meetings}} 次</h2>
  <small>求药 {{summary.counts[0]}} · 论剑 {{summary.counts[1]}} · 参悟 {{summary.counts[2]}}</small>
  <p>{{summary.latest}}</p>
  <button @click="close();mini=false;visit(summary.who)">查看{{names[summary.who]}}行迹 →</button>
 </div>
 <div class="ledger"><div v-for="[name,n] in summary.changes">{{name}} <b>{{n>0?'+':''}}{{n}}</b></div></div>
 <p v-if="summary.loot.recycled">已自动分解 {{summary.loot.recycled}} 件 · 器尘 +{{summary.loot.dust}}</p>
 <div v-if="summary.items.some(Boolean)">
 <h2>战利品 · 重复 {{summary.loot.duplicates}} 件</h2>
 <p v-if="summary.loot.finds[0]?.code">本次最高 · {{gear[summary.loot.finds[0].id]}} {{describe(summary.loot.finds[0].code)}}</p>
 <template v-if="summary.loot.candidates.length">
 <small>归来时以{{ranks[summary.to]}}单件替换，对阵{{enemies[summary.loot.target]}}。每部位优先少回合，同回合优先剩余气血。点选仅试配。</small>
 <button class="drop-choice" v-for="c in summary.loot.candidates" :disabled="busy" @click="tryDrop(c.id,c.code)"><b>试配{{gear[c.id]}}<br>{{describe(c.code)}}</b><span>{{c.reason}} ›</span></button>
 </template>
 <details><summary>保留的掉落 · 按品质查看</summary>
 <div v-for="f in summary.loot.finds">{{gear[f.id]}} · {{describe(f.code)}} × {{f.n}}</div>
 </details></div>
 <template v-for="event in summary.news"><p v-if="event.msg!==replies[summary.spring-1]">{{event.msg}}</p></template>
 <button class="on" @click="close">继续修行</button>
 </template>
 </article></div></div>
</template>
