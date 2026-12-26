<script setup lang="ts">
import {computed} from 'vue'
import {enemies,finishers,ranks,schools,type spar} from './engine'
import {forms} from './artifact'

import PanelPages from './PanelPages.vue'
const emit=defineEmits<{back:[]}>()
type Duel=ReturnType<typeof spar>
const props=defineProps<{
 base:Duel,trial:Duel,target:number,rank:number,preview:boolean,
 baseForm:number,trialForm:number,baseSchool:number,trialSchool:number
}>()

function hit(duel:Duel,round:number){
 return round?{round,damage:duel.moves[round-1].hit}:null
}
const duels=computed(()=>[props.base,props.trial])
const rounds=computed(()=>Math.max(props.base.moves.length,props.trial.moves.length))
const strikes=computed(()=>[
 // A defensive opening is a round, but not a hit.
 {name:'首击伤害',empty:'未出手',hits:duels.value.map(d=>hit(d,d.moves.findIndex(m=>m.hit>0)+1))},
 {name:'首次绝技',empty:'未施展',hits:duels.value.map(d=>hit(d,d.firstBurst))}
])
const styles=computed(()=>[props.baseSchool,props.trialSchool])
</script>

<template>
<div class="spar panel-layout" role="table" aria-label="试剑场">
 <div role="row" class="columns">
  <button @click="emit('back')">← 调整</button>
  <b role="columnheader">已保存</b><b role="columnheader">试配</b>
 </div>
 <PanelPages role="rowgroup">
  <div role="row" class="duel-title">{{preview?'假设境界':'当前境界'}} · {{ranks[rank]}} · 对阵{{enemies[target]}}</div>
  <div role="row" class="row" v-if="rank>=7"><b role="rowheader">本命法宝</b><div role="cell">{{forms[baseForm]}}{{preview?'（默认）':''}}</div><div role="cell">{{forms[trialForm]}}</div></div>
  <div role="row" class="row"><b role="rowheader">结果</b><div role="cell" v-for="(duel,i) in duels" :key="i" :class="duel.won?'won':'retreat'">{{duel.won?'胜':'撤退'}} · {{duel.moves.length}} 回合</div></div>
  <div role="row" class="row" v-for="{name,empty,hits} in strikes" :key="name">
   <b role="rowheader">{{name}}</b>
   <div role="cell" v-for="(strike,i) in hits" :key="i">
    <template v-if="strike">
     第 {{strike.round}} 回合<br>
     <b :class="{accent:i===1&&strike.damage!==hits[0]?.damage}">{{strike.damage}} 点</b>
    </template>
    <template v-else>{{empty}}</template>
   </div>
  </div>
  <div role="row" class="row"><b role="rowheader">剩余气血</b><div role="cell" v-for="(duel,i) in duels" :key="i">{{duel.hp}} / {{duel.stats.max}}</div></div>

  <div role="row" class="row"><b role="rowheader">出招推演</b><div role="cell" v-for="(duel,i) in duels" :key="i">
   {{schools[styles[i]]}}<br>{{finishers[styles[i]]}}<br>攻 {{duel.stats.atk}} 防 {{duel.stats.def}}
  </div></div>
  <div role="row" class="row" v-for="n in rounds" :key="n">
   <b role="rowheader">第 {{n}} 回合</b>
   <div role="cell" v-for="(move,i) in [base.moves[n-1],trial.moves[n-1]]" :key="i">
    <template v-if="move">
     <div :class="{accent:finishers.includes(move.move)}">{{move.move}}</div>
     <span>伤害 {{move.hit}}</span>
     <span>承伤 {{move.hurt}}</span>
     <div v-if="move.effect">{{move.effect}}</div>
    </template>
    <template v-else>已结束</template>
   </div>
  </div>
 </PanelPages>
</div>
</template>

<style scoped>
.spar{--row:0px;width:100%;text-align:center;font-size:14px}
.columns,.row{display:grid;grid-template-columns:27% 1fr 1fr;align-items:center}
.columns{background:linear-gradient(110deg,#103a39,#245952);border-radius:8px 8px 0 0;color:#fff0c9}
.columns button{margin:0;border-color:#ac9464;background:none;color:#fff0c9}
.duel-title{padding:6px;background:#edeadf;font:600 16px/1.5 var(--serif)}
.row{border-bottom:1px solid #dad9ca;padding:7px 0}
.row:nth-child(even){background:#ad93510a}
.row b[role=rowheader]{font-weight:500}
.row div[role=cell]:last-child{border-left:1px solid #d3dbcb;color:#135548}
.row span{display:inline-block;white-space:nowrap;margin-inline:3px}
.won,.retreat,.accent{font-weight:600}
.row .won{color:#0e6d54}
.spar .row .retreat,.accent{color:#963e29}
@media(max-width:360px),(max-height:400px){.spar{font-size:13px}.row{padding-block:3px}}
</style>
