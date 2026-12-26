import * as T from 'three'
import {atmosfera,cristales} from './invierno.js'
const smooth=(x,a=0,b=1)=>T.MathUtils.smoothstep(x,a,b)
const mix=T.MathUtils.lerp,V=T.Vector3
export function camara(env){
 const {scene,cam,player,path}=env
 const flakes=cristales(scene),weather=atmosfera(env)
 const post=new T.Matrix4()
 scene.getObjectByName('Postes').getMatrixAt(8,post)
 const cap=new V(0,.54,0).applyMatrix4(post)
 const ends=[new V(path(21.8)+.13,.045,21.8),new V(-6.45,.06,18.1),cap]
 const origin=player.clone()
 function draw(u,clock,values){
  const [view,snow,ice,,track,end]=values
  const [yaw,pitch]=[[.28,.9],[.08,1.27],[.99,.82],[-.58,.89]][view]
  const follow=smooth(u,.035,.74),release=smooth(u,.755,1)
  const fall=smooth(u,0,.775),fade=1-smooth(u,.79,.94)
  const base=origin.clone()
  if(track===2)base.y+=1.15*(1-smooth(u,.06,.93))
  if(track===1)base.x+=.48*Math.sin(Math.PI*u)**2
  if(end===1){
   const glide=smooth(u,.02,.67)*(1-smooth(u,.73,1))
   base.x-=2.45*glide
   base.y+=1.42*glide
   base.z-=1.48*glide
  }
  cam.position.copy(base)
  const start=new V(0,0,-1).applyEuler(new T.Euler(pitch+.226,yaw,0,'YXZ'))
  const pos=origin.clone()
  if(track===2)pos.y+=1.15
  pos.addScaledVector(start,1.36)
  const sway=Math.sin(u*Math.PI*2.6)*Math.sin(Math.PI*fall)
  pos.lerp(ends[end],fall)
  pos.x+=sway*(track===1?.61:.29)
  pos.y+=.022*Math.sin(clock*1.25)*(1-fall)
  pos.z+=.18*Math.sin(fall*2*Math.PI)
  const delta=pos.clone().sub(base)
  const angle=Math.atan2(-delta.x,-delta.z)
  const tilt=Math.atan2(delta.y,Math.hypot(delta.x,delta.z))
  const lag=Math.sin(Math.PI*fall)*[.118,.065,.09][track]
  cam.rotation.set(mix(tilt-.226*(1-follow)+lag,-.047,release),mix(mix(yaw,angle,follow),.185,release),0,'YXZ')
  const flake=flakes[ice]
  flake.visible=fade>0
  flake.position.copy(pos)
  flake.quaternion.copy(cam.quaternion)
  flake.rotateX(mix(.27*Math.sin(clock*.88),Math.PI/2-cam.rotation.x,smooth(u,.52,.775)))
  flake.rotateY((.32*Math.cos(clock*.67)+sway*.7)*(1-fall))
  flake.rotateZ(clock*.12+fall*3.7+(cam.rotation.y-angle)*fall)
  flake.scale.setScalar(.078*(1+.24*Math.sin(Math.PI*fall)))
  flake.material.opacity=fade*(.92+.08*Math.cos(clock*1.2))
  weather(clock,snow,1-smooth(u,.65,1))
 }
 return {draw,ocultar(){flakes.forEach(o=>o.visible=false)},restaurar(clock){weather(clock,0,0)}}
}
