import {MathUtils} from 'three'
import {ground} from '../world/terrain.js'
import {cabinFloor} from '../casa/index.js'
import {movement} from '../config/settings.js'

export function createMovement(player,cam,entrance,obstacles){
  let phase=0,nextStep=.25/movement.step
  const {sin,cos}=Math
  const {clamp}=MathUtils
  function blocked({x,z}){
    return Math.abs(x)>14||z>30||z< -13||entrance.blocks(x,z)||
      obstacles.some(([l,f,r,b])=>(x-clamp(x,l,r))**2+(z-clamp(z,f,b))**2<movement.radius**2)
  }
  return function move(dt,key,yaw,pitch,sound){
    const forward=Number(!!key.KeyW)-Number(!!key.KeyS)
    const side=Number(!!key.KeyD)-Number(!!key.KeyA)
    const speed=dt*(key.ShiftLeft?movement.fast:movement.speed)/Math.max(1,Math.hypot(forward,side))
    const old=player.clone()
    player.x+=speed*(side*cos(yaw)-forward*sin(yaw))
    if(blocked(player))player.x=old.x
    player.z+=speed*(-forward*cos(yaw)-side*sin(yaw))
    if(blocked(player))player.z=old.z
    const {x,z}=player,level=cabinFloor(x,z)
    // Conservar la fracción del paso al acelerar y el avance sobrante de cada fotograma.
    const fast=!!key.ShiftLeft
    const step=fast?movement.fastStep:movement.step
    phase+=old.distanceTo(player)/step
    if(phase>=nextStep){
      sound?.foot(level!==null,fast)
      nextStep++
    }
    player.y+=(movement.eyeHeight+(level??ground(x,z))-player.y)*(1-Math.exp(-dt*10))
    cam.position.copy(player)
    cam.position.y+=sin(phase*2*Math.PI)*.017
    cam.rotation.set(pitch,yaw,0,'YXZ')
  }
}
