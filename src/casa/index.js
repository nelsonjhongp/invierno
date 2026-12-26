import * as T from 'three'
import {taller, tonos} from './taller.js'
import {fachada, ventana} from './fachada.js'
import {postes, puerta, farol, tarima} from './entrada.js'
import {lateral,altillo,atticY} from './ventanas.js'
import {vigas,cubierta,chimenea} from './estructura.js'
import {abrirAltillo} from './altillo.js'
import {paredes} from './paredes.js'
import {pinturaAbeto} from './madera.js'

const center=2.55, width=1.10, floor=.11, step=.15
export function cabinFloor(x,z){
  if(Math.abs(x)<4 && z<0 && z>-8) return floor
  if(Math.abs(x-center)<1.5 && z>=0 && z<2.05) return step
  return null
}

// Planta de la opción 3. Mantener el hueco de 2 cm a cada lado de la hoja.
export function createCabin({scene,woodMap,box,wall,lamp,glow,wood,timber,oak,trim}){
  const door=new T.Group()
  door.position.set(center-width/2,step-.004,0)
  door.userData.width=width
  scene.add(door)
  wall(-1.01,0,5.98,.22)
  wall(3.56,0,.88,.22)
  wall(0,-8,8,.24)
  for(const s of [-1,1])wall(4*s,-4,.2,8)
  for(const x of [1.19,3.92])wall(x,1.68,.23,.23)
  for(let i=0;i<36;i++)box(i%3?oak:wood(0x976342),0,.054,-.111-i*.222,8,.105,.218)
  function plank(x,z,length,low,high,angle=0,depth=.22){
    box(timber,x,(low+high)/2,z,length,high-low,depth,0,angle)
  }
  // Los tres últimos cursos absorben el aumento de altura sin mover la ventana lateral.
  const level=i=>i<=13?i*.21:2.73+(i-13)*.85/3
  for(let i=0;i<16;i++){
    const a=level(i),b=level(i+1)
    plank(-4,-4,8,a,b,Math.PI/2)
    plank(0,-8,8,a,b)
    if(i<6||i>=13)plank(4,-4,8,a,b,Math.PI/2)
    else{
      plank(4,-1.07,2.14,a,b,Math.PI/2)
      plank(4,-6.29,3.42,a,b,Math.PI/2)
    }
  }
  // Cara interior de la fachada.
  for(const [left,right,lo,hi,n] of [
    [-4,-3.305,0,3.58,16],[-1.885,-.925,0,3.58,16],[.495,1.98,0,3.58,16],
    [3.12,4,0,3.58,16],[1.98,3.12,2.356,3.58,4],
    ...[-2.595,-.215].flatMap(x=>[[x-.71,x+.71,0,1,4],[x-.71,x+.71,2.5,3.58,4]])
  ]){
    for(let i=0;i<n;i++)plank((left+right)/2,-.078,right-left,lo+i*(hi-lo)/n,lo+(i+1)*(hi-lo)/n,0,.11)
  }
  box(trim,0,3.49,.15,8.5,.17,.18)
  const rise=.22+3.2*(Math.tan(Math.PI/7)-Math.tan(.49))
  glow(0,atticY,.27,1.63,.25)
  lamp(3.61,2.05,-3.4,0x94bbff,1.39,2.57)
  const halos=[-2.595,-.215].map(x=>{
    lamp(x,1.589,.52,0xffa14b,3,3.45)
    return glow(x,1.804,.35,3,.15)
  })
  glow(2.55,2.419,1.71,1.5,.30)
  lamp(2.55,2.306,1.66,0xffb358,6,4)

  // Las semillas por grupo y la paleta Abeto coinciden con el estudio 02.
  const panes=[]
  function build(builder,id,name,moving=false){
    const group=new T.Group()
    const tools=taller(id,group,woodMap)
    group.name=name
    if(id>=220)builder(tools,group,true)
    else builder(tools,moving)
    tools.terminar()
    for(const mesh of group.children){
      const kind=mesh.userData.tipo
      if(!kind)continue
      if(builder===fachada){
        const original=mesh.geometry
        mesh.geometry=abrirAltillo(original)
        original.dispose()
      }
      mesh.material.color.setHex(tonos[kind][1])
      if(kind==='vidrio'){
        mesh.geometry.computeBoundingBox()
        panes.push({material:mesh.material,center:mesh.geometry.boundingBox.getCenter(new T.Vector3())})
      }
    }
    ;(moving?door:scene).add(group)
  }
  for(const [id,builder,name] of [
    [0,fachada,'Fachada'],[1,ventana,'Ventanas'],[3,postes,'Postes del porche'],
    [4,puerta,'Marco'],[5,farol,'Farol'],[6,tarima,'Tarima']
  ])build(builder,id,name)
  build(puerta,4,'Hoja',true)
  paredes(scene,woodMap,timber)
  pinturaAbeto(scene)
  const detalles=[[lateral,'Ventana lateral'],[altillo,'Altillo'],[vigas,'Vigas'],[cubierta,'Cubierta'],[chimenea,'Chimenea']]
  detalles.forEach(([builder,name],i)=>build(builder,220+i,name))
  const dir=new T.Vector3()
  function update(cam){
    for(const halo of halos)halo.material.opacity=.16+.19*T.MathUtils.smoothstep(cam.position.z,2,8)
    for(const pane of panes){
      dir.subVectors(cam.position,pane.center).normalize()
      pane.material.opacity=.08+.23*(1-Math.abs(pane.center.x>3?dir.x:dir.z))**2
    }
  }
  return {door,update,smokeY:6.4+rise}
}
