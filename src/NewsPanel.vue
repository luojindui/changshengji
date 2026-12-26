<script setup lang="ts">
import {computed,ref} from 'vue'
import type {State} from './engine'
import {names,threshold} from './world'
import {replies,respond,springTitle} from './spring'
import {calls,answer} from './visits'
import {missions} from './companions'
import {duration} from './journey'
import {purpose} from './encounters'
import PanelPages from './PanelPages.vue'
import PageTabs from './PageTabs.vue'
const props=defineProps<{s:State,start:string}>()
const emit=defineEmits<{open:[name:string],edit:[action:(s:State)=>void],visit:[id:number]}>()
const tabs=['见闻','飞帖','断泉','战报']
const page=ref(Math.max(0,tabs.indexOf(props.start)))
const visitor=computed(()=>props.s.visits.indexOf(1))
const trip=computed(()=>props.s.companions.active)
const last=computed(()=>props.s.realm.history.at(-1))
</script>
<template>
<div class="gazette panel-layout">
 <PageTabs v-model="page" :items="tabs" :mark="s.spring.stage===1?2:visitor>=0?1:-1"/>
 <PanelPages :key="page">
  <template v-if="page===0">
   <div class="stories">
    <button @click="emit('open','同行')" :class="{on:trip&&trip.end<=s.t}">
     <i class="river"/><span>故人同行<small>{{trip?(trip.end<=s.t?'领取报酬':duration(trip.end-s.t)):missions[s.companions.done%missions.length].title}}</small></span>
    </button>
    <button @click="emit('open','纪事')"><i class="peaks"/><span>山河纪事<small>乡望 {{s.annals.points}}</small></span></button>
    <button @click="emit('visit',0)"><i class="friend"/><span>林晚舟<small>{{['前往百草谷','灵芝被采，改期','备丹中','闭关中','金丹已成'][s.stage]}}</small></span></button>
   </div>
   <button v-if="s.karma.ties.some(r=>r.until)" @click="emit('open','恩怨')">百草谷争药 · 前往调停 →</button>
   <button v-if="s.encounters.actor" @click="emit('open','山中')">{{purpose(s)}} 查看同行 →</button>
   <div class="note"><b>山间近闻</b><p>{{last?.msg||'初入仙途，山河静好。'}}</p></div>
   <button v-if="last?.person!==0" @click="emit('visit',last?.person??-1)">查看{{names[last?.person??-1]||'九州舆图'}} →</button>
   <button @click="emit('open','世界')">展开九州舆图 →</button>
  </template>
  <template v-else-if="page===1">
   <template v-if="visitor>=0">
    <div class="letter" :key="visitor">
     <h2><i :style="{backgroundPosition:(visitor%2)*100+'% '+Math.floor(visitor/2)*100+'%'}"/>{{names[visitor]}} · {{calls[visitor].title}}</h2>
     <p>「{{calls[visitor].line}}」</p>
    </div>
    <button v-for="(choice,i) in calls[visitor].choices" :key="visitor+'-'+i" @click="emit('edit',s=>answer(s,visitor,i))"
     :disabled="i===0&&(visitor===1||visitor===3)&&s.realm.people[visitor].xp>=threshold(s.realm.people[visitor])">{{choice}}</button>
    <small v-if="visitor%2">指点或拆招更能加深交情，修为已满时无法传授。</small>
   </template>
   <div v-else class="note">暂无待回复的拜帖。故人会在修行途中捎信来。</div>
   <button v-if="s.sect.letters.includes(1)" @click="emit('open','飞书')">有同门飞书 · 查看宗门 →</button>
   <button v-if="s.spring.stage===1" @click="page=2">断泉 · 答复沈青禾 →</button>
  </template>
  <template v-else-if="page===2">
   <div class="letter" id="spring">
    <h2><i style="background-position:100% 100%"/>{{springTitle}}</h2>
    <small v-if="s.spring.stage>1">{{s.spring.stage%2?'托赵无极引水':'赠草救苗'}} · {{s.spring.due?'等待回信':'已结缘 · 回礼已入账'}}</small>
    <p>{{replies[s.spring.stage-1]||'收获第一茬灵草后，来看看药圃的新消息。'}}</p>
   </div>
   <template v-if="s.spring.stage===1">
    <small>现有灵草 {{s.arts.grass}} 株 · 回春丹需 2 株，聚气丹需 3 株 · 可稍后答复，交情上限 100</small>
    <button :disabled="!s.arts.grass" @click="emit('edit',s=>respond(s,true))">赠灵草 1 株 · 3 分钟<br>灵草 +4　青禾交情 +12</button>
    <button @click="emit('edit',s=>respond(s,false))">请赵无极引水 · 5 分钟<br>玄铁 +2　无极交情 +6　两人交情 +10</button>
   </template>
   <small v-else-if="s.spring.due">回信还需 {{s.spring.due-s.t}} 秒 · 离线期间照常推进</small>
   <button @click="emit('visit',3)">查看沈青禾行迹 →</button>
  </template>
  <template v-else>
   <h2>战报 · {{s.kills}} 胜</h2>
   <p v-if="!s.report.length">初入仙途，尚未交锋。</p>
   <small v-else>最近二十回合 · 最新在前</small>
   <p class="battle-line" v-for="line in s.report">{{line}}</p>
  </template>
 </PanelPages>
</div>
</template>
<style scoped>
.battle-line{padding:7px 6px;border-bottom:1px dashed var(--line);font-size:14px}
.letter{margin:0}
@media(max-height:480px){.letter{padding:8px}.letter i{width:32px}}
</style>
