<script setup lang="ts">
import {computed} from 'vue'
import {forms,effect,soulCost,chimeDamage,type Artifact} from './artifact'
import {duration} from './journey'
const props=defineProps<{a:Artifact,form:number,gold:number,ore:number,preview:boolean,saveStatus?:string}>()
const emit=defineEmits<{select:[form:number],apply:[],refine:[level:number]}>()
const cost=computed(()=>soulCost(props.a.level))
const ready=computed(()=>props.a.seconds>=cost.value.seconds&&props.gold>=cost.value.gold&&props.ore>=cost.value.ore)
function upgrade(){
 const {level}=props.a
 const {gold,ore}=cost.value
 if(!props.preview&&ready.value&&level<4&&confirm('消耗 '+gold+' 灵石、'+ore+' 玄铁，三形共同升至第 '+(level+1)+' 重？本场战斗不变。'))emit('refine',level)
}
</script>
<template>
<div class="soul">
 <h2>本命法宝 · 第 {{a.level}} 重</h2>
 <p v-if="preview">金丹预演 · 已保存方案以照夜剑试算。换形仅供试剑，结丹后可正式装备。</p>
 <p v-else>三形共用温养，免费换形，下场生效。</p>
 <div class="forms">
  <button v-for="(name,i) in forms" :aria-pressed="form===i" :key="name" @click="emit('select',i)">
   <svg aria-hidden="true" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">
    <g v-if="i===0"><path d="m14 23 14-18 7-1-1 7-18 15M7 19l14 14M14 26l-8 8M4 32l4 4M18 22 30 9"/><path stroke="#c08639" d="m9 6 1 4 4 1-4 1-1 4-1-4-4-1 4-1z"/></g>
    <g v-else-if="i===1"><path d="M5 26h30v7H5zM8 26v-6h24v6M14 19l-2-5 6-8h5l5 7-2 6M17 14l4-4 3 4-4 4z"/><path stroke="#c08639" d="M9 29h6m3 0h3m3 0h7"/></g>
    <g v-else><path d="M8 13Q19-2 32 13l-3 9 5 6H6l5-6zM19 7V3h3v4M17 28q3 13 6 0M11 22h18"/><path stroke="#c08639" d="m20 11 4 5-4 4-4-4z"/></g>
   </svg>
   {{name}}<small>{{effect(i,a.level)}}</small>
  </button>
 </div>
 <p v-if="form===2">铃鸣 · 每次绝技额外造成 {{chimeDamage(a.level)}} 点伤害。</p>
 <template v-if="!preview">
  <p>下场 · {{forms[a.form]}} {{a.level}} 重　<small>{{saveStatus}}</small></p>
  <button v-if="form!==a.form" class="on" @click="emit('apply')">仅换法宝 · {{forms[form]}}</button>
  <template v-if="a.level<4">
   <progress aria-label="法宝温养" :value="a.seconds" :max="cost.seconds"/>
   <p>{{a.seconds===cost.seconds?'温养已满，计时暂停':'还需温养 '+duration(cost.seconds-a.seconds)+' · 离线继续'}}</p>
   <p class="manual">{{a.seconds===cost.seconds?'请手动淬炼':'满后手动淬炼'}}，确认后才扣材料</p>
   <p>灵石 {{gold}} / {{cost.gold}}　玄铁 {{ore}} / {{cost.ore}}</p>
   <button :disabled="!ready" @click="upgrade">淬炼至第 {{a.level+1}} 重 · {{effect(form,a.level+1)}}{{form===2?'，绝技 +'+chimeDamage(a.level+1):''}}</button>
  </template>
  <p v-else>四重圆满 · 三形皆成</p>
 </template>
</div>
</template>
<style scoped>
.soul{background:linear-gradient(120deg,#fff9eb,#ebe3cb);border-block:1px solid #bd9b66;margin:12px 0;padding:9px}
.forms{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}
.forms button{padding:6px 1px;margin:0;font-size:15px;color:#21514c;background:#fffaf0}
.forms button[aria-pressed=true]{background:#17594f;color:#fff8db;box-shadow:inset 0 -3px #c99346}
.forms svg{display:block;margin:auto;width:38px}
.forms small{display:block;font-size:13px;color:inherit}
.soul p{margin:6px 0}
.soul .manual{font-size:16px;font-weight:bold;color:#81391e;background:#f6e5c5;border-left:3px solid #a84b29;padding:4px 7px}
.soul button:disabled{color:#605746;background:#ece5d5;opacity:1;border-style:dashed}
.soul progress{margin:10px 0 4px;width:100%}
.soul small:not(.forms small){color:#6c4825;font-size:14px}
</style>
