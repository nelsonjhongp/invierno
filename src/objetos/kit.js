import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {oak,cloth,paper,footprint} from './maps.js'
export {T,oak,cloth,paper}
export const pi=Math.PI,tau=pi*2,V=T.Vector3,{sin,cos}=Math
export function rng(s){return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)}
export function group(name,x=0,y=0,z=0){const g=new T.Group();g.name=name;g.position.set(x,y,z);return g}
export function paint(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h
 draw(c.getContext('2d'),rng(456))
 const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;return m
}
const cache=new Map()
export function mat(color,map=null,gloss=0){
 if(color.isMaterial)return color
 const key=[color,map?.uuid,gloss].join('/')
 if(!cache.has(key))cache.set(key,gloss?new T.MeshPhongMaterial({color,map,shininess:gloss,specular:0x655747}):new T.MeshLambertMaterial({color,map}))
 return cache.get(key)
}
export function mesh(p,geo,m,x=0,y=0,z=0){
 const a=new T.Mesh(geo,mat(m));a.position.set(x,y,z);p.add(a);return a
}
export function box(p,m,x,y,z,w,h,d,r=0){
 const g=r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d)
 if(m.map===oak){
  const {position:v,uv,normal:n}=g.attributes
  for(let i=0;i<v.count;i++){
   let X=v.getX(i),Y=v.getY(i),Z=v.getZ(i),side=Math.abs(n.getX(i))>.6,top=Math.abs(n.getY(i))>.6
   let [a,b]=top?[X,Z]:side?[Z,Y]:[X,Y]
   if(h>Math.max(w,d)&&!top||d>w&&top)[a,b]=[b,a]
   uv.setXY(i,.5+a/1.34,.5+b/1.34)
  }
 }
 return mesh(p,g,m,x,y,z)
}
export function ball(p,m,x,y,z,r,h=r,d=r,n=12){const a=mesh(p,new T.SphereGeometry(1,n,Math.ceil(n*.68)),m,x,y,z);a.scale.set(r,h,d);return a}
export function cyl(p,m,x,y,z,r,h,b=r,n=16){return mesh(p,new T.CylinderGeometry(r,b,h,n),m,x,y,z)}
export function rod(p,m,a,b,r,R=r,n=7){
 const v=new V(...b).sub(new V(...a)),c=new V(...a).addScaledVector(v,.5)
 const o=cyl(p,m,...c.toArray(),R,v.length(),r,n)
 o.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize());return o
}
export function cord(p,m,points,r,steps=24){
 const curve=new T.CatmullRomCurve3(points.map(q=>new V(...q)))
 return mesh(p,new T.TubeGeometry(curve,steps,r,6,false),m)
}
const shadows=[false,true].map(b=>new T.MeshBasicMaterial({map:footprint(34,34,10,b),color:0x160f16,transparent:true,opacity:.59,depthWrite:false}))
export function shade(p,x,y,z,w,d,round=false){
 const o=mesh(p,new T.PlaneGeometry(w*1.9,d*1.9),shadows[+round],x,y+.001,z);o.rotation.x=-pi/2;o.userData.contact=true;return o
}
// Solo combinar piezas rígidas del mismo acabado. Mantener bisagras y grupos móviles.
export function pack(p){
 const bins=new Map()
 for(const o of [...p.children]){
  if(!o.isMesh||o.material.transparent||o.geometry.attributes.color||o.userData.loose)continue
  o.updateMatrix()
  const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
  g.applyMatrix4(o.matrix)
  if(!bins.has(o.material))bins.set(o.material,[])
  bins.get(o.material).push(g);p.remove(o)
 }
 for(const [m,geos] of bins)mesh(p,mergeGeometries(geos),m)
 return p
}
