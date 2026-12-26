<script setup lang="ts">
import {ref} from 'vue'
import PanelPages from './PanelPages.vue'
import {aura} from './arts'
import {gear,caps,stats,planLabel,type State} from './engine'
import {books,pills,conditions,commands,buildings,chance,water,upgrade,toggleBook,allowed,execute,condition,forgeCost,total,type Rule} from './arts'

import {bonuses} from './journey'
const props=defineProps<{s:State,entry:string}>()
const emit=defineEmits<{spring:[],friend:[],sect:[],edit:[action:(s:State)=>void]}>()
const page=ref(props.entry==='丹炉'?1:0)
const next=ref(1)
const notes=['收获量 +1','成丹率 +5%','开放更高强化','开放更高功法']
const passives=['攻击 +2','防御 +1','打坐每秒修为 +1']
function action(id:number){emit('edit',s=>execute(s,id,stats(s).max,caps[s.rank]))}
function possible(id:number){return allowed(props.s,id,stats(props.s).max,caps[props.s.rank])}
function matches(r:Rule){return r.enabled&&condition(props.s,r,stats(props.s).max,caps[props.s.rank])&&possible(r.do)}
function change(i:number,key:'when'|'do'|'value',event:Event){
 const value=Number((event.target as HTMLInputElement).value)
 emit('edit',s=>{
  const r=s.arts.rules[i]
  const max=key==='value'&&[1,6].includes(r.when)?100:9999
  r[key]=Math.max(0,Math.min(max,Math.floor(value)||0))
  if(key==='when')r.value=[0,55,3,2,2,50,80][value]
 })
}
function move(i:number,delta:number){
 emit('edit',s=>{
  const list=s.arts.rules
  const [item]=list.splice(i,1)
  if(delta)list.splice(i+delta,0,item)
 })
}
function buy(i:number){
 emit('edit',s=>{if(s.gold>=60&&s.loc==='栖云居'){s.gold-=60;s.bag[i]++}})
}
</script>
<template>
<div class="court panel-layout">
 <div class="workshop">
 <div class="grounds">
 <div class="panorama">
  <div class="court-title"><strong>栖云居</strong><span>{{s.arts.crops}} 茬收成　{{s.arts.cycles}} 炉丹</span></div>
  <button v-for="(b,i) in buildings" :class="{on:page===i}" @click="page=i" :aria-pressed="page===i">
   <span class="landmark" aria-hidden="true" :style="{left:i*25+'%'}"></span>{{b}}<small>{{i===0&&s.arts.field?(s.arts.field<=s.t?'可收获':(s.arts.field-s.t)+' 秒'):i===1&&s.arts.furnace?(s.arts.furnace-s.t)+' 秒':s.arts.buildings[i]+' 级'}}</small>
  </button>
 </div>
 <div class="summary">
  <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 18c-2-10 7-11 15-15 1 10-4 18-14 15M3 21l12-11M9 15v-4m3 1h4"/></svg>灵草 <b>{{s.arts.grass}}</b></span>
  <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 8 8-5 7 1 3 6-6 10-10-1zM3 8l8 2 7-6m-7 6 4 10M5 19l6-9"/></svg>玄铁 <b>{{s.arts.ore}}</b></span>
  <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h10a3 3 0 1 0-3-3M5 13h13a3 3 0 1 0-3-3M2 17h9a2 2 0 1 1-2 2"/></svg>灵气 <b>{{100+aura(s.arts)}}%</b></span>

 </div>
 <div class="line-buttons">
  <button :class="{on:page===5}" @click="page=5">修行安排</button>
  <button :class="{on:page===4||page===6}" @click="page=4">自动生产<span>{{s.arts.automatic?' · 开':' · 关'}}</span></button>
 </div>
 <div class="last-log">
  <h2>洞府记事</h2>
  <p class="record" v-for="m in s.arts.log.slice(0,2)">{{m}}</p>
  <p v-if="!s.arts.log.length">庭院可远程照管。试试在灵田播种青露草。</p>
 </div>
 </div>
 <div class="panel-section">
 <div v-if="page===4||page===6" class="line-buttons queue">
  <button :class="{on:page===4}" @click="page=4">队列 {{s.arts.queue.length}}/8</button>
  <button :class="{on:page===6}" @click="page=6">规则 {{s.arts.rules.length}}/10</button>
  <button @click="emit('edit',g=>g.arts.automatic=!g.arts.automatic)">{{s.arts.automatic?'暂停自动执行':'开启自动执行'}}</button>
 </div>
 <PanelPages :key="page">
 <template v-if="page<4">
  <div class="condition" :class="{field:page===0}">
  <h2>{{buildings[page]}} · {{s.arts.buildings[page]}} 级</h2>
  <p v-if="page>1">灵草 {{s.arts.grass}}　玄铁 {{s.arts.ore}}　灵气 {{100+aura(s.arts)}}%</p>
  </div>
  <template v-if="page===0">
   <div><p>{{!s.arts.field?'药圃空闲，青露草可免费播种。':s.arts.field>s.t?'青露草生长中 · '+(s.arts.field-s.t)+' 秒后成熟':'青露草成熟，可收获。'}}</p>
   <progress max="60" :value="s.arts.field?60-Math.max(0,s.arts.field-s.t):0"/></div>
   <div class="tools">
   <button data-guide-action :class="{on:possible(1)}" :disabled="!possible(1)" @click="action(1)">播种</button>
   <button :disabled="s.arts.field<=s.t||s.arts.watered" @click="emit('edit',water)">浇灌 −15 秒</button>
   <button :class="{on:possible(0)}" :disabled="!possible(0)" @click="action(0)">收获 × {{2+s.arts.buildings[0]}}</button>
   </div>
   <div v-if="s.profile.guide&&(s.arts.field||s.arts.crops)&&!s.sect.title" class="cultivate">
    <span v-if="!s.rank">修行照常 · 修为 {{s.xp}} / {{caps[0]}}，满后自动炼气。</span>
    <div v-else class="action-line">已入炼气，可拜入青云宗。<button @click="emit('sect')">去宗门 →</button></div>
   </div>
   <small v-if="s.arts.field>s.t&&!s.arts.watered">{{s.arts.field-s.t<=15?'现在浇灌可立即成熟':'若现在浇灌，预计 '+(s.arts.field-s.t-15)+' 秒后成熟'}}</small>
   <div v-if="s.arts.field||s.arts.crops" class="action-line"><span>首茬种子来自林晚舟。</span><button @click="emit('friend')">看看她的近况 →</button></div>
   <button v-if="s.spring.stage" @click="emit('spring')">{{s.spring.stage===1?'沈青禾来信 · 断泉':s.spring.due?'断泉 · 等待回信':'断泉 · 查看回礼'}} →</button>
   <p>每茬 60 秒，成熟后留田。灵草用于炼丹，与百草谷的灵芝分开存放。</p>
   <button @click="page=1">前往丹炉 →</button>
  </template>
  <template v-if="page===1">
   <div><p>{{s.arts.furnace?pills[s.arts.recipe]+' · 成丹率 '+s.arts.chance+'% · 还需 '+(s.arts.furnace-s.t)+' 秒':'丹炉空闲 · 每炉 20 秒，上品概率 15%'}}</p>
   <progress v-if="s.arts.furnace" max="20" :value="20-s.arts.furnace+s.t"/></div>
   <div class="entry" v-for="(name,i) in pills">
    <b>{{name}}</b>　普通 {{s.arts.stock[i*2]}} · 上品 {{s.arts.stock[i*2+1]}}
    <p>{{i?'每秒修为 +1，持续 60 / 120 秒，不叠加。':'恢复 50 / 100 气血，不超过上限。'}}</p>
    <button :disabled="!possible(i+2)" @click="action(i+2)">炼制 · {{i+2}} 灵草 · {{chance(s.arts,i)}}%</button>
    <button :disabled="!possible(i+4)" @click="action(i+4)">服用 × 1</button>
   </div>
   <small>失败损失材料。服用优先普通品。{{s.arts.boost>s.t?'聚气还剩 '+(s.arts.boost-s.t)+' 秒':''}}</small>
  </template>
  <template v-if="page===2">
   <p>击败石傀获得玄铁。强化对同名装备全部生效，最高 +3。{{s.foe>=0?'战斗结束后可强化。':''}}</p>
   <p v-if="!s.bag.some(Boolean)">尚无装备，可在下方购置，或去青云山历练。</p>
   <template v-for="(n,i) in s.bag"><div v-if="n" class="entry">
    <b>{{gear[i]}} +{{s.arts.forged[i]}}</b>　每级{{['攻击 +2','防御 +1','气血 +10'][i%3]}}
    <br><button :disabled="s.foe>=0||!s.arts.ore||s.gold<forgeCost(s.arts,i)||s.arts.forged[i]>=s.arts.buildings[2]" @click="emit('edit',g=>upgrade(g,'forge',i))">{{s.arts.forged[i]>=s.arts.buildings[2]?'已达当前上限':'强化 · 玄铁 1 · 灵石 '+forgeCost(s.arts,i)}}</button>
   </div></template>
   <div><h2>置办装备</h2><small>{{s.profile.name}}在栖云居时可购买，每件 60 灵石。</small></div>
   <div class="line-buttons">
   <button v-for="i in [0,1,2]" :disabled="s.gold<60||s.loc!=='栖云居'" @click="buy(i)">{{gear[i]}} × {{s.bag[i]}}</button></div>
  </template>
  <template v-if="page===3">
   <p>可同时运转两部功法，购买后手动启用。{{s.foe>=0?'战斗结束后可调整。':''}}</p>
   <div class="entry" v-for="(b,i) in books">
    <b>{{b}} · {{s.arts.books[i]}} 重</b>　每重{{passives[i]}}<br>
    <button :disabled="s.foe>=0||s.arts.books[i]>=s.arts.buildings[3]||s.gold<40*(s.arts.books[i]+1)" @click="emit('edit',g=>upgrade(g,'book',i))">{{s.arts.books[i]>=s.arts.buildings[3]?'已达当前上限':(s.arts.books[i]?'参悟':'习得')+' · '+40*(s.arts.books[i]+1)+' 灵石'}}</button>
    <button :class="{on:s.arts.active.includes(i)}" :disabled="s.foe>=0||!s.arts.books[i]||(!s.arts.active.includes(i)&&s.arts.active.length>=2)" @click="emit('edit',g=>toggleBook(g,i))">{{s.arts.active.includes(i)?'停用':'运转'}}</button>
   </div>
  </template>
  <div class="entry" v-if="s.arts.buildings[page]<3">
   <button :disabled="s.gold<s.arts.buildings[page]*80" @click="emit('edit',g=>upgrade(g,'building',page))">升级 · {{s.arts.buildings[page]*80}} 灵石</button>
   <small>{{notes[page]}}</small>
  </div>
 </template>
 <template v-else-if="page===5">
  <h2>修行安排</h2>
  <p>{{planLabel(s)}} · 打坐每秒 {{2+(s.arts.active.includes(2)?s.arts.books[2]:0)+Number(s.arts.boost>s.t)}} 修为</p>
  <small v-if="bonuses(s.profile).study">灵根与天赋每逢整 5 秒打坐额外获得 {{bonuses(s.profile).study}} 修为。<br></small>
  <small>建筑每升一级增加 10 点灵气。{{aura(s.arts)?'每逢整 10 秒，打坐额外获得 '+aura(s.arts)/10+' 修为。':'首次升级任意建筑后，每逢整 10 秒打坐额外获得 1 修为。'}}</small>
  <div class="tools"><button v-for="goal in ['潜心修炼','准备筑基','持续历练']" :class="{on:s.plan===goal}" @click="emit('edit',g=>g.plan=goal)">{{planLabel(s,goal)}}</button></div>
  <p>庭院可远程照管。{{s.arts.automatic?'自动执行中':'可在自动生产中开启'}}。</p>
  <h2>洞府记事</h2>
  <small>收获 {{s.arts.crops}} 次 · 开炉完成 {{s.arts.cycles}} 次</small>
  <p class="record" v-for="m in s.arts.log.slice(0,6)">{{m}}</p>
 </template>
 <template v-else-if="page===4">
  <h2>一次性队列</h2>
  <p>按顺序优先执行。若第一项条件不足，后续任务和日常规则都会等待，可手动操作或移除。</p>
  <div class="action-line"><select style="max-width:180px" v-model="next" aria-label="待添加行动"><option v-for="(c,k) in commands" :value="k">{{c}}</option></select>
  <button :disabled="s.arts.queue.length>=8" @click="emit('edit',g=>g.arts.queue.push(next))">加入队列</button></div>
  <div class="action-line" v-for="(item,i) in s.arts.queue">{{i+1}} · {{commands[item]}} {{i===0?(possible(item)?'可执行':'等待条件'):''}} <button @click="emit('edit',g=>g.arts.queue.splice(i,1))">移除</button></div>
 </template>
 <template v-else>
  <h2>日常规则</h2>
  <button :disabled="s.arts.rules.length>=10" @click="emit('edit',g=>g.arts.rules.push({when:0,value:0,do:0,enabled:false}))">添加规则</button>
  <p>每秒从上到下执行首条可用指令。修改立即保存，暂停后已有作物和丹炉继续计时。不会花费灵石、灵芝或玄铁。</p>
  <p>灵草 {{s.arts.grass}} · 回春丹 {{total(s.arts,0)}} · 聚气丹 {{total(s.arts,1)}}　{{s.arts.log[0]}}</p>
  <div class="rule" v-for="(r,i) in s.arts.rules" :key="i" :class="{matched:matches(r)}">
   <button :aria-pressed="r.enabled" :class="{on:r.enabled}" @click="emit('edit',g=>g.arts.rules[i].enabled=!r.enabled)">{{i+1}} · {{r.enabled?'开':'关'}}</button>
   <select :aria-label="'条件'+(i+1)" :value="r.when" @change="change(i,'when',$event)"><option v-for="(c,k) in conditions" :value="k">{{c}}</option></select>
   <input type="number" min="0" :max="[1,6].includes(r.when)?100:9999" :aria-label="'阈值'+(i+1)" :disabled="!r.when" :value="r.value" @change="change(i,'value',$event)">
   <select :aria-label="'动作'+(i+1)" :value="r.do" @change="change(i,'do',$event)"><option v-for="(c,k) in commands" :value="k">{{c}}</option></select>
   <div><button aria-label="上移" :disabled="!i" @click="move(i,-1)">↑</button><button aria-label="下移" :disabled="i===s.arts.rules.length-1" @click="move(i,1)">↓</button><button @click="move(i,0)">删除</button></div>
  </div>
  <small>浅绿色表示当前满足执行条件。配方与效果可在丹炉查看。</small>
 </template>
 </PanelPages>
 </div>
 </div>
</div>
</template>
<style scoped>
.panorama{
 display:grid;grid-template-columns:repeat(4,1fr);align-items:end;justify-items:center;position:relative;
 aspect-ratio:2.85;padding-bottom:1.5%;border-radius:12px 12px 0 0;
 background:linear-gradient(180deg,#0d333765,transparent 25%,transparent 65%,#192c2eaa),var(--jade) center 92%/100% auto;
}
.court-title{position:absolute;top:0;left:0;display:flex;align-items:center;gap:14px;padding:10px 24px 14px;color:#fff9e4;font-size:14px;text-shadow:0 1px 5px #042b2b;background:linear-gradient(120deg,#123938cd 50%,transparent);padding-right:60px;border-radius:12px 0 0 0}
.court-title strong{font:700 27px var(--brush);letter-spacing:.12em}
.court-title span{border-left:1px solid #eac995;padding-left:14px}
.panorama button{width:82%;max-width:140px;margin:0;padding:4px 0;background:#123a3aed;color:#fff6d8;border:1px solid #e8c781;font:700 18px/1.4 var(--serif);box-shadow:0 4px 16px #0d211c77}
@media(hover:hover){
 .panorama button:not(.on):hover{background:#185450;border-color:#ffebbc;box-shadow:inset 0 0 0 1px #ffebbc,0 4px 16px #0d211c77}
}
.panorama button.on{background:linear-gradient(135deg,#fff8dd,#ecd09c);color:#243f3a;box-shadow:0 3px 14px #10282466,inset 0 0 0 3px #f6e3ba,inset 0 0 0 4px #b39159}
.panorama small{display:block;color:inherit;font:500 13px/1.4 system-ui,sans-serif}
/* 按下期间也以全景为定位容器，避免按钮滤镜把建筑热区缩进文字标签。 */
.panorama button:enabled:active{filter:none}
.landmark{position:absolute;width:25%;top:26%;bottom:26%;cursor:pointer}
.panorama button:focus-visible .landmark{outline:2px dashed white}
.summary{display:flex;align-items:center;gap:clamp(10px,3vw,36px);flex-wrap:wrap;padding:6px 20px;background:#fffdf4;border:1px solid #d8d6c2;border-top:0;border-radius:0 0 12px 12px;margin-bottom:16px;color:var(--muted)}
.summary span{display:inline-flex;align-items:center;gap:6px}
.summary b{font-variant-numeric:tabular-nums;color:var(--ink)}
.summary svg{width:20px;height:20px;fill:none;stroke:#287f62;stroke-width:1.6;stroke-linejoin:round;stroke-linecap:round}
.summary span:nth-child(2) svg{stroke:#5e7083}
.summary span:nth-child(3) svg{stroke:#a37731}
.summary button{margin:0 0 0 auto}
.entry{border-top:1px solid #baa77d50;margin-top:10px;padding-top:12px}
.entry b{color:#8e432c}
.record{margin:6px 0;padding-left:12px;border-left:2px solid #c8ad7b;font-size:14px}
progress{margin:12px 0}
.tools{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:12px 0}
.tools button{margin:0;padding-inline:2px}

.court{container:court / size}
.workshop{display:grid;grid-template-columns:minmax(0,.96fr) minmax(0,1.04fr);grid-template-rows:minmax(0,1fr);gap:var(--pad);height:100%}
.grounds{container-type:inline-size;display:flex;min-width:0;min-height:0;flex-direction:column}
.panorama{flex:1;aspect-ratio:auto;min-height:0;max-height:50cqw;background-size:cover,100% auto;background-position:center,center 94%}
.panorama button{width:89%;font-size:16px}
.court-title{font-size:13px;padding:7px 42px 8px 12px;gap:8px}
.court-title strong{font-size:22px}
.court-title span{padding-left:8px}
.summary{gap:4px;padding:8px 12px;font-size:14px;justify-content:space-between;margin-bottom:var(--row)}
.summary span{gap:4px}
.summary svg{width:16px}
.last-log{margin-top:26px}
.queue button{font-size:14px;white-space:nowrap;padding-inline:1px}
.queue button:last-child{flex:1.35}
.tools{font-size:14px;gap:4px}
.tools button{padding-inline:1px}
.entry p{margin:2px 0}
.condition h2{margin:0}
.cultivate{padding:7px 10px;color:#164c42;background:#edf5e9;font-size:14px;border-left:3px solid #348678}
@container court (max-height:480px) and (max-width:485px){
 .condition.field{display:none}
 .cultivate{font-size:13px;padding:3px 5px}
}
@container court (max-height:364px){
 .cultivate{font-size:13px;padding:2px 6px}
}
progress{margin:4px 0}
.rule{display:grid;align-items:center;gap:4px;grid-template-columns:68px 1fr 64px;padding:6px 0;border-top:1px solid #d8d6c2}
select,input{min-width:0;width:100%;font:inherit;color:inherit;min-height:44px;padding:0 5px;background:#fffef9;border:1px solid #cec6ad;border-radius:6px}
.matched{background:#dfeee6}
.rule select:last-of-type{grid-column:1/3;width:min(118px,100%);max-width:none;grid-row:2}
.rule div{grid-column:2/4;justify-self:end;grid-row:2}
.rule button{padding-inline:4px;margin:0;min-width:44px}
.rule div{display:flex;gap:3px}
@container court (max-height:524px) or (max-width:735px){
 .last-log{display:none}
}
@container court ((max-width:735px) and (min-height:365px)) or (max-width:480px){
 .workshop{grid-template-columns:minmax(0,1fr);grid-template-rows:clamp(145px,38%,290px) minmax(0,1fr);gap:var(--row)}
 .panorama{background-size:cover,100% auto;background-position:center,center 94%}
}
@container court (max-height:560px) and (max-width:735px){
 .court-title{display:none}
 .summary{margin-bottom:4px;padding-block:3px}
 .panorama{align-items:center;padding:0}
 .panorama button{padding:2px 0}
}
@container court (max-height:364px) and (min-width:481px){
 .workshop{grid-template-columns:36% minmax(0,1fr);gap:6px}
 .panorama{max-height:none;background-size:cover,auto 201%;grid-template-columns:repeat(2,1fr);align-items:center;align-content:center;gap:3px;padding:4px}
 .panorama button{width:100%;font-size:14px;display:flex;gap:4px;justify-content:center;align-items:center}
 .panorama small{font-size:12px}
 .landmark,.court-title,.summary svg,.grounds button span,.condition p{display:none}
 .grounds .line-buttons{font-size:13px}
 .summary{padding:4px;font-size:12px;justify-content:space-around}
 .summary span{gap:2px}
 .condition h2{font-size:16px}
 .panel-section{padding:5px}
 .entry{padding-top:6px}
}
@container court (max-width:365px){
 .summary{padding-inline:6px;font-size:13px}
 .summary span{gap:2px}
 .summary svg{width:14px}
 .tools,.rule,.queue button{font-size:13px}
 .panorama button{font-size:14px}
 .rule select:last-of-type{width:105px}
}
</style>
