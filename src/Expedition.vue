<script setup lang="ts">
import {computed,useTemplateRef} from 'vue'
import {ready,planLabel,type State,type Strike} from './engine'
import {names} from './world'
import {guide} from './journey'
import JourneyScene from './JourneyScene.vue'
import InkIcon from './InkIcon.vue'
const props=defineProps<{
 s:State,strike?:Strike,revision:number,mini:boolean,ascent:string,
 motion:boolean,fps:number,objective:string,busy:boolean
}>()
const emit=defineEmits<{open:[name:string],hide:[],rise:[],retreat:[],retry:[]}>()
const quest=computed(()=>guide(props.s))
const step=computed(()=>props.s.profile.guide&&!ready(props.s)?quest.value.current:null)
const guest=computed(()=>names[props.s.visits.indexOf(1)])
const letters=computed(()=>props.s.visits.filter(v=>v===1).length+Number(props.s.spring.stage===1))
const reward=computed(()=>props.s.companions.active&&props.s.companions.active.end<=props.s.t)
const next=computed(()=>{
 const s=props.s
 if(step.value){
  if(step.value[3]==='洞府')return step.value[1]==='一炉丹香'&&(s.arts.grass>=2||s.arts.furnace)?['丹炉','去丹炉']:['洞府','去洞府']
  if(step.value[3]==='宗门')return ['宗门','去宗门']
  return ['修行','看计划']
 }
 if(s.foe>=6)return ['战报','看战报']
 if(s.rank>=7){
  if(s.rank===10)return ['天关','看行卷']
  if(!s.companions.done)return ['同行',reward.value?'领取报酬':'去同行']
  if(s.artifact.level<2)return ['法宝','去温养']
  return ['天关',ready(s)?'立愿结婴':'闯天关']
 }
 if(s.rank>=4&&(!s.sect.title||!s.sect.elixir||!s.sect.wins[0]||(!s.sect.wins[1]&&s.rank>=5)))return ['宗门','去宗门']
 return ['修行','看计划']
})
const riseButton=useTemplateRef('riseButton')
defineExpose({focusRise:()=>riseButton.value?.focus({preventScroll:true})})
</script>
<template>
<div class="stage">
 <JourneyScene :s="s" :strike="strike" :revision="revision" :mini="mini" :ascent="ascent"
  :motion="motion" :fps="fps" :post="guest" @report="emit('open','战报')" @read="emit('open','飞帖')" @retreat="emit('retreat')">
  <div class="shortcuts" v-if="!mini">
   <button @click="emit('open','见闻')"><i><InkIcon name="见闻"/></i>见闻</button>
   <button @click="emit('open','同行')"><i><InkIcon name="同行"/></i>同行<sup v-if="reward">领</sup></button>
   <button v-if="letters" @click="emit('open',s.spring.stage===1?'断泉':'飞帖')"><i><InkIcon name="飞帖"/></i>来帖<sup>{{letters}}</sup></button>
   <button v-if="s.rank>=7" @click="emit('open','天关')"><i><InkIcon name="天关"/></i>天关</button>
  </div>
 </JourneyScene>
 <aside v-if="!mini" class="mission" :class="{tutorial:step}">
  <div class="aim">
   <b><InkIcon :name="step?'问道':'目标'"/>{{step?step[1]:s.rank===10?'此生行卷':'修行目标'}}</b>
   <small v-if="step">问道 {{quest.done}} / {{quest.total}}</small>
   <small v-else>{{planLabel(s)}}</small>
   <button v-if="step" class="fold" @click="emit('hide')" :disabled="busy">收起</button>
  </div>
  <p>{{step?step[2]:objective}}</p>
  <button ref="riseButton" v-if="s.rank<7&&ready(s)" class="major" :disabled="busy" @click="emit('rise')">{{s.rank===3?'消耗 3 灵砂 · 筑基':'服用结金丹 · 突破'}}</button>
  <button v-else-if="s.fails>=2&&s.rank<4" class="major" :disabled="busy" @click="emit('retry')">重试</button>
  <button v-else class="major" @click="emit('open',next[0])">{{next[1]}}<InkIcon name="下页"/></button>
 </aside>
</div>
</template>
