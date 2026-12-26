import {curvar,animar,prepararFondo,medirHoja} from './papel.js'
import {regalo} from './regalo.js'
import * as T from 'three'

import {telas,estampar} from './estampa.js'
import css from './album.css'

export function album({scene,cam,web,finish}){
 const {panel,data:keepsake}=web
 const libro=scene.getObjectByName('Libro')
 const sello=libro.getObjectByName('Portada del álbum')
 const origen=libro.position.clone(),giro=libro.quaternion.clone()
 // Las franjas comparten URLs breves en lugar de clonar atributos de varios MB.
 for(const [id,url] of Object.entries(keepsake.images)){
  if(!url.startsWith('data:'))continue
  const binario=atob(url.split(',')[1])
  const bytes=new Uint8Array(binario.length)
  for(let i=0;i<bytes.length;i++)bytes[i]=binario.charCodeAt(i)
  keepsake.images[id]=URL.createObjectURL(new Blob([bytes],{type:url.slice(5,url.indexOf(';'))}))
 }
 panel.id='lectura'
 const arrastrar=prepararFondo(keepsake)
 const papel=panel.querySelector('article')
 document.head.appendChild(document.createElement('style')).textContent=css
 const marco=document.createElement('main')
 marco.id='abeto'
 marco.hidden=true
 marco.innerHTML=`<button class="sobre" aria-label="Abrir la carta"><i></i><b>❄</b></button>
 <button class="guardar"><kbd>Esc</kbd> Guardar</button>
 <button class="cubierta" aria-label="Abrir el álbum"><canvas></canvas></button>
 <div class="ayuda"></div>`
 document.body.append(marco)
 const find=s=>marco.querySelector(s),tapa=find('.cubierta'),canvas=find('canvas')
 const map=new T.CanvasTexture(canvas)
 map.anisotropy=4
 map.colorSpace=T.SRGBColorSpace
 sello.material.map=map
 sello.material.emissiveMap=map
 libro.scale.set(.8,1,.3/.22)
 const reduced=matchMedia('(prefers-reduced-motion:reduce)')
 const narrow=matchMedia('(max-aspect-ratio:4/5)')
 estampar(canvas,0)
 map.needsUpdate=true
 libro.getObjectByName('Tapa').material.color.set(telas[0][1])
 document.body.style.setProperty('--tela',telas[0][1])
 const posMesa=new T.Vector3(),abajo=new T.Quaternion(),arriba=new T.Quaternion()
 let fase='mesa',u=0,audio,ocupado=false,drag,hoja=0
 function faseActual(f){
  fase=f
  if(f==='mesa'){
   marco.hidden=true
   delete document.body.dataset.fase
   finish()
   return
  }
  document.body.dataset.fase=f
  find('.ayuda').getAnimations().forEach(a=>{a.cancel();a.play()})
  find('.ayuda').textContent=f==='sobre'?'Toca el sello para abrir la carta':f==='tapa'?'Toca la portada para abrir':f==='leer'?'Toca o arrastra los bordes para pasar la hoja':''
 }
 const obsequio=regalo({scene,cam,web,find,faseActual,reduced,sonidoHoja})
 function iniciar(kind,sound){
  audio=sound
  marco.hidden=false
  document.exitPointerLock?.()
  if(kind==='gift')return obsequio.iniciar()
  posMesa.copy(cam.position)
  abajo.copy(cam.quaternion)
  const angulo=new T.Euler().setFromQuaternion(abajo,'YXZ')
  angulo.x=-.08
  arriba.setFromEuler(angulo)
  libro.children.forEach(o=>{if(o.userData.contact)o.visible=false})
  faseActual('subir')
 }
 function situar(){
  const k=T.MathUtils.smoothstep(u,0,.84)
  tapa.style.opacity=T.MathUtils.smoothstep(u,.81,1)
  sello.material.emissive.setScalar(.54*T.MathUtils.smoothstep(u,.5,.84))
  cam.quaternion.slerpQuaternions(abajo,arriba,k)
  const z=.15/(Math.tan(cam.fov*Math.PI/360)*tapa.offsetHeight/innerHeight)+.0454
  const destino=new T.Vector3(0,0,-z).applyQuaternion(arriba).add(posMesa)
  destino.y+=.075*Math.sin(k*Math.PI)
  libro.position.lerpVectors(origen,libro.parent.worldToLocal(destino),k)
  const q=arriba.clone().multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.PI/2))
  libro.quaternion.slerpQuaternions(giro,q,k)
 }
 function sonidoHoja(){audio?.play('page',.25,1.06)}
 function bisagra(abriendo){
  ocupado=true
  sonidoHoja()
  faseActual(abriendo?'abrir':'cerrar')
  const spread=papel.firstElementChild
  const reverso=document.createElement('div')
  reverso.className='reverso cosido'
  reverso.inert=true
  reverso.append(spread.firstElementChild.cloneNode(true))
  marco.append(reverso)
  const simple=narrow.matches
  const opciones={duration:reduced.matches?0:810,easing:'cubic-bezier(.38,.02,.23,1)',direction:abriendo?'normal':'reverse',fill:'both'}
  const giro=angulo=>'translateX('+(simple?0:50)+'%) rotateY('+angulo+'deg)'
  const animaciones=[
   tapa.animate([{transform:'translateX(0%) rotateY(0deg)'},{transform:giro(-180)}],opciones),
   reverso.animate([{transform:'translateX(0%) rotateY(180deg)'},{transform:giro(0)}],opciones),
   spread.animate([{translate:simple?'0 0':'-25% 0'},{translate:'0 0'}],opciones)
  ]
  Promise.all(animaciones.map(a=>a.finished)).then(()=>{
   animaciones.forEach(a=>a.cancel())
   reverso.remove()
   ocupado=false
   if(abriendo){faseActual('leer');margenes()}
   else{web.open('');bajar()}
  })
 }
 function abrir(){
  if(fase!=='tapa'||ocupado)return
  papel.dataset.lado=hoja
  web.open('book')
  bisagra(true)
 }
 function guardar(){
  if(ocupado||drag)return
  if(panel.querySelector('.viewer')){web.input('Escape',audio);return}
  // Chrome necesita el gesto del usuario antes de la animación de cierre.
  if(!document.pointerLockElement)document.body.requestPointerLock?.()?.catch(()=>{})
  if(fase==='carta'||fase==='sobre')return obsequio.guardar()
  if(fase==='tapa')return bajar()
  if(fase==='leer')bisagra(false)
 }
 function bajar(){
  faseActual('bajar')
  libro.visible=true
  situar()
 }
 function margenes(){
  const hojas=papel.querySelectorAll('.spread>.leaf:not(.turning)')
  const [antes,despues]=panel.querySelectorAll('footer button')
  papel.dataset.lado=hoja
  for(const [i,h] of [...hojas].entries()){
   for(const d of [-1,1]){
   const borde=document.createElement('button')
   borde.className='borde '+(d===1?'avanzar':'volver')
   borde.setAttribute('aria-label',d===1?'Avanzar una página':'Volver una página')
   borde.disabled=d===1?i===1&&despues.disabled:i===0&&antes.disabled
   borde.onclick=e=>{if(!e.detail)pasar(d)}
   borde.onpointerdown=e=>{
    if(ocupado||e.button!==0||drag)return
    e.preventDefault()
    borde.setPointerCapture(e.pointerId)
    drag={x:e.clientX,d,h,v:0}
   }
   borde.onpointermove=e=>{
    if(!drag||drag.h!==h)return
    drag.v=Math.min(.9,Math.max(0,d*(drag.x-e.clientX)/h.offsetWidth))
    if(!reduced.matches&&!narrow.matches){
     drag.curva??=arrastrar(h,d)
     drag.curva.mover(drag.v)
    }
   }
   borde.onpointercancel=()=>{drag?.curva?.quitar();drag=null}
   borde.onpointerup=e=>{
    if(!drag||drag.h!==h)return
    const {v,x,curva}=drag
    drag=null
    if(v>.18||Math.abs(x-e.clientX)<7)pasar(d,v,curva)
    else if(curva){
     ocupado=true
     animar(180,t=>curva.mover(v*(1-t)**2),()=>{curva.quitar();ocupado=false})
    }
   }
   h.append(borde)
   }
   h.onclick=e=>{
    if(e.target.closest('button')||!getSelection().isCollapsed)return
    const derecha=narrow.matches?e.clientX>innerWidth/2:i===1
    pasar(derecha?1:-1)
   }
  }
 }
 function pasar(d,avance=0,curva){
  if(fase!=='leer'||ocupado||drag||panel.querySelector('.viewer'))return
  if(narrow.matches&&((d>0&&hoja===0)||(d<0&&hoja===1))){
   hoja=1-hoja
   papel.dataset.lado=hoja
   sonidoHoja()
   return
  }
  const old=papel.firstElementChild
  const actual=old.children[d>0?1:0]
  const fijo=old.children[d>0?0:1]
  web.input(d>0?'KeyD':'KeyA',audio)
  const spread=papel.firstElementChild
  if(old===spread){curva?.quitar();return}
  hoja=d>0?0:1
  for(const a of spread.getAnimations({subtree:true}))a.cancel()
  const vuelta=spread.children[hoja]
  vuelta.style.zIndex=''
  if(narrow.matches||reduced.matches){
   curva?.quitar()
   spread.querySelectorAll('.turning').forEach(el=>el.remove())
   return margenes()
  }
  ocupado=true
  papel.inert=true
  if(curva)curva.quitar()
  const medidas=medirHoja(vuelta)
  const frente=curvar(actual,d,medidas),dorso=curvar(vuelta,-d,medidas)
  frente.mover(avance)
  dorso.mover(1)
  let cambiado=false
  animar(385-145*avance,t=>{
   const p=avance+(2-avance)*(1-Math.cos(Math.PI*t))/2
   if(p<1)frente.mover(p)
   else{
    if(!cambiado){frente.quitar();actual.remove();cambiado=true}
    dorso.mover(2-p)
   }
  },()=>{
   fijo.remove()
   dorso.quitar()
   papel.inert=false
   ocupado=false
   margenes()
  })
 }
 function accion(code){
  if(panel.querySelector('.viewer')){web.input(code,audio);return}
  if(['KeyE','KeyQ','Escape'].includes(code))guardar()
  if(['ArrowLeft','KeyA'].includes(code))pasar(-1)
  if(['ArrowRight','KeyD'].includes(code))pasar(1)
 }
 tapa.onclick=abrir
 find('.guardar').onclick=guardar
 function input(code){
  if(fase==='sobre'&&['Space','Enter','KeyE'].includes(code))return obsequio.abrir()
  if(fase==='tapa'&&['Space','Enter','KeyE','ArrowRight','KeyD'].includes(code))return abrir()
  if(['carta','sobre','leer','tapa'].includes(fase))accion(code)
 }
 papel.addEventListener('touchend',e=>{if(e.target.closest('.borde'))e.stopImmediatePropagation()},true)
 function update(dt){
  if(fase==='subir'||fase==='bajar'){
   u=T.MathUtils.clamp(u+(fase==='subir'?1:-1)*(reduced.matches?1:dt/.94),0,1)
   situar()
   if(u===1){
    faseActual('tapa')
    libro.visible=false
   }else if(u===0){
    libro.children.forEach(o=>{if(o.userData.contact)o.visible=true})
    faseActual('mesa')
   }
  }
 }
 return {iniciar,input,update,get fase(){return fase}}
}
