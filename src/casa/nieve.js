import {localSnow} from './sombra.js'
import * as T from 'three'

const {abs,min,max,sin,cos,hypot,exp}=Math
const smooth=(a,b,x)=>T.MathUtils.smoothstep(x,a,b)
const box=(x,z)=>hypot(max(0,x),max(0,z))+min(0,max(x,z))
const bell=t=>exp(-t*t)

// Huella de las tablas exteriores y del canto del escalón. Unidades en metros.
function profile(x,z,base){
 const wall=box(abs(x)-4.144,abs(z+4.011)-4.133)
 const deck=box(abs(x-2.55)-1.50,abs(z-1.009)-1.059)
 const corner=hypot(abs(x)-4.14,abs(z+4)-4.14)
 const front=smooth(-.16,.18,z)
 const entrance=front*(1-smooth(.61,1.46,abs(x-2.55)))
 const sheltered=1-.57*front
 const wind=.52+.21*sin(1.91*x+.92*z)+.16*cos(3.27*z-1.35*x)+.08*sin(4.44*x+3.91*z)
 const ripple=.5+.23*sin(8*x+5*z)+.19*cos(4*x-11*z)+.08*sin(18*z+14*x)
 const pile=.155
 const weight=sheltered*(.30+wind*.94+ripple*.12)+.32*bell(corner/.74)
 const width= .41*(.64+.69*wind+.21*ripple)
 const d=max(wall,0)
 const lip=.018+.013*ripple+.005*wind
 const drift=pile*weight*(.69*bell(d/width)+.31*bell((d-.16*wind)/(.58*width)))
 // Reducir el banco bajo el porche y fundirlo con el mismo terreno, sin una segunda piel.
 const rise=(lip*bell(d/.19)+drift)*(1-entrance)*smooth(-.106,-.012,wall)
 const tread=1-smooth(.49,1.27,abs(x-2.55))
 const apron=(.013+pile*(.17+.22*ripple)*(1-tread))*bell(max(0,deck)/(.18+pile*.52))*smooth(-.09,-.01,deck)
 const cap=.016+(1-tread)*.081+max(deck,0)*.24
 // Evitar que la falda del porche o una loma lateral penetren bajo el suelo.
 const snow=min(cap,max(rise,apron))*smooth(-.12,-.03,wall)
 const y=max(base,snow+min(0,base)*(1-smooth(0,.013,snow)))
 const contact=max(0,min(wall,deck,corner-.042))
 const shape=.41*exp(-contact/.052)+.19*exp(-contact/.24)
 // Penumbra más ancha sobre la cara norte y el lateral opuesto al sol.
 const lee=smooth(3.3,4.45,x)+smooth(7.45,8.42,-z)
 const cover=.14*bell(d/.55)+.10*bell(max(0,deck)/.36)
  +.12*min(1,lee)*bell(d/1.27)*(1-smooth(1.6,2.5,d))
 const shade=min(.84,shape+cover+.075*bell(corner/.42))
 return [y,shade]
}

// La malla base tiene celdas de 40 cm. Sustituir solo el rectángulo junto a la casa.
function subdivide(ground,unshaded){
 const {position:p,uv,normal}=ground.attributes
 const {widthSegments:w,heightSegments:h}=ground.parameters
 const stride=w+1,ix=100,iz=73,nx=35,nz=37,sub=8
 const start=iz*stride+ix,x0=p.getX(start),z0=p.getZ(start)
 const sizeX=p.getX(start+nx)-x0,sizeZ=p.getZ(start+nz*stride)-z0
 if(abs(x0+7)>.001||abs(z0+10.8)>.001||abs(sizeZ-14.8)>.001)throw Error('Revisar cuadrícula de nieve')
 const frame=ground.clone(),indices=[]
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  if(i>=ix&&i<ix+nx&&j>=iz&&j<iz+nz)continue
  const offset=(j*w+i)*6
  for(let s=0;s<6;s++)indices.push(ground.index.getX(offset+s))
 }
 frame.setIndex(indices)
 const columns=nx*sub+1,rows=nz*sub+1
 const patch=new T.PlaneGeometry(sizeX,sizeZ,columns-1,rows-1)
 patch.rotateX(-Math.PI/2);patch.translate(x0+sizeX/2,0,z0+sizeZ/2)
 const attrs=patch.attributes
 const rgb=new T.BufferAttribute(new Float32Array(columns*rows*3),3)
 patch.setAttribute('color',rgb)
 const mix=(attr,c,a,b,d,u,v)=>attr.getComponent(a,c)*(1-u-v)+attr.getComponent(b,c)*u+attr.getComponent(d,c)*v
 for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
  const k=j*columns+i
  const col=min(nx-1,Math.floor(i/sub)),row=min(nz-1,Math.floor(j/sub))
  const a=start+col+row*stride,u=i/sub-col,v=j/sub-row
  // Respetar la diagonal de cada triángulo original, su ruido, UV y color.
  const sample=(attr,c)=>u+v<=1?mix(attr,c,a,a+1,a+stride,u,v):
    mix(attr,c,a+stride+1,a+stride,a+1,1-u,1-v)
  attrs.position.setY(k,sample(p,1))
  attrs.uv.setXY(k,sample(uv,0),sample(uv,1))
  for(let c=0;c<3;c++){
   rgb.setComponent(k,c,sample(unshaded,c))
   attrs.normal.setComponent(k,c,sample(normal,c))
  }
 }
 function bank(){
  const geo=patch.clone(),v=geo.attributes.position
  const ao=new Float32Array(v.count),height=new Uint8Array(v.count)
  for(let k=0;k<v.count;k++){
   const [y,shadow]=profile(v.getX(k),v.getZ(k),v.getY(k))
   v.setY(k,y);ao[k]=shadow
   height[k]=T.MathUtils.clamp(Math.round(y*400),0,255)
  }
  geo.computeVertexNormals()
  const n=geo.attributes.normal,previous=attrs.normal
  for(let k=0;k<v.count;k++){
   const t=smooth(0,.48,min(7-abs(v.getX(k)),v.getZ(k)+10.8,4-v.getZ(k)))
   for(let c=0;c<3;c++)n.setComponent(k,c,T.MathUtils.lerp(previous.getComponent(k,c),n.getComponent(k,c),t))
  }
  geo.setAttribute('occlusion',new T.BufferAttribute(ao,1))
  const map=new T.DataTexture(height,columns,rows,T.RedFormat)
  map.minFilter=map.magFilter=T.LinearFilter
  map.needsUpdate=true
  return {geo,map}
 }
 return {frame,bank:bank(),
  span:new T.Vector4(x0-.025,z0-.025,sizeX+.05,sizeZ+.05)}
}


export function nievePerimetral(scene,terrain){
 return localSnow(scene,terrain,subdivide(terrain.geometry,terrain.geometry.attributes.color))
}
