<script setup lang="ts">
import {legacies as vows} from './ascent'
import {missions} from './companions'
import Companion from './Companion.vue'
import {benefits,legacies,stages,progress,discovered} from './legacy'
import {stories,policies} from './annals'
import {pairs,feuding} from './karma'
import {purpose as errand} from './encounters'
import {computed,ref,onUnmounted} from 'vue'
import PanelPages from './PanelPages.vue'
import PageTabs from './PageTabs.vue'
import {linHarvested,date,npc,type State} from './engine'
import {names,places,traits,roots,kinds,jobs,goals,realms,threshold,needed,location,type RecordEntry} from './world'
const props=defineProps<{s:State,start:number,entry:string}>()
const emit=defineEmits<{spring:[],depart:[ally:number],claim:[serial:number],policy:[i:number],reward:[herbs:boolean],peace:[index:number,deadline:number],help:[serial:number],give:[id:number],pick:[],plan:[goal:string]}>()
const mode=ref(props.entry==='同行'?4:props.start===-2?2:props.start<0?0:1),person=ref(Math.max(0,props.start)),place=ref(3)
const filter=ref(-2),type=ref(props.start===-2?5:-1),amount=ref(10),focus=ref(0)
const ties=[[24,22],[76,22],[24,78],[76,78]]
const positions=[[22,28],[78,26],[20,72],[74,74]]
const expanded=ref(false)
const area=ref(Math.max(0,['行踪','纪事','山中','恩怨'].indexOf(props.entry)))
const endings=ref(false)
function browse(i:number){
 collapse()
 area.value=i
 endings.value=false
}
function escape(e:KeyboardEvent){
 if(!expanded.value&&!endings.value)return
 e.preventDefault()
 collapse()
 endings.value=false
}
const marker='csj-location-'+Date.now()
function locate(i:number){
 place.value=i
 mode.value=0
 if(!expanded.value){
  history.pushState({locationView:marker},'')
  expanded.value=true
 }
 area.value=0
 endings.value=false
}
function collapse(){
 if(!expanded.value)return
 expanded.value=false
 if(history.state?.locationView===marker)history.back()
}
function back(e:PopStateEvent){
 expanded.value=e.state?.locationView===marker&&mode.value===0
}
window.addEventListener('popstate',back)
onUnmounted(()=>{
 window.removeEventListener('popstate',back)
 collapse()
})
function switchView(i:number){
 browse(0)
 if(i===2)log()
 else mode.value=i
}
const people=computed(()=>props.s.realm.people)
const selected=computed(()=>people.value[person.value])
const here=(id:number)=>location(props.s,id)
const at=(i:number)=>[0,1,2,3].filter(id=>here(id)===i)
const stage=(id:number)=>id?realms[people.value[id].level]:props.s.stage===4?'金丹初期':'筑基圆满'
const purpose=(id:number)=>id?jobs[people.value[id].job]:npc[props.s.stage]
function remaining(n:number){
 const secs=Math.max(0,n-props.s.t)
 return secs<60?secs+' 秒':Math.floor(secs/60)+' 分 '+secs%60+' 秒'
}
const springTask=computed(()=>{
 const {stage}=props.s.spring
 if(person.value!==3&&!(person.value===1&&(stage===3||stage===5)))return ''
 return ['','沈青禾等你回信','沈青禾正在护苗','赵无极正在寻水','新芽已出 · 回礼已入账','泉水已通 · 回礼已入账'][stage]
})
const until=computed(()=>person.value?selected.value.end:props.s.stage===1?props.s.regen:props.s.stage===4?0:props.s.due)
const canGive=computed(()=>person.value?selected.value.level<realms.length-1&&selected.value.grass<needed(selected.value)&&selected.value.favor<100:props.s.stage<2)
function give(){
 if(canGive.value&&props.s.herb&&confirm('将一株百年灵芝赠给'+names[person.value]+'？此操作会消耗药材。'))emit('give',person.value)
}
function show(id:number){browse(0);person.value=id;mode.value=1}
function log(id=-2){browse(0);filter.value=id;type.value=-1;focus.value=0;amount.value=10;mode.value=2}
function belongs(e:RecordEntry,id:number){return id===-2||e.person===id||(id>=0&&e.other===id)}
const entries=computed(()=>props.s.realm.history.filter(e=>belongs(e,filter.value)&&(type.value<0||e.kind===type.value)).reverse())
const prior=(e:RecordEntry)=>props.s.realm.history.find(x=>x.id===e.from)
const chain=computed(()=>{
 const list:RecordEntry[]=[]
 let e=props.s.realm.history.find(x=>x.id===focus.value)
 while(e){list.push(e);e=prior(e)}
 return list
})
const latest=computed(()=>props.s.realm.history.filter(e=>belongs(e,person.value)).slice(-3).reverse())
const portrait=(id:number)=>({backgroundPosition:(id%2)*100+'% '+Math.floor(id/2)*100+'%'})
</script>
<template>
<div class="world panel-layout" @keydown.esc="escape">
 <div class="top page-tabs">
  <button v-for="(m,i) in ['九州舆图','人物志','编年史','师友谱','故人同行']" :class="{on:mode===i}" :aria-pressed="mode===i" @click="switchView(i)">{{m}}</button>
 </div>
 <Companion v-if="mode===4" :s="s" @depart="emit('depart',$event)" @claim="emit('claim',$event)" @person="show" @log="log();type=7"/>
 <div v-else-if="mode===0" class="atlas panel-grid" :class="{reading:expanded||area!==0}">
  <div class="map">
   <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M22 28Q40 13 78 26L74 74Q50 87 20 72Z M20 72Q35 38 78 26" fill="none" stroke="#794b27" stroke-dasharray="1 1" stroke-width=".48"/></svg>
   <button v-for="(pos,i) in positions" :style="{left:pos[0]+'%',top:pos[1]+'%'}" :aria-pressed="expanded&&place===i" @click="locate(i)">
    <span class="faces" aria-hidden="true"><i v-for="id in at(i)" :style="portrait(id)"/></span>
    {{places[i]}} <b>{{at(i).length}}</b>
   </button>
   <small>数字为此地修士人数，含在途</small>
  </div>
  <div class="directory panel-section">
   <PageTabs :items="['行踪','山河纪事','山中同行','恩怨簿']" :model-value="area" @update:model-value="browse"/>
  <PanelPages v-if="!expanded&&area===0" class="tracking">
   <h2>行迹寻踪</h2>
   <p>轻触地名查看修士行踪。查看地图不会改变修行计划。</p>
   <button class="on" @click="locate(3)">查看百草谷</button>
   <h2>此刻山中</h2>
   <button class="row" v-for="(name,id) in names" @click="show(id)"><i :style="portrait(id)"/>{{name}}<span>{{purpose(id)}} ›</span></button>
  </PanelPages>
  <PanelPages v-else-if="area===1&&!endings" class="annals">
    <h2>山河纪事 · {{s.annals.done}} 篇</h2>
    <p v-if="s.ascent.ending" class="hint">结婴余韵 · {{vows[s.ascent.ending.choice]}}已收到 {{s.ascent.echoes}} 次。</p>
    <template v-if="s.annals.phase">
     <b>{{stories[s.annals.story][0]}} · {{names[s.annals.actor]}}</b>
     <p>{{stories[s.annals.story][s.annals.phase]}}</p>
    </template>
    <p v-else>{{s.annals.last||'山路初开，第一封急报即将抵达。'}}</p>
    <small class="timeline">{{remaining(s.annals.next)}}后{{s.annals.phase===2?'迎来结局 · 已定'+policies[s.annals.path+1]:s.annals.phase?'决定路线':'开启新篇'}}</small>
    <div class="line-buttons"><button v-for="(label,i) in policies" :key="label" :aria-pressed="s.annals.policy===i" :class="{on:s.annals.policy===i}" @click="emit('policy',i)">{{label}}</button></div>
    <small>济世救急，兴业修建设施，随缘由修士决定。转折时锁定，之后改选影响下一篇。每半小时一篇，离线照常推进。</small>
    <button @click="endings=true">结局图鉴 · {{s.annals.ends.filter(Boolean).length}} / 12 · 后记 {{discovered(s.annals.ends)}} / 18 →</button>
    <b>乡望 {{s.annals.points}} · 每次兑换消耗 6</b>
    <small>新结局得 3 乡望，重逢得 2。每篇济世满 8 次，兑换灵草多 1 株；兴业满 8 次，兑换灵石多 10。</small>
    <div class="line-buttons">
    <button :disabled="s.annals.points<6" @click="emit('reward',true)">换灵草 ×{{4+benefits(s.annals.ends).grass}}</button>
    <button :disabled="s.annals.points<6" @click="emit('reward',false)">换灵石 ×{{40+benefits(s.annals.ends).gold}}</button>
    </div>
    <button @click="log();type=6">纪事卷宗 →</button>
  </PanelPages>
  <PanelPages v-else-if="area===1" class="annals gallery">
    <button @click="endings=false">← 结局图鉴 · 返回山河纪事</button>
     <template v-for="(story,i) in stories" :key="i"><div class="chapter"><b>{{story[0]}}</b>
      <small>已历 {{progress(s.annals.ends,i)}} 次</small>
      <p v-for="j in [0,1]" :key="j">{{policies[j+1]}} · {{s.annals.ends[i*2+j]?story[3+j]+' ×'+s.annals.ends[i*2+j]:'未解锁'}}</p>
     </div>
      <div class="afterword"><b>{{story[0]}} · 后记</b><small v-for="(n,k) in stages" :key="n">{{n}} 次 · {{progress(s.annals.ends,i)>=n?legacies[i][k]:'后记未解锁'}}</small></div>
     </template>
  </PanelPages>
  <PanelPages v-else-if="area===2" class="errand">
    <h2>山中同行 · 已结伴 {{s.encounters.done}} 次</h2>
    <template v-if="s.encounters.actor">
     <p>{{errand(s)}}</p>
     <p v-if="feuding(s,s.encounters.actor,s.encounters.partner)">两人失和，若归来前未和解，此次将各自修行。</p>
     <small>两人交情 {{people[s.encounters.actor].bonds[s.encounters.partner]}} / 100 · 达 50 后论剑、参悟各多得 3 修为</small>
     <small>还需 {{s.encounters.next-s.t}} 秒 · 无需干预，离线照常推进</small>
     <p v-if="s.encounters.supported">灵草已送出，静候归来。</p>
     <p v-else-if="feuding(s,s.encounters.actor,s.encounters.partner)">可在恩怨簿调停，和解后再送草。</p>
     <p v-else-if="people[s.encounters.actor].favor===100&&people[s.encounters.actor].bonds[s.encounters.partner]>=98">归来时交情自然圆满，无需送草。</p>
     <template v-else>
      <button class="on" :key="s.encounters.serial" :disabled="!s.arts.grass" @click="emit('help',s.encounters.serial)">送灵草 1 株 · 持有 {{s.arts.grass}}</button>
      <small>预计{{names[s.encounters.actor]}}与你交情 +{{Math.min(4,100-people[s.encounters.actor].favor)}}，两人比旁观多得 {{Math.max(0,Math.min(4,98-people[s.encounters.actor].bonds[s.encounters.partner]))}} 点交情。灵草可在洞府种植。</small>
     </template>
    </template>
    <small v-else>下次邀约检查还需 {{s.encounters.next-s.t}} 秒</small>
    <button v-if="s.encounters.serial" @click="log();type=4">查看同行记录 →</button>
    <p v-if="s.encounters.last">{{s.encounters.last}}</p>
    <button v-if="s.encounters.lastActor" @click="show(s.encounters.lastActor)">追踪{{names[s.encounters.lastActor]}} →</button>
  </PanelPages>
  <PanelPages v-else-if="area===3" class="vendetta">
    <h2>恩怨簿</h2>
    <p v-if="!s.karma.last">百草谷的月露草由修士共采。争药可能失和，借药会欠下人情。</p>
    <p v-else>{{s.karma.last}}</p>
    <template v-for="([a,b],i) in pairs" :key="i">
     <div v-if="s.karma.ties[i].until||s.karma.ties[i].debtor" class="tie">
      <b>{{names[a]}} · {{names[b]}}　交情 {{people[a].bonds[b]}}</b>
      <p v-if="s.karma.ties[i].debtor">{{names[s.karma.ties[i].debtor]}}欠下药情。下次切磋时为对方补足至多 8 修为，修满则顺延。</p>
      <template v-if="s.karma.ties[i].until">
       <p>争药失和 · 暂避切磋。{{remaining(s.karma.ties[i].until)}}后自行和解，交情至 {{Math.min(100,people[a].bonds[b]+4)}}。</p>
       <button class="on" :key="s.karma.ties[i].until" :disabled="!s.arts.grass" @click="emit('peace',i,s.karma.ties[i].until)">煮茶言和 · 灵草 −1 · 交情至 {{Math.min(100,people[a].bonds[b]+12)}}</button>
       <small>现有 {{s.arts.grass}} 株 · 可去洞府播种</small>
      </template>
     </div>
    </template>
    <button v-if="s.karma.last" @click="log();type=5">查看恩怨记录 →</button>
  </PanelPages>
  <PanelPages v-else :key="place" class="place-detail">
   <div class="action-line"><h2>{{places[place]}}</h2><button class="collapse" @click="collapse">收起</button></div>
   <p>{{['青云宗弟子在此闭关，静候破境。','石傀携有灵砂，山巅常有赤焰狼出没。','竹林深处，静修时每秒积累两点修为。','赤芝与月露草各有生长周期。'][place]}}</p>
   <template v-if="place===3">
    <p>月露草由山中修士自行采借。你采的是百年灵芝，可赠给缺药的修士。</p>
    <div class="hint" v-if="linHarvested(s)">林晚舟已先一步采走灵芝，回宗备丹。<br><button @click="show(0)">追看林晚舟的行迹 →</button></div>
    <p v-if="s.stage<2">林晚舟正等灵芝。若你先采走，她可能扑空改期。</p>
    <button v-if="s.herb&&s.stage<2" @click="show(0)">查看林晚舟 · 可赠灵芝 →</button>
    <p>灵芝 · {{s.regen?remaining(s.regen)+' 后成熟':'可采'}}　持有 {{s.herb}} 株<br>月露草 · {{s.realm.harvest?remaining(s.realm.harvest)+' 后成熟':'可采'}}（修士共用）</p>
    <button class="on" :disabled="s.pick||!!s.regen" @click="emit('pick')">{{s.pick?'已安排采灵芝':'采百年灵芝 · 约 20 秒'}}</button>
   </template>
   <template v-if="place===1||place===2">
    <button class="on" @click="emit('plan',place===1?'持续历练':'潜心修炼')">{{place===1?'切换为持续历练':'切换为潜心修炼'}}</button>
    <p>当前计划 · {{s.plan}}</p>
   </template>
   <h2>修士行踪</h2>
   <button class="row" v-for="id in at(place)" @click="show(id)"><i :style="portrait(id)"/>{{names[id]}}<span>{{purpose(id)}} ›</span></button>
   <p v-if="!at(place).length">暂无修士在此。</p>
  </PanelPages>
  </div>
 </div>
 <div class="panel-section chronicle" v-else-if="mode===1">
   <div class="roster">
    <button v-for="(name,i) in names" :aria-pressed="person===i" @click="show(i)"><i :style="portrait(i)"/>{{name}}</button>
   </div>
  <PanelPages :key="person" class="person">
   <div class="bio"><i :style="portrait(person)"/><div><h2>{{names[person]}}</h2>{{stage(person)}} · {{person?roots[selected.root]:'水木'}}灵根<br>{{person?traits[selected.trait]:'谨慎重情'}} · 交情 {{selected.favor}}</div></div>
   <div v-if="springTask" class="note action-line spring-task">
    <div><b>断泉委托 · {{springTask}}</b><div v-if="s.spring.due">回信还需 {{remaining(s.spring.due)}}</div></div>
    <button @click="emit('spring')">查看信件</button>
   </div>
   <p class="hint" v-if="s.companions.active?.ally===person">同行分工 · {{missions[s.companions.active.mission].title}} · {{s.t>=s.companions.active.end?'已归来，报酬待领':'分头行事，还需 '+remaining(s.companions.active.end)}}<br><button @click="switchView(4)">回到故人同行 →</button></p>
   <p>志向　{{person?goals[selected.goal]:s.stage===4?'巩固金丹':'结丹问道'}}</p>
   <p>{{places[here(person)]}} · {{purpose(person)}}　{{until?remaining(until):''}}</p>
   <template v-if="person">
    <p>修为 {{selected.xp}} / {{threshold(selected)}}　药材 {{selected.grass}} / {{needed(selected)}}</p>
    <progress :value="selected.xp" :max="threshold(selected)"/>
    <p>{{selected.level===realms.length-1?'已至本章境界上限。':selected.job===3?'药材与修为齐备，正在冲关。':selected.grass<needed(selected)?'尚缺药材，可赠灵芝补足。':'药材已齐，积满修为后闭关。'}}</p>
   </template>
   <p v-else>{{['正赶往药谷，想为结金丹采一株灵芝。','灵芝已被采走，等下一株成熟再出发。','药材齐备，正在准备结金丹。','已炼成结金丹，闭关冲击金丹。','金丹已成，留在宗门巩固修为。'][s.stage]}}</p>
   <p v-if="selected.thanksDue">已记下赠药之情，突破后将寄来 12 灵石。</p>
   <button v-if="canGive" :disabled="!s.herb" @click="give">赠予一株灵芝 · 持有 {{s.herb}}</button>
   <div class="line-buttons"><button @click="locate(here(person))">地图定位</button>
   <button @click="log(person)">查看生平 →</button></div>
   <h2>师友往来</h2>
   <button class="row" v-for="j in [0,1,2,3].filter(i=>i!==person)" @click="show(j)">
    <i :style="portrait(j)"/>{{names[j]}}<span>{{!person&&j===2?'师父':person===2&&!j?'弟子':selected.bonds[j]>=50?'挚友 '+selected.bonds[j]:selected.bonds[j]?'切磋之交 '+selected.bonds[j]:'同门'}} ›</span>
   </button>
   <h2>近况</h2>
   <p v-for="e in latest"><small>{{date(e.t)}}</small><br>{{e.msg}}</p>
   <p v-if="!latest.length">尚未留下行迹。</p>
  </PanelPages>
 </div>
 <div v-else-if="mode===3" class="panel-grid bonds">
  <div class="network">
   <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <path d="M24 22L76 78M24 78L76 22" stroke="#337369" stroke-width=".6"/>
    <path d="M24 22V78" stroke="#ae5038" stroke-width="1"/>
    <template v-for="(p,i) in people">
     <line v-for="(n,j) in p.bonds" v-show="j>i&&n>0" :x1="ties[i][0]" :y1="ties[i][1]" :x2="ties[j][0]" :y2="ties[j][1]" stroke="#8f692e" :stroke-width="n>=50?1:.5" stroke-dasharray="2 1"/>
    </template>
   </svg>
   <div class="self"><div class="portrait"/>{{s.profile.name}}</div>
   <button v-for="(pos,id) in ties" :style="{left:pos[0]+'%',top:pos[1]+'%'}" :class="{on:person===id}" @click="person=id">
    <i :style="portrait(id)"/>{{names[id]}} · {{people[id].favor}}
   </button>
  </div>
  <div class="panel-section"><PanelPages :key="person">
   <h2>{{names[person]}} · {{stage(person)}}</h2>
   <p>与你的交情 {{selected.favor}} / 100</p>
   <progress :value="selected.favor" max="100"/>
   <p>{{latest[0]?.msg||'尚未留下行迹。'}}</p>
   <button class="on" @click="show(person)">查看人物志</button>
   <button @click="log(person)">查看生平 →</button>
   <h2>门中故交</h2>
   <button class="row" v-for="j in [0,1,2,3].filter(i=>i!==person)" @click="person=j"><i :style="portrait(j)"/>{{names[j]}}<span>{{!person&&j===2?'师父':person===2&&!j?'弟子':selected.bonds[j]>=50?'挚友':selected.bonds[j]?'切磋之交':'同门'}} {{selected.bonds[j]||''}}</span></button>
   <small>青线连你与同门，朱线为师承，金色虚线为切磋之交。点头像查看近况。</small>
  </PanelPages></div>
 </div>
 <div v-else class="history panel-section">
  <div class="line-buttons" v-if="!chain.length">
   <select v-model="filter" aria-label="人物筛选"><option :value="-2">全部人物</option><option :value="-1">{{s.profile.name}}</option><option v-for="(name,i) in names" :value="i">{{name}}</option></select>
   <select v-model="type" aria-label="事件筛选"><option :value="-1">全部事件</option><option v-for="(name,i) in kinds" :value="i">{{name}}</option></select>
  </div>
  <button v-else @click="focus=0">← 返回列表 · 此前行迹</button>
  <PanelPages :key="[filter,type,focus].join('/')">
  <p v-if="!entries.length">尚无符合条件的记录。</p>
  <div class="event" v-for="e in chain.length?chain:entries.slice(0,amount)" :key="e.id">
   <div><small>{{date(e.t)}} · {{places[e.place]||'旧闻'}} · {{kinds[e.kind]}}</small><br>{{e.msg}}</div>
   <button v-if="e.person>=0" @click="show(e.person)">人物志</button>
   <button v-if="!chain.length&&prior(e)" @click="focus=e.id">追溯</button>
  </div>
  <button v-if="!chain.length&&entries.length>amount" @click="amount+=10">更早的记录</button>
  </PanelPages>
 </div>
</div>
</template>
<style scoped>
.world{container:world / size}
.atlas{grid-template-columns:minmax(0,1.25fr) minmax(346px,1fr)}
.map,.network{width:100%;min-width:0;position:relative;align-self:stretch;border-radius:12px;box-shadow:inset 0 0 0 1px #aa864177,inset 0 0 0 5px #fff6d455}
.map{background:var(--world-map) center/cover;min-height:0}
.map svg,.network svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.map button,.network button,.self{position:absolute;transform:translate(-50%,-50%);text-align:center;white-space:nowrap;margin:0}
.map button{background:#163e3af5;color:#fff8df;border:1px solid #edca8e;box-shadow:0 3px 10px #142c3960;display:flex;align-items:center;gap:8px;border-radius:24px;padding:5px 9px 5px 15px;font:600 16px var(--serif)}
@media(hover:hover){
 .map button[aria-pressed=false]:hover{background:#185450;border-color:#ffebbc;box-shadow:inset 0 0 0 1px #ffebbc,0 3px 10px #142c3960}
}
.map button[aria-pressed=true]{background:#fff4d5;color:var(--ink);border-color:#9c652f}
.map b{color:#133934;background:#ffe5b3;border-radius:50%;min-width:1.6em;font:600 13px/1.6 system-ui,sans-serif}
.map small{position:absolute;bottom:0;right:0;background:#fffcf0de;padding:2px 8px;border-radius:7px 0 12px 0}
i{display:block;flex-shrink:0;border:1px solid #d6ac69;background-color:#fcf3da;border-radius:50%;width:38px;aspect-ratio:1}
.faces{display:flex;position:absolute;bottom:95%;left:50%;transform:translateX(-50%)}
.faces i{width:clamp(24px,3.2vw,38px);margin:0 -1px;box-shadow:0 0 0 1px #fff9e7,0 2px 7px #13333260}
.faces:has(i:nth-child(3)) i{margin-inline:-5px}
.faces:has(i:nth-child(4)) i{margin-inline:-8px}
.row,.bio,.roster,.event{display:flex;align-items:center;gap:10px}
.row{width:100%;padding:7px 6px;margin:0;border-color:transparent;font-family:var(--serif);font-weight:700;font-size:16px}
.row:not(:hover){background:transparent;box-shadow:none}
.row+.row{border-top-color:#b99e633b}
.row span{margin-left:auto;font:400 14px/1.5 system-ui,sans-serif;text-align:right}
.row:not(:hover) span{color:var(--muted)}
.tracking p{color:var(--muted)}
.annals small,.errand small,.tie small{display:block;font-size:14px;line-height:1.6}
.annals .timeline{font-weight:600;color:#17574b}
.chapter,.afterword,.tie{padding:6px 0;border-top:1px solid #b99e634d}
.annals .chapter small{display:inline-block;margin-left:10px}
.annals .chapter p{margin:3px 0}
.annals .afterword b{color:#755335}
.directory .page-tabs button{font-size:14px;letter-spacing:0}
.directory .page-tabs button:first-child{flex:.72}
.directory .page-tabs button:last-child{flex:.88}
.network{min-height:0;background:linear-gradient(#fdf9ecb8,#fdf9ecc9),var(--world-map) center/cover}
.network button,.self{font-size:14px;padding:6px 10px;border-radius:9px}
.network button:not(.on):not(:hover){background:#fffdf3}
.network i,.self .portrait{margin:0 auto 4px;width:clamp(38px,5vw,65px)}
.self{left:50%;top:50%;background:#153b39;color:#ffefcc;border:1px solid #ba9b5b;max-width:45%;white-space:normal;overflow-wrap:anywhere}
.roster{gap:3px}
.roster button{flex:1;margin:0;padding:6px 0;border-color:transparent;font-size:14px}
.roster button[aria-pressed=true]{border-color:#548b7b;background:#e1f0e7;color:var(--ink)}
.roster i{margin:0 auto 4px;width:42px}
.bio{gap:16px;margin:18px 0;border-radius:10px;background:linear-gradient(100deg,#faf7ec77,#faf7ecea 40%,#faf7ecd9),var(--world-map) center/cover}
.bio i{width:min(26%,120px);border-radius:9px}
.bio h2{margin:0 0 6px}
.history select{flex:1;margin:0;width:50%}
select{font:inherit;color:inherit;min-height:44px;background:#fffef9;border:1px solid #cec6ad;padding:0 12px;margin:2px;border-radius:6px;max-width:100%}
.event{position:relative;border-left:1px solid #beaa77;padding:12px;flex-wrap:wrap;margin-left:0;border-bottom:1px dashed #b7996550}
.event:before{content:"";position:absolute;top:18px;left:-4px;width:7px;height:7px;background:#a5583e;transform:rotate(45deg)}
.event div{flex:1;min-width:min(100%,240px)}

.event button{margin:0}
.event button:last-child{margin-left:auto}
@container world (max-width:754px) and (min-height:405px){
 .atlas,.bonds{grid-template-columns:minmax(0,1fr);grid-template-rows:40% minmax(0,1fr);gap:var(--row)}
 .atlas.reading{grid-template-rows:minmax(0,1fr)}
 .reading .map{display:none}
 .map button{font-size:14px;padding:4px 8px;gap:6px}
 .map small{font-size:11px}
 .network button,.self{font-size:13px;padding:3px 6px}
 .network i,.self .portrait{width:34px}
 .self{max-width:36%}
 .bio{gap:10px;font-size:14px}
}
@container world (max-width:430px){
 .top{gap:1px}
 .top button{font-size:clamp(12px,3.8cqw,15px);padding-inline:0}
 .top button:first-child,.top button:last-child{flex:1.3}
 .directory .page-tabs button{font-size:13px;padding-inline:0}
 .event{gap:4px;padding:5px 8px}
 .row{gap:6px;font-size:14px}
 .row i{width:31px}
 .row span{font-size:13px}
}
@container world (max-height:404px){
 .atlas,.bonds{grid-template-columns:40% minmax(0,1fr);gap:6px}
 .reading.atlas{grid-template-columns:minmax(0,1fr)}
 .reading .map{display:none}
 .directory,.chronicle,.history{padding:5px}
 .map button{font-size:13px;padding:3px;gap:3px}
 .faces i{width:20px}
 .map small{font-size:11px}
 .network button,.self{font-size:12px;padding:2px}
 .network i,.self .portrait{display:none}
 .roster i{width:32px;margin:0}
 .roster button{display:flex;gap:4px;align-items:center;justify-content:center;padding:1px}
 .bio i{width:65px}
 .event{padding:6px;gap:6px}
 .tie,.tie p,.chapter,.chapter p,.afterword{padding:0;margin:0}
 .tie small,.afterword small{font-size:13px;line-height:1.45}
 .annals .chapter p{margin:0}
 .annals .afterword{line-height:1.35}
}
@container world (min-width:590px) and (max-height:404px){
 .network i{display:inline-block;vertical-align:middle;margin:0 5px 0 0;width:30px}
}
@container world (max-height:570px) and (max-width:754px){
 .network i,.self .portrait{display:none}
 .map small{font-size:10px}
}
</style>
