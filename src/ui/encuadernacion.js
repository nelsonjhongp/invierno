import {traducir} from '../idioma.js'
import {portada} from '../objetos/tapa.js'
import textoBase from '../../content/tapa.json'
const texto=traducir('tapa',textoBase)
import estilos from './encuadernacion.css'
const reducido=()=>matchMedia('(prefers-reduced-motion: reduce)').matches

export function encuadernar(content,keys,button){
 let timeout,cover
 function retirar(){
  clearTimeout(timeout)
  cover?.remove()
  cover=null
  content.querySelector('.spread')?.classList.remove('cerrado')
 }
 function mostrar(auto){
  retirar()
  const spread=content.querySelector('.spread')
  spread.classList.add('cerrado')
  cover=button(texto.abrir,'',abrir)
  cover.className='tapa'
  const imagen=new Image()
  imagen.src=portada
  imagen.alt=texto.titulo
  cover.append(imagen)
  content.append(cover)
  if(auto)timeout=setTimeout(abrir,1150)
  else cover.focus({preventScroll:true})
 }
 function abrir(){
  if(!cover)return
  clearTimeout(timeout)
  if(reducido())return retirar()
  const tapa=cover
  tapa.inert=true
  const spread=content.querySelector('.spread')
  spread.classList.remove('cerrado')
  spread.animate([{opacity:0,translate:'15% 0',scale:.86},{opacity:1,translate:'0 0',scale:1}],{duration:490,easing:'ease-out'})
  tapa.animate([{transform:'perspective(1400px) rotateY(0deg)'},{transform:'perspective(1400px) translateX(32%) rotateY(-96deg)',opacity:.1}],{duration:460,easing:'ease-in'}).onfinish=()=>{
   if(cover===tapa)retirar()
  }
 }
 return {retirar,abrir,mostrar,get visible(){return !!cover},
  configurar(spread,actual,ultimo,modo){
   spread.classList.add('cosido')
   spread.style.setProperty('--izq',(1+5*actual/Math.max(1,ultimo))+'px')
   spread.style.setProperty('--der',(6-5*actual/Math.max(1,ultimo))+'px')
   if(modo==='tapa'){
    const volver=button(texto.portada,'❄',()=>mostrar(false))
    volver.title=texto.portada
    keys.insertBefore(volver,keys.lastChild)
   }
  }
 }
}
export function pasarHoja(spread,old,d){
 if(reducido())return
 const horizontal=!matchMedia('(max-aspect-ratio: 4/5)').matches
 const axis=horizontal?'Y':'X'
 const angle=horizontal?-90*d:90*d
 const back=spread.children[d===1?0:1]
 const below=old.parentElement.children[d===1?0:1]
 for(const leaf of [old,below]){
  leaf.inert=true
  leaf.classList.add('turning')
  leaf.classList.toggle('back',leaf===old?d<0:d>0)
  spread.append(leaf)
 }
 below.style.zIndex=1
 back.style.zIndex=2
 const edge=a=>({transform:'rotate'+axis+'('+a+'deg)',filter:'brightness(.69)'})
 const flat={transform:'none',filter:'brightness(1)'}
 const half=235
 old.animate([flat,edge(angle)],{duration:half,easing:'ease-in',fill:'forwards'}).onfinish=()=>old.remove()
 back.animate([edge(-angle),flat],{delay:half,duration:half,easing:'ease-out',fill:'backwards'}).onfinish=()=>{
  below.remove()
  back.style.zIndex=''
 }
}
export {estilos}
