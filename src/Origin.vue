<script setup lang="ts">
import {ref,computed} from 'vue'
import {fresh,ranks,stats,type State} from './engine'
import {affinities,rootsInfo,talents,talentsInfo} from './journey'
import type {Slot} from './useJourney'
const props=defineProps<{slots:Slot[],active:number}>()
const emit=defineEmits<{choose:[index:number,state?:State],import:[]}>()
const index=ref(props.slots.indexOf(null)),name=ref('洛尘'),root=ref(Math.floor(Math.random()*5)),talent=ref(0)
const preview=computed(()=>{
 return stats(fresh(1,{name:name.value,root:root.value,talent:talent.value,guide:true}))
})
function create(){
 if(!name.value.trim()||index.value<0||props.slots[index.value])return
 emit('choose',index.value,fresh(Date.now(),{name:name.value.trim(),root:root.value,talent:talent.value,guide:true}))
}
</script>
<template>
<div class="volumes">
 <button v-for="(slot,i) in slots" :class="{on:index===i}" :disabled="slot?.broken||active===i" @click="slot?emit('choose',i):index=i">
  <small>卷{{'一二三'[i]}} {{active===i?'· 当前':''}}</small>
  <b>{{slot?.name||'新仙途'}}</b>
  <small v-if="slot&&!slot.broken">{{ranks[slot.rank]}}</small>
 </button>
</div>
<form v-if="index>=0" @submit.prevent="create">
 <h2>落笔入世</h2>
 <label>道号<input v-model="name" required maxlength="10" placeholder="最多十字"></label>
 <label><span><b>{{affinities[root]}}灵根</b>　{{rootsInfo[root]}}</span><button type="button" @click="root=(root+1+Math.floor(Math.random()*4))%5">重掷</button></label>
 <h2>先天天赋 · 三选一</h2>
 <button v-for="(t,i) in talents.slice(0,3)" class="talent" type="button" :class="{on:talent===i}" :aria-pressed="talent===i" @click="talent=i">{{t}}<small>{{talentsInfo[i]}}</small></button>
 <small>剑心助战，不动减伤，道体适合回府打坐。三种天赋都可走完三章。</small>
 <div class="innate">含所选加成 · 气血 {{preview.max}}　攻击 {{preview.atk}}　防御 {{preview.def}}<small v-if="root===2||talent===2"> · 打坐每 5 秒修为 +{{Number(root===2)+(talent===2?2:0)}}</small></div>
 <button type="submit" class="on embark" :disabled="!name.trim()">卷{{'一二三'[index]}} · 踏入仙途 →</button>
</form>
<button @click="emit('import')">导入存档</button> <small>进度保存在本浏览器，请定期导出。</small>
</template>
