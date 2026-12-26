import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {cubierta as roof} from './cubierta.js'
const {sin,cos,tan,abs,min,max,PI,exp}=Math
const angle=PI/7,slope=tan(angle),ridge=4.56-2.27*tan(.49)+4.54*slope
const smooth=(a,b,x)=>T.MathUtils.smoothstep(x,a,b)
export function vigas({tabla},g,detail){
 // Mantener las seis posiciones y el paso libre bajo las vigas.
 const step=8/34
 for(let i=0;i<34;i++){
  const x=-4+(i+.5)*step
  tabla('roble',x,3.617,-4,step+.0005,.14,8,.004,[],'z',.76+.055*sin(i*4.12),
   (a,b,c)=>abs(a)>step/2-.006?.61:1)
 }
 for(let j=0;j<6;j++){
  const z=-.4-1.44*j
  tabla('estructura',0,3.405,z,8,.287,.221,.013,[],'x',1.18,
   (x,y)=> (.65+.35*smooth(0,.13,.145-y))*(1-.32*smooth(3.52,3.93,abs(x))))
  if(detail){
   for(const s of [-1,1]){
    tabla('canto',s*3.822,3.224,z,.2,.087,.238,.007)
    tabla('estructura',s*3.847,3.11,z,.092,.234,.165,.009,[],'y',1.23)
    tabla('estructura',s*3.735,3.115,z,.25,.083,.142,.008,[0,0,-s*.67],'x',1.2)
   }
  }
 }
 if(detail)for(const s of [-1,1])
  tabla('estructura',s*3.833,3.466,-4,.13,.166,8,.009,[],'z',1.22)
}

// Una superficie continua sobre la cumbrera. El espesor varía cerca del vuelo.
function manto(t,detail,small){
 const w=small?3.34:9.36,d=small?2.46:9.52,h=small?.16:.235
 const geo=new T.BoxGeometry(w,h,d,small?40:96,4,small?32:86)
 const p=geo.attributes.position
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=y/h+.5
  const dx=w/2-abs(x),dz=d/2-abs(z),edge=min(dx,dz)
  const wave=.44*sin(2.8*x+1.7*z)+.28*cos(4.1*z-3.1*x)+.18*sin(9*x+6.3*z)+.1*cos(14*z-2*x)
  const rim=1-smooth(0,.21,edge)
  const round=(k**3+(1-k)**3)*.044
  const a=x-Math.sign(x)*max(0,1-dx/.13)*(round-(detail?.041:.014)*wave)
  const c=z-Math.sign(z)*max(0,1-dz/.13)*(round-(detail?.047:.014)*wave)
  const crest=small?0:Math.sqrt(a*a+.014)-.006
  const fall=small?2.917-tan(.225)*c:ridge-slope*crest
  const drift=detail?(.041*wave+.026*sin(.85*z+1.6*x)):.018*wave
  const lip=(detail?.071:.023)*rim*(.66+.57*wave)
  const base=small?.029:.081
  p.setXYZ(i,a,fall+base+k*(h+drift)-lip*(1-.52*k)-round*rim*(2*k-1),c)
 }
 geo.computeVertexNormals()
 const surface=geo.toNonIndexed()
 t.pieza('nieve',surface,small?2.55:0,0,small?1.03:-4,[], 'x',1,
  (x,y,z,i)=>.68+.32*max(0,surface.attributes.normal.getY(i)))
}
export function cubierta(t,g,detail){
 // Mantener la posición de postes, tarima y las dos pendientes.
 roof({...t,nieve:()=>{}})
 manto(t,detail,false)
 manto(t,detail,true)
 const len=4.58/cos(angle)
 for(const s of [-1,1]){
  const rotation=[0,0,-s*angle]
  const y=ridge-2.29*slope
  t.tabla('marfil',s*2.29,y,-8.65,len,.182,.112,.007,rotation)
  t.tabla('estructura',s*4.588,3.31,-4,.046,.138,9.33,.006,[],'z',1.19)
  if(!detail)continue
  for(const z of [.672,-8.68]){
   t.tabla('canto',s*2.29,y-.106,z,len,.044,.064,.005,rotation)
   t.tabla('marfil',s*2.29,y+.065,z+(z>0?.034:-.034),len,.048,.034,.005,rotation)
  }
  for(let j=0;j<12;j++){
   const z=.36-j*.794
   t.tabla('estructura',s*4.309,ridge-4.31*slope-.166,z,.494,.129,.126,.01,rotation,'x',1.15)
  }
 }
 if(detail){
  t.tabla('canto',2.55,2.55,2.142,3.21,.043,.092,.005)
  t.tabla('estructura',2.55,2.704,2.186,3.244,.061,.029,.004,[],'x',1.21)
  for(let j=0;j<5;j++)
   t.tabla('estructura',1.19+j*.68,2.793,.997,.092,.104,2.188,.008,[.225],'z',1.16)
 }
}

export function chimenea(t,g,detail){
 const x=-1.34,z=-6.9
 const pieces=[]
 // Sillar y junta conservan masas diferenciadas incluso a distancia.
 function block(X,Y,Z,w,h,d,color,k){
  const b=new RoundedBoxGeometry(w,h,d,1,.008)
  const p=b.attributes.position,rgb=[]
  const c=new T.Color(color)
  for(let i=0;i<p.count;i++){
   const u=p.getX(i)+X,v=p.getY(i)+Y,l=p.getZ(i)+Z
   const grain=1+.075*sin(u*31+v*24)*cos(l*81-v*29)
   const f=k*grain*(p.getY(i)>h*.38?1.07:1)
   rgb.push(c.r*f,c.g*f,c.b*f)
  }
  b.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  b.translate(X,Y,Z);pieces.push(b)
 }
 const base=4.27,rows=detail?15:10,height=(6.11-base)/rows
 block(x,5.105,z,.85,1.69,.85,0x887d70,.83)
 for(let i=0;i<rows;i++){
  const y=base+height*(i+.5),n=detail?3:2
  for(const s of [-1,1])for(const dir of [0,1]){
   const full=(i+dir)%2===0,L=full?.9:.65,pitch=L/n
   for(let j=0;j<n;j++){
    const a=(j+.5)*pitch-L/2,b=s*.387
    const index=i*13+j*7+s*3+dir*17
    block(x+(dir?a:b),y,z+(dir?b:a),dir?pitch-.012:.12,height-.011,dir?.12:pitch-.012,
     detail?0x936753:0x796759,(.95+.21*sin(index*1.91))*(1-.29*smooth(5.76,6.1,y)))
   }
  }
 }
 const masonry=new T.MeshLambertMaterial({vertexColors:true})
 masonry.customProgramCacheKey=()=>'arcilla-cocida'
 masonry.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 masonryPoint;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nmasonryPoint=position;')
  s.fragmentShader='varying vec3 masonryPoint;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 p=masonryPoint;
   float band=sin(36.*(p.x+p.z)+7.*sin(29.*p.y))+sin(83.*p.y+12.*p.x);
   float pores=fract(sin(dot(floor(195.*p),vec3(8.72,7.42,11.35)))*425.13);
   float soot=smoothstep(5.83,6.14,p.y+.024*band);
   diffuseColor.rgb*=(1.+.053*band+.23*(pores-.5)*(1.-smoothstep(2.,5.,length(vViewPosition))))*(1.-soot*.42);`)
 }
 const body=new T.Mesh(mergeGeometries(pieces),masonry)
 g.add(body)
 pieces.forEach(p=>p.dispose())
 t.tabla('sombra',x,5.958,z,.651,.022,.651,0)
 // Remate hueco alineado con la columna de humo. Nieve solo sobre el borde.
 for(const s of [-1,1]){
  for(const dir of [0,1]){
   const X=x+(dir?0:s*.38),Z=z+(dir?s*.38:0)
   t.tabla('hierro',X,6.148,Z,dir?.508:.252,.105,dir?.252:1.014,.009)
   t.nieve(X,6.236,Z,dir?.508:.254,.084,dir?.254:1.026)
  }
 }
 if(detail){
  const y=ridge+slope*x+.335
  for(const s of [-1,1]){
   t.tabla('hierro',x+s*.476,y+s*.476*slope,z,.085,.242,1.03,.005,[0,0,angle])
   t.tabla('hierro',x,y,z+s*.47,.994,.245,.06,.004,[0,0,angle])
  }
 }
}
