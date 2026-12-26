<script setup lang="ts">
import PanelPages from './PanelPages.vue'
import {computed} from 'vue'
import {spar,type State} from './engine'
import {blocked,trials} from './ascent'
import {names} from './world'
const props=defineProps<{s:State,index:number,ally:number}>()
const emit=defineEmits<{change:[],fight:[index:number,ally:number]}>()
const trial=computed(()=>trials[props.index])
const reason=computed(()=>blocked(props.s,props.index))
const run=computed(()=>{
 const {s,ally,index}=props
 return spar(s.equip,s.guard,index+6,s.rank,s.risk,s.arts,s.profile,s.relics.saved,s.relics.school,s.artifact.form,s.artifact.level,ally)
})
</script>
<template>
<PanelPages class="gate" :class="{storm:index===1}">
 <h3>{{trial.title}} · {{trial.boss}} <span>{{s.ascent.wins[index]?'✓ '+trial.token:'◇ '+trial.token}}</span></h3>
 <p>{{s.ascent.wins[index]?trial.victory:trial.tale}}</p>
 <p>{{trial.danger}}</p>
 <p v-if="reason">{{reason}}</p>
 <template v-else>
  <p :class="{risk:!run.won}">满血试算 · {{run.moves.length}} 回合{{run.won?'取胜':'撤回'}} · 剩余气血 {{run.hp}}</p>
  <p v-if="!run.won&&s.relics.school===3&&s.artifact.form===2&&s.artifact.level===4&&!s.guard" class="risk">四重引星铃让丹修开场就出招，满血时会浪费疗伤。可去人物页试试护体起手。</p>
  <p v-else-if="index===1&&!run.won&&s.rank===8&&s.artifact.form!==2" class="risk">中期独行较险。试试流光剑配雷修，直接进攻可让第一次眩晕赶上第三回合落雷。护体会推迟出招。</p>
  <p v-else-if="!run.won" class="risk">可试配流光剑加快绝技，改用雷修或镇岳印，也可{{s.rank<9?'先提升境界':'继续淬炼法宝'}}。</p>
  <button class="on" @click="emit('fight',index,ally)">{{s.ascent.wins[index]?'再战':'挑战'}}{{trial.boss}} · {{names[ally]||'独行'}}</button>
 </template>
 <button @click="emit('change')">调整护法 · {{names[ally]||'独行'}}</button>
</PanelPages>
</template>
<style scoped>
@media(max-width:380px){.gate p{font-size:14px;line-height:1.45}}
.gate{background:linear-gradient(118deg,#eef7ec 30%,#e5f5ebd9),var(--world-map) 35% 75%/cover;border:1px solid #b2caba;border-radius:10px;padding:14px}
.gate button{margin:6px 0 0}
.storm{background:linear-gradient(110deg,#f5f1fb 30%,#eae6f0d9),var(--world-map) 80% 0/cover;border-color:#c4b7d4;color:#382e57}
@media(max-height:400px){.gate{padding:6px}}
.gate h3{font:700 18px/1.5 var(--serif);display:flex;justify-content:space-between;flex-wrap:wrap;gap:3px;margin:0}
.gate p{margin:6px 0;font-size:15px;line-height:1.65}
.risk{color:#87381e}
</style>
