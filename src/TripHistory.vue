<script setup lang="ts">
import {date,type State} from './engine'
import {missions,reward,outcome} from './companions'
import {names} from './world'
import {duration} from './journey'
defineProps<{history:State['companions']['history'],done:number}>()
const emit=defineEmits<{person:[id:number],log:[]}>()
</script>
<template>
<div class="trips">
 <h2>同行手记 · {{done}} 程</h2>
 <p v-if="!history.length">领取报酬后，可在这里回看同行者和故事的后续。</p>
 <small v-else-if="done>history.length">仅保留最近 {{history.length}} 程</small>
 <details v-for="(trip,i) in history" :key="trip.serial" :open="i===0">
  <summary>{{missions[trip.mission].title}} · {{names[trip.ally]||'独行'}} · 第 {{trip.serial}} 程</summary>
  <small>{{date(trip.end)}} · 用时 {{duration(trip.end-trip.start)}}{{trip.aid?' · 济世':''}}{{trip.trade?' · 兴业':''}}</small>
  <p>{{outcome(trip)}}</p>
  <p><b>已领取</b>　{{reward(trip)}}</p>
  <button v-if="trip.ally>=0" @click="emit('person',trip.ally)">{{names[trip.ally]}} · 交情 +{{trip.gained}} · 查看行迹 →</button>
 </details>
 <button @click="emit('log')">查看编年史 →</button>
</div>
</template>
<style scoped>
.trips{margin-top:20px}
.trips details{border-top:1px solid #c7ab7a;padding-bottom:5px}
.trips summary{color:#17534b;line-height:1.5;padding:10px 0;font-weight:bold}
.trips small{color:#664b30;font-size:14px}
.trips p{margin:6px 0}
.trips b{color:#843d24}
.trips button{margin:6px 0;scroll-margin-bottom:80px}
</style>
