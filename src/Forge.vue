<script setup lang="ts">
import {computed,ref} from 'vue'
import {gear,effects,enemies,ranks,spar} from './engine'
import type {Arts} from './arts'
import type {Profile} from './journey'
const props=defineProps<{
 profile:Profile,equip:number[],wear:number[],bag:number[],guard:boolean,opening:boolean,
 risk:number,rank:number,sand:number,arts:Arts
}>()
const emit=defineEmits<{apply:[items:number[],guard:boolean]}>()
const draft=ref([...props.equip]),guard=ref(props.guard)
const slot=ref(0),target=ref(3),practice=ref(true)
const slots=['佩剑','道袍','玉佩']
const colors=['#946341','#557686','#48836a','#127a81','#525f97','#428044','#ad432f']
const ids=computed(()=>gear.map((_,i)=>i).filter(i=>i%3===slot.value))
const missing=computed(()=>draft.value.filter(i=>i>=0&&!props.bag[i]).map(i=>gear[i]))
const changed=computed(()=>draft.value.some((id,i)=>id!==props.equip[i])||guard.value!==props.guard)
const pending=computed(()=>props.wear.some((id,i)=>id!==props.equip[i])||props.opening!==props.guard)
const trialRank=computed(()=>practice.value?3:props.rank)
const trial=computed(()=>spar(draft.value,guard.value,target.value,trialRank.value,props.risk,props.arts,props.profile))
const base=computed(()=>spar(props.equip,props.guard,target.value,trialRank.value,props.risk,props.arts,props.profile))
function summary(r:ReturnType<typeof spar>){
 return [r.won?'胜':'撤退',r.moves.length+' 回合',r.firstBurst?'第 '+r.firstBurst+' 回合':'未施展',r.hp+' / '+r.stats.max]
}
function reset(){draft.value=[...props.equip];guard.value=props.guard}
</script>
<template>
<section class="forge">
 <article>
  <h2>行囊 · {{ranks[rank]}}</h2>
  <small>灵砂 {{sand}}　·　点选部位试配</small>
  <div class="slots">
   <button v-for="(id,i) in draft" :key="i" :aria-pressed="slot===i" @click="slot=i">
    <svg viewBox="0 0 48 48" :style="{color:colors[id]||'#9a9282'}" fill="currentColor" stroke="#443928" stroke-width="1.3" aria-hidden="true">
     <g v-if="i===0"><path d="M14 29 36 5 44 4 43 12 19 34Z"/><path d="M15 30 41 7 18 33" fill="#fff4ce" stroke="none"/><path fill="#d5a34e" d="M8 26 14 27 23 36 23 40 17 36 9 44 5 40 13 32Z"/></g>
     <g v-if="i===1"><path d="M17 6 5 11 1 28 10 32 15 21 9 42 39 42 33 21 38 32 47 28 43 11 31 6 24 10Z"/><path d="m16 8 10 11m6-11L18 24l-5 16m3-16h16" stroke="#ffe2a4" stroke-width="3" fill="none"/></g>
     <g v-else-if="i===2"><path d="M24 6V1m0 28v13m-3-7-2 10m8-10 2 10" stroke="#ad442f" stroke-width="3"/><circle cx="24" cy="19" r="13"/><circle cx="24" cy="19" r="5" fill="#fff3d5"/><path d="M15 18Q16 10 24 10" fill="none" stroke="#fff8d2" stroke-width="2"/></g>
    </svg>
    <small>{{slots[i]}}</small><b>{{gear[id]||'未装备'}}{{arts.forged[id]?' +'+arts.forged[id]:''}}</b>
   </button>
  </div>
  <button class="item" :class="{selected:draft[slot]===i}" v-for="i in ids" :key="i" @click="draft[slot]=i">
   <b :style="{color:colors[i]}">{{gear[i]}}{{arts.forged[i]?' +'+arts.forged[i]:''}}</b><span>{{effects[i]}}</span><small>{{bag[i]?'× '+bag[i]:'仅试用'}}</small>
  </button>
  <button @click="draft[slot]=-1">卸下{{slots[slot]}}</button>
  <h2>首领起手</h2>
  <button :class="{on:guard}" @click="guard=true">灵风护体</button>
  <button :class="{on:!guard}" @click="guard=false">直接进攻</button>
  <p>{{guard?'首回合增加 40 护盾，下一回合进攻。':'省去护体回合，尽早积攒飞剑。'}}</p>
  <button class="on" :disabled="!!missing.length||!changed" @click="emit('apply',draft,guard)">应用到下场战斗</button>
  <button @click="reset">还原</button>
  <p role="status">{{missing.length?'尚缺 '+missing.join('、')+'，可继续试剑':changed?'方案尚未应用':pending?'方案已保存，下次交战生效':'方案已生效'}}</p>
  <small>当前穿戴　{{wear.map(i=>gear[i]||'空').join(' / ')}}</small>
 </article>
 <article>
  <h2>试剑场</h2>
  <div class="selectors">
   <select aria-label="试剑目标" v-model="target"><option v-for="(e,i) in enemies" :value="i">{{e}}</option></select>
   <select aria-label="试剑境界" v-model="practice"><option :value="true">预演 · 炼气圆满</option><option :value="false">当前 · {{ranks[rank]}}</option></select>
  </div>
  <p>双方满血，按 {{risk}}% 撤退线推演。试剑不耗时，也不发放奖励。</p>
  <table><thead><tr><th>对阵{{enemies[target]}}</th><th>已保存</th><th>试配</th></tr></thead>
   <tbody><tr v-for="(key,k) in ['结果','交战时长','首次归宗','剩余气血']">
    <td>{{key}}</td><td>{{summary(base)[k]}}</td><td>{{summary(trial)[k]}}</td>
   </tr></tbody>
  </table>
  <h2>出招推演</h2>
  <small>攻击 {{trial.stats.atk}}　防御 {{trial.stats.def}}　·　炼气中期起，六剑归宗</small>
  <ol><li v-for="(m,i) in trial.moves" :key="i" :class="{burst:m.move==='万剑归宗'}">
   <span>{{m.move}}</span>　伤害 {{m.hit}}　承伤 {{m.hurt}}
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
</style>
