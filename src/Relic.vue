<script setup lang="ts">
defineProps<{id:number}>()
const hue=['#b97e42','#9dc9d3','#5ac998','#74edff','#9dadf6','#77da65','#ff7b46','#6ff9db','#ffde77','#a9c4df','#87d552','#e77857','#ff937a','#b9a2ff']
</script>
<template>
<svg viewBox="0 0 24 24" aria-hidden="true" shape-rendering="crispEdges" stroke="#372e29" stroke-linejoin="round" :fill="hue[id]">
 <g v-if="id===0||id===3||id===6">
  <path v-if="id===6" d="M4 14 5 7 8 10 13 2 13 6 23 1 21 12 19 10 14 17 14 14 9 20Z"/>
  <path v-else-if="id===3" d="M6 15 23 1 9 18Z M3 11 12 4 8 10Z M13 17 21 10 17 17Z"/>
  <path v-else d="M6 15 19 2 21 4 8 17Z"/><path v-if="id===6" d="M8 15 14 9 14 12 20 5" fill="none" stroke-width="2" stroke="#fff5af"/><path v-else d="M8 15 20 4" stroke="#fffada"/>
  <path d="m3 12 3 1 5 5 1 3-4-2-4 4-3-3 4-4Z" fill="#e3b966"/>
 </g>
 <g v-else-if="id===1||id===4">
  <path d="M2 6 9 3l3 2 3-2 7 3 1 9-4 1-2-4 2 10H5l2-10-2 4-4-1Z"/>
  <path d="m8 4 5 6m3-6-7 10-1 7m-2-8h12" fill="none" stroke="#fff4ce" stroke-width="2"/>
 </g>
 <g v-else-if="id===2||id===5">
  <path d="M12 1v21m-3 0 3-6 3 6" stroke="#ef7642" stroke-width="2"/>
  <circle cx="12" cy="10" r="7"/><circle cx="12" cy="10" r="3" fill="#193939"/>
  <path d="M7 9 10 5h4" fill="none" stroke="#ffffcf"/>
 </g>
 <g v-else-if="id<10">
  <path d="M2 15 5 8l4 2 4-8 6 4-1 6 4 1-3 7-9 2Z"/>
  <path d="m5 9 5 11 4-16 1 15 4-6" fill="none" stroke="#fff7da"/>
 </g>
 <g v-else-if="id<12">
  <path d="M10 22 12 9 16 4" stroke="#f2c77c" stroke-width="2"/>
  <path v-if="id===10" d="M11 15 4 12 2 6l7 3 2 4 3-10 6-2-2 7-5 4 8-2-3 6-7 2Z"/>
  <path v-else d="M3 8 7 4l9-2 5 3 1 5-8 2-1-4-4 6-6-1Z"/>
 </g>
 <g v-else><circle cx="12" cy="12" r="9"/><path d="M6 11 9 6h4" fill="none" stroke="#fff5ce" stroke-width="2"/></g>
</svg>
</template>
<style scoped>svg{width:36px;height:36px;display:block;margin:auto;filter:drop-shadow(0 2px 1px #271c1255)}</style>
