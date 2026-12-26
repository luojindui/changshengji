<script setup lang="ts">
import {computed,watch,ref,nextTick,onMounted,onBeforeUnmount,useTemplateRef} from 'vue'
import {retreat,ranks,rise,ready,applyKit,gift} from './engine'
import Ascent from './Ascent.vue'
import {challenge} from './ascent'
import World from './World.vue'
import Court from './Court.vue'
import Sect from './Sect.vue'
import {depart,claim} from './companions'
import {choose,redeem as claimRenown} from './annals'
import {reconcile} from './karma'
import {support} from './encounters'
import {offer} from './world'
import InkIcon from './InkIcon.vue'
import JourneyHeader from './JourneyHeader.vue'
import JourneyDock from './JourneyDock.vue'
import Expedition from './Expedition.vue'
import Forge from './Forge.vue'
import Origin from './Origin.vue'
import PlanPanel from './PlanPanel.vue'
import NewsPanel from './NewsPanel.vue'
import ReturnReport from './ReturnReport.vue'
import Preferences from './Preferences.vue'
import {useJourney} from './useJourney'
import {guide} from './journey'
import {nextGoal} from './nextGoal'

const {game,strike,summary,slots,active,revision,owner,busy,panel,message,status,config,save,edit,select,download,upload}=useJourney()
const file=useTemplateRef('file'),scene=useTemplateRef('scene')
const sheetTitle=useTemplateRef('sheetTitle'),systemTitle=useTemplateRef('systemTitle')
const mini=ref(false),entry=ref(''),worldStart=ref(-1),viewId=ref(0)
const selectedDrop=ref(-1),selectedCode=ref(0)
const quest=computed(()=>guide(game.value))
const objective=computed(()=>nextGoal(game.value))
const group:Record<string,string>={
 丹炉:'洞府',法宝:'人物',飞书:'宗门',山中:'世界',纪事:'世界',恩怨:'世界',同行:'世界',
 战报:'见闻',断泉:'见闻',飞帖:'见闻'
}
const titles:Record<string,string>={修行:'修行计划',见闻:'仙界见闻',天关:'第三章 · 山河渡劫'}
const tab=computed(()=>group[entry.value]||entry.value)
const title=computed(()=>titles[tab.value]||tab.value)
const locked=computed(()=>busy.value||!owner.value)
const smallScreen=matchMedia('(max-height:760px),(max-width:820px)')
const compact=ref(smallScreen.matches)
function syncSize(){compact.value=smallScreen.matches}
const isFull=ref(!!document.fullscreenElement)
const canFull=!!document.fullscreenEnabled
function syncFull(){isFull.value=!!document.fullscreenElement}
async function fullscreen(){
 try{
  if(document.fullscreenElement)await document.exitFullscreen()
  else await document.documentElement.requestFullscreen()
 }catch{message.value='此浏览器暂不支持全屏'}
}
function close(){
 if(active.value>=0&&!busy.value)panel.value=''
}
function dismiss(){
 if(panel.value)close()
 else if(entry.value)entry.value=''
 else mini.value=false
}
function keyboard(event:KeyboardEvent){
 if(event.key==='Escape'&&!event.defaultPrevented)dismiss()
}
onMounted(()=>{
 smallScreen.addEventListener('change',syncSize)
 document.addEventListener('fullscreenchange',syncFull)
 document.addEventListener('keydown',keyboard)
})
onBeforeUnmount(()=>{
 smallScreen.removeEventListener('change',syncSize)
 document.removeEventListener('fullscreenchange',syncFull)
 document.removeEventListener('keydown',keyboard)
})
let prior:HTMLElement|null=null
let priorSystem:HTMLElement|null=null
watch(panel,async(next,prev)=>{
 if(next&&!prev)priorSystem=document.activeElement as HTMLElement
 await nextTick()
 if(next)systemTitle.value?.focus({preventScroll:true})
 else if(document.activeElement===document.body)priorSystem?.focus({preventScroll:true})
})
watch(entry,async(next,prev)=>{
 if(next&&!prev)prior=document.activeElement as HTMLElement
 await nextTick()
 if(next){
  const first=sheetTitle.value?.closest('.sheet')?.querySelector<HTMLElement>('[data-guide-action]:enabled')
  const focus=first&&!first.closest('[inert]')?first:sheetTitle.value
  focus?.focus({preventScroll:true})
 }
 else if(document.activeElement===document.body)prior?.focus({preventScroll:true})
})
function show(name:string,start=-1,drop=-1,code=0){
 if(panel.value&&busy.value)return
 close()
 mini.value=false
 worldStart.value=start
 selectedDrop.value=drop
 selectedCode.value=code
 entry.value=name
 viewId.value++
}
function visit(id:number){show('世界',id)}
function toggleMini(){entry.value='';mini.value=!mini.value}
function fight(i:number,ally:number){
 edit(s=>{if(challenge(s,i,ally))entry.value=''})
}
async function locateRise(){
 if(!ready(game.value)||busy.value)return
 if(game.value.rank===9){show('天关');return}
 show('')
 await nextTick()
 scene.value?.focusRise()
}
function breakthrough(choice?:number){
 edit(s=>{const rank=s.rank;rise(s,choice);if(rank!==s.rank)entry.value=''})
}
watch(revision,()=>{entry.value='';mini.value=false;worldStart.value=-1})
const ascent=ref('')
let fade=0
watch(()=>[game.value.rank,revision.value,game.value.t] as const,([rank,id,t],[prev,lastId,lastTime])=>{
 if(id!==lastId||t-lastTime>2){ascent.value='';return}
 if(rank<=prev)return
 ascent.value=ranks[rank]
 clearTimeout(fade)
 fade=window.setTimeout(()=>ascent.value='',3200)
})
onBeforeUnmount(()=>clearTimeout(fade))
</script>

<template>
<main v-if="active>=0" class="caption" :aria-busy="busy" :data-owner="owner" :class="{mini,covered:!!tab}" :inert="!!panel">
 <JourneyHeader :inert="!!tab&&compact" :s="{...game}" :mini="mini" :can-fullscreen="canFull" :fullscreen="isFull" :status="status"
  @open="t=>panel=t" @toggle="toggleMini" @full="fullscreen" @person="show('人物')"/>
 <Expedition ref="scene" :s="{...game}" :strike="strike" :revision="revision" :mini="mini" :ascent="ascent"
  :inert="!!tab" :motion="config.motion" :fps="config.fps" :objective="objective" :busy="locked"
  @retreat="edit(retreat)" @open="show" @hide="edit(s=>s.profile.guide=false)" @rise="breakthrough"
  @retry="edit(s=>{s.fails=0;s.plan='准备筑基'})"/>
 <JourneyDock v-if="!mini" :s="{...game}" :active="tab" :status="busy?'同步中…':status"
  @open="show"/>

 <div class="sheet-shade" v-if="tab" @click.self="dismiss">
  <div class="sheet" :class="{shallow:tab==='修行'||tab==='见闻'}" role="region" :aria-label="title">
   <div class="sheet-title">
    <h1 ref="sheetTitle" tabindex="-1">{{title}}</h1>
    <span v-if="!owner">{{status}}</span>
    <span v-else class="funds"><InkIcon name="灵石"/>{{game.gold}}</span>
    <button class="dismiss" aria-label="关闭" @click="dismiss"><InkIcon name="关闭"/>关闭</button>
   </div>
   <fieldset class="sheet-content" :key="viewId" :disabled="locked">
    <PlanPanel v-if="tab==='修行'" :s="{...game}" :objective="objective" @edit="edit" @rise="breakthrough" @open="show"/>
    <NewsPanel v-if="tab==='见闻'" :s="{...game}" :start="entry" @edit="edit" @visit="visit" @open="show"/>
    <Ascent v-if="tab==='天关'&&game.rank>=7" :s="{...game}" @fight="fight" @ascend="breakthrough" @companions="show('同行')" @forge="show('法宝')"/>
    <Court v-if="tab==='洞府'" :s="{...game}" :entry="entry" @spring="show('断泉')" @sect="show('宗门')" @friend="visit(0)" @edit="edit"/>
    <Sect v-if="tab==='宗门'" :s="{...game}" :entry="entry" @edit="edit" @leave="show('')"/>
    <Forge v-if="tab==='人物'" :entry="entry" :artifact="{...game.artifact}" :save-status="status" :relics="{...game.relics}" :drop-code="selectedCode" @edit="edit"
     :opponent="selectedDrop>=0?summary?.loot.target??3:3" :drop="selectedDrop" :profile="game.profile" :equip="game.equip" :wear="game.wear" :bag="[...game.bag]"
     :guard="game.guard" :opening="game.opening" :rank="game.rank" :risk="game.risk" :sand="game.sand" :arts="{...game.arts}" :herb="game.herb" :gold="game.gold"
     @apply="(items,guard,codes,school,form)=>edit(s=>applyKit(s,items,guard,codes,school,form))"/>
    <World v-if="tab==='世界'" :entry="entry" :s="{...game}" :start="worldStart"
     @spring="show('断泉')" @depart="i=>edit(s=>depart(s,i))" @claim="id=>edit(s=>claim(s,id))" @policy="i=>edit(s=>choose(s,i))" @reward="h=>edit(s=>claimRenown(s,h))"
     @peace="(i,d)=>edit(s=>reconcile(s,i,d))" @help="id=>edit(s=>support(s,id))"
     @give="id=>edit(s=>id?offer(s,id):gift(s))" @pick="edit(s=>s.pick=true)" @plan="goal=>edit(s=>s.plan=goal)"/>
   </fieldset>
  </div>
 </div>
</main>
<input hidden ref="file" type="file" accept=".json" @change="upload">
<div v-if="panel||active<0" class="veil" role="dialog" aria-modal="true" :aria-label="panel||status" @click.self="close">
 <div class="paper" :class="{opening:panel==='存档',settings:panel==='设置'}">
  <header class="sheet-title">
   <h1 ref="systemTitle" tabindex="-1">{{panel==='归来'?'久别归山':panel||status}}</h1>
   <button v-if="active>=0" class="dismiss" aria-label="返回" :disabled="busy" @click="close"><InkIcon name="关闭"/>返回</button>
  </header>
  <div v-if="panel==='存档'" class="frontispiece"><strong>长生纪</strong><span>山河有故人</span></div>
  <article class="sheet-content">
   <p v-if="busy&&panel!=='存档'">正在推演仙途…</p><p v-else-if="!owner&&panel!=='存档'">{{status}}</p>
   <Origin v-if="panel==='存档'" :slots="slots" :active="active" :status="status" :locked="locked" @choose="select" @import="file?.click()" @save="save" @download="download"/>
   <Preferences v-if="panel==='设置'" v-model="config" :guide="game.profile.guide" :done="quest.done" :total="quest.total" :locked="locked"
    :can-fullscreen="canFull" :has-summary="!!summary" @fullscreen="fullscreen" @review="panel='归来'" @guide="edit(s=>s.profile.guide=!s.profile.guide)"/>
   <ReturnReport v-if="panel==='归来'&&summary" :summary="summary" :s="{...game}" :objective="objective" :busy="busy"
    @close="close" @open="show" @visit="visit" @locate="locateRise" @try-drop="(id,code)=>show('人物',-1,id,code)"/>
  </article>
 </div>
</div>
<button v-if="message" class="notice" role="alert" @click="message=''">{{message}}　×</button>
</template>
