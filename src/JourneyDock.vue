<script setup lang="ts">
import {planLabel,type State} from './engine'
import InkIcon from './InkIcon.vue'
const props=defineProps<{s:State,active:string,status:string}>()
const emit=defineEmits<{open:[name:string]}>()
const tabs=['修行','洞府','人物','世界','宗门'] as const
function open(t:string){
 emit('open',props.active===t?'':t)
}
</script>
<template>
<div class="dock">
 <strong :data-chapter="s.rank>=7?'结婴':s.rank>=4?'仙途':'初章'">长生纪</strong>
 <nav aria-label="仙途">
  <button v-for="t in tabs" :key="t" :class="{chosen:active===t}" :aria-label="t" :aria-expanded="active===t" :aria-current="active===t?'page':undefined" @click="open(t)">
   <i><InkIcon :name="t"/></i>
   <span>{{t}}<small>{{t==='修行'?planLabel(s):t==='洞府'?'灵田丹炉':t==='人物'?'装备试剑':t==='世界'?'山河故人':'山门悬赏'}}</small></span>
   <sup v-if="t==='宗门'&&s.sect.letters.includes(1)">信</sup>
   <sup v-if="t==='洞府'&&s.arts.field&&s.arts.field<=s.t">熟</sup>
   <sup v-if="t==='世界'&&s.companions.active&&s.companions.active.end<=s.t">领</sup>
  </button>
 </nav>
 <div class="save-state">{{status}}</div>
</div>
</template>
