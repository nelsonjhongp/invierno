import {tr} from '../idioma.js'
import {Raycaster,Vector2,Vector3} from 'three'

export function createEntrance(door,play){
  const hinge=door.position,width=door.userData.width,ray=new Raycaster(),center=new Vector2()
  let open=false,direction=1,action=false
  function toggle(){
    open=!open
    action=false
    play(open?'open':'close')
  }
  function update(dt,cam,playing){
    action=false
    if(!playing)return
    const {x,z}=cam.position
    if(!open&&Math.abs(door.rotation.y)<.04)direction=z>=0?1:-1
    if(open&&Math.hypot(x-hinge.x-width/2,z)>2.65)toggle()
    const next=door.rotation.y+((open?direction*Math.PI/2:0)-door.rotation.y)*(1-Math.exp(-dt*6))
    // Si el jugador vuelve al paso durante el cierre, la hoja espera.
    const waiting=!open&&Math.abs(door.rotation.y)>.001&&inSweep(x,z,door.rotation.y,next)
    if(!waiting)door.rotation.y=next
    door.updateMatrixWorld()
    ray.setFromCamera(center,cam)
    ray.far=2.15
    const hit=ray.intersectObject(door,true)[0]
    if(!hit)return
    // El muro no permite alcanzar la hoja desde el otro lado.
    if(z*hit.point.z<0&&Math.abs(x+(hit.point.x-x)*z/(z-hit.point.z)-2.55)>.57)return
    if(waiting||(open&&inSweep(x,z,direction*Math.PI/2,0)))return {blocked:true}
    action=true
    const anchor=new Vector3(width*.68,1.3,0).applyMatrix4(door.matrixWorld).project(cam)
    return {label:open?tr('Cerrar'):tr('Abrir'),anchor,run:toggle}
  }
  // La distancia mínima se alcanza en la dirección del jugador o en un extremo del arco.
  function inSweep(x,z,from,to){
    const angle=Math.atan2(-z,x-hinge.x)
    return blocks(x,z,Math.max(Math.min(from,to),Math.min(angle,Math.max(from,to))))
  }
  function blocks(x,z,a=door.rotation.y){
    const c=Math.cos(a),s=Math.sin(a)
    const t=Math.max(0,Math.min(width,(x-hinge.x)*c-z*s))
    return Math.hypot(x-hinge.x-t*c,z+t*s)<.31
  }
  return {update,blocks,interact(){if(action)toggle()}}
}
