import {tr} from '../idioma.js'
import css from './pausa.css'

const defaults={volume:100,sensitivity:100,scale:100}
const storage='invierno.ajustes.1'
export function ajustes(){
 const result={...defaults}
 try{
  const saved=JSON.parse(localStorage.getItem(storage))
  for(const [k,min,max] of [['volume',0,100],['sensitivity',25,200],['scale',65,100]]){
   if(Number.isFinite(saved?.[k]))result[k]=Math.min(max,Math.max(min,saved[k]))
  }
 }catch{}
 return result
}

export function menuPausa(values,resume,apply){
 document.head.appendChild(document.createElement('style')).textContent=css
 const panel=document.createElement('dialog')
 panel.id='pausa'
 panel.setAttribute('aria-labelledby','pausa-titulo')
 const action=(id,key,text)=>`<button class="${id}"><kbd>${key}</kbd> ${text}</button>`
 const range=(key,title,min,max)=>`<label><span>${title}</span><input name="${key}" type="range" min="${min}" max="${max}" step="5"><output></output></label>`
 const back=action('volver','Esc',tr('Volver'))
 panel.innerHTML=`
 <section data-view="inicio">
  <h2 id="pausa-titulo">${tr('En pausa')}</h2>
  <nav>${action('seguir','P',tr('Continuar'))}${action('ajustes','A',tr('Ajustes'))}${action('controles','C',tr('Controles'))}</nav>
 </section>
 <section data-view="ajustes" hidden>
  <h2 id="titulo-ajustes">${tr('Ajustes')}</h2>
  <div class="lista">
   ${range('volume',tr('Volumen'),0,100)}
   ${range('sensitivity',tr('Sensibilidad del ratón'),25,200)}
   ${range('scale',tr('Resolución 3D'),65,100)}
   <button class="pantalla">${tr('Pantalla completa')} <span></span></button>
  </div>
  <nav><span><kbd>↑ ↓</kbd> ${tr('Elegir')}</span><span><kbd>← →</kbd> ${tr('Ajustar')}</span>${action('restaurar','R',tr('Restablecer'))}${back}</nav>
 </section>
 <section data-view="controles" hidden>
  <h2 id="titulo-controles">${tr('Controles')}</h2>
  <dl>${[['W A S D',tr('Caminar')],[tr('Mayús'),tr('Correr')],[tr('Ratón'),tr('Mirar')],['E',tr('Interactuar')],['R',tr('Acariciar o cambiar de pista')],['Q / Esc',tr('Volver')],['P',tr('Pausar o continuar')]].map(([k,v])=>`<dt><kbd>${k}</kbd></dt><dd>${v}</dd>`).join('')}</dl>
  <nav>${back}</nav>
 </section>`
 document.body.append(panel)
 const inputs=panel.querySelectorAll('input')
 const full=panel.querySelector('.pantalla')
 const status=()=>full.querySelector('span').textContent=document.fullscreenElement?tr('Activada'):tr('Desactivada')
 full.hidden=!document.fullscreenEnabled
 document.addEventListener('fullscreenchange',status)
 full.onclick=async()=>{
  try{
   if(document.fullscreenElement)await document.exitFullscreen()
   else await document.documentElement.requestFullscreen()
  }catch{full.querySelector('span').textContent=tr('No disponible')}
 }
 function sync(){
  for(const input of inputs){
   input.value=values[input.name]
   input.nextElementSibling.value=input.value+' %'
   input.style.setProperty('--nivel',100*(input.value-input.min)/(input.max-input.min)+'%')
  }
  status()
 }
 function save(){
  sync()
  apply()
  try{localStorage.setItem(storage,JSON.stringify(values))}catch{}
 }
 panel.oninput=e=>{values[e.target.name]=e.target.valueAsNumber;save()}
 const reset=()=>{Object.assign(values,defaults);save()}
 panel.querySelector('.restaurar').onclick=reset
 panel.querySelector('.seguir').onclick=resume
 const items=()=>[...panel.querySelectorAll('section:not([hidden]) :is(button,input):not([hidden])')]
 function view(name){
  const last=panel.dataset.view
  panel.dataset.view=name
  for(const section of panel.children)section.hidden=section.dataset.view!==name
  panel.setAttribute('aria-labelledby',name==='inicio'?'pausa-titulo':'titulo-'+name)
  const focus=name==='inicio'&&last&&last!=='inicio'?panel.querySelector('.'+last):items()[0]
  focus.focus({preventScroll:true})
 }
 const backStep=()=>panel.dataset.view!=='inicio'&&view('inicio')
 for(const name of ['ajustes','controles'])panel.querySelector('.'+name).onclick=()=>view(name)
 for(const b of panel.querySelectorAll('.volver'))b.onclick=backStep
 panel.oncancel=e=>{e.preventDefault();backStep()}
 function move(delta){
  const list=items()
  list[(list.indexOf(document.activeElement)+delta+list.length)%list.length].focus()
 }
 function key(e){
  const home=panel.dataset.view==='inicio'
  if(['Escape','KeyP'].includes(e.code)){
   e.preventDefault()
   if(!e.repeat)e.code==='KeyP'?resume():backStep()
  }else if(home&&e.code==='KeyA')view('ajustes')
  else if(home&&e.code==='KeyC')view('controles')
  else if(panel.dataset.view==='ajustes'&&e.code==='KeyR')reset()
  else if(['ArrowUp','ArrowDown'].includes(e.code)||home&&['ArrowRight','ArrowLeft'].includes(e.code)){
   e.preventDefault()
   move(['ArrowUp','ArrowLeft'].includes(e.code)?-1:1)
  }
 }
 let previous=[],frame
 function navigate(){
  if(!panel.open)return
  const pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p?.mapping==='standard')
  if(pad){
   const keys=pad.buttons.map(b=>b.pressed),pressed=n=>keys[n]&&!previous[n]
   const focus=document.activeElement
   if(pressed(9))resume()
   else if(pressed(1))backStep()
   else if(pressed(0))focus.click()
   else if(pressed(12)||pressed(13))move(pressed(12)?-1:1)
   else if(pressed(14)||pressed(15)){
    if(focus.type==='range'){
     if(pressed(14))focus.stepDown()
     else focus.stepUp()
     focus.dispatchEvent(new Event('input',{bubbles:true}))
    }else move(pressed(14)?-1:1)
   }
   previous=keys
  }
  if(panel.open)frame=requestAnimationFrame(navigate)
 }
 return {
  key,
  open(){sync();panel.showModal();view('inicio');frame=requestAnimationFrame(navigate)},
  close(){cancelAnimationFrame(frame);panel.close();delete panel.dataset.view},
  get visible(){return panel.open}
 }
}
