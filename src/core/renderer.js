import * as T from 'three'
import {graphics} from '../config/settings.js'

export function createRenderer(){
  const scene=new T.Scene()
  const cam=new T.PerspectiveCamera(graphics.fov,1,.035,100)
  const renderer=new T.WebGLRenderer({antialias:true})
  document.body.append(renderer.domElement)
  return {scene,cam,renderer}
}

export function resizeRenderer(renderer,cam,scale=1){
  const w=innerWidth,h=innerHeight
  renderer.setSize(w,h)
  renderer.setPixelRatio(scale*Math.min(graphics.pixelRatio,graphics.width/w))
  cam.aspect=w/h
  cam.updateProjectionMatrix()
}
