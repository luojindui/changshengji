<script setup lang="ts">
import {computed,ref,watch,onBeforeUnmount} from 'vue'
import {outlook,enemies,type State,type Strike} from './engine'
import {zones} from './sect'
import InkIcon from './InkIcon.vue'
import Landscape from './Landscape.vue'
const props=defineProps<{s:State,strike?:Strike,revision:number,mini:boolean,ascent:string,motion:boolean,fps:number,post?:string}>()
const emit=defineEmits<{retreat:[],read:[],report:[]}>()
const flying=ref(false)
let impactTimer=0
watch(()=>props.strike,hit=>{
 clearTimeout(impactTimer)
 flying.value=!!hit?.hit&&props.motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches
 if(flying.value)impactTimer=window.setTimeout(()=>flying.value=false,380)
})
onBeforeUnmount(()=>clearTimeout(impactTimer))
const light=computed(()=>['晨','昼','暮','夜'][Math.floor(props.s.t/15)%4])
const blow=computed(()=>flying.value&&props.strike?.foe===props.s.foe?props.strike:undefined)
</script>
<template>
 <div class="land" :data-light="light" :class="{calm:!motion}">
  <Landscape :key="[revision,motion,fps].join()" :motion="motion" :fps="fps" :state="s" :strike="strike" :remote="zones.includes(s.loc)"/>
  <div v-if="ascent&&s.foe<0" class="ascend" role="status" :key="ascent">破境 · {{ascent}}</div>
  <slot/>
 </div>
 <div class="direction">
  <div class="action">
   <span class="opponent" v-if="s.foe>=0"><span>{{s.loc}} · {{enemies[s.foe]}}</span> <span>气血 {{s.life+(blow?.hit||0)}} · 蓄势 {{s.swords}}/6</span></span>
   <span v-else class="now"><InkIcon name="行意"/>{{s.action}} {{s.left?s.left+'s':''}}</span>
   <span class="course">{{blow?'第 '+s.round+' 回合 · '+blow.move:outlook(s)}}</span>
  </div>
  <button v-if="s.foe>=0" class="retreat" @click="emit('retreat')" title="放弃本场收益，回府疗伤后恢复计划">撤退回府</button>
  <button v-else-if="mini&&post" @click="emit('read')">{{post}}来帖</button>
  <button v-if="!mini" class="report-link" @click="emit('report')" aria-label="战报"><InkIcon name="战报"/>战报 <span>{{s.kills}} 胜</span></button>
 </div>
</template>
