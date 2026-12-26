import {luzEnsayo} from './luzEnsayo.js'
import {ventisca} from '../world/snow.js'

export function compararAmbiente(world){
  const iluminar=luzEnsayo(world)
  let luz=false,nieve=false,timer
  const aviso=document.createElement('output')
  aviso.style.cssText='position:fixed;bottom:5%;left:3%;background:#101822cc;color:white;padding:7px 12px;font:14px system-ui;pointer-events:none'
  aviso.hidden=true
  document.body.append(aviso)
  function cambiar(code){
    if(code==='KeyL')luz=!luz
    else if(code==='KeyN')nieve=!nieve
    else if(code==='KeyK')luz=nieve=!(luz&&nieve)
    else return false
    aviso.textContent=[luz?'Luz y sombras':'',nieve?'Ventisca':''].filter(Boolean).join(' · ')||'Ambiente original'
    aviso.hidden=false
    clearTimeout(timer)
    timer=setTimeout(()=>aviso.hidden=true,1500)
    return true
  }
  function update(clock,inside){
    iluminar(luz,inside)
    return ventisca(world.snowMat,clock,nieve)
  }
  return {cambiar,update}
}
