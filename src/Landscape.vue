<script setup lang="ts">
import {Application,Sprite,Texture,Graphics} from 'pixi.js'
import {onMounted,onBeforeUnmount,ref,watch} from 'vue'
import {pixels,type Pose} from './pixels'
import {finishers,vitality,type State,type Strike} from './engine'

const props=defineProps<{state:State,strike?:Strike,remote:boolean,motion:boolean,fps:number}>()
const host=ref<HTMLDivElement>()
const feedback=ref<Strike>()
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let started=-Infinity, timer=0,dispose=()=>{}
watch(()=>props.strike,v=>{
 started=performance.now()
 feedback.value=v
 clearTimeout(timer)
 timer=window.setTimeout(()=>feedback.value=undefined,1750)
})
onBeforeUnmount(()=>{clearTimeout(timer);dispose()})

onMounted(async()=>{
 const el=host.value!
 const app=new Application()
 await app.init({preference:'canvas',backgroundAlpha:0,autoStart:false,resizeTo:el,resolution:Math.min(2,devicePixelRatio),autoDensity:true})
 if(!el.isConnected){app.destroy();return}
 el.prepend(app.canvas)
 const cache=new Map<string,Texture>()
 function frame(kind:Parameters<typeof pixels>[0],i=0,robe=-1){
  const key=kind+i+':'+robe
  if(!cache.has(key)){
   const tex=Texture.from(pixels(kind,i,robe))
   tex.source.scaleMode='nearest'
   cache.set(key,tex)
  }
  return cache.get(key)!
 }
 const rear=app.stage.addChild(new Graphics())
 const actors=Array.from({length:19},()=>app.stage.addChild(new Sprite()))
 actors.forEach(a=>a.anchor.set(.5,1))
 const front=app.stage.addChild(new Graphics())
 // Match the new viewport before the next tick, even in reduced motion (4 FPS).
 const resize=new ResizeObserver(()=>{
  app.resize()
  el.style.backgroundSize=el.clientWidth>el.clientHeight*3.02?'100% 302%':'auto 302%'
  draw()
  app.render()
 })
 resize.observe(el)
 const sin=Math.sin
 function draw(){
  if(document.hidden)return
  const s=props.state, now=performance.now(), t=(reduced.matches||!props.motion)?0:now/1000
  const age=(now-started)/1000, effect=age<1.75?feedback.value:undefined
  const impact=effect&&age<.6&&!(reduced.matches||!props.motion)
  const run=(s.action==='赶路'||s.action==='寻敌')&&!effect&&!!s.left
  const meditate=s.action==='打坐'||s.action==='疗伤'
  const id=impact?effect.foe:s.foe
  const H=app.screen.height,scale=Math.min(H/134,app.screen.width/186),W=app.screen.width/scale
  if(!H||!W)return
  app.stage.scale.set(scale)
  const y=Math.round(.89*H/scale), x=W*(meditate?.49:run?.42:id>=0?.29:.4),target=W*.76
  const f=Math.floor(t*(run?9:4))%4
  const index=s.loc==='栖云居'?0:s.loc==='百草谷'||s.loc==='赤龙渊'?2:1
  const progress=s.action==='赶路'&&!(reduced.matches||!props.motion)?Math.min(1,(10-s.left+Math.max(0,Date.now()-s.anchor)/1000)/10):.5
  const center=H>app.screen.width&&index===0?.33:.5
  el.style.backgroundPosition=((run?progress:center)*100)+'% '+index*50+'%'
  rear.clear();front.clear()
  actors.forEach(a=>a.visible=false)
  function sprite(i:number,kind:Parameters<typeof pixels>[0],u:number,v:number,size=1,phase=0,flip=false){
   const a=actors[i];a.visible=true;a.texture=frame(kind,phase,i===3?s.wear[1]:-1)
   a.tint=0xffffff
   a.position.set(Math.round(u),Math.round(v));a.scale.set(flip?-size:size,size);a.rotation=0
   return a
  }
  // Wind-blown blossoms and faster foreground plants give a depth cue on the road.
  for(let i=0;i<28;i++){
   const u=((i*47+t*(run?-42:6))%W+W)%W,v=(i*23+t*(5+i%5))%(y-3)
   rear.rect(u,v,1.7,.9).fill({color:index===1?0xffb1c1:0xfff4ac,alpha:.72})
  }
  for(let i=0;i<9;i++){
   const u=((i*83-(run?t*88:0))%(W+40)+W+40)%(W+40)-20
   for(let j=-3;j<=3;j++)front.poly([u,H/scale+1,u+j*3,H/scale-8+Math.abs(j)+sin(i+j+t),u+2,H/scale+1]).fill(j%2?0x264456:0x396153)
  }
  const fox=x-Math.min(W*.175,48)
  sprite(0,'shadow',x,y+5,1.45)
  sprite(1,'shadow',fox,y+3,.88)
  sprite(2,run?'fox':'foxIdle',fox,y+2-(run?Math.abs(sin(t*8))*4:0),0.96,f)
  const recoil=effect&&effect.hurt>0&&age>.68&&age<.94&&!(reduced.matches||!props.motion)
  const pose:Pose=recoil?'recoil':impact?effect.hit?'cast':'brace':run?'run':meditate?'sit':s.action==='采药'?'pick':'idle'
  const shift=recoil?-6*sin((age-.68)*12):impact?sin(age*5)*4:0
  sprite(3,pose,x+shift,y-(meditate?4+sin(t*2):0),1.31,f)
  const [blade,,charm]=s.wear
  const tint=blade===6?0xff8756:blade===3?0x74fff6:blade===0?0xedbf83:0xffffff
  if(charm>=0){
   const v=y-(meditate?13:21)
   front.circle(x+shift+4,v,2).fill(charm===5?0x49ff9f:0xffe9a3)
   front.circle(x+shift+4,v,.8).fill(0x186255)
  }
  if(blade>=0&&id<0){
   const sword=sprite(13,'sword',x-18,y-18+sin(t*3)*2,1.1)
   sword.rotation=-1.23;sword.tint=tint
  }
  if(id>=0&&!impact){
   for(let i=0;i<s.swords;i++){
    const angle=t*1.8+i*Math.PI/3
    const sword=sprite(13+i,'sword',x+Math.cos(angle)*29,y-31+sin(angle)*27,.58)
    sword.rotation=angle+.8;sword.tint=tint
   }
  }
  if(index===2&&!s.regen)sprite(4,'herb',x+31,y,1.15)
  if(id>=0){
   const size=[1.62,1.48,1.65,2.1,1.8,2.2,2.05,1.95][id]
   sprite(5,'shadow',target,y+6,size)
   const lunge=effect&&!effect.loot&&!(reduced.matches||!props.motion)&&age>.55&&age<.95?sin((age-.55)*Math.PI/.4):0
   const foe=sprite(6,(['mouse','wolf','rock','boss','stag','lava','turtle','roc'] as const)[id],target+(impact&&age>.36?4:0)-lunge*14,y-lunge*3,size*(1+sin(t*4)*.016),f,id!==2&&id!==5)
   if(id>=6){
    const charge=s.round%(id===6?4:3)
    const color=id===6?0x7bffde:0xc7acff
    rear.circle(target,y-32,39+sin(t*2)).stroke({width:.65,color,alpha:.43})
    for(let j=0;j<=charge;j++){
     const angle=t*1.2+j*Math.PI/2
     rear.circle(target+Math.cos(angle)*39,y-32+sin(angle)*38,2).fill(color)
    }
   }
   if(lunge>.45){
    for(let i=0;i<3;i++)front.moveTo(x+22+i*5,y-42).lineTo(x-8+i*5,y-14).stroke({color:0xffaa74,width:1.3,alpha:lunge})
   }
   if(impact&&age>.4&&effect.loot)foe.alpha=Math.max(0,(.6-age)*5)
   else foe.alpha=1
   const barY=y-[26,33,46,48,65,68,52,75][id]
   const life=Math.min(vitality[id],s.life+(impact&&age<.38?effect.hit:0))
   rear.rect(target-22,barY-1,44,6).fill(0xffeabc)
    .rect(target-21,barY,42,4).fill(0x241b37)
    .rect(target-20,barY+1,40*life/vitality[id],2).fill(index===2?0xffdc57:0xff7464)
  }
  if(meditate||s.foe>=0&&s.shield){
   for(let i=0;i<3;i++)rear.ellipse(x,y-2,24+3*i+sin(t*2),4+i).stroke({color:0x8dfff4,width:.8,alpha:.85-i*.2})
   for(let i=0;i<15;i++){
    const v=(t*12+i*7)%49
    rear.rect(x+sin(i*27+t)*25,y-v,1,2).fill({color:0xbaffed,alpha:1-v/49})
   }
   if(!meditate)front.circle(x,y-29,31).stroke({color:0x77ffdf,width:1.5})
  }
  if(impact&&effect.hit){
   const n=finishers.includes(effect.move)?6:effect.move==='普攻'?1:blade===3?3:2
   for(let i=0;i<n;i++){
    const p=Math.min(1,age*2.45)
    const u=x+20+(target-x-20)*p,v=y-14-(1-p)*(15+7*i)
    rear.moveTo(u-26,v-4).lineTo(u,v-4).stroke({color:blade===6?0xff874a:0xa0ffef,width:3,alpha:.7})
    const sword=sprite(7+i,'sword',u,v)
    sword.rotation=Math.atan2(15+7*i,target-x-20);sword.tint=tint
   }
   if(age>.38)for(let i=0;i<18;i++){
    const r=(age-.38)*110
    front.rect(target+r*sin(i*4),y-16+r*Math.cos(i*4),2,2).fill(0xffea84)
   }
  }
 }
 function cadence(){app.ticker.maxFPS=(reduced.matches||!props.motion)?4:props.fps}
 cadence()
 reduced.addEventListener('change',cadence)
 app.ticker.add(draw)
 app.start()
 dispose=()=>{resize.disconnect();reduced.removeEventListener('change',cadence);app.destroy(true,{children:true});cache.forEach(t=>t.destroy(true))}
})
</script>
<template>
 <div ref="host" class="landscape" :style="{backgroundImage:remote?'var(--mountains)':'var(--lands)'}" aria-hidden="true"></div>
 <div v-if="feedback" class="fx" :class="{still:!motion}" :key="started">
  <b>{{feedback.move}}{{feedback.hurt?' · −'+feedback.hurt:''}}</b>
  <b v-if="feedback.hit">−{{feedback.hit}}</b>
  <span v-if="feedback.loot">{{feedback.loot}}</span>
 </div>
</template>
<style scoped>
.landscape,.fx{position:absolute;inset:0;overflow:hidden;pointer-events:none}
.landscape{background-repeat:no-repeat;background-size:auto 302%;background-position:50% 0;background-color:#213b54}
.landscape :deep(canvas){display:block}
.fx{color:white;text-shadow:0 1px 4px #13213b;font:bold clamp(14px,2vw,20px) serif}
.fx b,.fx span{position:absolute;left:29%;top:50%;transform:translateX(-50%);white-space:nowrap;animation:drift 1.2s .32s both}
.fx b{background:#10273ae0;border-radius:4px;padding:2px 6px}
.fx b+b{left:76%;color:#ffe698;font-size:1.3em}
.fx span{top:34%;left:50%;max-width:94%;white-space:normal;font-size:clamp(12px,1.6vw,18px);color:#ffe599;padding:4px 10px;background:#362419eb;border-radius:4px;animation-delay:.55s}
@keyframes drift{from{opacity:0}25%,78%{opacity:1}to{opacity:0;translate:0 -24px}}
.fx.still b,.fx.still span{animation:none}
@media(prefers-reduced-motion:reduce){.fx b,.fx span{animation:none}}
</style>
