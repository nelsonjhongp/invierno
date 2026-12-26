import {Sprite,SpriteMaterial,CanvasTexture} from 'three'

export function steam(cup){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=64
  const ctx=canvas.getContext('2d'),gradient=ctx.createRadialGradient(32,32,0,32,32,32)
  gradient.addColorStop(0,'white')
  gradient.addColorStop(1,'transparent')
  ctx.fillStyle=gradient
  ctx.fillRect(0,0,64,64)
  const map=new CanvasTexture(canvas)
  const wisps=Array.from({length:12},()=>{
    const puff=new Sprite(new SpriteMaterial({map,color:0xfff4dd,transparent:true,depthWrite:false}))
    cup.add(puff)
    return puff
  })
  return time=>wisps.forEach((puff,i)=>{
    const u=(time*.43+i/12)%1
    puff.position.set(.017*Math.sin(8*u-time*1.6)+.029*u*u,.11+.24*u,.014*Math.sin(7*u+time))
    puff.scale.set(.038+.085*u,.07+.065*u,1)
    puff.material.opacity=.32*Math.sin(Math.PI*u)*(1-u)
  })
}
