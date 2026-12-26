<script setup lang="ts">
const paths={
 历练:'M8 15 18 4l4-2-2 5L10 17M5 12l7 7M8 16l-5 5m0-2 2 2m9-10 5-6',
 洞府:'M2 12c4-1 7-4 10-9 3 5 6 8 10 9H2Zm4 1v7h12v-7m-8 7v-5h4v5m-11 1h18M2 10v2m20-2v2M12 2v3',
 人物:'M8 8a4 4 0 1 1 8 0c0 6-8 6-8 0ZM3 21c0-4 2-6 6-7l6 7m0-7c4 1 6 3 6 7M9 1.8h6m-2.8 16.1 3-3.6',
 世界:'M1 19 9 5l8 14H1M13 12l4-5 6 12h-6M6 11l3 2 3-2M19 3h.2M4 5h-2m3 0h.2',
 宗门:'M12 2v2M4 8c4 0 6-2 8-4 2 2 4 4 8 4H4Zm3 1v3m10-3v3M2 14l5-3h10l5 3H2Zm3 1v6m14-6v6M2 21h20M10 21v-4h4v4',
 存档:'M4 4h15a2 2 0 0 1 2 2v12H7a3 3 0 1 1 0-6V6a2 2 0 0 0-4 0v9m4 3a3 3 0 0 0 0-6m1 9h13M11 8h6m-6 4h4',
 设置:'M3 6h4m5 0h9M7 6a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M3 17h9m5 0h4m-9 0a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0',
 迷你:'M2 5a1 1 0 0 1 1-1h18a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1ZM12 12h7v5h-7ZM5 7l4 4m-4 0h4V7',
 展开:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
 行意:'M2 9h12c6 0 6-7 1-7-2 0-3 1-3 3M4 13h15c4 0 4-5 1-5M2 17h10c4 0 4 5 0 5-1 0-2-.5-2-2',
 问道:'M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14M5 9l4 .4M5 13l4 .5M15 9.4l4-.4m-4 4.5 4-.5',
 灵石:'M2 10l6-7h8l6 7-10 11L2 10Zm0 0h20M11 4l-4 6 5 11 5-11-4-6',
 谨慎:'M4 6l8-3 8 3v5q0 6-8 11-8-5-8-11ZM9 12l2 2 5-5',
 目标:'M12 2v5m0 10v5M2 12h5m10 0h5M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0m7 0 1-1 1 1-1 1Z',
 位置:'M5 10a7 7 0 0 1 14 0q0 5-7 12-7-7-7-12Zm4.5 0a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0',
}
defineProps<{name:keyof typeof paths}>()
</script>
<template>
<svg class="ink-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="paths[name]"/></svg>
</template>
<style scoped>
.ink-icon{width:1.3em;height:1.3em;flex:none;vertical-align:middle}
</style>
