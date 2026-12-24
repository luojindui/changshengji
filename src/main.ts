import {createApp} from 'vue'
import App from './App.vue'
import './style.css'
import './jade.css'
import jade from '../assets/scene/jade.png'
import map from '../assets/world/map.png'
import faces from '../assets/world/faces.png'

// Inline builds embed multi-megabyte PNGs. Keep CSS substitutions short.
function artwork(name:string,source:string){
 let url=source
 if(source.startsWith('data:')){
  const raw=atob(source.slice(source.indexOf(',')+1))
  const bytes=new Uint8Array(raw.length)
  for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
  url=URL.createObjectURL(new Blob([bytes],{type:'image/png'}))
 }
 document.documentElement.style.setProperty(name,'url("'+url+'")')
}
artwork('--world-map',map)
artwork('--faces',faces)
artwork('--jade',jade)
createApp(App).mount('#app')
