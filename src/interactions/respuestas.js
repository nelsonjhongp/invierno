import {traducir} from '../idioma.js'
import textsBase from '../../content/messages.json'
const texts=traducir('messages',textsBase)

// El reloj avanza solo durante el paseo. Al cambiar de objeto se retira
// el texto, pero se conserva la espera del objeto que lo originó.
export function respuestas(cabeza){
 const espera=new Map()
 let ahora=0,frase=0,sorbos=0,aviso,inclinacion=-Infinity
 function esperar(id,segundos){espera.set(id,ahora+segundos)}
 function disponible(id){return ahora>=(espera.get(id)??0)}
 function decir(id,texto,duracion=2.6){
   aviso={id,texto,fin:ahora+duracion}
   esperar(id,duracion)
 }
 function saludar(){
   if(frase>=texts.snowman.length||!disponible('nieve'))return
   decir('nieve',texts.snowman[frase++])
   if(frase===texts.snowman.length)inclinacion=ahora
 }
 function beber(){
   decir('cafe',texts.coffee[sorbos++%texts.coffee.length])
   esperar('cafe',3.5)
 }
 function actualizar(dt){
   ahora+=dt
   if(aviso&&ahora>=aviso.fin)aviso=null
   const t=(ahora-inclinacion)/1.65
   if(cabeza&&inclinacion!==-Infinity){
     const gesto=t>=1?0:Math.sin(Math.PI*t)**2
     cabeza.rotation.x=.13*gesto
     cabeza.rotation.z=-.08*gesto
     if(t>=1)inclinacion=-Infinity
   }
 }
 function mostrar(id){
   if(aviso?.id!==id)aviso=null
   return aviso?.texto
 }
 return {decir,saludar,beber,esperar,disponible,actualizar,mostrar,
   get terminado(){return frase===texts.snowman.length},
   get activo(){return !!aviso}}
}
