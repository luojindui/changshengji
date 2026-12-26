<script setup lang="ts">
import {ref,nextTick,useTemplateRef} from 'vue'
import {aura} from './arts'
import {gear,caps,stats,planLabel,type State} from './engine'
import {books,pills,conditions,commands,buildings,chance,water,upgrade,toggleBook,allowed,execute,condition,forgeCost,total,type Rule} from './arts'

import {bonuses} from './journey'
const props=defineProps<{s:State}>()
const emit=defineEmits<{spring:[],friend:[],edit:[action:(s:State)=>void]}>()
const page=ref(0)
const controls=useTemplateRef<HTMLElement>('controls')
async function openBuilding(i:number){
 page.value=i
 await nextTick()
 controls.value?.scrollIntoView({block:'start'})
}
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
<div class="court">
 <div class="panorama">
  <div class="court-title">栖云居 · {{s.arts.crops}} 茬收成　{{s.arts.cycles}} 炉丹</div>
  <button v-for="(b,i) in buildings" :class="{on:page===i}" @click="openBuilding(i)" :aria-pressed="page===i">
   <span class="landmark" aria-hidden="true" :style="{left:i*25+'%'}"></span>{{b}}<small>{{i===0&&s.arts.field?(s.arts.field<=s.t?'可收获':(s.arts.field-s.t)+' 秒'):i===1&&s.arts.furnace?(s.arts.furnace-s.t)+' 秒':s.arts.buildings[i]+' 级'}}</small>
  </button>
 </div>
 <div class="summary">
  <b>栖云居</b><span>灵草 {{s.arts.grass}}</span><span>玄铁 {{s.arts.ore}}</span><span>灵气 {{100+aura(s.arts)}}%</span>
  <button :class="{on:page===4}" @click="page=4">自动生产 · {{s.arts.automatic?'已开启':'已关闭'}}</button>
 </div>
 <section ref="controls" v-if="page!==4">
 <article>
  <h2>{{buildings[page]}} · {{s.arts.buildings[page]}} 级</h2>
  <template v-if="page===0">
   <p>{{!s.arts.field?'药圃空闲，青露草可免费播种。':s.arts.field>s.t?'青露草生长中 · '+(s.arts.field-s.t)+' 秒后成熟':'青露草成熟，可收获。'}}</p>
   <div v-if="s.arts.field&&!s.arts.crops">首茬种子来自林晚舟。<button @click="emit('friend')">看看她的近况 →</button></div>
   <progress max="60" :value="s.arts.field?60-Math.max(0,s.arts.field-s.t):0"/>
   <button class="on" :disabled="!possible(1)" @click="action(1)">播种</button>
   <button :disabled="s.arts.field<=s.t||s.arts.watered" @click="emit('edit',water)">浇灌 −15 秒</button>
   <small v-if="s.arts.field>s.t&&!s.arts.watered">{{s.arts.field-s.t<=15?'浇灌后立即成熟':'浇灌后还需 '+(s.arts.field-s.t-15)+' 秒'}}</small>
   <button :disabled="!possible(0)" @click="action(0)">收获 × {{2+s.arts.buildings[0]}}</button>
   <button v-if="s.spring.stage" @click="emit('spring')">{{s.spring.stage===1?'沈青禾来信 · 断泉':s.spring.due?'断泉 · 等待回信':'断泉 · 查看回礼'}} →</button>
   <p>每茬 60 秒，成熟后留田。灵草用于炼丹，与百草谷的灵芝分开存放。</p>
   <button @click="page=1">前往丹炉 →</button>
  </template>
  <template v-if="page===1">
   <p>{{s.arts.furnace?pills[s.arts.recipe]+' · 成丹率 '+s.arts.chance+'% · 还需 '+(s.arts.furnace-s.t)+' 秒':'丹炉空闲 · 每炉 20 秒，上品概率 15%'}}</p>
   <progress v-if="s.arts.furnace" max="20" :value="20-s.arts.furnace+s.t"/>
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
   <h2>置办装备</h2><small>{{s.profile.name}}在栖云居时可购买，每件 60 灵石。</small><br>
   <button v-for="i in [0,1,2]" :disabled="s.gold<60||s.loc!=='栖云居'" @click="buy(i)">{{gear[i]}} × {{s.bag[i]}}</button>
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
 </article>
 <article>
  <h2>修行安排</h2>
  <p>{{planLabel(s)}} · 打坐每秒 {{2+(s.arts.active.includes(2)?s.arts.books[2]:0)+Number(s.arts.boost>s.t)}} 修为</p>
  <small v-if="bonuses(s.profile).study">灵根与天赋每逢整 5 秒打坐额外获得 {{bonuses(s.profile).study}} 修为。<br></small>
  <small>建筑每升一级增加 10 点灵气。{{aura(s.arts)?'每逢整 10 秒，打坐额外获得 '+aura(s.arts)/10+' 修为。':'首次升级任意建筑后，每逢整 10 秒打坐额外获得 1 修为。'}}</small><br>
  <button v-for="goal in ['潜心修炼','准备筑基','持续历练']" :class="{on:s.plan===goal}" @click="emit('edit',g=>g.plan=goal)">{{planLabel(s,goal)}}</button>
  <p>庭院可远程照管。{{s.arts.automatic?'自动执行中':'可在自动生产中开启'}}。</p>
  <h2>洞府记事</h2>
  <small>收获 {{s.arts.crops}} 次 · 开炉完成 {{s.arts.cycles}} 次</small>
  <p v-for="m in s.arts.log.slice(0,6)">{{m}}</p>
 </article>
 </section>
 <article v-else>
  <h2>洞府挂机计划</h2>
  <button class="on" @click="emit('edit',g=>g.arts.automatic=!g.arts.automatic)">{{s.arts.automatic?'暂停自动执行':'开启自动执行'}}</button>
  <h2>一次性队列</h2>
  <p>按顺序优先执行。若第一项条件不足，后续任务和日常规则都会等待，可手动操作或移除。</p>
  <select style="width:135px" v-model="next" aria-label="待添加行动"><option v-for="(c,k) in commands" :value="k">{{c}}</option></select>
  <button :disabled="s.arts.queue.length>=8" @click="emit('edit',g=>g.arts.queue.push(next))">加入队列</button>
  <div v-for="(item,i) in s.arts.queue">{{i+1}} · {{commands[item]}} {{i===0?(possible(item)?'可执行':'等待条件'):''}} <button @click="emit('edit',g=>g.arts.queue.splice(i,1))">移除</button></div>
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
 </article>
</div>
</template>
<style scoped>
article button:disabled:not(.on){opacity:1;color:#685f50;background:#e6e1d5;border-color:#bfb6a5;box-shadow:none;cursor:not-allowed}
.panorama{display:grid;grid-template-columns:repeat(4,1fr);align-items:end;justify-items:center;position:relative;background:var(--jade) center 92%/100% auto;aspect-ratio:2.5;padding-bottom:1.3%}
.panorama button{width:74%;max-width:135px;background-color:#fff8e8ed;font-weight:bold;box-shadow:0 3px 8px #30200e55}
.summary,.rule{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 4%;border-bottom:1px solid #c5ac81}
.summary button{margin-left:auto}
.entry{border-top:1px solid #baa77d80;padding:12px 0}
.entry b{color:#9a452b}
progress{margin:12px 0}
.rule{padding:8px 0;display:grid;grid-template-columns:80px 1fr 95px 1fr auto}
select,input{min-width:0;width:100%;font:inherit;color:inherit;min-height:44px;background:#fff9e7;border:1px solid #bda673;border-radius:4px}
.matched{background:#dce9d4}
.rule div button{min-width:44px}
@media(max-width:790px){
.rule{grid-template-columns:72px 1fr 62px;gap:4px}
.rule select:last-of-type{grid-column:1/2;width:115px}
.rule div{grid-column:2/4;justify-self:end}
.panorama{aspect-ratio:1.65;background-size:100% 201%;background-position:center bottom}
.panorama button{width:90%;padding:2px 0;font-size:14px;line-height:1.35}
.summary{gap:6px;font-size:14px}
}
.court-title{position:absolute;top:4%;left:2%;background:#112f32ed;color:#ffe9ba;border-left:3px solid #cfaa64;padding:4px 12px;font-size:14px}
.panorama button{background:#172f30ed;color:#ffedc0;border:1px solid #d4b775;border-radius:2px;outline:1px solid #e8c27a66;outline-offset:-4px}
.panorama button.on{background:#863926;color:#fff7cf}
.panorama small{display:block;color:inherit;font-size:12px}
.landmark{position:absolute;width:25%;top:26%;bottom:26%;cursor:pointer}
.panorama button:focus-visible .landmark{outline:2px dashed white}
</style>
