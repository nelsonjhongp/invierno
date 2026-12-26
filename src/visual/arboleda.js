import * as T from 'three'
import {buildFence} from './valla.js'
const {sin,cos,abs}=Math,tau=Math.PI*2,V=T.Vector3
const smooth=x=>T.MathUtils.smoothstep(x,0,1)

// Estados del generador del estudio Arboleda 4. Cada sistema es independiente.
function random(seed){
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 return {rnd,range:(a,b)=>a+rnd()*(b-a),pick:a=>a[Math.floor(rnd()*a.length)]}
}

// Half-branches use a single cutout for the needles and their snow.
function boughTexture({rnd,range,pick}){
 const c=document.createElement('canvas');c.width=256;c.height=512
 const g=c.getContext('2d')
 g.lineCap='round'
 function stroke(x,y,u,v,w,col){
   g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
 }
 stroke(128,0,128,488,8,'#484439')
 for(let j=0;j<25;j++){
   const y=j*18,x=128,side=j%2?1:-1
   const end=x+side*(1-y/550)*range(78,125),dy=range(64,115)
   stroke(x,y,end,y+dy,5,'#31423c')
   const ice=rnd()<.68
   for(let n=0;n<62;n++){
     const t=n/62,u=x+(end-x)*t,v=y+t*dy
     const dx=side*range(-9,24),h=range(12,49)
     stroke(u,v,u+dx,v+h,range(2,5),pick(['#273d39','#435952','#607169','#344842']))
     if(ice&&t<.85&&rnd()<.76)stroke(u,v-3,u+dx*.62,v+h*.36,range(3,9),pick(['#aebecb','#cad4de','#929faa']))
   }
 }
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}

function canopy(index,{rnd,range}){
 const positions=[],uvs=[],colors=[],indices=[]
 for(let j=0;j<18;j++){
   const y=.135+j*.048+range(-.012,.012)
   for(let i=0;i<11;i++){
     if(rnd()<.11)continue
     const a=j*2.4+i*tau/11+range(-.12,.12)
     const length=(1-y)*[.31,.35,.325][index]*range(.65,1.17)
     const shade=range(.78,1.28),bend=range(.25,.52)
     const first=positions.length/3
     for(let row=0;row<=4;row++){
       const t=row/4,d=t*length
       for(let col=-1;col<=1;col++){
         const side=col*length*.35
         positions.push(sin(a)*d+cos(a)*side,y+length*(.21-.17*t-bend*t*t-.23*abs(col)),cos(a)*d-sin(a)*side)
         uvs.push(.5+.5*col,1-t)
         const tone=shade*(.54+.46*t)
         colors.push(tone,tone,tone)
         if(row&&col<1){
           const k=first+row*3+col+1
           indices.push(k-3,k,k+1,k-3,k+1,k-2)
         }
       }
     }
   }
 }
 const geo=new T.BufferGeometry()
 for(const [name,data,n] of [['position',positions,3],['uv',uvs,2],['color',colors,3]])geo.setAttribute(name,new T.Float32BufferAttribute(data,n))
 geo.setIndex(indices);geo.computeVertexNormals()

 return geo
}

// Reservar el volumen de la casa tanto para la copa como para las agujas cercanas.
export function firWidth(x,z,h){
 const clearance=Math.hypot(Math.max(0,Math.abs(x)-4.2),Math.max(0,-8.2-z,z-.2))
 return Math.min(h,clearance/.36)
}

export function installFirs(scene,firs){
 const rng=random(3820531734)
 const map=boughTexture(rng)
 const material=new T.MeshLambertMaterial({map,alphaTest:.36,side:T.DoubleSide,vertexColors:true})
 let index=0
 for(const mesh of scene.children){
   if(!firs.includes(mesh.geometry))continue
   mesh.geometry=canopy(index++,rng)
   mesh.name='Abetos '+index
   mesh.material=material
   mesh.boundingSphere=null
 }
 return material
}

function surface(){
 const points=[],tones=[]
 function face(a,b,c,tone,k=1){
   points.push(...a,...b,...c)
   const rgb=new T.Color(tone).multiplyScalar(k).toArray()
   tones.push(...rgb,...rgb,...rgb)
 }
 function finish(){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(points,3))
   g.setAttribute('color',new T.Float32BufferAttribute(tones,3))
   g.computeVertexNormals()
   return g
 }
 return {face,finish}
}

function pathBanks(land,path){
const xyz=land.attributes.position,paint=land.attributes.color
for(let i=0;i<xyz.count;i++){
 const x=xyz.getX(i),z=xyz.getZ(i),d=x-path(z)
 const edge=abs(d)-(.93+.13*sin(1.24*z)+.08*sin(3*x+z))
 const amount=smooth((z-2)/2)*(1-smooth((z-29)/3))
 const bank=Math.exp(-edge*edge*3.8)*(.116+.041*sin(2*x-z))
 const track=1-smooth((edge+.35)/.54)
 xyz.setY(i,xyz.getY(i)+amount*(bank-.035*track))
 const s=amount*(.18*track-.095*bank*8)
 paint.setXYZ(i,paint.getX(i)*(1-s),paint.getY(i)*(1-s),paint.getZ(i)*(1-s*.84))
}
land.computeVertexNormals()

 // Interpolar en los dos triángulos de cada celda, incluyendo la nieve de base.
 const {width,height,widthSegments:w,heightSegments:h}=land.parameters
 return (x,z)=>{
  const u=(x-xyz.getX(0))*w/width,v=(z-xyz.getZ(0))*h/height
  const col=Math.floor(u),row=Math.floor(v),k=row*(w+1)+col
  const a=u-col,b=v-row
  const y=i=>xyz.getY(i)
  return a+b<=1?y(k)*(1-a-b)+y(k+1)*a+y(k+w+1)*b:
   y(k+w+2)*(a+b-1)+y(k+1)*(1-b)+y(k+w+1)*(1-a)
 }
}

function place(x,y,z,w,h,d,a=0){
 return new T.Matrix4().makeRotationY(a).scale(new V(w,h,d)).setPosition(x,y,z)
}
function shrubs(stems,stones,heightAt,instances){
 const {rnd}=random(3393255389)
 const {range,pick}=random(1483874349)
 const plants=[]
 // Reproducir el orden de los dos lotes de color del estudio.
 const colors=new Set(stems.map(s=>s.color))
 for(const color of colors){
   const batch=stems.filter(s=>s.color===color)
   for(let i=0;i<batch.length;i+=3){
    const {x,z}=batch[i]
    if(rnd()<.32+.21*cos(x*2+z))plants.push([x,heightAt(x,z),z])
   }
 }
for(let j=0;j<3;j++){
 const {face,finish}=surface()
 for(let i=0;i<7+j*2;i++){
   const a=i*2.4,k=range(.65,1.15),h=range(.08,.39),r=range(.06,.22)
   const tone=pick([0x8a765e,0x9c865d,0x645844])
   const p=(t,w)=>[sin(a)*r*t*t+cos(a)*w,h*t-.025,cos(a)*r*t*t-sin(a)*w]
   face(p(0,-.011),p(0,.011),p(.68,.006),tone,k*.67)
   face(p(0,-.011),p(.68,.006),p(.68,-.006),tone,k*.67)
   face(p(.68,-.006),p(.68,.006),p(1,0),tone,k)
   if(j===2)face(p(.55,-.004),p(.63,.004),p(.82,.066),tone,k)
 }
 const g=finish()
 const transforms=plants.filter((_,i)=>i%3===j)
   .map(([x,y,z],i)=>place(x,y,z,1,range(.6,1.23),1,i*2.4))
   .filter(({elements:m})=>!stones.some(s=>(s.x-m[12])**2+(s.z-m[14])**2<(s.r*1.08)**2))
 instances('Matas '+j,g,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),transforms)
}

}

export function installTrail({scene,land,path,stems,stones,rockField,woodMap,cloth,wall}){
 const heightAt=pathBanks(land,path)
 const ctx=rockField.image.getContext('2d')
 function contact(x,z,r,strength){
   ctx.save()
   ctx.translate((x+16)*32,z*32);ctx.scale(32*r,32*r*.83)
   const grad=ctx.createRadialGradient(0,0,0,0,0,1)
   grad.addColorStop(0,'rgba(0,0,0,'+strength+')');grad.addColorStop(1,'transparent')
   ctx.fillStyle=grad;ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
 function instances(name,g,mat,transforms){
   const mesh=new T.InstancedMesh(g,mat,transforms.length)
   mesh.name=name
   transforms.forEach((m,i)=>{
    mesh.setMatrixAt(i,m)
    if(name==='Postes')contact(m.elements[12],m.elements[14],.45,.65)
    if(name.startsWith('Matas'))contact(m.elements[12],m.elements[14],.19,.32)
   })
   scene.add(mesh)
 }
 shrubs(stems,stones,heightAt,instances)
 buildFence({scene,path,ground:heightAt,woodMap,cloth,wall,instances,place,...random(3084723842)})
 rockField.needsUpdate=true
}
