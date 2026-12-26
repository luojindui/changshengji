<script setup lang="ts">
import {computed,shallowRef} from 'vue'
import {legacies,battleLine,canInvite,trials,vows,wards} from './ascent'
import {date,ready,type State} from './engine'
import {forms} from './artifact'
import {names} from './world'
import PageTabs from './PageTabs.vue'
import PanelPages from './PanelPages.vue'
import TrialCard from './TrialCard.vue'
const props=defineProps<{s:State}>()
const emit=defineEmits<{fight:[index:number,ally:number],ascend:[choice:number],companions:[],forge:[]}>()
const ally=shallowRef(props.s.ascent.queued>=0||props.s.foe>=6?props.s.ascent.ally:props.s.ascent.last?.ally??0)
if(!canInvite(props.s,ally.value))ally.value=-1
const page=shallowRef(ready(props.s)||props.s.ascent.ending?3:0)
const a=computed(()=>props.s.ascent)
const ending=computed(()=>props.s.ascent.ending)
const players=[...names,'独行'].map((name,i)=>({name,id:i===4?-1:i}))
function choose(i:number){
 if(ready(props.s)&&confirm('立愿「'+vows[i][0]+'」并结婴？此生只可立愿一次，法宝与同伴保留。'))emit('ascend',i)
}
</script>
<template>
<div class="ascent panel-layout">
 <PageTabs v-model="page" :items="['护法','归潮关','问雷关',ending?'行卷':ready(s)?'立愿':'战绩']" :mark="ready(s)?3:-1"/>
 <TrialCard v-if="page===1||page===2" :key="page" :s="s" :index="page-1" :ally="ally" @change="page=0" @fight="(n,id)=>emit('fight',n,id)"/>
 <PanelPages v-else :key="page" class="journal">

 <div class="seal">
  <strong>第三章</strong>
  <div><b>{{ending?'元婴初成 · '+vows[ending.choice][0]:'山河渡劫'}}</b>
   <div>{{ending?'此生行卷 · '+date(ending.at):'集齐双信物，修满后结婴。'}}</div>
  </div>
 </div>
 <template v-if="page===3">
 <template v-if="ending">
  <p>{{ending.name}}携{{forms[ending.form]}}第 {{ending.level}} 重，历过山河纪事 {{ending.chapters}} 篇、故人同行 {{ending.trips}} 程。{{ending.gift?'昔年赠药之恩，林晚舟一直记得。':''}}</p>
  <p>{{vows[ending.choice][1]}}</p>
  <p>{{legacies[ending.choice]}}已收到 {{a.echoes}} 次。</p>
  <b>立愿回礼已入账 · {{vows[ending.choice][2]}}</b>
 </template>
 <template v-if="ready(s)">
  <h2>碎丹成婴 · 此生一愿</h2>
  <p>两件信物齐备。择一立愿后结婴，保留本卷继续游历。</p>
  <div class="vows" v-for="([title,tale,gain],i) in vows" :key="title">
   <p>{{tale}}<br>{{legacies[i]}}</p>
   <button class="on" @click="choose(i)">立愿{{title}} · 结婴　{{gain}}</button>
  </div>
 </template>
 <p v-if="!a.last">还没有天关战绩。选择护法后可在两处关卡试算。</p>
 <div v-for="b in a.first" :key="b.index" class="memory">
  <b>{{date(b.at)}} · 首胜得{{trials[b.index].token}}</b><br>{{battleLine(b)}}
 </div>
 <div v-if="a.last" role="status" class="result">
  最近一战 · {{battleLine(a.last)}}<br>{{a.last.won?trials[a.last.index].victory:'本次未过关，休整后可再战。'}}
 </div>
 </template>
 <template v-else>
  <h2>{{ending?'再战天关 · 可反复获取战利品':'邀故人护法'}}</h2>
  <p>同行一程、法宝二重可闯关。交情满 16 可邀，亦可独行。</p>
  <button @click="emit('companions')">故人同行 · {{s.companions.done}} 程 →</button>
  <button @click="emit('forge')">法宝 · {{forms[s.artifact.form]}} {{s.artifact.level}} 重 →</button>
  <div class="friends">
   <button v-for="{name,id} in players" :key="id" :disabled="!canInvite(s,id)||a.queued>=0||s.foe>=6" :aria-pressed="id===ally" :class="{on:id===ally}" @click="ally=id">{{name}}<br>{{id<0?'无助阵':s.realm.people[id].favor}}</button>
  </div>
  <p>{{wards[ally]||'独自迎战'}} · {{a.queued>=0||s.foe>=6?'本场人选已锁定':'按已保存方案试算，不计临时丹药和途中升阶。'}}</p>
  <div class="line-buttons">
   <button v-for="(trial,i) in trials" :class="{on:!a.wins[i]&&(!i||a.wins[0])}" :key="trial.title" @click="page=i+1">{{trial.title}} · {{a.wins[i]?trial.token:'试算'}} →</button>
  </div>
 </template>
 </PanelPages>
</div>
</template>
<style scoped>
.ascent{overflow-wrap:anywhere}
@media(max-width:380px){.seal div div{font-size:14px}.friends button{line-height:1.4}}
.seal{border-radius:8px;display:flex;align-items:center;gap:13px;padding:14px;background:linear-gradient(100deg,#123d39 15%,#184940d9 75%,#23615770),var(--world-map) center/cover;color:#fff5d6}
.seal strong{writing-mode:vertical-rl;letter-spacing:.16em;border:1px solid #e9bc8a;background:#913b27;padding:5px 1px;font-size:14px}
.seal b{font:700 22px STKaiti,KaiTi,serif;letter-spacing:.1em}

.friends{max-width:640px;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:3px;margin-top:10px}
.friends button{margin:0;padding:5px 0;font-size:15px;letter-spacing:0}
.friends button:disabled{opacity:.8;border-style:dashed}
.memory,.result,.vows{padding:9px 12px;border-left:3px solid #ad7938;background:#f2e8d2;margin:9px 0;font-size:15px}
.result{border-color:#287367}
.vows{background:#f5e3c5;border-color:#983c20}
.vows button{width:100%;margin:0}
@media(max-height:420px),(max-width:365px){
 .vows,.result,.memory{padding:6px 8px;font-size:14px}
 .vows p{margin:0 0 4px}
 .seal{padding:6px 10px}
 .seal b{font-size:19px}
 .friends button{font-size:13px}
}
.ascent p{margin:8px 0}
</style>
