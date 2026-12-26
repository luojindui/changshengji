<script setup lang="ts">
import {computed} from 'vue'
import {caps,planLabel,ready,type State} from './engine'
import {forms} from './artifact'
import PanelPages from './PanelPages.vue'
import PlanGlyph from './PlanGlyph.vue'
import InkIcon from './InkIcon.vue'
const props=defineProps<{s:State,objective:string}>()
const emit=defineEmits<{edit:[action:(s:State)=>void],open:[name:string],rise:[]}>()
const milestones=computed(()=>{
 const s=props.s
 const full=(s.rank===3||s.rank===6)&&s.xp===caps[s.rank]
 return s.rank<4?[
  ['炼气圆满',s.rank===3],['灵砂 '+Math.min(3,s.sand)+'/3',s.sand>=3],
  ['首胜赤焰狼',s.won],['修为满',full]
 ]:[
  ['结金丹',s.sect.elixir],['寒月峡',!!s.sect.wins[0]],['赤龙渊',!!s.sect.wins[1]],['筑基圆满 · 满修为',full]
 ]
})
</script>
<template>
<PanelPages class="plan">
 <div class="plans">
  <button v-for="(p,i) in ['准备筑基','潜心修炼','持续历练']" :key="p" :class="{on:s.plan===p}" :aria-pressed="s.plan===p" @click="emit('edit',g=>g.plan=p)">
   <PlanGlyph :index="i"/>{{planLabel(s,p)}}
  </button>
 </div>
 <div class="plan-info">
  <p v-if="s.plan==='潜心修炼'">留在洞府打坐，专注积累修为。</p>
  <p v-else-if="s.plan==='持续历练'">外出寻敌，战斗中获取装备与材料。</p>
  <p v-else-if="s.rank<4">自动修炼、收集灵砂，炼气圆满后挑战赤焰狼。</p>
  <p v-else-if="s.rank<7">默认回府打坐。修为已满，或接到巡山、锻台悬赏时，会外出历练。</p>
  <p v-else-if="s.rank<10">默认打坐，接巡山或锻台悬赏时外出。满修为后会外出历练，集齐信物后回府等待立愿。</p>
  <p v-else>在山中游历，继续寻宝或重闯天关。</p>
  <small>当前行动完成后执行新计划。</small>
 </div>
 <div class="plan-goal note">
  <p class="hint"><InkIcon name="目标"/> {{objective}}</p>
  <ol v-if="s.rank<7" class="pathway" :aria-label="s.rank<4?'筑基条件':'结丹条件'">
   <li v-for="[label,done] in milestones" :key="String(label)" :class="{met:done}"><i>{{done?'✓':'◇'}}</i>{{label}}</li>
  </ol>
 </div>
 <button v-if="s.rank<7&&ready(s)" class="on" @click="emit('rise')">{{s.rank===3?'消耗 3 灵砂 · 筑基':'服用结金丹 · 突破'}}</button>
 <div v-if="s.rank>=7" class="line-buttons">
  <button @click="emit('open','法宝')">本命法宝 · {{forms[s.artifact.form]}} {{s.artifact.level}} 重</button>
  <button class="on" @click="emit('open','天关')">{{s.rank===10?'此生行卷':'第三章 · 天关'}}</button>
 </div>
 <button v-if="s.sect.enabled||s.sect.letters.includes(1)" @click="emit('open','宗门')">{{s.sect.enabled?'自动行程开启中':'有同门来信'}} · 查看宗门</button>
 <button v-if="s.fails>=2" @click="emit('edit',g=>{g.fails=0;g.plan='准备筑基'})">重试</button>
 <div class="safety action-line">
  <div><b><InkIcon name="谨慎"/>{{s.risk===30?'谨慎':'进取'}}</b> · 气血低于 {{s.risk}}% 自动回府</div>
  <button @click="emit('edit',g=>g.risk=g.risk===30?15:30)">切换至{{s.risk===30?'进取':'谨慎'}}</button>
 </div>
</PanelPages>
</template>
