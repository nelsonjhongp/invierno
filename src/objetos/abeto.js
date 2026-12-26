import {T,V,group,paint,mat,mesh,cyl,box,rod,shade,pack,rng,sin,cos,tau,oak} from './kit.js'
// Rama sin nieve. Los pares de ramillas se abren desde el nervio central.
export const needles=paint(256,512,(g,r)=>{
 g.lineCap='round'
 function line(x,y,u,v,w,c){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
 line(128,0,128,490,8,'#474829')
 for(let i=0;i<37;i++){
  const y=i*12,s=i%2?1:-1,x=128+s*(.98-y/515)**.6*(72+r()*57),Y=y+(55+r()*75)*(1-y/740)
  line(128,y,x,Y,7,'#243d27')
  for(let k=0;k<66;k++){
   const t=k/66,a=128+(x-128)*t,b=y+(Y-y)*t
   line(a,b,a+s*(r()*29-7),b+11+r()*31,2+r()*3,['#567646','#264c33','#3e643c','#819352','#355c39'][Math.floor(r()*5)])
  }
 }
})
export const foliage=new T.MeshLambertMaterial({map:needles,side:T.DoubleSide,alphaTest:.37,vertexColors:true})
export function sprays(){
 const positions=[],uv=[],colors=[],indices=[]
 function add(origin,angle,length,width,drop,lift,shade,tilt=0){
  const start=positions.length/3
  for(let j=0;j<=6;j++)for(let i=-1;i<=1;i++){
   const t=j/6,l=length*t,b=width*i*(.66+.4*sin(t*2.6))
   const h=lift*t-drop*t*t-width*.46*Math.abs(i)+tilt*b
   positions.push(origin[0]+l*sin(angle)+b*cos(angle),origin[1]+h,origin[2]+l*cos(angle)-b*sin(angle))
   uv.push(.5+i*.5,1-t)
   const f=shade*(.46+.68*t)*(1-.16*Math.abs(i))
   colors.push(f,f,f)
   const k=start+j*3+i+1
   if(j&&i<1)indices.push(k-3,k,k+1,k-3,k+1,k-2)
  }
 }
 function finish(parent){
  const geo=new T.BufferGeometry()
  for(const [k,data,n] of [['position',positions,3],['uv',uv,2],['color',colors,3]])geo.setAttribute(k,new T.Float32BufferAttribute(data,n))
  geo.setIndex(indices);geo.computeVertexNormals()
  return mesh(parent,geo,foliage)
 }
 return {add,finish}
}
export function fir(index){
 const p=group(['Clásico','Natural','Frondoso'][index],2.28,.1065,-6.2),r=rng(171+index)
 const wood=mat(0x765035,oak),branch=mat(0x553e27,oak),stand=mat(0x845437,oak)
 for(let j=0;j<2;j++)box(p,stand,0,.032,0,.61,.064,.105,.007).rotation.y=j*Math.PI/2+.33
 cyl(p,wood,0,1.443,0,.012,2.8,.082)
 cyl(p,0x413c33,0,.098,0,.096,.072,.1)
 shade(p,0,0,0,.68,.68,true)
 const a=sprays(),anchors=[]
 const rows=[13,12,17][index],count=[10,9,12][index],natural=index===1
 for(let j=0;j<rows;j++){
  const f=j/rows,y=.668+2.12*f
  for(let k=0;k<count;k++){
   const angle=tau*k/count+j*2.4+(r()-.5)*(natural?.39:.15)
   const radius=[1.01,1.11,1.1][index]*Math.pow(1-f,[.91,.83,.69][index])+.06*f
   const len=radius*(natural?.64+.44*r():.88+.13*r())
   const level=y+(r()-.5)*(natural?.19:.065)
   const bend=len*(natural?.31+.17*r():.26+.09*r()),up=len*(natural?.08+.13*r():.09)
   const xyz=t=>[len*t*sin(angle),level+t*up-bend*t*t,len*t*cos(angle)]
   const tone=.99+r()*.56
   a.add(xyz(0),angle,len,len*.29,bend,up,tone)
   if(j<rows-2)rod(p,branch,xyz(0),xyz(.77),.015*(1-f),.005,5)
   for(const t of [.34,.61])for(const s of [-1,1]){
    const size=len*(.59-t*.37)
    a.add(xyz(t),angle+s*(.5+r()*.37),size,size*.31,size*(.34+r()*.19),size*.105,tone*.91,s*.48)
   }
   if(j<rows-1)anchors.push({at:xyz(.94),angle,j,k})
  }
 }
 for(let i=0;i<76;i++){const h=1.35+i*.0185,L=(2.96-h)*.18;a.add([0,h,0],i*2.4,L,.055+L*.29,.12,.03+r()*.15,1.15)}
 for(let i=0;i<8;i++)a.add([0,2.60,0],i*tau/8,.115,.052,.04,.30,1.43)
 a.finish(p);pack(p)
 return {p,anchors}
}

