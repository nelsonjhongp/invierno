import {tr} from '../idioma.js'
import {MathUtils} from 'three'
// Mismos puntos de la trayectoria y misma duración. Repartir el giro entre más fotogramas.
export function ritmo(t,variante){
 if(variante!=='D'||t<=0||t>=9)return t
 const u=t/9, k=MathUtils.smoothstep(u,.35,.56)
 return 9*(u+.018*Math.sin(4*Math.PI*u)*(1-k)+.036*Math.sin(Math.PI*(u-.48)/.52)*k)
}

export function preparar({scene,cam,renderer,penumbra,button,player},variante='D',panel=null){
 const texto=document.querySelector('#titulo span')
 const status=document.body.dataset
 const precalentar=variante==='B'||variante==='D'
 const vistas=variante==='C'||variante==='D'?
  [[-.45,.69],[-.28,.48],[-.05,.25],[.27,.05],[.69,-.15],[.185,-.047]]:[]
 const auxiliar=cam.clone()
 let listo=false,estado='modelos',visible=false
 status.carga=variante
 const progreso=window.inviernoWeb?.progreso
 texto.textContent=tr('Cargando…')
 progreso?.(82,tr('Preparando la cabaña'))
 button.disabled=true
 function habilitar(){
  progreso?.(100,tr('Listo'))
  listo=true
  estado='listo'
  texto.textContent=tr('Comenzar')
  button.disabled=false
  delete status.carga
  performance.mark('disponible')
 }
 penumbra.ready.then(()=>{progreso?.(88,tr('Preparando las luces'));estado='inicio'}).catch(error=>{console.error(error);habilitar()})
 return {
  ritmo:t=>ritmo(t,variante),
  comenzar(){
   if(!listo)return false
   window.inviernoWeb?.anticipar(collection)
   if(!panel?.hidden&&estado==='listo')performance.mark('clic')
   if(panel)panel.hidden=true
   return true
  },
  antes(){
   if(estado!=='vistas'||!vistas.length)return
   const [yaw,pitch]=vistas.shift()
   auxiliar.copy(cam)
   auxiliar.position.copy(player)
   auxiliar.rotation.set(pitch,yaw,0,'YXZ')
   // Usar la misma salida de color y los mismos programas que el paseo.
   // La pasada normal de Penumbra sustituye esta vista antes de presentar el lienzo.
   renderer.setScissor(0,0,2,2)
   renderer.setScissorTest(true)
   try{renderer.render(scene,auxiliar)}
   finally{renderer.setScissorTest(false)}
   progreso?.(98-vistas.length,tr('Preparando el bosque'))
  },
  despues(started,time){
   if(!visible){
    visible=true
    const cover=document.getElementById('cargando')
    if(cover){
     cover.style.opacity='0'
     setTimeout(()=>cover.remove(),460)
    }
    performance.mark('portada')
    return
   }
   if(estado==='inicio'){
    if(precalentar){
     estado='compilando'
     renderer.compileAsync(scene,cam).then(()=>{estado='vistas'}).catch(error=>{
      console.error(error);estado='vistas'
     })
    }else estado='vistas'
   }
   if(estado==='vistas'&&!vistas.length)habilitar()
   if(started&&time>=9&&estado==='listo'){
    performance.mark('paseo')
    estado='paseo'
   }
  }
 }
}
