<script setup lang="ts">
import {computed,ref} from 'vue'
import {schools,finishers,counters,enemyRoots,gear,effects,enemies,ranks,spar} from './engine'
import {variants,describe,type Relics} from './relics'
import type {State} from './engine'
import SoulForge from './SoulForge.vue'
import {refine,forms,type Artifact} from './artifact'
import Tempering from './Tempering.vue'
import Relic from './Relic.vue'
import type {Arts} from './arts'
import type {Profile} from './journey'
const props=defineProps<{
 saveStatus:string,artifact:Artifact
 relics:Relics,dropCode:number,drop:number,opponent:number,profile:Profile,gold:number,herb:number,equip:number[],wear:number[],bag:number[],guard:boolean,opening:boolean,
 risk:number,rank:number,sand:number,arts:Arts
}>()
const emit=defineEmits<{apply:[items:number[],guard:boolean,codes:number[],school:number,form:number],edit:[fn:(s:State)=>void]}>()
const form=ref(props.artifact.form)
const school=ref(props.relics.school)
const codes=ref([...props.relics.saved])
function best(id:number){return variants(props.relics,props.bag,id)[0]??0}
const draft=ref([...props.equip]),guard=ref(props.guard)
const kit=ref<HTMLElement>(),pouch=ref<HTMLElement>(),trialPanel=ref<HTMLElement>()
function jump(i:number){[kit,pouch,trialPanel][i].value?.scrollIntoView({block:'start'})}
const category=ref(0),inspect=ref(-1)
const allNames=[...gear,'灵石','灵砂','玄铁','灵草','灵芝','回春丹','聚气丹']
const details=['洞府置办装备、宗门坊市交易','收集三份用于筑基','在洞府锻台强化装备','收获自灵田，可投入丹炉','采自百草谷，可在人物志赠予修士','在丹炉服用，回复气血','在丹炉服用，打坐和历练加快修行']
const inventory=computed(()=>[...props.bag,props.gold,props.sand,props.arts.ore,props.arts.grass,props.herb,
 props.arts.stock[0]+props.arts.stock[1],props.arts.stock[2]+props.arts.stock[3]])
function inspectItem(id:number,code=best(id)){
 inspect.value=id
 if(id<7){slot.value=id%3;codes.value[slot.value]=code;draft.value[slot.value]=id}
}
const slot=ref(0),target=ref(props.opponent),practice=ref(0)
const slots=['佩剑','道袍','玉佩']
const colors=['#946341','#557686','#48836a','#127a81','#525f97','#428044','#ad432f']
const ids=computed(()=>gear.map((_,i)=>i).filter(i=>i%3===slot.value))
if(props.drop>=0)inspectItem(props.drop,props.dropCode)
const missing=computed(()=>draft.value.filter(i=>i>=0&&!props.bag[i]).map(i=>gear[i]))
const changed=computed(()=>props.rank>=7&&form.value!==props.artifact.form||school.value!==props.relics.school||draft.value.some((id,i)=>id!==props.equip[i])||codes.value.some((c,i)=>c!==props.relics.saved[i])||guard.value!==props.guard)
const pending=computed(()=>props.rank>=7&&(props.artifact.active!==props.artifact.form||props.artifact.power!==props.artifact.level)||props.relics.fighting!==props.relics.school||props.wear.some((id,i)=>id!==props.equip[i])||props.relics.active.some((c,i)=>c!==props.relics.saved[i])||props.opening!==props.guard)
const trialRank=computed(()=>practice.value||props.rank)
const trial=computed(()=>spar(draft.value,guard.value,target.value,trialRank.value,props.risk,props.arts,props.profile,codes.value,school.value,form.value,props.artifact.level))
const base=computed(()=>spar(props.equip,props.guard,target.value,trialRank.value,props.risk,props.arts,props.profile,props.relics.saved,props.relics.school,props.artifact.form,props.artifact.level))
function summary(r:ReturnType<typeof spar>){
 return [r.won?'胜':'撤退',r.moves.length+' 回合',r.firstBurst?'第 '+r.firstBurst+' 回合':'未施展',r.hp+' / '+r.stats.max]
}
function reset(){form.value=props.artifact.form;school.value=props.relics.school;codes.value=[...props.relics.saved];inspect.value=-1;draft.value=[...props.equip];guard.value=props.guard}
</script>
<template>
<div class="quick">
 <button v-for="(part,i) in ['随身装备','行囊','试剑场']" @click="jump(i)">{{part}}</button>
</div>
<section class="forge">
 <article>
  <div class="likeness"><b>{{profile.name}}</b><span>{{ranks[rank]}}</span></div>
  <SoulForge v-if="rank>=7" :a="artifact" :form="form" :gold="gold" :ore="arts.ore" :preview="false" :save-status="saveStatus" @apply="emit('apply',equip,props.guard,relics.saved,relics.school,form)" @select="i=>form=i" @refine="level=>emit('edit',s=>refine(s,level))"/>
  <button v-if="rank>=7" @click="practice=0;target=5;jump(2)">试剑 · 熔岩巨像 →</button>
  <h2 ref="kit">随身装备</h2>
  <small>灵砂 {{sand}}　·　点选部位试配</small>
  <div class="slots">
   <button v-for="(id,i) in draft" :key="i" :aria-pressed="slot===i" @click="slot=i">
    <Relic :id="id<0?i:id" :class="{empty:id<0}"/>
    <small>{{slots[i]}}</small><b>{{gear[id]||'未装备'}}{{arts.forged[id]?' +'+arts.forged[id]:''}}</b>
   </button>
  </div>
  <p v-if="draft[slot]>=0">试配 · {{gear[draft[slot]]}} · {{describe(codes[slot])}}</p>
  <button class="item" :class="{selected:draft[slot]===i}" v-for="i in ids" :key="i" @click="inspectItem(i)">
   <b :style="{color:colors[i]}">{{gear[i]}}{{arts.forged[i]?' +'+arts.forged[i]:''}}</b><span>{{effects[i]}}</span><small>{{bag[i]?'× '+bag[i]:'仅试用'}}</small>
  </button>
  <Tempering :r="relics" :bag="bag" :id="draft[slot]>=0?draft[slot]:slot" :code="draft[slot]>=0?codes[slot]:-1"
   @edit="fn=>emit('edit',fn)" @select="c=>inspectItem(draft[slot]>=0?draft[slot]:slot,c)"/>
  <button @click="draft[slot]=-1;codes[slot]=0;inspect=-1">卸下{{slots[slot]}}</button>
  <h2>流派 · {{finishers[school]}}</h2>
  <button v-for="(name,i) in schools" :class="{on:i===school}" @click="school=i">{{name}}</button>
  <p>炼气中期起，蓄势六层后施放。{{['四倍攻击。','三倍攻击，敌人本回合无法反击。','两倍半攻击，护盾增加防御的两倍。','两倍半攻击，回复气血上限的 8%。','三倍攻击，灵根克制时五倍。'][school]}}</p>
  <p v-if="school===4">试剑目标属{{'金木水火土'[enemyRoots[target]]}}，{{counters(profile.root,target)?'灵根克制':'无克制'}}。</p>
  <h2>首领起手</h2>
  <button :class="{on:guard}" @click="guard=true">灵风护体</button>
  <button :class="{on:!guard}" @click="guard=false">直接进攻</button>
  <p>{{guard?'首回合增加 40 护盾，下一回合进攻。':'省去护体回合，尽早积攒飞剑。'}}</p>
  <button class="on" :disabled="!!missing.length||!changed" @click="emit('apply',draft,guard,codes,school,rank>=7?form:0)">应用到下场战斗</button>
  <button @click="reset">还原</button>
  <p role="status">{{missing.length?'尚缺 '+missing.join('、')+'，可继续试剑':changed?'方案尚未应用':saveStatus!=='已存档'?saveStatus:pending?'方案已保存，下次交战生效':'方案已生效'}}</p>
  <small>当前穿戴　{{wear.map((i,k)=>i<0?'空':gear[i]+' '+describe(relics.active[k])).join(' / ')}}</small>
 </article>
 <article>
  <h2 ref="pouch">行囊 · 持有 {{inventory.filter(Boolean).length}} 种</h2>
  <button v-for="(label,i) in ['全部','装备','材料','丹药']" :class="{on:i===category}" @click="category=i;inspect=-1">{{label}}</button>
  <div class="pouch">
   <template v-for="(label,i) in allNames">
    <button v-if="!category||category===(i<7?1:i<12?2:3)" :aria-pressed="inspect===i" @click="inspectItem(i)">
     <Relic :id="i" :class="{empty:!inventory[i]}"/>{{label}}<small>{{inventory[i]?'×'+inventory[i]:i<7?'仅试用':'未持有'}}</small>
    </button>
   </template>
  </div>
  <button v-if="inspect>=0&&inspect<7" class="back-kit" @click="jump(0)">返回试配 ↑</button>
  <p class="description" aria-live="polite">{{inspect<0?'点装备可试配，点材料或丹药查看用途。':allNames[inspect]+' · '+(inspect<7?effects[inspect]+(inventory[inspect]?' · 已试配':' · 仅试用'):details[inspect-7])}}</p>
  <h2 ref="trialPanel">试剑场</h2>
  <div class="selectors">
   <select aria-label="试剑目标" v-model="target"><option v-for="(e,i) in enemies" :value="i">{{e}}</option></select>
   <select aria-label="试剑境界" v-model="practice"><option :value="3">预演 · 炼气圆满</option><option v-if="rank<7" :value="7">预演 · 金丹初期</option><option :value="0">当前 · {{ranks[rank]}}</option></select>
  </div>
  <button v-if="rank<7&&practice!==7" @click="practice=7;target=5">预演金丹法宝 →</button>
  <SoulForge v-if="rank<7&&practice===7" :a="artifact" :form="form" :gold="gold" :ore="arts.ore" preview @select="i=>form=i"/>
  <template v-if="trialRank>=7">
   <p>{{['照夜剑提高每击伤害，搭配流光剑可更快积蓄剑势。','镇岳印抵消开场伤害，适合保留气血连续历练。','引星铃先蓄剑势，满 6 势后下次进攻施展绝技。四重可在首次进攻施展绝技。'][form]}}</p>
   <button v-if="draft[0]!==6" @click="inspectItem(6)">试配赤纹剑 · {{bag[6]?'已有':'仅试用'}}</button>
  </template>
  <p>双方满血，按 {{risk}}% 撤退线推演。试剑不耗时，也不发放奖励。</p>
  <table><caption>{{practice?'假设境界':'当前境界'}} · {{ranks[trialRank]}} {{missing.length?' · 含未持有装备':''}}</caption><thead><tr><th>对阵{{enemies[target]}}</th><th>已保存</th><th>试配</th></tr></thead>
   <tbody><tr v-if="trialRank>=7"><td>本命法宝</td><td>{{forms[artifact.form]}}</td><td>{{forms[form]}}</td></tr><tr v-for="(key,k) in ['结果','交战时长','首次绝技','剩余气血']">
    <td>{{key}}</td><td>{{summary(base)[k]}}</td><td>{{summary(trial)[k]}}</td>
   </tr></tbody>
  </table>
  <h2>出招推演</h2>
  <small>攻击 {{trial.stats.atk}}　防御 {{trial.stats.def}}　·　{{schools[school]}} · {{finishers[school]}}</small>
  <ol><li v-for="(m,i) in trial.moves" :key="i" :class="{burst:finishers.includes(m.move)}">
   <span>{{m.move}}</span>　伤害 {{m.hit}}　承伤 {{m.hurt}}<small v-if="m.effect"> · {{m.effect}}</small>
  </li></ol>
 </article>
</section>
</template>
<style scoped>
.slots,.selectors{display:flex;gap:6px;margin:12px 0}
.slots button{flex:1;padding:8px 0;margin:0;background:#f7f1df;color:#25453e}
.slots button[aria-pressed=true],.item.selected{background:#e3ebd8;border-color:#2e7667;box-shadow:inset 0 -3px #337369}
svg,.slots small{display:block;margin:auto;width:44px}
.item{display:grid;width:100%;grid-template-columns:auto 1fr auto;align-items:center;margin:5px 0;gap:5px}
.item:hover{color:#203d39!important;background:#e4e7cc!important}
select{font:inherit;color:inherit;background:#faf4e5;border:1px solid #b99e69;border-radius:4px;min-height:44px;flex:1;min-width:0}
select+select{flex:1.55}
table{width:100%;border-collapse:collapse;text-align:center}
td,th{border-bottom:1px solid #ccb994;padding:6px 0}
th,td:last-child{color:#175749;background:#38776512}
li{padding:4px 0;border-bottom:1px dashed #b8b59c}
li span{display:inline-block;width:4em}
.burst{color:#9f3a24;font-weight:bold}
@media(max-width:420px){.item,table,li{font-size:14px}}
.likeness{aspect-ratio:2.5;background:linear-gradient(90deg,#142d2c88,transparent 43%),var(--jade) center 1%/100% auto;display:flex;flex-direction:column;justify-content:end;color:white;padding:12px;text-shadow:0 1px 4px #193333}
.likeness b{font-size:22px}
.pouch{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:4px;margin-top:10px}
.pouch button{font-size:13px;background:#173739;color:#ffecc9;margin:0;padding:6px 1px;line-height:1.35}
.pouch button[aria-pressed=true]{background:#7a432c;outline:2px solid #cca055}
.pouch small{display:block;color:#f2d090}
.empty{opacity:.45;filter:grayscale(1)}
.description{color:#854731;min-height:2em}
.pouch .empty{opacity:.73;filter:grayscale(.42)}
.pouch button:has(.empty):not([aria-pressed=true]):not(:hover){background:#ede6d3;color:#655b4a}
.pouch button:has(.empty):not([aria-pressed=true]):not(:hover) small{color:#524028;font-size:14px}
caption{background:#214b44;color:#fff1cc;padding:7px}
.pouch button:has(.empty){background:#2d4844}
.pouch button[aria-pressed=true]:has(.empty){background:#79462e}
.quick,.back-kit{display:none}
@media(max-width:740px){
 .quick{display:flex;padding:6px 3%;gap:4px}
 .quick button{flex:1}
 .back-kit{display:block}
 .forge h2{scroll-margin-top:10px}
}
</style>
