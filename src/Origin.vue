<script setup lang="ts">
import {ref,computed} from 'vue'
import {fresh,ranks,stats,type State} from './engine'
import {affinities,rootsInfo,talents,talentsInfo} from './journey'
import type {Slot} from './useJourney'
import './opening.css'

// 剑、山、莲，对应三种先天天赋。
const motifs=[
 'M16 2 19 9 17 22H15L13 9 16 2ZM8 19Q16 25 24 19M11 23H21M16 23V29M14 29H18M5 9V15M2 12H8M25 5V9M23 7H27',
 'M2 25 9 14 11 17 17 5 23 17 25 14 30 25M9 23 12 19M17 5 16 16 19 14 22 21M4 27H19M22 27H27M3 9H10M7 6H13',
 'M16 4Q8 15 16 22Q24 15 16 4ZM16 23Q5 21 5 10Q9 11 12 14M16 23Q27 21 27 10Q23 11 20 14M6 18 2 18Q6 26 16 25Q26 26 30 18L26 18M12 28H20'
]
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
<h2 class="volume-title">选择卷宗</h2>
<div class="volumes">
 <button v-for="(slot,i) in slots" :key="i" :class="{on:index===i}" :aria-pressed="index===i" :disabled="slot?.broken||active===i" @click="slot?emit('choose',i):index=i">
  <small>卷{{'一二三'[i]}} {{active===i?'· 当前':''}}</small>
  <b>{{slot?.name||'新仙途'}}</b>
  <small v-if="slot&&!slot.broken">{{ranks[slot.rank]}}</small>
 </button>
</div>
<form v-if="index>=0" @submit.prevent="create">
 <h2>落笔入世</h2>
 <label class="dao-name">道号<input v-model="name" required maxlength="10" placeholder="最多十字" autocomplete="off"></label>
 <div class="affinity">
  <b>{{affinities[root]}}灵根</b>
  <span>{{rootsInfo[root]}}</span>
  <button type="button" @click="root=(root+1+Math.floor(Math.random()*4))%5">
   <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 10a9 9 0 0 1 16-4l2 3m0-5v5h-5M21 14a9 9 0 0 1-16 4l-2-3m0 5v-5h5"/></svg>
   重掷
  </button>
 </div>
 <h2>先天天赋 <small>三选一</small></h2>
 <div class="talents">
  <button v-for="(t,i) in talents.slice(0,3)" :key="t" class="talent" type="button" :class="{on:talent===i}" :aria-pressed="talent===i" @click="talent=i">
   <svg aria-hidden="true" viewBox="0 0 32 32"><path :d="motifs[i]"/></svg>
   <b>{{t}}</b>
   <small>{{talentsInfo[i]}}</small>
  </button>
 </div>
 <small class="talent-note">剑心助战，不动减伤，道体适合回府打坐。三种天赋都可走完三章。</small>
 <div class="innate" aria-live="polite">
  <small>含所选加成</small>
  <span>气血 <b>{{preview.max}}</b></span>
  <span>攻击 <b>{{preview.atk}}</b></span>
  <span>防御 <b>{{preview.def}}</b></span>
  <small v-if="root===2||talent===2">打坐每 5 秒修为 +{{Number(root===2)+(talent===2?2:0)}}</small>
 </div>
 <button type="submit" class="on embark" :disabled="!name.trim()">卷{{'一二三'[index]}} · 踏入仙途 →</button>
</form>
<div class="volume-import">
 <button @click="emit('import')">导入存档</button>
 <small>进度保存在本浏览器，请定期导出。</small>
</div>
</template>
