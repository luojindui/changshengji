<script setup lang="ts">
import {computed,ref,watch} from 'vue'
import {outlook,date,ranks,caps,stats,enemies,type State,type Strike} from './engine'
import {zones} from './sect'
import InkIcon from './InkIcon.vue'
import Landscape from './Landscape.vue'
const props=defineProps<{s:State,strike?:Strike,revision:number,scene:boolean,mini:boolean,ascent:string,motion:boolean,fps:number,post?:string}>()
defineEmits<{retreat:[],read:[]}>()
const flying=ref(false)
let impactTimer=0
watch(()=>props.strike,hit=>{
 clearTimeout(impactTimer)
 flying.value=!!hit?.hit&&props.motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches
 if(flying.value)impactTimer=window.setTimeout(()=>flying.value=false,380)
})
const light=computed(()=>['晨','昼','暮','夜'][Math.floor(props.s.t/15)%4])
const blow=computed(()=>flying.value&&props.strike?.foe===props.s.foe?props.strike:undefined)
const health=computed(()=>stats(props.s).max)
</script>
<template>
<div class="vista caption" :class="{compact:!scene}">
 <div class="land" :data-light="light" :class="{calm:!motion}" v-if="scene">
  <Landscape :key="[revision,motion,fps].join()" :motion="motion" :fps="fps" :state="s" :strike="strike" :remote="zones.includes(s.loc)"/>
  <div v-if="ascent&&s.foe<0" class="ascend" role="status" :key="ascent">破境 · {{ascent}}</div>
  <div class="place" v-if="s.foe<0">
   <b><InkIcon name="位置"/>{{s.action==='赶路'?'前往'+s.dest:s.loc}}</b>
   <span>{{date(s.t)}} · {{light}}</span>
  </div>
 </div>
 <div class="meters">
  <div class="identity"><i class="portrait"/><div><b>{{s.profile.name}}</b><span>{{ranks[s.rank]}}</span></div></div>
  <label>修为 <span>{{s.rank===10?'圆满':s.xp+' / '+caps[s.rank]}}</span><progress :value="s.rank===10?1:s.xp" :max="caps[s.rank]"/></label>
  <label>气血 <span>{{s.hp}} / {{health}}</span><progress :value="s.hp" :max="health"/></label>
  <div class="gold"><InkIcon name="灵石"/>灵石 {{s.gold}}</div>
 </div>
 <div class="direction" v-if="scene">
  <div>
   <span class="opponent" v-if="s.foe>=0">{{s.loc}} · {{enemies[s.foe]}}　气血 {{s.life+(blow?.hit||0)}} · 蓄势 {{s.swords}}/6</span>
   <span><b><InkIcon name="行意"/>{{s.foe>=0?'交锋':'行意'}}</b>{{blow?'第 '+s.round+' 回合 · '+blow.move:outlook(s)}}</span>
  </div>
  <button v-if="s.foe>=0" @click="$emit('retreat')" title="放弃本场收益，回府疗伤后恢复计划">撤退回府</button>
  <button v-else-if="mini&&post" @click="$emit('read')">{{post}}来帖</button>
  <span v-else class="doing">{{s.action}} {{s.left?s.left+'s':''}}</span>
 </div>
</div>
</template>
