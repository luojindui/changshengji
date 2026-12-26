<script setup lang="ts">
defineProps<{items:string[],mark?:number}>()
const selected=defineModel<number>({required:true})
</script>
<template>
<div class="page-tabs">
 <button v-for="(item,i) in items" :key="item" :class="{on:selected===i}" :aria-pressed="selected===i" @click="selected=i">{{item}}<sup v-if="mark===i">●</sup></button>
</div>
</template>
