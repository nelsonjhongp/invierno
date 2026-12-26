import {tr,idioma} from '../idioma.js'
import {camara} from './camara.js'
import {preparar} from './preparar.js'
import css from './inicio.css'
import {MathUtils} from 'three'

export function refugio(env){
 const {button}=env
 const vista=camara(env)
 const opciones=[3,1,0,1,2,2,2]
 document.head.appendChild(document.createElement('style')).textContent=css
 const titulo=document.createElement('div')
 titulo.id='titulo'
 titulo.className='tipo1'
 titulo.innerHTML='<h1>Invierno</h1><div class="marca"><i></i>✧<i></i></div><span></span>'
 // El fondo se desvanece bajo el título real, sin duplicar el texto durante la transición.
 const cover=document.getElementById('cargando')
 if(cover){
  cover.replaceChildren()
  cover.style.zIndex='0'
  cover.removeAttribute('role')
 }
 titulo.querySelector('span').setAttribute('role','status')
 document.body.append(titulo)
 button.classList.add('comenzar')
 button.textContent=tr('Comenzar')
 const selector=idioma()
 const carga=preparar(env)
 let fin=false
 return {
  ...carga,
  comenzar(){
   if(!carga.comenzar())return false
   selector.remove()
   button.classList.remove('comenzar')
   return true
  },
  update(started,time,clock){
   if(fin)return false
   vista.ocultar()
   if(time>=9){
    titulo.remove()
    vista.restaurar(clock)
    fin=true
    return false
   }
   const u=carga.ritmo(time)/9
   titulo.hidden=started&&!button.hidden
   titulo.style.opacity=1-MathUtils.smoothstep(u,0,.125)
   vista.draw(u,clock,opciones)
   return true
  }
 }
}
