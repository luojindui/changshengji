<script setup lang="ts">
import {ref,computed} from 'vue'
import {gear,enemies,ready,ranks,type State} from './engine'
import {pairs} from './karma'
import {names} from './world'
import {battleLine} from './ascent'
import {missions,reward,outcome} from './companions'
import {replies,springTitle} from './spring'
import {describe} from './relics'
import {duration,type summarize} from './journey'
import PageTabs from './PageTabs.vue'
import PanelPages from './PanelPages.vue'
const props=defineProps<{s:State,summary:ReturnType<typeof summarize>,busy:boolean,objective:string}>()
const emit=defineEmits<{open:[name:string],visit:[id:number],locate:[],tryDrop:[id:number,code:number],close:[]}>()
const disputes=computed(()=>pairs.flatMap(([a,b],i)=>props.s.karma.ties[i].until?[names[a]+'与'+names[b]]:[]))
const tab=ref(0)
const update=computed(()=>props.summary.friendUpdate)
const ledger=computed(()=>{
 const changes=props.summary.changes
 return Array.from({length:Math.ceil(changes.length/2)},(_,i)=>changes.slice(i*2,i*2+2))
})
</script>
<template>
<div class="homecoming panel-layout">
 <PageTabs v-model="tab" :items="['归山','收获','战利品','见闻']" :mark="disputes.length||summary.spring||summary.trip?3:-1"/>
 <PanelPages :key="tab">
  <template v-if="tab===0">
   <div class="headline">
    <h2 class="away">{{s.profile.name}}<small>离开 {{duration(summary.seconds)}}</small></h2>
    <p>{{ranks[summary.from]}} → {{ranks[summary.to]}}　归来时修为 {{summary.experience}}</p>
   </div>
   <div class="return-gains">
    <div>战斗<b>{{summary.victories}} 胜</b></div>
    <div>灵石<b>{{summary.income>0?'+':''}}{{summary.income}}</b></div>
    <button v-if="summary.acquired" @click="tab=2">
     装备入袋 {{summary.acquired}} 件 ›<b>其中重复 {{summary.loot.duplicates}} 件</b>
    </button>
    <div v-else>装备入袋<b>0 件</b></div>
   </div>
   <div v-if="ready(s)" class="invitation">
    <div><b>{{s.rank===9?'信物俱全 · 可立愿结婴':s.rank===3?'已可筑基 · 需 3 灵砂':'已可结丹 · 需结金丹'}}</b><br><small>修为已满，突破前不再增长</small></div>
    <button class="on" :disabled="busy" @click="emit('locate')">前往确认突破</button>
   </div>
   <div v-else class="note">当前目标 · {{objective}}</div>
   <button v-if="update" class="friend-update" :disabled="busy" @click="emit('visit',update.person)">
    <i aria-hidden="true" :style="{backgroundPosition:(update.person%2)*100+'% '+Math.floor(update.person/2)*100+'%'}"/>
    <span><small>故人近况</small>{{update.msg}}</span><b>人物志 ›</b>
   </button>
   <button v-if="summary.trip" @click="emit('open','同行')">故人同行 · {{s.companions.done>=summary.trip.serial?'查看手记':'前往领取'}} →</button>
   <button v-if="summary.spring" @click="emit('open','断泉')">{{s.spring.stage===1?'答复沈青禾':'查看断泉后续'}} →</button>
   <div v-if="disputes.length" class="disputes">
    <b>眼下失和 · {{disputes.join('、')}}</b>
    <button @click="emit('open','恩怨')">查看待调停争端 →</button>
   </div>
   <button v-if="summary.chapters||summary.meetings" @click="tab=3">山河纪事 {{summary.chapters}} 篇 · 山中同行 {{summary.meetings}} 次 ›</button>
   <button v-if="summary.warmth" @click="emit('open','法宝')">法宝温养 +{{duration(summary.warmth)}} · 查看 →</button>
   <button v-if="s.rank>=7" @click="emit('open','天关')">第三章 · {{s.rank===10?'回看此生行卷':'查看天关'}} →</button>
  </template>
  <template v-else-if="tab===1">
   <div class="ledger" v-for="row in ledger" :key="row[0][0]"><div v-for="[name,n] in row" :key="name">{{name}} <b>{{n>0?'+':''}}{{n}}</b></div></div>
   <p v-if="summary.loot.recycled">已自动分解 {{summary.loot.recycled}} 件 · 器尘 +{{summary.loot.dust}}</p>
   <p v-if="summary.echoes&&s.ascent.ending">立愿回响 · {{s.ascent.ending.choice===0?'渡口送来灵草 ×'+summary.echoes*2:'行商捎来玄铁 ×'+summary.echoes}}</p>
   <p v-if="summary.battle">{{battleLine(summary.battle)}}</p>
   <p v-if="summary.warmth">法宝温养 +{{duration(summary.warmth)}}</p>
   <button v-if="summary.acquired" @click="tab=2">查看战利品 →</button>
  </template>
  <template v-else-if="tab===2">
   <div><h2>入袋 {{summary.acquired}} 件 · 重复 {{summary.loot.duplicates}} 件</h2>
    <small v-if="summary.acquired">同名、同品质、同词条只计一次新发现，重复装备已合并。</small>
    <p v-if="summary.loot.finds[0]?.code">本次最高 · {{gear[summary.loot.finds[0].id]}} {{describe(summary.loot.finds[0].code)}}</p>
    <p v-if="!summary.acquired">此次没有新装备。</p>
   </div>
   <template v-if="summary.loot.candidates.length">
    <small>归来时以{{ranks[summary.to]}}单件替换，对阵{{enemies[summary.loot.target]}}。每部位优先少回合，同回合优先剩余气血。点选仅试配。</small>
    <button class="drop-choice" v-for="c in summary.loot.candidates" :disabled="busy" @click="emit('tryDrop',c.id,c.code)"><b>试配{{gear[c.id]}}<br>{{describe(c.code)}}</b><span>{{c.reason}} ›</span></button>
   </template>
   <h2 v-if="summary.loot.finds.length">保留的掉落 · 按品质</h2>
   <div v-for="f in summary.loot.finds">{{gear[f.id]}} · {{describe(f.code)}} × {{f.n}}</div>
  </template>
  <template v-else>
   <div v-if="summary.trip" class="letter">
    <h2>{{missions[summary.trip.mission].title}} · {{names[summary.trip.ally]||'独行'}}</h2>
    <p>{{outcome(summary.trip)}}　{{reward(summary.trip)}}</p>
   </div>
   <div class="letter" v-if="summary.spring">
    <p>{{springTitle}} · {{replies[summary.spring-1]}}</p>
   </div>
   <template v-if="summary.chapters">
    <div><h2>山河纪事 · {{summary.chapters}} 篇</h2>
     <b v-if="summary.legacy">新解锁 {{summary.legacy}} 段后记 · 已收入结局图鉴</b>
     <p>{{summary.ending}}</p>
    </div>
    <button @click="emit('open','纪事')">查看纪事 · 本次乡望 +{{summary.points}} →</button>
   </template>
   <template v-if="summary.karma.some(Boolean)">
    <div><h2>恩怨簿</h2>
     <small>失和 {{summary.karma[0]}} · 和解 {{summary.karma[1]}} · 欠情 {{summary.karma[2]}} · 还情 {{summary.karma[3]}}</small>
     <p>{{summary.consequence}}</p>
    </div>
    <button @click="emit('visit',-2)">查看恩怨记录 →</button>
   </template>
   <template v-if="summary.meetings">
    <div><h2>山中同行 · {{summary.meetings}} 次</h2>
     <small>求药 {{summary.counts[0]}} · 论剑 {{summary.counts[1]}} · 参悟 {{summary.counts[2]}}</small>
     <p>{{summary.latest}}</p>
    </div>
    <button @click="emit('visit',summary.who)">查看{{names[summary.who]}}行迹 →</button>
   </template>
   <template v-for="event in summary.news"><p v-if="event.msg!==replies[summary.spring-1]">{{event.msg}}</p></template>
   <small v-if="!summary.news.length&&!summary.chapters&&!summary.meetings&&!summary.trip&&!summary.spring&&!summary.karma.some(Boolean)">这段时间山中无事。</small>
  </template>
 </PanelPages>
 <button class="on continue" @click="emit('close')">继续修行</button>
</div>
</template>
