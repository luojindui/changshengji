<script setup lang="ts">
import {nextTick,onBeforeUnmount,onMounted,ref,useTemplateRef} from 'vue'
import InkIcon from './InkIcon.vue'

// Each slot child is a complete row of controls or a paragraph. The browser
// wraps them into columns so a button can never straddle two pages.
const frame=useTemplateRef('frame')
const flow=useTemplateRef('flow')
const page=ref(0),count=ref(1),columnWidth=ref(0)
let resizeFrame=0
let sizes:ResizeObserver,items:MutationObserver
function rows(){
 return Array.from(flow.value?.children??[]) as HTMLElement[]
}
function indexOf(item:HTMLElement){
 return Math.round(item.offsetLeft/(columnWidth.value||1))
}
function update(){
 const el=flow.value
 if(!el?.clientWidth||!el.clientHeight)return
 // WebKit rounds percentage translations at fractional widths. Keep the
 // measured column pitch, so rounding cannot accumulate across pages.
 columnWidth.value=el.getBoundingClientRect().width
 const children=rows().filter(item=>item.getClientRects().length)
 // Include the space occupied by the page controls when checking if we
 // still need them, e.g. after a rotation or an item was removed.
 const gap=parseFloat(getComputedStyle(el).rowGap)||0
 const total=children.reduce((h,item)=>{
  const overflow=Math.max(0,item.scrollHeight-item.clientHeight)
  return h+item.getBoundingClientRect().height+overflow+gap
 },-gap)
 const fits=total<=frame.value!.getBoundingClientRect().height
 const pages=fits?1:1+Math.max(0,...children.map(indexOf))
 const footerChanged=(count.value>1)!==(pages>1)
 count.value=pages
 if(footerChanged)nextTick(update)
 page.value=Math.min(page.value,pages-1)
 for(const child of children){
  const hidden=pages>1&&indexOf(child)!==page.value
  if(child.inert!==hidden)child.inert=hidden
 }
}
function observe(){
 sizes.disconnect()
 sizes.observe(flow.value!)
 for(const item of rows())sizes.observe(item)
 update()
}
function turn(n:number){
 page.value=Math.max(0,Math.min(count.value-1,n))
 update()
}
async function reveal(target?:HTMLElement|null){
 await nextTick()
 const item=rows().find(el=>target&&el.contains(target))
 if(item)turn(indexOf(item))
}
onMounted(()=>{
 // A page count change can resize the observed container via the footer.
 sizes=new ResizeObserver(()=>{
  if(!resizeFrame)resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;update()})
 })
 items=new MutationObserver(observe)
 items.observe(flow.value!,{childList:true})
 observe()
})
onBeforeUnmount(()=>{cancelAnimationFrame(resizeFrame);sizes?.disconnect();items?.disconnect()})
defineExpose({turn,reveal})
</script>
<template>
<div class="pages" ref="frame" @keydown.page-up.prevent="turn(page-1)" @keydown.page-down.prevent="turn(page+1)">
 <div class="leaf">
  <div ref="flow" class="flow" :style="{transform:'translateX(-'+page*columnWidth+'px)'}"><slot/></div>
 </div>
 <div v-if="count>1" class="pagination">
  <button aria-label="上一页" :disabled="!page" @click="turn(page-1)"><InkIcon name="上页"/>上一页</button>
  <select v-if="count>=4" :value="page" aria-label="跳到第几页" @change="turn(Number(($event.target as HTMLSelectElement).value))">
   <option v-for="n in count" :key="n" :value="n-1">{{n}} / {{count}}</option>
  </select>
  <span v-else aria-live="polite">{{page+1}} / {{count}}</span>
  <button aria-label="下一页" :disabled="page>=count-1" @click="turn(page+1)">下一页<InkIcon name="下页"/></button>
 </div>
</div>
</template>
<style scoped>
.pages{min-width:0;min-height:0;display:flex;flex-direction:column;flex:1;position:relative}
.leaf{overflow:clip;min-width:0;min-height:0;flex:1;position:relative;overflow-clip-margin:2px}
.flow{position:absolute;inset:0;display:flex;flex-flow:column wrap;align-content:flex-start;align-items:flex-start;row-gap:var(--row,12px)}
.flow>:deep(*){flex:none;width:100%;min-width:0;margin-block:0!important;max-height:100%;overflow:auto;overflow-wrap:anywhere}
.flow>:deep(button){margin-inline:0}
.flow>:deep([inert]){visibility:hidden}
.pagination{display:flex;align-items:center;justify-content:space-between;border-top:1px solid var(--line);margin-top:6px;color:var(--jade-deep);font-size:14px}
.pagination button{margin:0;display:flex;align-items:center;gap:2px;padding-inline:4px;border-color:transparent;background:transparent}
.pagination select{color:#654d30;padding:2px 6px;min-width:72px;max-width:32%;text-align:center;border:none;background:transparent}
.pagination span{font:600 14px/1.5 var(--serif);letter-spacing:.12em;color:#735634}
@media(max-height:540px){.pagination{margin-top:2px}.pagination button{padding-block:2px}}
</style>
