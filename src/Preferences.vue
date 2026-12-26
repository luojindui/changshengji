<script setup lang="ts">
import PanelPages from './PanelPages.vue'
const config=defineModel<{interval:number,fps:number,motion:boolean}>({required:true})
defineProps<{guide:boolean,done:number,total:number,locked:boolean,canFullscreen:boolean,hasSummary:boolean}>()
const emit=defineEmits<{fullscreen:[],review:[],guide:[]}>()
</script>
<template>
<PanelPages>
 <div>
  <label>定时存档<select v-model="config.interval"><option v-for="n in [0,15,30,60]" :value="n">{{n?n+' 秒':'关闭'}}</option></select></label>
  <small>重要操作、切档及切到后台时仍会保存。</small>
 </div>
 <label>场景帧率<select v-model="config.fps"><option v-for="n in [15,30,60]" :value="n">{{n}} FPS</option></select></label>
 <label>历练动画<input type="checkbox" v-model="config.motion"></label>
 <label>问道引导 · {{done}} / {{total}}<input type="checkbox" :checked="guide" :disabled="locked" @change="emit('guide')"></label>
 <div class="line-buttons" v-if="canFullscreen||hasSummary">
  <button v-if="canFullscreen" @click="emit('fullscreen')">切换全屏</button>
  <button v-if="hasSummary" @click="emit('review')">回看归来结算</button>
 </div>
</PanelPages>
</template>
