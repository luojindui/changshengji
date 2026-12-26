import {createApp} from 'vue'
import './style.css'
import './jade.css'
import './journey.css'
import './panels.css'
import App from './App.vue'
import mountains from '../assets/scene/sect.webp'
import atlas from '../assets/scene/lands.webp'
import jade from '../assets/scene/jade.webp'
import map from '../assets/world/map.webp'
import faces from '../assets/world/faces.webp'

// Inline builds embed WebP images. Keep CSS substitutions short.
function artwork(name:string,source:string){
 let url=source
 if(source.startsWith('data:')){
  const raw=atob(source.slice(source.indexOf(',')+1))
  const bytes=new Uint8Array(raw.length)
  for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
  url=URL.createObjectURL(new Blob([bytes],{type:'image/webp'}))
 }
 document.documentElement.style.setProperty(name,'url("'+url+'")')
}
artwork('--mountains',mountains)
artwork('--lands',atlas)
artwork('--world-map',map)
artwork('--faces',faces)
artwork('--jade',jade)
createApp(App).mount('#app')
