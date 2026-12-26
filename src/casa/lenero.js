import {T,group,mesh,pack,paint,box,mat,oak,rng,sin,cos,tau,pi} from '../objetos/kit.js'

import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

function logMaterials(){
 const rings=paint(192,192,(g,r)=>{
   g.fillStyle='#d2a36b';g.fillRect(0,0,192,192)
   for(let k=3;k<125;k+=3+r()*5){
     g.beginPath()
     for(let j=0;j<=60;j++){
       const a=tau*j/60,d=k*(1+.03*sin(5*a)+.022*cos(3*a))+r()*2
       g.lineTo(86+d*cos(a),101+d*sin(a))
     }
     g.strokeStyle='#80502d75';g.lineWidth=1+r()*2;g.stroke()
   }
   for(const a of [1.3,3.9,5]){
     g.beginPath();g.moveTo(95+102*cos(a),96+102*sin(a));g.lineTo(94+56*cos(a+.09),96+56*sin(a+.09))
     g.lineTo(95+30*cos(a),96+30*sin(a));g.strokeStyle='#44241ea5';g.lineWidth=2;g.stroke()
   }
 })
 const bark=paint(256,128,(g,r)=>{
   g.fillStyle='#624232';g.fillRect(0,0,256,128)
   for(let i=0;i<1800;i++){
     g.fillStyle=r()<.55?'#341c1c70':'#bb915954'
     g.fillRect(256*r(),128*r(),r()*4,2+r()*23)
   }
 })
 return {bark:mat(0xffffff,bark),end:mat(0xffffff,rings)}
}

function billet(p,r,m,x,y,z,radius,turn,loose=false){
 const n=9,length=.47+.13*r()
 const shell=new T.CylinderGeometry(radius*.93,radius,length,n,1,true)
 shell.rotateX(pi/2)
 const cut=new T.CircleGeometry(radius*.93,n,-pi/2)
 // Rebajar un lateral de las piezas partidas, conservando el borde de ambas mallas.
 if(!loose&&r()<.58){
   const plane=radius*(.43+.31*r())
   for(const g of [shell,cut]){
     const v=g.attributes.position
     for(let i=0;i<v.count;i++)v.setX(i,Math.min(plane,v.getX(i)))
     g.computeVertexNormals()
   }
 }
 const color=new T.Color().setScalar(.44+.65*r())
 const colors=[]
 for(let i=0;i<=n+1;i++)colors.push(...color.toArray())
 cut.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const face=mesh(p,cut,m.end,x,y,z)
 const side=mesh(p,shell,m.bark,x,y,z)
 if(!loose)side.rotation.z=face.rotation.z=turn
 side.position.z-=length/2
 face.position.z+=.0006
 if(loose){
   side.position.z+=length/2
   side.rotation.y=turn
   face.rotation.y=turn
   face.position.set(x+sin(turn)*length/2,y,z+cos(turn)*length/2)
   mesh(p,cut.clone(),m.end,x-sin(turn)*length/2,y,z-cos(turn)*length/2).rotation.y=turn+pi
 }
}

export function woodshed(scene,wall){
 const p=group('Leñero',-4.645,0,-2.27),r=rng(7221)
 p.rotation.y=-pi/2
 const oakFrame=mat(0x76513d,oak),dark=mat(0x433027,oak),snow=mat(0xdbe7f5)
 const logs=logMaterials()
 logs.end.vertexColors=true
 for(const s of [-1,1]){
   for(const k of [-1,1]){
     const h=1.57-.076*k
     box(p,oakFrame,s*1.039,h*.5-.047,k*.296,.099,h+.094,.099,.008)
     box(p,dark,s*1.039,.154,k*.296,.107,.164,.108,.005)
   }
   box(p,dark,0,.228,s*.276,2.156,.125,.12,.005)
   box(p,oakFrame,s*1.039,.81,0,.057,.099,.846,.005).rotation.x=-.93*s
   box(p,oakFrame,s*1.039,1.54,0,.104,.123,.898,.006).rotation.x=.24
 }
 box(p,dark,0,.775,-.328,2.043,1,.065)
 for(let j=0;j<6;j++){
   const n=[10,9,10,9,8,5][j]
   for(let i=0;i<n;i++){
     const x=(i-(n-1)/2)*.193+(j===4?-.19:j===5?-.39:0)
     billet(p,r,logs,x,.371+.156*j+.012*r(),.248+.087*r(),.096+.015*r(),r()*tau)
   }
 }
 // Borde alto contra la pared. Los testeros quedan resguardados bajo el vuelo.
 box(p,oakFrame,0,1.629,.047,2.42,.089,1.014,.009).rotation.x=.24
 box(p,dark,0,1.51,.531,2.427,.099,.062,.008)
 const cap=new T.BoxGeometry(2.451,.118,1.021,28,1,12)
 const v=cap.attributes.position
 for(let i=0;i<v.count;i++){
   const x=v.getX(i),z=v.getZ(i),rim=Math.max(Math.abs(x)/1.225,Math.abs(z)/.51)
   if(v.getY(i)>0)v.setY(i,.079+.018*sin(7*x+4*z)+.008*cos(15*x-7*z)-.056*rim**10)
 }
 cap.computeVertexNormals()
 mesh(p,cap,snow,0,1.721,.05).rotation.x=.24
 for(const s of [-1,1])billet(p,r,logs,.48+.068*s,.062,.687+.122*s,.094,1.45+.09*s,true)
 // Agrupar también los frentes de madera con color por vértice.
 const faces=p.children.filter(o=>o.material===logs.end)
 const combined=mergeGeometries(faces.map(o=>{o.updateMatrix();return o.geometry.applyMatrix4(o.matrix)}))
 p.remove(...faces)
 mesh(p,combined,logs.end)
 scene.add(pack(p))
 wall(-4.64,-2.27,.78,2.19)
 wall(-5.33,-1.79,.46,.84)
}
