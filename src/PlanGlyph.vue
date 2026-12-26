<script setup lang="ts">
defineProps<{index:number}>()
</script>
<template>
<svg viewBox="0 0 80 52" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6">
 <circle cx="40" cy="27" r="21" fill="currentColor" fill-opacity=".07" stroke-width=".8" stroke-dasharray="70 7 42 13" opacity=".65"/>
 <g v-if="index===0">
  <circle cx="48" cy="16" r="5" fill="currentColor" stroke="none"/>
  <path d="M9 39h61M16 39l12-16 3 4 7-15 10 18 6-7 10 16M23 39l8-12m-1 12 8-27 3 15 2-5m-8 8 6-3 7 12M38 39l10-9 5 9m5-9-5 2m-43-3h9m-5-4h7m38-5h12m-10 3h5M25 43h26m3 0h5"/>
 </g>
 <g v-else-if="index===1">
  <path d="M40 43c-9-7-11-15 0-30 10 13 10 22 0 30Zm0 0c-12-3-17-10-17-23q7 3 10 9m7 14c12-3 17-10 17-23q-7 3-10 9M40 43c-13 0-20-2-26-13q6 0 12 3m14 10c13 0 20-2 26-13q-6 0-12 3M40 43V29M12 39h6m44 0h6M40 4v4M28 10l2 3m22-3-2 3"/>
 </g>
 <g v-else>
  <path d="m31 36 19-24 11-6-5 11-21 22M25 29l16 15m-9-8-10 10-2-2 10-10M37 31l17-18M24 44l-2 5m-2-4-5 1M15 24c-7 6 0 11 10 11m15 1c17 0 31-7 26-14m-45 6c-7-3-2-9 7-10m0-9v8m-4-4h8m25 25v7m-3-4h6"/>
 </g>
</svg>
</template>
