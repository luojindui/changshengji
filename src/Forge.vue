<script setup lang="ts">
import {computed,ref} from 'vue'
import {wards} from './ascent'
import {names} from './world'
import {schools,finishers,counters,enemyRoots,gear,effects,enemies,ranks,spar} from './engine'
import {variants,describe,type Relics} from './relics'
import type {State} from './engine'
import SoulForge from './SoulForge.vue'
import SparTable from './SparTable.vue'
import {refine,type Artifact} from './artifact'
import Tempering from './Tempering.vue'
import Relic from './Relic.vue'
import type {Arts} from './arts'
import {affinities,rootsInfo,talents,talentsInfo,type Profile} from './journey'
import PanelPages from './PanelPages.vue'
import PageTabs from './PageTabs.vue'
const props=defineProps<{
 entry:string,saveStatus:string,artifact:Artifact
 relics:Relics,dropCode:number,drop:number,opponent:number,profile:Profile,gold:number,herb:number,equip:number[],wear:number[],bag:number[],guard:boolean,opening:boolean,
 risk:number,rank:number,sand:number,arts:Arts
}>()
const emit=defineEmits<{apply:[items:number[],guard:boolean,codes:number[],school:number,form:number],edit:[fn:(s:State)=>void]}>()
const form=ref(props.artifact.form)
const school=ref(props.relics.school)
const codes=ref([...props.relics.saved])
function best(id:number){return variants(props.relics,props.bag,id)[0]??0}
const draft=ref([...props.equip]),guard=ref(props.guard)
const page=ref(props.entry==='法宝'?4:0)
const report=ref(false)
function previewArtifact(){
 if(props.rank<7)practice.value=7
 target.value=5
 page.value=4
 report.value=false
}
function openTrial(){
 page.value=5
 report.value=false
}
const category=ref(0),inspect=ref(-1)
const allNames=[...gear,'灵石','灵砂','玄铁','灵草','灵芝','回春丹','聚气丹']
const details=['洞府置办装备、宗门坊市交易','收集三份用于筑基','在洞府锻台强化装备','收获自灵田，可投入丹炉','采自百草谷，可在人物志赠予修士','在丹炉服用，回复气血','在丹炉服用，打坐和历练加快修行']
const inventory=computed(()=>[...props.bag,props.gold,props.sand,props.arts.ore,props.arts.grass,props.herb,
 props.arts.stock[0]+props.arts.stock[1],props.arts.stock[2]+props.arts.stock[3]])
const rows=computed(()=>{
 const list=allNames.map((_,i)=>i).filter(i=>!category.value||category.value===(i<7?1:i<12?2:3))
 return Array.from({length:Math.ceil(list.length/4)},(_,i)=>list.slice(i*4,i*4+4))
})
function inspectItem(id:number,code=best(id)){
 inspect.value=id
 if(id<7){slot.value=id%3;codes.value[slot.value]=code;draft.value[slot.value]=id}
}
const slot=ref(0),target=ref(props.rank>=7&&props.drop<0?5:props.opponent),practice=ref(0)
const slots=['佩剑','道袍','玉佩']
const attributes={max:'气血上限',atk:'攻击',def:'防御'}
const ids=computed(()=>gear.map((_,i)=>i).filter(i=>i%3===slot.value))
if(props.drop>=0)inspectItem(props.drop,props.dropCode)
const missing=computed(()=>draft.value.filter(i=>i>=0&&!props.bag[i]).map(i=>gear[i]))
const changed=computed(()=>props.rank>=7&&form.value!==props.artifact.form||school.value!==props.relics.school||draft.value.some((id,i)=>id!==props.equip[i])||codes.value.some((c,i)=>c!==props.relics.saved[i])||guard.value!==props.guard)
const pending=computed(()=>props.rank>=7&&(props.artifact.active!==props.artifact.form||props.artifact.power!==props.artifact.level)||props.relics.fighting!==props.relics.school||props.wear.some((id,i)=>id!==props.equip[i])||props.relics.active.some((c,i)=>c!==props.relics.saved[i])||props.opening!==props.guard)
const helper=ref(-1)
const trialRank=computed(()=>practice.value||props.rank)
const trial=computed(()=>spar(draft.value,guard.value,target.value,trialRank.value,props.risk,props.arts,props.profile,codes.value,school.value,form.value,props.artifact.level,helper.value))
const base=computed(()=>spar(props.equip,props.guard,target.value,trialRank.value,props.risk,props.arts,props.profile,props.relics.saved,props.relics.school,props.artifact.form,props.artifact.level,helper.value))
function reset(){form.value=props.artifact.form;school.value=props.relics.school;codes.value=[...props.relics.saved];inspect.value=-1;draft.value=[...props.equip];guard.value=props.guard}
</script>
<template>
<div class="forge panel-layout">
 <div class="profile" :class="{away:page!==0}">
  <div class="likeness"><span>{{ranks[rank]}}</span><b>{{profile.name}}</b></div>
  <div class="attributes">
   <small>{{practice?'预演'+ranks[trialRank]:'试配属性'}}<br>对比已保存</small>
   <div v-for="(name,key) in attributes" :key="key">
    <small>{{name}}</small><b>{{trial.stats[key]}}</b>
    <em v-if="trial.stats[key]!==base.stats[key]" :class="{lost:trial.stats[key]<base.stats[key]}">{{trial.stats[key]>base.stats[key]?'+':''}}{{trial.stats[key]-base.stats[key]}}</em>
   </div>
  </div>
  <div class="roots">
   <div><b>{{affinities[profile.root]}}灵根</b>　{{rootsInfo[profile.root]}}</div>
   <div><b>{{talents[profile.talent]}}</b>　{{talentsInfo[profile.talent]}}</div>
  </div>
 </div>
 <PageTabs v-model="page" :items="['装备','行囊','流派','鉴器','法宝','试剑']" @update:model-value="report=false"/>
 <div class="panel-section">
 <PanelPages v-if="page===0" class="kit">
  <h2>随身装备<small>灵砂 {{sand}}　·　点选部位试配</small></h2>
  <div class="slots">
   <button v-for="(id,i) in draft" :key="i" :aria-pressed="slot===i" @click="slot=i">
    <Relic :id="id<0?i:id" :class="{empty:id<0}"/>
    <small>{{slots[i]}}</small><b>{{gear[id]||'未装备'}}{{arts.forged[id]?' +'+arts.forged[id]:''}}</b>
   </button>
  </div>
  <p class="selection" v-if="draft[slot]>=0">试配 · {{gear[draft[slot]]}} · {{describe(codes[slot])}}</p>
  <button class="item" :aria-pressed="draft[slot]===i" v-for="i in ids" :key="i" @click="inspectItem(i)">
   <Relic :id="i"/><b>{{gear[i]}}{{arts.forged[i]?' +'+arts.forged[i]:''}}</b><span>{{effects[i]}}</span><small>{{bag[i]?'× '+bag[i]:'仅试用'}}</small>
  </button>
  <div class="line-buttons">
   <button @click="draft[slot]=-1;codes[slot]=0;inspect=-1">卸下{{slots[slot]}}</button>
   <button @click="page=3">鉴器 · {{gear[draft[slot]>=0?draft[slot]:slot]}}</button>
   <button @click="openTrial">去试剑 →</button>
  </div>
  <div class="hint-box short-profile">
   <div>{{profile.name}} · {{ranks[rank]}}</div>
   <div>{{affinities[profile.root]}}灵根 · {{rootsInfo[profile.root]}}</div>
   <div>{{talents[profile.talent]}} · {{talentsInfo[profile.talent]}}</div>
  </div>
  <small>当前穿戴　{{wear.map((i,k)=>i<0?'空':gear[i]+' '+describe(relics.active[k])).join(' / ')}}</small>
 </PanelPages>
 <PanelPages v-else-if="page===2">
  <h2>流派 · {{finishers[school]}}</h2>
  <div class="choices">
   <button v-for="(name,i) in schools" :aria-pressed="school===i" :class="{on:i===school}" @click="school=i">{{name}}</button>
  </div>
  <p>炼气中期起，蓄势六层后施放。{{['四倍攻击。','三倍攻击，敌人本回合无法反击。','两倍半攻击，护盾增加防御的两倍。','两倍半攻击，回复气血上限的 8%。','三倍攻击，灵根克制时五倍。'][school]}}</p>
  <p v-if="school===4">试剑目标属{{'金木水火土'[enemyRoots[target]]}}，{{counters(profile.root,target)?'灵根克制':'无克制'}}。</p>
  <h2>首领起手</h2>
  <div class="line-buttons"><button :class="{on:guard}" @click="guard=true">灵风护体</button>
  <button :class="{on:!guard}" @click="guard=false">直接进攻</button></div>
  <p>{{guard?'首回合增加 40 护盾，下一回合进攻。':'省去护体回合，尽早积攒飞剑。'}}</p>
  <button @click="openTrial">去试剑 →</button>
 </PanelPages>
 <template v-else-if="page===3">
  <div class="action-line identify">
   <select aria-label="鉴定装备" :value="draft[slot]>=0?draft[slot]:slot" @change="inspectItem(Number(($event.target as HTMLSelectElement).value))">
    <option v-for="(name,i) in gear" :key="i" :value="i">{{name}} × {{bag[i]}}</option>
   </select>
   <button @click="page=0">返回试配</button>
  </div>
  <Tempering :r="relics" :bag="bag" :id="draft[slot]>=0?draft[slot]:slot" :code="draft[slot]>=0?codes[slot]:-1"
   @edit="fn=>emit('edit',fn)" @select="c=>inspectItem(draft[slot]>=0?draft[slot]:slot,c)"/>
 </template>
 <template v-else-if="page===4">
  <div v-if="rank<7&&practice!==7" class="preview">
   <h2>本命法宝</h2>
   <p>结丹后可温养法宝。现在可以先试试三种形态。</p>
   <button class="on" @click="previewArtifact">预演金丹法宝 →</button>
  </div>
  <template v-else>
  <SoulForge v-if="rank>=7" :a="artifact" :form="form" :gold="gold" :ore="arts.ore" :preview="false" :save-status="saveStatus" @apply="emit('apply',equip,props.guard,relics.saved,relics.school,form)" @select="i=>form=i" @refine="level=>emit('edit',s=>refine(s,level))"/>
  <SoulForge v-if="rank<7&&practice===7" :a="artifact" :form="form" :gold="gold" :ore="arts.ore" preview @select="i=>form=i"/>
   <button class="to-trial" @click="openTrial">试剑 · {{enemies[target]}} →</button>
  </template>
 </template>
 <template v-else-if="page===1">
  <div class="choices">
   <button v-for="(label,i) in ['全部','装备','材料','丹药']" :aria-pressed="category===i" :class="{on:i===category}" @click="category=i;inspect=-1">{{label}}</button>
  </div>
  <PanelPages :key="category">
   <h2>行囊 · 持有 {{inventory.filter(Boolean).length}} 种</h2>
   <div v-for="(row,k) in rows" :key="k" class="pouch">
    <button v-for="i in row" :key="i" :class="{owned:inventory[i]}" :aria-pressed="inspect===i" @click="inspectItem(i)">
     <Relic :id="i" :class="{empty:!inventory[i]}"/>{{allNames[i]}}<small>{{inventory[i]?'×'+inventory[i]:i<7?'仅试用':'未持有'}}</small>
    </button>
   </div>
  </PanelPages>
  <p class="description" aria-live="polite">{{inspect<0?'点装备可试配，点材料或丹药查看用途。':allNames[inspect]+' · '+(inspect<7?effects[inspect]+(inventory[inspect]?' · 已试配':' · 仅试用'):details[inspect-7])}}</p>
 </template>
 <template v-else-if="!report">
  <PanelPages class="practice">
  <h2>试剑场</h2>
  <div class="selectors">
   <select aria-label="试剑目标" v-model="target"><option v-for="(e,i) in enemies" :value="i">{{e}}</option></select>
   <select aria-label="试剑境界" v-model="practice"><option :value="3">预演 · 炼气圆满</option><option v-if="rank<7" :value="7">预演 · 金丹初期</option><option :value="0">当前 · {{ranks[rank]}}</option></select>
  </div>
  <button v-if="rank<7&&practice!==7" @click="previewArtifact">预演金丹法宝 →</button>
  <button v-else-if="trialRank>=7" @click="page=4">切换法宝 →</button>
  <template v-if="trialRank>=7">
   <p>{{['照夜剑提高每击伤害，搭配流光剑可更快积蓄剑势。','镇岳印抵消开场伤害，适合保留气血连续历练。','引星铃先蓄剑势，满 6 势后下次进攻施展绝技。四重可在首次进攻施展绝技。'][form]}}</p>
   <button v-if="draft[0]!==6" @click="inspectItem(6)">试配赤纹剑 · {{bag[6]?'已有':'仅试用'}}</button>
  </template>
  <label v-if="target>=6">预演护法
   <select v-model="helper" aria-label="预演护法"><option :value="-1">独行</option><option v-for="(name,i) in names" :value="i">{{name}}</option></select>
   {{wards[helper]||'无支援'}} · 仅供试剑，实际邀约需交情 16。
  </label>
  <p>双方满血，按 {{risk}}% 撤退线推演。试剑不耗时，也不发放奖励。</p>
  <p v-if="missing.length" class="hint">{{missing.join('、')}}尚未持有，仅供试剑。</p>
  </PanelPages>
  <button class="on duel" @click="report=true">推演结果 · {{enemies[target]}} →</button>
 </template>
  <SparTable v-else @back="report=false" :base="base" :trial="trial" :target="target" :rank="trialRank" :preview="!!practice"
   :base-form="artifact.form" :trial-form="form" :base-school="relics.school" :trial-school="school"/>
 </div>
 <div class="decision" v-if="!(page===5&&report)" :class="{static:!changed}">
  <div class="apply">
   <button class="on" :disabled="!!missing.length||!changed" @click="emit('apply',draft,guard,codes,school,rank>=7?form:0)">应用到下场战斗</button>
   <button @click="reset">还原</button>
  </div>
  <p role="status">{{missing.length?'尚缺 '+missing.join('、')+'，可继续试剑':changed?'方案尚未应用':saveStatus!=='已存档'?saveStatus:pending?'方案已保存，下次交战生效':'方案已生效'}}</p>
 </div>
</div>
</template>
<style scoped>
.forge{container:forge / size}
.forge h2 small{font:normal 13px/1.5 sans-serif;letter-spacing:0;margin-left:auto;padding-left:8px;text-align:right}
.forge h2:has(small)::after{display:none}
.likeness{
 aspect-ratio:3.25;
 background:linear-gradient(75deg,#092f2fef,transparent 62%),var(--jade) center 4%/100% auto;
 display:flex;align-items:start;flex-direction:column;justify-content:center;
 border-radius:9px 9px 0 0;color:#fffbed;padding:3% 4%;container-type:inline-size;
 text-shadow:0 1px 3px #102e2c;overflow-wrap:anywhere
}
.likeness b{max-width:47%;font:700 clamp(17px,5vw,29px)/1.22 var(--brush);letter-spacing:.08em;text-wrap:balance}
@container (width < 395px){.likeness b{font-size:8cqi}}
.likeness span{color:#ffe4a5;font-family:var(--serif);letter-spacing:.15em}
.attributes{
 display:grid;grid-template-columns:1.35fr repeat(3,1fr);align-items:center;text-align:center;
 background:linear-gradient(110deg,#103a39,#245952);border-radius:0 0 9px 9px;padding:10px 3%;color:#fffaf0;font-variant-numeric:tabular-nums
}
.attributes div{border-left:1px solid #efdca343}
.attributes small{display:block;font-size:13px;color:#cae4db}
.attributes>small{color:#ffe5ac;padding-right:4px}
.attributes b{font-size:18px}
.attributes em{font:normal 13px sans-serif;color:#83e6bf;margin-left:2px}
.attributes em.lost{color:#ffb8a2}
.slots,.selectors,.choices,.apply{display:flex;gap:8px;margin:12px 0}
.slots button,.choices button,.apply .on{flex:1;margin:0}
.choices{padding:3px;background:#e6ede6;gap:2px;border-radius:9px;flex-wrap:wrap}
.choices button{border-color:transparent;font-weight:500;padding:5px 3px;white-space:nowrap}
.choices button:not(.on):not(:hover){background:none}
.slots button,.pouch button,.item{
 background:linear-gradient(155deg,#fffef8,#f4efe5);border:1px solid #d9d3c2;
 color:var(--ink);padding:10px 1px
}
.slots button svg{width:42px;height:42px;margin-bottom:3px}
.slots b{font-family:var(--serif);font-size:16px}
.slots small,.pouch small{display:block;font-size:13px}
.forge button[aria-pressed=true]:not(.on){
 background:linear-gradient(140deg,#f3fbf3,#d5e8d9);color:#164f43;border-color:#498375;
 box-shadow:inset 0 0 0 1px #498375
}
@media(hover:hover){
 .slots button:hover,.pouch button:hover,.item:hover{background:#edf4ec;border-color:#498375}
}
.slots button[aria-pressed=true]:not(.on){background:linear-gradient(140deg,#265d54,#16483e);color:#fff7e5}
.slots button[aria-pressed=true] small{color:#f5d59c}
.slots button[aria-pressed=true] .empty{opacity:.9;filter:grayscale(.5) brightness(1.3)}
.empty{opacity:.58;filter:grayscale(.6)}
.selection,.description{color:#775333;font-size:14px}
.item{
 display:grid;width:100%;grid-template-columns:auto auto 1fr auto;
 margin:6px 0;gap:8px;align-items:center;padding:6px 12px;font-size:14px
}
.item svg{width:28px;height:28px}
.item span{color:var(--muted);text-align:left;margin-left:8px}
.item small{font-size:13px;color:#795333}
.pouch{display:grid;grid-template-columns:repeat(auto-fit,minmax(60px,1fr));gap:6px}
.pouch button{margin:0;max-width:110px;padding:8px 0 6px;font-size:14px;line-height:1.5}
.pouch button svg{margin-bottom:5px}
.pouch button.owned:not(:hover):not([aria-pressed=true]){background:linear-gradient(#fff6d7,#f2e5c4);border-color:#c09d5d}
.pouch button.owned small{color:#7b4924;font-weight:600}
.description{min-height:2em}
.apply{margin-bottom:0}
.forge [role=status]{margin:5px 0;color:var(--jade-deep);font-weight:600}
select{
 min-height:44px;flex:1;min-width:0;font:inherit;color:var(--ink);
 background:#fffcf3;border:1px solid #b9c4b6;border-radius:7px;padding:5px
}
select+select{flex:1.55}

.profile{display:grid;grid-template-columns:1fr 1.2fr 1fr;grid-template-rows:clamp(95px,19cqh,138px);background:#164442;border-radius:10px;overflow:clip;color:#f9eed6}
.likeness{aspect-ratio:auto;border-radius:0;background-image:linear-gradient(80deg,#092f2ff2,#0e353681 50%,transparent),var(--jade);background-size:cover,auto 205%;background-position:center,center top}
.likeness b{font-size:clamp(17px,7cqi,26px)}
.roots{align-self:center;padding:0 12px;font-size:14px;line-height:1.9}
.roots b{color:#efd392}
.attributes{border-radius:0}
.kit,.practice{--row:8px}
@container forge (min-width:740px) and (min-height:495px){.short-profile{display:none}}
.slots,.choices,.selectors{margin:0}
.slots button{display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap}
.slots button svg{margin:0}
.item{border-color:#d6cfbc}
.item:hover{background:#e2f2e9}
.pouch{grid-template-columns:repeat(4,minmax(0,1fr))}
.pouch button{max-width:none;display:flex;justify-content:center;align-items:center;gap:8px}
.description{margin:0;min-height:0}
.to-trial,.duel{width:100%;margin:0}
.decision{display:flex;flex-direction:row-reverse;justify-content:space-between;align-items:center;gap:10px}
.decision .apply{margin:0;flex:none}
.decision button{margin:0}
.decision [role=status]{font-size:14px;margin:0}
.preview{margin:auto;text-align:center}
@container forge (max-width:739px) or (max-height:494px){
 .profile.away,.roots{display:none}
 .profile{grid-template:1fr/1fr 1.6fr;min-height:85px;max-height:103px}
 .likeness b{max-width:85%;font-size:16px;letter-spacing:0}
 .likeness span{font-size:13px}
 .attributes small{font-size:12px}
 .attributes{padding:6px 1%;grid-template-columns:1.25fr repeat(3,1fr)}
 .attributes b{font-size:16px}
 .slots button{flex-direction:column;gap:1px}
 .slots button svg{width:34px;height:34px}
 .slots{gap:4px}
 .pouch button{flex-direction:column;padding:5px 0;gap:0}
 .pouch button svg{height:34px;margin-bottom:1px}
 .item{padding:6px;gap:4px}
 .item span{margin-left:2px}
 .choices button{font-size:14px;padding-inline:2px}
 .slots b{font-size:14px}
 .decision .apply{gap:4px}
 .decision button{font-size:14px;padding-inline:6px}
 .decision [role=status]{font-size:13px}
}
@container forge (max-width:460px){
 .profile{grid-template:1fr/1.1fr 2fr}
 .attributes>small{display:none}
 .attributes{grid-template-columns:repeat(3,1fr)}
 .attributes div:first-of-type{border:0}
 .attributes em{display:block}
 .decision{flex-direction:column-reverse;gap:3px}
 .decision .apply{width:100%}
 .decision .apply button:not(.on){flex-basis:27%}
 .decision.static .apply{display:none}
 .slots button{padding:4px 1px}
 .choices{flex-wrap:nowrap}
}
@container forge (max-height:364px){
 .profile,.decision.static{display:none}
 .panel-section{padding:5px}
 .panel-section:has(.preview) p{margin:2px}
 .decision button{font-size:13px}
 .slots button{padding:2px;display:grid;grid-template-columns:auto auto;gap:0 6px}
 .slots button svg{grid-row:span 2}
 .pouch button{display:grid;grid-template-columns:auto auto;padding:3px 0}
 .pouch button svg{grid-row:span 2}
 .choices{padding:0}
 .description{font-size:13px}
}
</style>
