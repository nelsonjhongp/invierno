// Coordenadas relativas al oyente. La mezcla del tocadiscos ya atenúa por distancia.
export function binaural(ctx,filtro,salida){
  const fuente=ctx.createPanner()
  fuente.panningModel='HRTF'
  fuente.rolloffFactor=0
  fuente.positionY.value=-.47
  filtro.connect(fuente).connect(salida)
  return ({x,z,yaw})=>{
    const dx=3.31-x,dz=-2.94-z,t=ctx.currentTime
    fuente.positionX.setTargetAtTime(dx*Math.cos(yaw)-dz*Math.sin(yaw),t,.04)
    fuente.positionZ.setTargetAtTime(dx*Math.sin(yaw)+dz*Math.cos(yaw),t,.04)
  }
}
