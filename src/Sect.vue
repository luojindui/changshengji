<script setup lang="ts">
import {ref} from 'vue'
import {caps,enemies,stats,planLabel,type State} from './engine'
import {names} from './world'
import {titles,zones,orders,requirements,rewards,goods,letters,owned,price,trade,join,accept,progress,turnIn,redeem,unlocked,raid,reply,triggers,trips,route,type Route} from './sect'
import PanelPages from './PanelPages.vue'
import PageTabs from './PageTabs.vue'
const props=defineProps<{s:State,entry:string}>()
const emit=defineEmits<{edit:[fn:(s:State)=>void],leave:[]}>()
const page=ref(props.entry==='飞书'?4:0)
const tabs=['山门','悬赏','坊市','秘境','飞书','行程']
function challenge(i:number){
 emit('edit',s=>{if(raid(s,i))emit('leave')})
}
function answer(i:number,yes:boolean){
 emit('edit',s=>{
  reply(s,i,yes)
  if(i===3&&yes&&s.sect.escort)emit('leave')
 })
}
function rule(i:number,key:'when'|'act'|'limit',e:Event){
 const v=Number((e.target as HTMLInputElement).value)
 emit('edit',s=>{
  const r=s.sect.routes[i]
  r[key]=Math.min(key==='limit'&&[3,4].includes(r.when)?100:999,Math.max(0,Math.floor(v)||0))
  if(key==='when')r.limit=[0,3,3,50,90,0][v]
 })
}
function shift(i:number,offset:number){
 emit('edit',s=>{
  const list=s.sect.routes
  const [r]=list.splice(i,1)
  if(offset)list.splice(i+offset,0,r)
 })
}
function add(s:State){
 if(s.sect.routes.length<8)s.sect.routes.push({when:5,limit:0,act:2,on:false} as Route)
}
</script>
<template>
<div class="sect panel-layout">
 <div class="banner" :class="{short:page!==0}">
  <div><strong>青云宗</strong><span>{{titles[s.sect.title]}}　·　贡献 {{s.sect.credit}}</span></div>
 </div>
 <PageTabs class="tabs" :items="tabs" :mark="s.sect.letters.includes(1)?4:-1" v-model="page"/>
 <div class="panel-section">
 <PanelPages :key="page">
 <template v-if="page===0">
   <h2>弟子名册</h2>
   <template v-if="!s.sect.title">
    <p>修至炼气即可入门。完成悬赏积累贡献，晋升内门后可兑换结金丹。</p>
    <button data-guide-action class="on" :disabled="!s.rank" @click="emit('edit',join)">{{s.rank?'拜入外门 · 领 20 灵石':'炼气后开放'}}</button>
   </template>
   <template v-else>
    <p>{{s.profile.name}} · {{titles[s.sect.title]}}　已完成 {{s.sect.completed}} 份悬赏</p>
    <progress :value="s.sect.merit" max="100"/>
    <p>累计贡献 {{s.sect.merit}}　40 入内门 · 100 晋亲传</p>
   </template>
   <button v-if="s.sect.title" class="on" @click="page=1">悬赏榜 · {{s.sect.contract<0?'接取任务':orders[s.sect.contract]}} →</button>
   <h2>结丹之路</h2>
   <p>筑基圆满后，修满 9600 修为、通关两处秘境、备齐结金丹，即可在主场景结丹。</p>
   <button :disabled="s.sect.title<2||s.sect.credit<40||s.sect.elixir||s.rank>=7" @click="emit('edit',redeem)">{{s.rank>=7?'金丹已成':s.sect.elixir?'已领结金丹':'兑换结金丹 · 40 贡献'}}</button>
   <button @click="page=3">前往秘境</button>
 </template>
 <template v-else-if="page===1">
   <h2>悬赏榜</h2>
   <small>一次接一单，交付另得 15 灵石。物资任务在交付时扣料。</small>
   <div v-for="(o,i) in orders" class="line order" :class="{accepted:s.sect.contract===i}">
    <div>
    <b>{{o}}</b> <span>{{rewards[i]}} 贡献</span>
    <p>{{['接单后击败 8 只妖兽','交付 6 份灵草','交付 3 块玄铁'][i]}}</p>
    </div>
    <div v-if="s.sect.contract===i">
     <button class="on" :disabled="progress(s)<requirements[i]" @click="emit('edit',turnIn)">交付 {{Math.min(progress(s),requirements[i])}} / {{requirements[i]}}</button>
     <button @click="emit('edit',g=>g.sect.contract=-1)">放弃</button>
    </div>
    <button v-else :disabled="!s.sect.title||s.sect.contract>=0" @click="emit('edit',g=>accept(g,i))">接取</button>
   </div>
 </template>
 <template v-else-if="page===2">
  <h2>清河坊市</h2>
  <p>库存少时涨价。每个游戏日补货、消耗各一类，距下次更新 {{60-s.t%60}} 秒。商行余款 {{s.sect.cash}} 灵石。</p>
  <div class="line market" v-for="(item,i) in goods">
   <b>{{item}}　持有 {{owned(s)[i]}} · 在售 {{s.sect.stock[i]}}</b>
   <div><button :disabled="!s.sect.stock[i]||s.gold<price(s,i).buy" @click="emit('edit',g=>trade(g,i,true))">买入 1 · {{price(s,i).buy}}</button>
   <button :disabled="!owned(s)[i]||s.sect.stock[i]>=40||s.sect.cash<price(s,i).sell" @click="emit('edit',g=>trade(g,i,false))">卖出 1 · {{price(s,i).sell}}</button></div>
  </div>
 </template>
 <template v-else-if="page===3">
  <p class="note">当前行动结束后出发，受伤先疗伤。可在人物页试剑。</p>
  <div v-for="(z,i) in zones" class="pass">
   <div class="zone" :class="{fire:i===1}"></div>
   <div><h2>{{z}} · {{enemies[i+4]}}</h2>
   <p>{{i?'每三回合重击，额外造成 16 伤害。':'每四回合打散一柄飞剑。'}}</p>
   <p>{{i?'筑基中期且已通关寒月峡':'筑基初期开放'}} · 胜利得 {{i?75:45}} 灵石</p>
   <button class="on" :disabled="!unlocked(s,i)||s.sect.expedition>=0||s.foe>=4" @click="challenge(i)">挑战一次</button>
   已胜 {{s.sect.wins[i]}} 次
   </div>
  </div>
 </template>
 <template v-else-if="page===4">
  <h2>飞书 · {{s.sect.letters.filter(n=>n===1).length}} 封待回复</h2>
  <p v-if="!s.sect.letters.some(Boolean)">尚无来信。炼气后，收获灵草、攒够玄铁或突破筑基都可能引来同门飞书。</p>
  <template v-for="(l,i) in letters">
   <div v-if="s.sect.letters[i]" class="mail">
    <b class="sender"><i aria-hidden="true" :style="{backgroundPosition:(l.who%2)*100+'% '+Math.floor(l.who/2)*100+'%'}"/>{{names[l.who]}} · {{l.title}}</b><p>{{l.text}}</p>
    <template v-if="s.sect.letters[i]===1">
     <button class="on" :disabled="i===1?s.arts.grass<4:i===2?s.arts.ore<2:i===3&&(s.foe>=4||s.sect.expedition>=0)" @click="answer(i,true)">应允</button>
     <button @click="answer(i,false)">婉拒</button>
    </template>
    <small v-else>{{s.sect.letters[i]===2?'已应允':'已婉拒'}}</small>
   </div>
  </template>
 </template>
 <template v-else>
  <h2>自动行程</h2>
  <p>行动结束时从上到下匹配第一条可用规则。疗伤、已安排的采药和秘境优先。未匹配时恢复「{{planLabel(s)}}」。</p>
  <div class="line-buttons"><button class="on" @click="emit('edit',g=>g.sect.enabled=!g.sect.enabled)">{{s.sect.enabled?'暂停行程':'开启行程'}}</button>
  <button :disabled="s.sect.routes.length>=8" @click="emit('edit',add)">新增规则</button></div>
  <p>当前匹配 · {{trips[route(s,stats(s).max,caps[s.rank])]||'默认计划'}}</p>
  <div class="line route" v-for="(r,i) in s.sect.routes">
   <button :class="{on:r.on}" @click="emit('edit',g=>g.sect.routes[i].on=!r.on)">{{i+1}} · {{r.on?'开':'关'}}</button>
   <select :aria-label="'条件'+i" :value="r.when" @change="rule(i,'when',$event)"><option v-for="(t,k) in triggers" :value="k">{{t}}</option></select>
   <input type="number" min="0" :aria-label="'阈值'+i" :disabled="!r.when||r.when===5" :value="r.limit" @change="rule(i,'limit',$event)">
   <select :aria-label="'行动'+i" :value="r.act" @change="rule(i,'act',$event)"><option v-for="(t,k) in trips" :value="k">{{t}}</option></select>
   <div><button aria-label="上移" :disabled="!i" @click="shift(i,-1)">↑</button><button aria-label="下移" :disabled="i===s.sect.routes.length-1" @click="shift(i,1)">↓</button><button @click="shift(i,0)">删除</button></div>
  </div>
 </template>
 </PanelPages>
 </div>
</div>
</template>
<style scoped>
.sect{container:sect / size}
.banner,.zone{background:var(--mountains) center top / 100% 302%;position:relative;border-radius:9px}
.banner{height:clamp(88px,32%,220px);background-size:100% auto;background-position:center 7%}
.banner>div{position:absolute;inset:auto 0 0;display:flex;align-items:center;gap:16px;padding:32px 22px 12px;background:linear-gradient(transparent,#0c282ad9);color:#fff8dd;text-shadow:0 1px 5px #132f30;border-radius:8px}
.banner span{border-left:1px solid #e4bd6b;padding-left:16px}
strong{font:700 28px var(--brush);letter-spacing:.15em}
.short{height:clamp(60px,19%,118px);background-position:center 10%}
.zone{background-position:center 50%}.fire{background-position:center bottom}
.line:not(.route){display:flex;align-items:center;gap:6px;justify-content:space-between}
.line,.mail,.pass{padding:9px 0;border-top:1px solid #b3996550;flex-wrap:wrap}
.pass{display:grid;grid-template-columns:minmax(0,.85fr) minmax(0,1fr);gap:14px}
.pass p{margin:2px 0}
.mail .sender{margin-bottom:6px}
.order b,.sender{font:700 17px var(--serif)}
.order span{color:#91432c;font-size:13px;margin-left:6px}
.order p{margin:4px 0 0;color:var(--muted);font-size:14px}
.order>div+div{display:flex}
.order.accepted{border-left:3px solid var(--jade-deep);padding-left:10px;background:#edf3e9}
.order button{margin:0 2px}
.sender{display:flex;align-items:center;gap:12px}
.sender i{width:44px;aspect-ratio:1;background:var(--faces) 0 0/200% 200%;border:1px solid #b9a675;border-radius:50%}
.route{display:grid;grid-template-columns:80px 1fr 95px 1fr auto;gap:10px;align-items:center;padding:9px 6px}
.route button{min-width:44px}
select,input{font:inherit;min-height:44px;color:inherit;background:#fffef9;border:1px solid #cec6ad;border-radius:6px;min-width:0;padding:0 5px;width:100%}
@container sect (max-width:750px){
 .banner{background-size:100% 302%;background-position:center top}
 .banner>div{padding:18px 14px 9px;font-size:14px;gap:10px}
 .banner span{padding-left:10px}
 strong{font-size:23px}
 .short{background-size:100% auto;background-position:center 6%}
 .route{grid-template-columns:68px 1fr 64px;gap:4px;padding-inline:0}
 .route select:last-of-type{width:108px;max-width:none}
 .route div{grid-column:2/4;justify-self:end}
 .route button{padding-inline:5px;margin-inline:1px}
 .pass{grid-template-columns:minmax(0,1fr);gap:8px}
 .zone{height:clamp(50px,14cqh,105px)}
}
@container sect (max-height:480px){
 .banner{height:68px;background-size:100% auto;background-position:center 8%}
 .banner.short{height:44px}
 .banner>div{padding:10px 12px 6px}
 strong{font-size:20px}
 .zone{display:none}
 .pass{display:block}
 .mail,.line,.pass{padding:3px 0}
 .mail .sender{font-size:16px;margin-bottom:2px}
 .sender i{width:33px}
}
@container sect (max-height:360px){
 .banner{display:none}
 .panel-section{padding:6px}
 .mail p{margin:2px 0}
 .pass h2{margin:0}
}
</style>
