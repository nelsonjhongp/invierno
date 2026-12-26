import * as T from 'three'
import {animar} from './papel.js'

export function regalo({scene,cam,web,find,faseActual,reduced,sonidoHoja}){
 const caja=scene.getObjectByName('Paquete 2'),tapa=caja.getObjectByName('Tapa del regalo')
 const origen=cam.position.clone(),giro=cam.quaternion.clone()
 const centro=caja.getWorldPosition(new T.Vector3()).add(new T.Vector3(0,.36,0))
 const vista=cam.clone()
 vista.position.copy(centro).add(new T.Vector3(-.16,.65,.78))
 vista.lookAt(centro)
 const interior=new T.Mesh(new T.PlaneGeometry(.335,.325),new T.MeshBasicMaterial({color:0x45271c}))
 interior.rotation.x=-Math.PI/2
 interior.position.y=.341
 caja.add(interior)
 const sobre=find('.sobre')
 let carta
 const suave=(t,a,b)=>T.MathUtils.smoothstep(t,a,b)
 function posicion(t){
  const k=suave(t,0,.58),levanta=suave(t,.5,.81),sale=suave(t,.67,1)
  cam.position.lerpVectors(origen,vista.position,k)
  cam.position.y+=.17*Math.sin(k*Math.PI)
  cam.quaternion.slerpQuaternions(giro,vista.quaternion,k)
  tapa.position.set(-.4*suave(t,.61,.93),.34+.29*levanta-.19*suave(t,.78,1),-.1*levanta)
  tapa.rotation.z=.55*levanta
  sobre.style.opacity=suave(t,.67,.75)
  sobre.style.transform='translateY('+(1-sale)*7+'vh) rotateX('+(1-sale)*52+'deg) scale('+(.28+.72*sale)+')'
 }
 function mover(ida){
  faseActual('caja')
  animar(reduced.matches?1:ida?1850:1400,t=>posicion(ida?t:1-t),()=>{
   faseActual(ida?'sobre':'mesa')
   if(ida)sobre.focus({preventScroll:true})
  })
 }
 function desplegar(ida){
  faseActual('desplegar')
  sonidoHoja()
  const op={duration:reduced.matches?0:1080,direction:ida?'normal':'reverse',fill:'both',easing:'ease-in-out'}
  const pasos=[
   sobre.querySelector('i').animate([{transform:'rotateX(0)'},{transform:'rotateX(175deg)',offset:.46},{transform:'rotateX(175deg)'}],op),
   sobre.querySelector('b').animate([{opacity:1},{opacity:0,offset:.16},{opacity:0}],op),
   sobre.animate([{translate:'0 0',opacity:1},{translate:'0 4vh',opacity:1,offset:.46},{translate:'0 55vh',opacity:0}],op),
   carta.animate([{opacity:0,transform:'translateY(3vh) scale(.48)',clipPath:'inset(50% 0 50%)'},
    {opacity:1,transform:'translateY(3vh) scale(.48)',clipPath:'inset(50% 0 50%)',offset:.36},
    {opacity:1,transform:'translateY(-8vh) scale(.65)',clipPath:'inset(32% 0 32%)',offset:.65},
    {opacity:1,transform:'none',clipPath:'inset(0)'}],op)
  ]
  Promise.all(pasos.map(a=>a.finished)).then(()=>{
   pasos.forEach(a=>a.cancel())
   if(ida)faseActual('carta')
   else{web.open('');carta=null;mover(false)}
  })
 }
 function abrir(){
  if(document.body.dataset.fase!=='sobre')return
  web.open('letter')
  carta=document.querySelector('#lectura .letter')
  desplegar(true)
 }
 sobre.onclick=abrir
 return {iniciar(){origen.copy(cam.position);giro.copy(cam.quaternion);mover(true)},abrir,guardar:()=>carta?desplegar(false):mover(false)}
}
