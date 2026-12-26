<script setup lang="ts">
import InkIcon from './InkIcon.vue'
const tabs=['历练','洞府','人物','世界','宗门'] as const
defineProps<{tab:string,mini:boolean,chapter:string,post:boolean,letter:boolean,action:string}>()
defineEmits<{navigate:[tab:string],open:[panel:string],toggle:[]}>()
</script>
<template>
<header class="mast">
 <div class="ribbon">
  <div class="mark">
  <strong :data-chapter="chapter">
   <svg viewBox="0 0 56 50" aria-hidden="true">
    <path fill="#b45133" d="M36 19a7 7 0 1 1 14 0 7 7 0 1 1-14 0"/>
    <path fill="currentColor" d="M0 40q9-5 17-23l2 6L30 3l6 14-5-6-6 30 1-16-9 16 2-10-9 10Zm28 2 5-23 8 14 3-5 11 11-8-3 2 5-12-8 2 9Z"/>
    <path stroke="#a4763a" fill="none" d="M6 45h42m-33 3h20M7 14q5 1 6 4 1-4 5-7m-4-4q3 1 4 3 1-3 3-4"/>
   </svg>长生纪
  </strong>
  <span v-if="!mini&&tab!=='历练'" class="activity"><InkIcon name="行意"/><b>{{action}}</b></span>
  </div>
  <nav v-if="!mini" aria-label="仙途">
   <button v-for="t in tabs" :key="t" :class="{on:t===tab}" :aria-current="t===tab?'page':undefined" @click="$emit('navigate',t)">
    <InkIcon :name="t"/>{{t}}<sup v-if="t==='历练'&&post">帖</sup><sup v-if="t==='宗门'&&letter">信</sup>
   </button>
  </nav>
  <div class="utilities">
   <template v-if="!mini">
    <button v-for="item in (['存档','设置'] as const)" :key="item" @click="$emit('open',item)"><InkIcon :name="item"/>{{item}}</button>
   </template>
   <button @click="$emit('toggle')"><InkIcon :name="mini?'展开':'迷你'"/>{{mini?'展开':'迷你'}}</button>
  </div>
 </div>
</header>
</template>
