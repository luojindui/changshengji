<script setup lang="ts">
defineProps<{id:number}>()
const hue=['#cd9359','#9cbfc3','#4cae92','#63c7d4','#8b9ed6','#72b581','#ee7149','#4bc6ad','#eabb55','#91aac5','#81bb57','#d46546','#db745b','#9688d6']
</script>
<template>
<svg aria-hidden="true" viewBox="0 0 40 40" stroke="#354847" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" :fill="hue[id]">
 <g v-if="id===0||id===3||id===6">
  <path v-if="id===6" d="M10 25Q14 20 15 13L18 16Q24 12 27 4L28 9L37 3Q36 17 24 20L27 21Q20 24 15 30Z"/>
  <path v-else d="M9 25 29 5 37 3 35 11 15 31Z"/>
  <path d="m14 26 18-18-14 18z" stroke="#fff6d5" fill="#fff6d5" stroke-width="1"/>
  <path v-if="id===3" d="m5 20 8-11 7-3zM20 34l10-11 4-1-3 6z" stroke="#22848c"/>
  <path d="m4 33 8-8 3 3-8 8z" fill="#245d5a"/>
  <path d="m5 21 6 1 7 7 1 6-3-3-8-8zM2 34l3-2 4 4-3 2z" fill="#e6b663"/>
  <circle cx="12" cy="28" r="2.8" fill="#f6cd7e"/>
 </g>
 <g v-else-if="id===1||id===4">
  <path d="m5 10 10-4h10l10 4 4 14-8 4-2-8 3 16H8l3-16-2 8-8-4z"/>
  <path d="M15 6h10l-5 9z" fill="#244c59"/>
  <path d="M15 5l6 8-2 3-7-9zM25 5l-9 13-2 18h3l2-17 9-12z" fill="#fff1cb" stroke-width=".9"/>
  <path d="M11 18h18v4H11z" fill="#466582"/>
  <path v-if="id===4" d="M22 31h5c2-4-1-5-3-3-1-2-3-2-3 0M3 20l6 3m22 0 6-3" fill="none" stroke="#fff0c8"/>
  <path d="m17 20 3-3 3 3-3 3z" fill="#ffce70"/>
 </g>
 <g v-else-if="id===2||id===5">
  <path d="M20 3v26l-5 8 5-2 5 2-5-8" stroke="#b04736" stroke-width="2" fill="#d26842"/>
  <circle cx="20" cy="17" r="12"/><circle cx="20" cy="17" r="5" fill="#fffbeb"/>
  <path d="M11 16q1-6 7-7m5 16q4-1 5-5" fill="none" stroke="#eaffdf" stroke-width="2.4"/>
  <path d="m16 6 4-4 4 4-4 4zM17 29h6v3h-6z" fill="#efbd68"/>
  <path v-if="id===5" d="M27 9q1-6 8-6 0 7-8 6zm1 1q6-3 9 2-6 3-9-2z" fill="#87bd55"/>
 </g>
 <g v-else-if="id<10">
  <path d="m3 22 4-10 7 3 7-12 9 6-1 8 8 1-6 14-16 4z"/>
  <path d="m7 13 8 22-1-19 7-12-1 30 9-16-3 14 10-13-8-1 1-8-9 3" stroke="#fff8d6" stroke-width="1.2" fill="none"/>
  <path d="m4 23 11 3 4 8 12-3-16 5z" fill="#0e474a" stroke="none" opacity=".32"/>
 </g>
 <g v-else-if="id<12">
  <path d="M14 37q6-5 7-22" stroke="#7a5f36" stroke-width="4" fill="none"/>
  <path v-if="id===10" d="M18 30Q4 28 2 13q14 3 16 17Zm2-10Q19 4 32 2q0 13-12 18Zm0 11q4-14 18-15-2 14-18 15Z"/>
  <g v-else>
   <path d="M3 19C3 9 17 3 28 5c9 2 12 10 7 15-7 7-13-10-18-1-5 8-14 8-14 0Z"/>
   <path d="M8 19q4-9 14-9t10 6" fill="none" stroke="#ffd673" stroke-width="2.5"/>
  </g>
 </g>
 <g v-else>
  <circle cx="20" cy="20" r="15"/>
  <path d="M6 19Q12 35 26 29q6-3 8-10-1 15-14 16Q6 34 6 19Z" stroke="none" fill="#583454" opacity=".5"/>
  <path d="M11 17q2-6 8-6" fill="none" stroke="#fff5ce" stroke-width="3.5"/>
  <path d="m24 12 2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#fff7d8" stroke="none"/>
 </g>
</svg>
</template>
<style scoped>
svg{display:block;width:36px;height:36px;margin:auto;filter:drop-shadow(0 2px 1px #4a351f25)}
</style>
