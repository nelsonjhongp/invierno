import {tapa} from './tapa.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {oak,cloth,paper,rugMap,footprint} from './maps.js'
const top=.6345,floor=.1065,rug=.125
const diffuse=(color,map)=>new T.MeshLambertMaterial({color,map:map||null})
function mesh(parent,name,geometry,material,x=0,y=0,z=0){
 const o=new T.Mesh(geometry,material);o.name=name;o.position.set(x,y,z);parent.add(o)
 o.userData.finish=material.name||name
 return o
}
function block(parent,name,mat,x,y,z,w,h,d,r,grain){
 const geo=new RoundedBoxGeometry(w,h,d,1,r)
 if(grain){
  const {position:p,normal:n,uv}=geo.attributes
  for(let i=0;i<p.count;i++){
   let x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   let u=grain==='y'?y:grain==='z'?z:x
   let v=grain==='y'?(Math.abs(n.getX(i))>.6?z:x):Math.abs(n.getY(i))>.6?(grain==='z'?x:z):y
   if(Math.abs(n['get'+grain.toUpperCase()](i))>.8){u=grain==='x'?z:x;v=grain==='y'?z:y}
   uv.setXY(i,.5+u/1.5,.5+v/1.5)
  }
 }
 return mesh(parent,name,geo,mat,x,y,z)
}
function shadow(parent,name,x,y,z,w,d,opacity,blur=7,round=false){
 const map=footprint(34,34,blur,round)
 const m=new T.MeshBasicMaterial({color:0x180d14,map,transparent:true,opacity,depthWrite:false})
 const o=mesh(parent,name,new T.PlaneGeometry(w*64/34,d*64/34),m,x,y,z)
 o.rotation.x=-Math.PI/2;o.userData.contact=true
}
function table(p){
 const honey=diffuse(0xc59468,oak),dark=diffuse(0x946443,oak)
 block(p,'Tablero',honey,0,top-.030,0,1.45,.06,.83,.013,'x')
 block(p,'Listón inferior',dark,0,top-.068,0,1.4,.016,.78,.005,'x')
 for(const s of [-1,1]){
  block(p,'Faldón largo',dark,0,.525,s*.325,1.23,.073,.031,.003,'x')
  block(p,'Faldón corto',dark,s*.635,.525,0,.031,.073,.60,.003,'z')
  for(const t of [-1,1]){
   const x=s*.635,z=t*.325,h=top-.076-rug
   const leg=block(p,'Pata',dark,x,rug+h/2,z,.096,h,.096,.004,'y')
   const a=leg.geometry.attributes.position
   for(let i=0;i<a.count;i++){
    const f=.74+.26*(a.getY(i)/h+.5)
    a.setXYZ(i,a.getX(i)*f,a.getY(i),a.getZ(i)*f)
   }
   leg.geometry.computeVertexNormals()
   shadow(p,'Apoyo de pata',x,rug+.001,z,.105,.105,.76,12)
  }
 }
 shadow(p,'Sombra bajo tablero',0,rug+.0006,0,1.44,.82,.37,16)
}
function book(p){
 const red=diffuse(0xb53934,cloth),gold=diffuse(0xdbad68),leaves=diffuse(0xffe7c5,paper)
 for(let y of [.0025,.0425])block(p,'Tapa',red,0,y,0,.30,.005,.22,.002)
 const sello=mesh(p,'Portada del álbum',new T.PlaneGeometry(.296,.216),diffuse(0xffffff,tapa),0,.0454,0)
 sello.rotation.x=-Math.PI/2
 block(p,'Páginas',leaves,.003,.0225,0,.283,.035,.208,.002)
 const spine=mesh(p,'Lomo',new T.CylinderGeometry(.0225,.0225,.220,20),red,-.149,.0225,0)
 spine.rotation.x=Math.PI/2;spine.scale.x=.46
 for(let z of [-.087,-.08,.08,.087]){
  const band=mesh(p,'Nervio',new T.CylinderGeometry(.0225,.0225,.002,12,1,true,Math.PI,Math.PI),gold,-.149,.0225,z)
  band.rotation.x=Math.PI/2;band.scale.x=.48
 }
 block(p,'Hendido',diffuse(0x862326),-.132,.045,0,.0018,.0005,.215,.0002)
 shadow(p,'Apoyo del libro',-.003,.00065,0,.314,.23,.68,4)
}
function mug(p){
 const cream=new T.MeshPhongMaterial({color:0xefdcb7,shininess:38,specular:0x393331})
 function lathe(name,mat,profile){
  return mesh(p,name,new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),32),mat)
 }
 lathe('Gres',cream,[[0,.004],[.029,.004],[.031,0],[.036,0],[.037,.004],[.042,.009],[.046,.028],[.049,.077],[.05,.107],[.049,.1095],[.047,.11],[.045,.109],[.044,.107],[.043,.075],[.038,.018],[0,.013]])
 lathe('Filete de esmalte',diffuse(0x635749),[[.04985,.101],[.05,.103]])
 lathe('Café',new T.MeshPhongMaterial({color:0x482318,specular:0x46382c,shininess:48}),[[.044,.098],[.042,.096],[0,.096]])
 const points=[[.046,.089],[.064,.091],[.078,.08],[.081,.061],[.074,.043],[.059,.032],[.044,.03]]
 const curve=new T.CatmullRomCurve3(points.map(([x,y])=>new T.Vector3(x,y,0)))
 mesh(p,'Asa',new T.TubeGeometry(curve,22,.0065,9,false),cream)
 shadow(p,'Apoyo de taza',0,.0007,0,.089,.089,.74,8,true)
 shadow(p,'Sombra del asa',.052,.0008,0,.058,.045,.18,15,true)
}
export function makeSet(){
 const root=new T.Group(),parts=[]
 for(const [name,x,y,z] of [['Mesa',-.68,0,-4],['Libro',-.39,top,-4],['Taza',-1.08,top,-3.91],['Alfombra',-.53,floor,-3.99]]){
  const p=new T.Group();p.position.set(x,y,z);p.name=name;parts.push(p);root.add(p)
 }
 table(parts[0]);book(parts[1]);parts[1].rotation.y=.23;mug(parts[2]);parts[2].rotation.y=.64
 const wool=diffuse(0xffffff,rugMap(false))
 block(parts[3],'Tejido',wool,0,(rug-floor)/2,0,4.11,rug-floor,3.92,.005)
 return root
}
