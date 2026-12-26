<script setup lang="ts">
import {computed} from 'vue'
import {date,stats,ranks,caps,type State} from './engine'
import InkIcon from './InkIcon.vue'
const props=defineProps<{s:State,mini:boolean,fullscreen:boolean,canFullscreen:boolean,status:string}>()
const emit=defineEmits<{toggle:[],open:[panel:string],full:[],person:[]}>()
const health=computed(()=>stats(props.s).max)
const light=computed(()=>(['晨','昼','暮','夜'] as const)[Math.floor(props.s.t/15)%4])
</script>
<template>
<header class="mast">
 <div class="meters">
  <button class="identity" @click="emit('person')" title="查看人物">
   <i class="portrait"/><span><b :class="{long:s.profile.name.length>5}">{{s.profile.name}}</b><em>{{ranks[s.rank]}}</em></span>
  </button>
  <div class="bars">
   <label>修为 <span>{{s.rank===10?'圆满':s.xp+' / '+caps[s.rank]}}</span><progress :value="s.rank===10?1:s.xp" :max="caps[s.rank]"/></label>
   <label>气血 <span>{{s.hp}} / {{health}}</span><progress :value="s.hp" :max="health"/></label>
  </div>
  <div class="gold"><InkIcon name="灵石"/>灵石 {{s.gold}}</div>
 </div>
 <div class="place">
  <b><InkIcon :name="light"/>{{s.action==='赶路'?'前往'+s.dest:s.loc}}</b>
  <span>{{date(s.t)}}<em> · {{light}}</em></span>
 </div>
 <div class="utilities">
  <template v-if="!mini">
   <button title="管理存档" aria-label="存档" @click="emit('open','存档')"><InkIcon name="存档"/><span>存档</span><sup v-if="status.includes('失败')">!</sup></button>
   <button title="游玩设置" aria-label="设置" @click="emit('open','设置')"><InkIcon name="设置"/><span>设置</span></button>
  </template>
  <button :title="mini?'展开操作':'隐藏操作'" :aria-label="mini?'展开':'迷你'" @click="emit('toggle')"><InkIcon :name="mini?'展开':'迷你'"/><span>{{mini?'展开':'迷你'}}</span></button>
  <button v-if="canFullscreen" :aria-label="fullscreen?'退出全屏':'全屏'" :title="fullscreen?'退出全屏':'全屏'" @click="emit('full')"><InkIcon :name="fullscreen?'还原':'全屏'"/><span>{{fullscreen?'退出':'全屏'}}</span></button>
 </div>
</header>
</template>
