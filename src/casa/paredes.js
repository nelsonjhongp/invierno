import * as T from 'three'
import {taller,tonos} from './taller.js'

// Coordenadas en metros. El hastial se recorta bajo la cubierta de Abeto.
export function paredes(scene,woodMap,wallCore){
 const pitch=Math.tan(Math.PI/7)
 const ridge=4.56-2.27*Math.tan(.49)+4.54*pitch
 const peak=ridge-.1125/Math.cos(Math.PI/7)+.025
 const half=y=>Math.max(0,(peak-y)/pitch)
 const base=3.58
 const triangle=new T.Shape()
 triangle.moveTo(-half(base),base)
 triangle.lineTo(half(base),base)
 triangle.lineTo(0,peak)
 triangle.closePath()
 const core=new T.Mesh(new T.ExtrudeGeometry(triangle,{depth:.22,bevelEnabled:false}),wallCore)
 core.position.z=-8.11
 core.name='Cierre del hastial'
 scene.add(core)

 function section(name,seed,build){
  const group=new T.Group()
  group.name=name
  const tools=taller(seed,group,woodMap)
  build(tools)
  tools.terminar()
  for(const m of group.children){
   const type=m.userData.tipo
   m.material.color.setHex(tonos[type][1])
  }
  scene.add(group)
  return group
 }
 section('Tablas del hastial',80,({pieza})=>{
  const rows=11
  for(let i=0;i<rows;i++){
   const low=base+(peak-base)*i/rows-.005,high=base+(peak-base)*(i+1)/rows
   const mid=(low+high)/2,h=high-low
   const shape=new T.Shape()
   shape.moveTo(-half(low),-h/2);shape.lineTo(half(low),-h/2)
   shape.lineTo(half(high),h/2)
   if(i<rows-1)shape.lineTo(-half(high),h/2)
   shape.closePath()
   const geo=new T.ExtrudeGeometry(shape,{depth:.034,bevelSegments:1,bevelThickness:.002,bevelSize:.002})
   pieza('pintura',geo,0,mid,-8.145,[.073,0,0],'x',.92,(_,t)=>t>h*.43?.76:1)
  }
 })
 section('Paredes y esquinas',81,({tabla})=>{
  // Misma modulación que el frente, con recortes locales donde se abre la ventana.
  function board(side,a,b,low,high){
   if(high-low<.001)return
   const w=b-a,c=(a+b)/2,h=high-low,y=(low+high)/2
   tabla('pintura',side?side*4.126:c,y,side?c:-8.126,w,h+.008,.036,.0035,
    [-.075,side?side*Math.PI/2:Math.PI,0,'YXZ'],'x',1,
    (x,t)=>(.78+.22*Math.min(1,y*1.9))*(t>h*.43?.76:1)*(Math.abs(x)>w/2-.009?.84:1))
  }
  for(const [start,end,n] of [[0,1,5],[1,2.36,7],[2.36,2.5,1],[2.5,base,6]]){
   const step=(end-start)/n
   for(let j=0;j<n;j++){
    const lo=start+j*step,hi=lo+step
    board(0,-4.09,4.09,lo,hi)
    board(-1,-8.09,.025,lo,hi)
    if(hi<=1.26||lo>=2.73)board(1,-8.09,.025,lo,hi)
    else{
     board(1,-8.09,-4.58,lo,hi)
     board(1,-2.14,.025,lo,hi)
     board(1,-4.58,-2.14,lo,1.26)
     board(1,-4.58,-2.14,2.73,hi)
    }
   }
  }
  for(const side of [-1,1]){
   // Dos caras de cada cantonera. El retorno frontal enlaza con el marfil existente.
   tabla('marfil',side*4.088,1.71,-8.163,.19,3.46,.048,.005,[],'y')
   tabla('marfil',side*4.163,1.71,-8.025,.046,3.46,.228,.005,[],'y')
   tabla('marfil',side*4.163,1.71,.017,.046,3.46,.226,.005,[],'y')
   tabla('marfil',side*4.11,1.71,.14,.15,3.46,.04,.004,[],'y')
  }
 })
}
