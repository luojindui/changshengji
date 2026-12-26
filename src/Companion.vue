<script setup lang="ts">
import {computed,shallowRef} from 'vue'
import type {State} from './engine'
import {missions,skills,preview,outcome,reward} from './companions'
import {names,places} from './world'
import {stories} from './annals'
import {duration} from './journey'
import PanelPages from './PanelPages.vue'
import TripHistory from './TripHistory.vue'

const props=defineProps<{s:State}>()
const emit=defineEmits<{depart:[ally:number],claim:[serial:number],person:[id:number],log:[]}>()
const page=shallowRef(0)
const selected=shallowRef(props.s.companions.active?.ally??0)
const prior=props.s.companions.done
const active=computed(()=>props.s.companions.active)
const receipt=computed(()=>!active.value&&props.s.companions.done>prior?props.s.companions.history[0]:null)
const trip=computed(()=>active.value??preview(props.s,selected.value))
const mission=computed(()=>missions[trip.value.mission])
const remaining=computed(()=>Math.max(0,trip.value.end-props.s.t))
const length=computed(()=>trip.value.end-trip.value.start)
const favorGain=computed(()=>Math.min(6,100-(props.s.realm.people[trip.value.ally]?.favor??0)))
const party=[...names.map((name,id)=>({name,id})),{name:'独行',id:-1}]
</script>
<template>
<div class="companion panel-section">
 <div class="segments">
  <button :class="{on:page===0}" @click="page=0">本次同行</button>
  <button :class="{on:page===1}" @click="page=1">山河旧缘</button>
  <button :class="{on:page===2}" @click="page=2">同行手记</button>
 </div>
 <PanelPages v-if="page===0" :key="trip.serial">

  <p v-if="receipt" class="receipt" role="status">「{{missions[receipt.mission].title}}」已领取 · {{reward(receipt)}}<span v-if="receipt.ally>=0"> · {{names[receipt.ally]}}交情 +{{receipt.gained}}</span></p>
  <div class="dispatch">
   <b>{{places[mission.place]}} · 第 {{trip.serial}} 程</b>
   <h2>{{mission.title}}</h2>
   <p>{{mission.intro}}</p>
  </div>
  <template v-if="!active">
   <h2>邀故人同行</h2>
   <div class="party" role="group" aria-label="选择同行者">
    <button v-for="{name,id} in party" :key="id" :aria-pressed="selected===id" @click="selected=id">
     <i v-if="id>=0" aria-hidden="true" :style="{backgroundPosition:(id%2)*100+'% '+Math.floor(id/2)*100+'%'}"/>
     <span v-else class="portrait" aria-hidden="true"/>
     {{name}}
    </button>
   </div>
  </template>
  <div class="brief who">
   <b v-if="trip.ally>=0">{{names[trip.ally]}} · {{active?'启程时':''}}交情 {{trip.favor}}<br>{{skills[trip.ally]}}</b>
   <b v-else>独行 · 一人也能走完全程</b>
   <small v-if="!active||trip.ally===mission.expert">{{trip.ally===mission.expert?'已计入专长加成':'邀请'+names[mission.expert]+'可额外获得'}} · {{mission.extra}}</small>
  </div>
  <div class="brief time">
   <p v-if="!active">预计用时 {{duration(length)}}{{length<300?' · 交情省下 '+duration(300-length):''}}</p>
   <template v-else-if="remaining">
    <p>途中 · 还需 {{duration(remaining)}}</p>
    <progress aria-label="同行进度" :value="length-remaining" :max="length"/>
   </template>
   <p v-else role="status">已归来 · {{outcome(trip)}}</p>
  </div>
  <div class="brief pay">
   <p><strong>{{active&&!remaining?'本次':'预计'}}报酬</strong>　{{reward(trip)}}</p>
   <small v-if="trip.ally>=0">已计入同伴特长。{{favorGain?'领取时交情 +'+favorGain+'，最高 100。':'交情已满。'}}</small>
  </div>
  <button v-if="!active" class="on depart" @click="emit('depart',selected)">{{selected<0?'独自':'与'+names[selected]}}启程 · {{duration(length)}}</button>
  <button v-else-if="!remaining" class="on claim" :key="trip.serial" @click="emit('claim',trip.serial)">领取报酬 · {{mission.title}}</button>
  <small>分头行事，原有计划照常。离线也能完成，领取后再启程。</small>
  <button v-if="trip.ally>=0" @click="emit('person',trip.ally)">查看{{names[trip.ally]}}行迹 →</button>
 </PanelPages>
 <PanelPages v-else-if="page===1">
  <h2>山河旧缘 · {{stories[mission.story][0]}}</h2>
  <p class="paths"><span :class="{earned:trip.aid}">{{trip.aid?'✓':'◇'}} 济世 · 灵草 +1</span>
   <span :class="{earned:trip.trade}">{{trip.trade?'✓':'◇'}} 兴业 · 灵石 +10</span></p>
  <small>在「九州舆图 → 山河纪事」解锁《{{stories[mission.story][0]}}》的对应结局。已勾选的加成计入报酬，两项可叠加。启程时锁定加成和用时。</small>
  <small>交情满 30、60 各缩短 1 分钟。</small>
 </PanelPages>
 <TripHistory v-else :history="s.companions.history" :done="s.companions.done" @log="emit('log')" @person="emit('person',$event)"/>
</div>
</template>
<style scoped>
.companion{overflow-wrap:anywhere;container:trip / size}
.receipt{margin:0 0 10px;padding:6px 10px;background:#f7e4bd;color:#75381f;border-left:3px solid #af5435}
.dispatch{padding:12px 16px;border-block:1px solid #b89a63;background:linear-gradient(105deg,#fff6ddfa,#fff6e4eb 50%,#fffae3a8),var(--world-map) center/cover}
.dispatch b{color:#85452d;font-size:14px;letter-spacing:.08em}
.dispatch h2{margin:3px 0;font:700 25px STKaiti,KaiTi,serif}
.dispatch h2:before{display:none}
.dispatch p{margin:6px 0 0}
.party{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px}
.party button{padding:7px 0;margin:0;font-size:15px}
.party button[aria-pressed=true]{color:#fff9db;background:#1a584f;box-shadow:inset 0 -4px #d0a059}
.party i,.party .portrait{display:block;width:min(44px,90%);aspect-ratio:1;border:1px solid #b79965;border-radius:50%;margin:0 auto 3px}
.brief{margin:12px 0;background:#e4ebdb;border-left:3px solid #276f61;padding:9px 12px}
.brief p{margin:4px 0}
.brief strong{color:#83412d}
.depart,.claim{width:100%;margin:0;min-height:44px}
.companion small{display:block;color:#5f4935;font-size:15px;margin:8px 0;line-height:1.6}
.brief small{margin:0}
.paths{display:flex;flex-wrap:wrap;gap:5px 15px;color:#684b35}
.earned{color:#175d4e;font-weight:bold}
@container trip (max-width:400px){
 .party button{font-size:13px}
 .companion small{font-size:14px}
 .dispatch h2{font-size:21px}
 .dispatch{padding:7px 10px}
 .brief{padding:7px}
}
@container trip (max-height:350px){
 .brief,.dispatch{padding:4px 8px}
 .dispatch b{float:right}
 .dispatch h2{font-size:18px}
 .dispatch p,.brief p{margin:0}
 .party button{padding:3px}
 .party i,.party .portrait{width:32px}
 .companion small{font-size:13px}
}
</style>
