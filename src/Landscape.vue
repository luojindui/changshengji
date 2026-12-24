<script setup lang="ts">
import {Application,Sprite,Texture,Graphics} from 'pixi.js'
import {onMounted,onBeforeUnmount,ref,watch} from 'vue'
import {pixels,type Pose} from './pixels'
import type {State,Strike} from './engine'
import atlas from '../assets/scene/lands.png'

const props=defineProps<{state:State,strike?:Strike}>()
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
 function frame(kind:Parameters<typeof pixels>[0],i=0){
  const key=kind+i
  if(!cache.has(key)){
   const tex=Texture.from(pixels(kind,i))
   tex.source.scaleMode='nearest'
   cache.set(key,tex)
  }
  return cache.get(key)!
 }
 const rear=app.stage.addChild(new Graphics())
 const actors=Array.from({length:13},()=>app.stage.addChild(new Sprite()))
 actors.forEach(a=>a.anchor.set(.5,1))
 const front=app.stage.addChild(new Graphics())
 const resize=new ResizeObserver(()=>app.resize())
 resize.observe(el)
 const sin=Math.sin
 function draw(){
  if(document.hidden)return
  const s=props.state, now=performance.now(), t=reduced.matches?0:now/1000
  const age=(now-started)/1000, effect=age<1.75?feedback.value:undefined
  const impact=effect&&age<.6&&!reduced.matches
  const run=(s.action==='赶路'||s.action==='寻敌')&&!effect&&!!s.left
  const meditate=s.action==='打坐'||s.action==='疗伤'
  const id=impact?effect.foe:s.foe
  const H=app.screen.height,scale=H/120,W=app.screen.width/scale
  if(!H||!W)return
  app.stage.scale.set(scale)
  const y=107, x=W*(meditate?.49:run?.42:id>=0?.29:.4),target=W*.76
  const f=Math.floor(t*(run?9:4))%4
  const index=s.loc==='栖云居'?0:s.loc==='百草谷'?2:1
  const progress=s.action==='赶路'&&!reduced.matches?Math.min(1,(10-s.left+Math.max(0,Date.now()-s.anchor)/1000)/10):.5
  el.style.backgroundPosition=(progress*100)+'% '+index*50+'%'
  rear.clear();front.clear()
  actors.forEach(a=>a.visible=false)
  function sprite(i:number,kind:Parameters<typeof pixels>[0],u:number,v:number,size=1,phase=0,flip=false){
   const a=actors[i];a.visible=true;a.texture=frame(kind,phase)
   a.position.set(Math.round(u),Math.round(v));a.scale.set(flip?-size:size,size);a.rotation=0
   return a
  }
  // Wind-blown blossoms and faster foreground plants give a depth cue on the road.
  for(let i=0;i<28;i++){
   const u=((i*47+t*(run?-42:6))%W+W)%W,v=(i*23+t*(5+i%5))%104
   rear.rect(u,v,1.7,.9).fill({color:index===1?0xffb1c1:0xfff4ac,alpha:.72})
  }
  for(let i=0;i<9;i++){
   const u=((i*83-(run?t*88:0))%(W+40)+W+40)%(W+40)-20
   for(let j=-3;j<=3;j++)front.poly([u,121,u+j*3,112+Math.abs(j)+sin(i+j+t),u+2,121]).fill(j%2?0x264456:0x396153)
  }
  const fox=x-Math.min(W*.175,48)
  sprite(0,'shadow',x,y+5,1.45)
  sprite(1,'shadow',fox,y+3,.88)
  sprite(2,'fox',fox,y+2-(run?Math.abs(sin(t*8))*4:0),1.05,f)
  const pose:Pose=impact?'cast':run?'run':meditate?'sit':s.action==='采药'?'pick':'idle'
  sprite(3,pose,x+(impact?sin(age*5)*4:0),y-(meditate?4+sin(t*2):0),1.48,f)
  if(index===2&&!s.regen)sprite(4,'herb',x+31,y,1.15)
  if(id>=0){
   const size=[1.3,1.48,1.65,2.1][id]
   sprite(5,'shadow',target,y+6,size)
   const foe=sprite(6,(['mouse','wolf','rock','boss'] as const)[id],target+(impact&&age>.36?4:0),y,size*(1+sin(t*4)*.016),f,id!==2)
   if(impact&&age>.4&&effect.loot)foe.alpha=Math.max(0,(.6-age)*5)
   else foe.alpha=1
   const barY=y-[23,33,46,48][id]
   rear.rect(target-21,barY,42,4).fill(0x291831).rect(target-20,barY+1,40*s.life/[40,65,90,260][id],2).fill(0xf56544)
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
   const n=effect.move==='万剑归宗'?6:effect.move==='普攻'?1:2
   for(let i=0;i<n;i++){
    const p=Math.min(1,age*2.45)
    const u=x+20+(target-x-20)*p,v=y-14-(1-p)*(15+7*i)
    rear.moveTo(u-26,v-4).lineTo(u,v-4).stroke({color:0xa0ffef,width:3,alpha:.7})
    sprite(7+i,'sword',u,v).rotation=Math.atan2(15+7*i,target-x-20)
   }
   if(age>.38)for(let i=0;i<18;i++){
    const r=(age-.38)*110
    front.rect(target+r*sin(i*4),y-16+r*Math.cos(i*4),2,2).fill(0xffea84)
   }
  }
 }
 function cadence(){app.ticker.maxFPS=reduced.matches?4:30}
 cadence()
 reduced.addEventListener('change',cadence)
 app.ticker.add(draw)
 app.start()
 dispose=()=>{resize.disconnect();reduced.removeEventListener('change',cadence);app.destroy(true,{children:true});cache.forEach(t=>t.destroy(true))}
})
</script>
<template>
 <div ref="host" class="landscape" :style="{backgroundImage:'url('+atlas+')'}" aria-hidden="true"></div>
 <div v-if="feedback" class="fx" :key="started">
  <b>{{feedback.move}}{{feedback.hurt?' · −'+feedback.hurt:''}}</b>
  <b v-if="feedback.hit">−{{feedback.hit}}</b>
  <span v-if="feedback.loot">{{feedback.loot}}</span>
 </div>
</template>
<style scoped>
.landscape,.fx{position:absolute;inset:0;overflow:hidden;pointer-events:none}
.landscape{background-size:auto 302%;background-position:50% 0;background-color:#213b54}
.landscape :deep(canvas){display:block}
.fx{color:white;text-shadow:0 1px 4px #13213b;font:bold clamp(14px,2vw,20px) serif}
.fx b,.fx span{position:absolute;left:29%;top:41%;transform:translateX(-50%);white-space:nowrap;animation:drift 1.2s .32s both}
.fx b+b{left:76%;color:#ffe698;font-size:1.3em}
.fx span{top:24%;left:67%;color:#ffe599;padding:4px 10px;background:#362419eb;border-radius:4px;animation-delay:.55s}
@keyframes drift{from{opacity:0}25%,78%{opacity:1}to{opacity:0;translate:0 -24px}}
@media(prefers-reduced-motion:reduce){.fx b,.fx span{animation:none}}
</style>
