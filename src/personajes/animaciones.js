import {Group,Vector3,Box3,MathUtils} from 'three'

const {sin,cos,PI}=Math
// El GLB comparte coordenadas locales. Fundir el giro del cuello y el paso
// con la malla continua, incluyendo bigotes y garras.
function rigOwl(body){
  const tilt={value:0},step={value:0},wings=[]
  body.traverse(mesh=>{
    if(!mesh.isMesh)return
    if(mesh.name.startsWith('Wing')){
      const sign=mesh.name.includes('001')?1:-1
      mesh.geometry.translate(-sign*.148,-.54,0)
      mesh.position.set(sign*.148,.54,0)
      wings.push([mesh,sign])
      return
    }
    mesh.material.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,{tilt,step})
      shader.vertexShader='uniform float tilt,step;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float a=tilt*smoothstep(.46,.64,position.y);
        transformed.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*(position.xy-vec2(0.,.57))+vec2(0.,.57);
        float lift=max(0.,step*sign(position.x))*(1.-smoothstep(.03,.18,position.y));
        transformed.yz+=vec2(.045,.045)*lift;
      `)
    }
  })
  return (phase,weight,pet)=>{
    tilt.value=weight*(pet?.32:.23*sin(phase*.5))
    step.value=pet?0:weight*sin(phase)
    for(const [wing,sign] of wings)wing.rotation.z=sign*weight*(pet?.1:.39+.24*cos(phase*2))
  }
}

export function greetings(charactersReady){
  const actors=[]
  let active
  charactersReady.then(roots=>roots.forEach((root,index)=>{
    const body=new Group()
    for(const part of [...root.children])if(!part.userData.contact)body.add(part)
    root.add(body)
    const center=new Box3().setFromObject(root).getCenter(new Vector3())
    center.y+=.08
    actors.push({body,center,name:root.name,clip:index?'meowl':'mei',rig:index?rigOwl(body):null})
  }))
  function stop(ctx){
    if(!active||active.end<=ctx.currentTime+.25)return
    active.voice?.stop()
    active.reaction?.stop()
    active.end=ctx.currentTime+.25
  }
  function start(actor,sound,ctx,pet=false){
    if(active)return stop(ctx)
    const start=ctx.currentTime
    const voice=pet?null:sound.play(actor.clip,0)
    const petLevel=.12
    const reaction=pet?sound.play('pet',petLevel):null
    active={...actor,start,voice,pet,reaction,petLevel,end:start+(pet?1.35:voice.source.buffer.duration+.25)}
  }
  function update(cam,ctx,yaw){
    if(!active)return
    const {body,center,rig,pet,voice,start,end}=active
    const t=ctx.currentTime-start,left=end-ctx.currentTime
    const w=MathUtils.smoothstep(t,0,.16)*MathUtils.smoothstep(left,0,.25)
    const phase=2*PI*(rig?t/1.18:Math.min(t,1)/.74+Math.max(0,t-1)/1.12)
    const bounce=pet?sin(t*PI/1.35)**2:(1-cos(phase*2))*.5
    body.scale.set(1+.035*w*bounce,1-.105*w*bounce,1+.035*w*bounce)
    body.rotation.set(w*(pet?-.13:.065*bounce),w*.14*sin(phase*.5),w*(pet?.1:.115*sin(phase)))
    body.position.y=pet?0:w*(rig?.008:.044)*Math.max(0,-cos(phase*2))
    rig?.(phase,w,pet)
    const audible=voice||active.reaction
    if(audible&&left>.25){
      const dx=center.x-cam.position.x,dz=center.z-cam.position.z,d=Math.hypot(dx,dz)
      const volume=(rig?.4:.255)/(1+.32*Math.max(0,d-1.3)**2)
      audible.gain.gain.setTargetAtTime(pet?active.petLevel/(1+.55*Math.max(0,d-1.3)**2):volume,ctx.currentTime,.03)
      audible.pan.pan.setTargetAtTime(.85*(dx*cos(yaw)-dz*sin(yaw))/Math.max(1,d),ctx.currentTime,.08)
    }
    if(left<=0)active=null
  }
  return {actors,start,stop,update,get active(){return active}}
}
