<script setup lang="ts">
import {computed} from 'vue'
import {enemies,finishers,ranks,schools,type spar} from './engine'
import {forms} from './artifact'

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
<table class="spar">
 <caption>{{preview?'假设境界':'当前境界'}} · {{ranks[rank]}} · 对阵{{enemies[target]}}</caption>
 <thead><tr><th scope="col">方案</th><th scope="col">已保存</th><th scope="col">试配</th></tr></thead>
 <tbody>
  <tr v-if="rank>=7"><th scope="row">本命法宝</th><td>{{forms[baseForm]}}{{preview?'（默认）':''}}</td><td>{{forms[trialForm]}}</td></tr>
  <tr><th scope="row">结果</th><td v-for="(duel,i) in duels" :key="i">{{duel.won?'胜':'撤退'}} · {{duel.moves.length}} 回合</td></tr>
  <tr v-for="{name,empty,hits} in strikes" :key="name">
   <th scope="row">{{name}}</th>
   <td v-for="(strike,i) in hits" :key="i">
    <template v-if="strike">
     第 {{strike.round}} 回合<br>
     <b :class="{accent:i===1&&strike.damage!==hits[0]?.damage}">{{strike.damage}} 点</b>
    </template>
    <template v-else>{{empty}}</template>
   </td>
  </tr>
  <tr><th scope="row">剩余气血</th><td v-for="(duel,i) in duels" :key="i">{{duel.hp}} / {{duel.stats.max}}</td></tr>
 </tbody>
 <tbody>
  <tr><th scope="row">出招推演</th><td v-for="(duel,i) in duels" :key="i">
   {{schools[styles[i]]}}<br>{{finishers[styles[i]]}}<br>攻 {{duel.stats.atk}} 防 {{duel.stats.def}}
  </td></tr>
  <tr v-for="n in rounds" :key="n">
   <th scope="row">第 {{n}} 回合</th>
   <td v-for="(move,i) in [base.moves[n-1],trial.moves[n-1]]" :key="i">
    <template v-if="move">
     <div :class="{accent:finishers.includes(move.move)}">{{move.move}}</div>
     <span>伤害 {{move.hit}}</span>
     <span>承伤 {{move.hurt}}</span>
     <div v-if="move.effect">{{move.effect}}</div>
    </template>
    <template v-else>已结束</template>
   </td>
  </tr>
 </tbody>
</table>
</template>

<style scoped>
.spar{width:100%;table-layout:fixed;border-collapse:collapse;text-align:center;font-variant-numeric:tabular-nums}
caption{background:#214b44;color:#fff1cc;padding:7px}
td,th{border-bottom:1px solid #ccb994;padding:5px 0}
thead,td:last-child{color:#175749;background:#38776512}
tbody+tbody{border-top:2px solid #bd9b66}
tbody+tbody tr:first-child{background:#dce5d5}
td span{display:inline-block;white-space:nowrap;margin-inline:3px}
.accent{color:#90361f;font-weight:bold}
@media(max-width:420px){.spar{font-size:14px}}
</style>
