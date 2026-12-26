<script setup lang="ts">
import PanelPages from './PanelPages.vue'
import {computed,ref,watch,useTemplateRef} from 'vue'
import {gear,type State} from './engine'
import {variants,describe,count,grade,key,grades,lockStack,salvage,recast,type Relics} from './relics'
const props=defineProps<{r:Relics,bag:number[],id:number,code:number}>()
const emit=defineEmits<{edit:[fn:(s:State)=>void],select:[code:number]}>()
const choices=computed(()=>variants(props.r,props.bag,props.id))
const quantity=(code:number)=>count(props.r,props.bag,props.id,code)
const locked=(code:number)=>props.r.locks.includes(key(props.id,code))
const message=ref('')
const pages=useTemplateRef('pages')
const receipt=useTemplateRef('receipt')
watch(message,()=>pages.value?.reveal(receipt.value),{flush:'post'})
const expanded=ref(false)
const visible=computed(()=>expanded.value?choices.value:choices.value.filter((c,i)=>i<3||c===props.code))
watch(()=>props.id,()=>{message.value='';expanded.value=false})
function setLimit(event:Event){
 const limit=Number((event.target as HTMLSelectElement).value)
 emit('edit',s=>s.relics.limit=limit)
}
function split(code:number){
 const id=props.id,n=quantity(code)-1
 if(!confirm('分解 '+gear[id]+' · '+describe(code)+' × '+n+'，保留 1 件。获得 '+n*(grade(code)+1)+' 器尘，无法撤销。'))return
 emit('edit',s=>{if(salvage(s,id,code,n))message.value='已分解 '+n+' 件，保留最后一件。'})
}
function create(){
 const id=props.id
 if(!confirm('消耗 30 器尘，再铸一件玄品以上的'+gear[id]+'？原装备保留。'))return
 emit('edit',s=>{
  const code=recast(s,id)
  if(code!==undefined){
   message.value='新铸 '+gear[id]+' · '+describe(code)+'，已加入试配。'
   emit('select',code)
  }
 })
}
</script>
<template>
<PanelPages ref="pages" class="tempering" :key="id">
 <h2>鉴器 · {{gear[id]}}　<small>器尘 {{r.dust}}</small></h2>
 <small>点词条试配。同名、同品质、同词条合并计数。玄品以上自动保护。</small>
 <div v-for="c in visible" :key="c" class="stack">
  <button :class="{on:c===code}" :aria-pressed="c===code" @click="emit('select',c)">
   <i :class="'q'+grade(c)"/> {{describe(c)}} ×{{quantity(c)}}
  </button>
  <small v-if="grade(c)>=3">珍品保护</small>
  <template v-else>
   <button @click="emit('edit',s=>lockStack(s,id,c))">{{locked(c)?'解锁':'锁定'}}</button>
   <button v-if="!locked(c)&&quantity(c)>1" @click="split(c)">分解 ×{{quantity(c)-1}}</button>
  </template>
 </div>
 <button v-if="choices.length>3" :aria-expanded="expanded" @click="expanded=!expanded">{{expanded?'收起词条':'查看全部 '+choices.length+' 组词条'}}</button>
 <p v-if="!choices.length">尚未获得，可用凡品试剑。</p>
 <label>自动分解
  <select :value="r.limit" @change="setLimit">
   <option value="-1">关闭</option>
   <option v-for="(g,i) in grades.slice(0,3)" :value="i">{{g}}{{i?'及以下':''}}重复件</option>
  </select>
 </label>
 <small>对所有装备生效，只分解新掉落的未锁重复件，每组留一件。凡、良、灵品分别得 1、2、3 器尘。</small>
 <button :disabled="!choices.length||r.dust<30" @click="create">再铸{{gear[id]}} · 30 器尘</button>
 <small>消耗器尘增铸一件同名玄品以上装备，保留原件。</small>
 <p v-if="message" ref="receipt" class="note" aria-live="polite">{{message}}</p>
</PanelPages>
</template>
<style scoped>
.tempering{--row:8px}
.tempering small{display:block;margin:5px 0}
.tempering h2 small{margin-left:auto;letter-spacing:0;color:#8a5628;font:500 14px/1.5 sans-serif}
.tempering h2:after{display:none}
.tempering label{justify-content:space-between;border-top:1px dashed #d7d5c8;padding-top:10px}

.stack,.tempering label{display:flex;gap:4px;align-items:center;flex-wrap:wrap;margin:10px 0}
.stack button{font-size:14px;margin:0;padding:5px 8px}
.stack button:first-child{flex:1;text-align:left;min-width:135px}
.stack i{display:inline-block;width:10px;height:10px;transform:rotate(45deg);background:#b5ac99;border:1px solid #fff6d8}
.stack .q1{background:#48a374}.stack .q2{background:#3173b8}.stack .q3{background:#9865bf}.stack .q4{background:#dd823a}.stack .q5{background:#c23e38}.stack .q6{background:#f0c138}
select{min-height:44px;max-width:100%;font:inherit;color:#16443d;background:#fffaee;padding:5px;border:1px solid #b9c4b6;border-radius:7px}
</style>
