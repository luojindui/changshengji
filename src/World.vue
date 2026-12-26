<script setup lang="ts">
import {legacies as vows} from './ascent'
import {missions} from './companions'
import Companion from './Companion.vue'
import {benefits,legacies,stages,progress,discovered} from './legacy'
import {stories,policies} from './annals'
import {pairs,feuding} from './karma'
import {purpose as errand} from './encounters'
import {computed,ref,onUnmounted,nextTick} from 'vue'
import {linHarvested,date,npc,type State} from './engine'
import {names,places,traits,roots,kinds,jobs,goals,realms,threshold,needed,location,type RecordEntry} from './world'
const props=defineProps<{s:State,start:number}>()
const emit=defineEmits<{depart:[ally:number],claim:[serial:number],policy:[i:number],reward:[herbs:boolean],peace:[index:number,deadline:number],help:[serial:number],give:[id:number],pick:[],plan:[goal:string]}>()
const mode=ref(props.start===-3?4:props.start===-2?2:props.start<0?0:1),person=ref(Math.max(0,props.start)),place=ref(3)
const filter=ref(-2),type=ref(props.start===-2?5:-1),amount=ref(10),focus=ref(0)
const ties=[[24,22],[76,22],[24,78],[76,78]]
const positions=[[22,28],[78,26],[20,72],[74,74]]
const expanded=ref(false),detail=ref<HTMLElement>()
const marker='csj-location-'+Date.now()
function locate(i:number){
 place.value=i
 mode.value=0
 if(!expanded.value){
  history.pushState({locationView:marker},'')
  expanded.value=true
 }
 nextTick(()=>detail.value?.scrollIntoView({block:'nearest'}))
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
 if(i!==0)collapse()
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
const until=computed(()=>person.value?selected.value.end:props.s.stage===1?props.s.regen:props.s.stage===4?0:props.s.due)
const canGive=computed(()=>person.value?selected.value.level<realms.length-1&&selected.value.grass<needed(selected.value)&&selected.value.favor<100:props.s.stage<2)
function give(){
 if(canGive.value&&props.s.herb&&confirm('将一株百年灵芝赠给'+names[person.value]+'？此操作会消耗药材。'))emit('give',person.value)
}
function show(id:number){collapse();person.value=id;mode.value=1}
function log(id=-2){filter.value=id;type.value=-1;focus.value=0;amount.value=10;mode.value=2}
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
<div class="world">
 <div class="top">
  <button v-for="(m,i) in ['九州舆图','人物志','编年史','师友谱','故人同行']" :class="{on:mode===i}" @click="switchView(i)">{{m}}</button>
 </div>
 <Companion v-if="mode===4" :s="s" @depart="emit('depart',$event)" @claim="emit('claim',$event)" @person="show" @log="log();type=7"/>
 <section v-else-if="mode===0" class="atlas">
  <div class="map">
   <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M22 28Q40 13 78 26L74 74Q50 87 20 72Z M20 72Q35 38 78 26" fill="none" stroke="#794b27" stroke-dasharray="1 1" stroke-width=".48"/></svg>
   <button v-for="(pos,i) in positions" :style="{left:pos[0]+'%',top:pos[1]+'%'}" :aria-pressed="expanded&&place===i" @click="locate(i)">
    <span class="faces"><i v-for="id in at(i)" :style="portrait(id)"/></span>
    {{places[i]}} <b>{{at(i).length}}</b>
   </button>
   <small>数字为此地修士人数，含在途</small>
  </div>
  <article v-if="!expanded">
   <h2>行迹寻踪</h2>
   <p>轻触地名查看修士行踪。查看地图不会改变修行计划。</p>
   <button @click="locate(3)">查看百草谷</button>
   <div class="annals">
    <h2>山河纪事 · {{s.annals.done}} 篇</h2>
    <p v-if="s.ascent.ending" class="hint">结婴余韵 · {{vows[s.ascent.ending.choice]}}已收到 {{s.ascent.echoes}} 次。</p>
    <template v-if="s.annals.phase">
     <b>{{stories[s.annals.story][0]}} · {{names[s.annals.actor]}}</b>
     <p>{{stories[s.annals.story][s.annals.phase]}}</p>
    </template>
    <p v-else>{{s.annals.last||'山路初开，第一封急报即将抵达。'}}</p>
    <small class="timeline">{{remaining(s.annals.next)}}后{{s.annals.phase===2?'迎来结局 · 已定'+policies[s.annals.path+1]:s.annals.phase?'决定路线':'开启新篇'}}</small>
    <button v-for="(label,i) in policies" :key="label" :aria-pressed="s.annals.policy===i" :class="{on:s.annals.policy===i}" @click="emit('policy',i)">{{label}}</button>
    <small>济世救急，兴业修建设施，随缘由修士决定。转折时锁定，之后改选影响下一篇。每半小时一篇，离线照常推进。</small>
    <details><summary>乡望与长期回报</summary><small>新结局得 3 乡望，重逢得 2。每篇济世满 8 次，兑换灵草多 1 株；兴业满 8 次，兑换灵石多 10。</small></details>
    <details>
     <summary>结局图鉴 · {{s.annals.ends.filter(Boolean).length}} / 12 · 后记 {{discovered(s.annals.ends)}} / 18</summary>
     <div v-for="(story,i) in stories" :key="i"><b>{{story[0]}}</b>
      <small>已历 {{progress(s.annals.ends,i)}} 次</small>
      <p v-for="j in [0,1]" :key="j">{{policies[j+1]}} · {{s.annals.ends[i*2+j]?story[3+j]+' ×'+s.annals.ends[i*2+j]:'未解锁'}}</p>
      <small v-for="(n,k) in stages" :key="n">{{n}} 次 · {{progress(s.annals.ends,i)>=n?legacies[i][k]:'后记未解锁'}}</small><br>
     </div>
    </details>
    <b>乡望 {{s.annals.points}} · 每次兑换消耗 6</b><br>
    <button :disabled="s.annals.points<6" @click="emit('reward',true)">换灵草 ×{{4+benefits(s.annals.ends).grass}}</button>
    <button :disabled="s.annals.points<6" @click="emit('reward',false)">换灵石 ×{{40+benefits(s.annals.ends).gold}}</button>
    <button @click="log();type=6">纪事卷宗 →</button>
   </div>
   <div class="errand">
    <h2>山中同行 · 已结伴 {{s.encounters.done}} 次</h2>
    <template v-if="s.encounters.actor">
     <p>{{errand(s)}}</p>
     <p v-if="feuding(s,s.encounters.actor,s.encounters.partner)">两人失和，若归来前未和解，此次将各自修行。</p>
     <small>两人交情 {{people[s.encounters.actor].bonds[s.encounters.partner]}} / 100 · 达 50 后论剑、参悟各多得 3 修为</small>
     <small>还需 {{s.encounters.next-s.t}} 秒 · 无需干预，离线照常推进</small>
     <p v-if="s.encounters.supported">灵草已送出，静候归来。</p>
     <p v-else-if="feuding(s,s.encounters.actor,s.encounters.partner)">可在下方恩怨簿调停，和解后再送草。</p>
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
   </div>
   <div class="vendetta">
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
   </div>
   <h2>此刻山中</h2>
   <button class="row" v-for="(name,id) in names" @click="show(id)"><i :style="portrait(id)"/>{{name}}<span>{{purpose(id)}} ›</span></button>
  </article>
  <article v-else ref="detail" class="place-detail">
   <button style="float:right" @click="collapse">收起</button>
   <h2>{{places[place]}}</h2>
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
  </article>
 </section>
 <section v-else-if="mode===1">
  <article>
   <div class="roster">
    <button v-for="(name,i) in names" :aria-pressed="person===i" @click="show(i)"><i :style="portrait(i)"/>{{name}}</button>
   </div>
   <div class="bio"><i :style="portrait(person)"/><div><h2>{{names[person]}}</h2>{{stage(person)}} · {{person?roots[selected.root]:'水木'}}灵根<br>{{person?traits[selected.trait]:'谨慎重情'}} · 交情 {{selected.favor}}</div></div>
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
   <button @click="locate(here(person))">地图定位</button>
  </article>
  <article>
   <h2>师友往来</h2>
   <button class="row" v-for="j in [0,1,2,3].filter(i=>i!==person)" @click="show(j)">
    <i :style="portrait(j)"/>{{names[j]}}<span>{{!person&&j===2?'师父':person===2&&!j?'弟子':selected.bonds[j]>=50?'挚友 '+selected.bonds[j]:selected.bonds[j]?'切磋之交 '+selected.bonds[j]:'同门'}} ›</span>
   </button>
   <h2>近况</h2>
   <p v-for="e in latest"><small>{{date(e.t)}}</small><br>{{e.msg}}</p>
   <p v-if="!latest.length">尚未留下行迹。</p>
   <button @click="log(person)">查看生平 →</button>
  </article>
 </section>
 <section v-else-if="mode===3">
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
  <article>
   <h2>{{names[person]}} · {{stage(person)}}</h2>
   <p>与你的交情 {{selected.favor}} / 100</p>
   <progress :value="selected.favor" max="100"/>
   <p>{{latest[0]?.msg||'尚未留下行迹。'}}</p>
   <button class="on" @click="show(person)">查看人物志</button>
   <button @click="log(person)">查看生平 →</button>
   <h2>门中故交</h2>
   <button class="row" v-for="j in [0,1,2,3].filter(i=>i!==person)" @click="person=j"><i :style="portrait(j)"/>{{names[j]}}<span>{{!person&&j===2?'师父':person===2&&!j?'弟子':selected.bonds[j]>=50?'挚友':selected.bonds[j]?'切磋之交':'同门'}} {{selected.bonds[j]||''}}</span></button>
   <small>青线连你与同门，朱线为师承，金色虚线为切磋之交。点头像查看近况。</small>
  </article>
 </section>
 <article v-else class="history">
  <template v-if="!chain.length">
   <select v-model="filter" aria-label="人物筛选"><option :value="-2">全部人物</option><option :value="-1">{{s.profile.name}}</option><option v-for="(name,i) in names" :value="i">{{name}}</option></select>
   <select v-model="type" aria-label="事件筛选"><option :value="-1">全部事件</option><option v-for="(name,i) in kinds" :value="i">{{name}}</option></select>
  </template>
  <button v-else @click="focus=0">← 返回列表 · 此前行迹</button>
  <p v-if="!entries.length">尚无符合条件的记录。</p>
  <div class="event" v-for="e in chain.length?chain:entries.slice(0,amount)" :key="e.id">
   <div><small>{{date(e.t)}} · {{places[e.place]||'旧闻'}} · {{kinds[e.kind]}}</small><br>{{e.msg}}</div>
   <button v-if="e.person>=0" @click="show(e.person)">人物志</button>
   <button v-if="!chain.length&&prior(e)" @click="focus=e.id">追溯</button>
  </div>
  <button v-if="!chain.length&&entries.length>amount" @click="amount+=10">更早的记录</button>
 </article>
</div>
</template>
<style scoped>
.annals{margin-top:16px;background:#f3ebd8;border-left:4px solid #257869;padding:10px 14px}
.annals small{display:block;font-size:14px;color:#54432e;line-height:1.7}
.annals .timeline{font-weight:700;color:#17574b;margin:10px 0 4px}
.annals summary{padding:12px 0;color:#195249;cursor:pointer}
.annals button{margin:6px 4px 6px 0}
.vendetta{background:#f0ead8;padding:10px 14px;border-left:3px solid #98543c}
.tie{border-top:1px solid #c9b58b;padding-block:12px}
.tie small{display:block;margin-top:6px;color:#574434}
.errand{margin-block:12px;border-block:1px solid #b39862;padding:8px 4px 14px}
.errand small{display:block;font-size:15px;color:#51422f;line-height:1.65}
.errand button{margin:6px 0}
.top{text-align:center;padding:10px 0;border-bottom:1px solid #b69869}
.top{display:flex;justify-content:center;gap:3px}
.top button{flex:1;min-width:0;padding:4px 0;margin:0}
.map svg,.network svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.faces{display:flex;position:absolute;bottom:92%;left:50%;transform:translateX(-50%)}
.faces i{width:32px;margin:0 1px}
@media(min-width:1000px){.faces i{width:38px}}
@media(max-width:520px){.faces i{margin:0 -2px}}
.network{position:relative;aspect-ratio:1.16;align-self:center;background:linear-gradient(#fdf5e1bf,#fdf5e1c9),var(--world-map) center/cover}
.network button,.self{position:absolute;transform:translate(-50%,-50%);font-size:14px;text-align:center;white-space:nowrap}
.network button{background-color:#fff6df;padding:5px 8px}
.network i,.self .portrait{margin:0 auto 3px;width:clamp(38px,5vw,65px)}
.self{left:50%;top:50%;padding:4px 10px;background:#163733;color:#fff0c9;border:1px solid #ba9b5b;border-radius:6px;max-width:45%;white-space:normal;overflow-wrap:anywhere}
@media(max-width:520px){.network button{font-size:12px}.faces i{width:23px}.map .faces{bottom:89%}.network{aspect-ratio:1.24}.network+article{padding-block:4px}.network+article p{margin:4px 0}.top button{font-size:clamp(12px,3.6vw,14px)}.self{max-width:37%;font-size:12px}}
.atlas{grid-template-columns:1.65fr 1fr}
.place-detail{scroll-margin-bottom:72px}
.map{position:relative;background-size:100% 100%;aspect-ratio:1.5;align-self:start}
.map button{position:absolute;transform:translate(-50%,-50%);background:#fff8e5f5;color:#283f38;border:2px solid #b5945c;box-shadow:0 3px 10px #142c3960;white-space:nowrap;border-radius:20px}
.map button[aria-pressed=true]{background:#155b54;color:#fff9dd;border-color:#ffde88}
.map b{color:white;background:#9e4130;border-radius:50%;display:inline-block;min-width:1.5em}
.map small{position:absolute;bottom:0;right:0;background:#fff9e2e0;padding:1px 6px}
i{display:block;border:1px solid #b79965;border-radius:50%;width:38px;aspect-ratio:1}
.row,.bio,.roster,.event{display:flex;align-items:center;gap:10px}
.row{width:100%;padding:6px 8px}
.row span{margin-left:auto;font-size:14px}
.roster{gap:3px}
.roster button{flex:1;margin:0;padding:4px 0;border-color:transparent;font-size:14px}
.roster button[aria-pressed=true]{border-color:#ae8745;background:#d8e4cf;color:#194843}
.roster i{margin:0 auto;width:42px}
.bio{gap:18px;margin:18px 0}
.bio i{width:30%;border-radius:8px}
.bio h2{margin:0 0 6px}
.history{max-width:820px;margin:auto}
select{font:inherit;color:inherit;min-height:44px;background:#fff6df;border:1px solid #b79965;padding:0 12px;margin:2px}
.event{border-left:2px solid #b79965;padding:12px;flex-wrap:wrap;margin-left:6px;border-bottom:1px dashed #b7996580}
.event div{flex:1;min-width:min(100%,240px)}
@media(max-width:800px){.atlas{display:block}.map button{font-size:14px;padding:4px 9px}.map small{font-size:11px}.row{margin:3px 0}}
</style>
