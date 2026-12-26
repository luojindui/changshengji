<script setup lang="ts">
import {ref,computed} from 'vue'
import PanelPages from './PanelPages.vue'
import {date,type State} from './engine'
import {missions,reward,outcome} from './companions'
import {names} from './world'
import {duration} from './journey'
const props=defineProps<{history:State['companions']['history'],done:number}>()
const serial=ref(props.history[0]?.serial)
const trip=computed(()=>props.history.find(t=>t.serial===serial.value)??props.history[0])
const emit=defineEmits<{person:[id:number],log:[]}>()
</script>
<template>
<PanelPages class="trips">
 <h2>同行手记 · {{done}} 程</h2>
 <p v-if="!trip">领取报酬后，可在这里回看同行者和故事的后续。</p>
 <template v-else>
  <select v-model="serial" aria-label="查看往期同行">
   <option v-for="t in history" :value="t.serial" :key="t.serial">{{missions[t.mission].title}} · {{names[t.ally]||'独行'}} · 第 {{t.serial}} 程</option>
  </select>
  <small>{{date(trip.end)}} · 用时 {{duration(trip.end-trip.start)}}{{trip.aid?' · 济世':''}}{{trip.trade?' · 兴业':''}}</small>
  <p>{{outcome(trip)}}</p>
  <p><b>已领取</b>　{{reward(trip)}}</p>
  <button v-if="trip.ally>=0" @click="emit('person',trip.ally)">{{names[trip.ally]}} · 交情 +{{trip.gained}} · 查看行迹 →</button>
  <small v-if="done>history.length">仅保留最近 {{history.length}} 程</small>
 </template>
 <button @click="emit('log')">查看编年史 →</button>
</PanelPages>
</template>
<style scoped>
.trips select{padding:6px;width:100%}
.trips small{color:#664b30;font-size:14px}
.trips p{margin:6px 0}
.trips b{color:#843d24}
</style>
