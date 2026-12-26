import {T,box,mat,oak,paper,cloth,group,pack,shade,cyl,mesh,pi,rng,sin,cos} from './kit.js'
export function library(){
 const p=group('Encuadernados'),r=rng(1325)
 const wood=mat(0x9b6a47,oak),edge=mat(0xba875e,oak)
 const gold=mat(0xd7af6d),cream=mat(0xd9c39e,paper)
 const spines=[0x98413a,0x264c47,0x414961,0x9b6637,0x673e33,0x45614c,0xa67a42,0x6c2c34].map(c=>mat(c,cloth))
 for(const x of [-3.204,-.836]){
  box(p,wood,x,1.407,-.507,.064,2.601,.403,.007)
  shade(p,x,.1065,-.507,.081,.44)
 }
 for(let j=0;j<5;j++){
  const y=.424+j*.49
  box(p,wood,-2.02,y-.033,-.508,2.31,.066,.394,.006)
  box(p,edge,-2.02,y-.046,-.706,2.35,.019,.015,.003)
  let x=-3.167,i=0,last=0
  while(x<-.96&&i++<35){
   let w=.056+r()*.068,h=.218+.148*r(),d=.231+.086*r()
   const m=spines[Math.floor(r()*spines.length)]
   if(i===5+j&&j%2===1){
    for(let k=0;k<3;k++){
     const a=spines[2+k+j]
     box(p,a,x+.16,y+.032+k*.066,-.529,.318,.064,.285,.006)
     if(k!==1)for(const s of [-1,1])box(p,gold,x+.16+s*.127,y+.032+k*.066,-.672,.004,.057,.002)
    }
    last=0;x+=.398;continue
   }
   const tilted=last>.22&&(i===9||i===16&&j%2===0)
   if(tilted){h=Math.min(last-.012,h);x-=.004}
   const theta=tilted?.235:0,span=w*cos(theta)+h*sin(theta)
   if(x+span>-.87)break
   const cx=x+span/2,cy=y+(h*cos(theta)+w*sin(theta))/2,front=-.681+r()*.034
   function piece(m,dx,dy,z,w,h,d,b){
    box(p,m,cx+dx*cos(theta)-dy*sin(theta),cy+dx*sin(theta)+dy*cos(theta),z,w,h,d,b).rotation.z=theta
   }
   piece(m,0,0,front+d/2,w,h,d,.007)
   piece(cream,0,h/2+.0004,front+d/2,w-.016,.001,d-.029,0)
   if(r()<.76){
    for(const t of [-.37,.37])piece(gold,0,t*h,front-.0006,w-.012,.003,.001,0)
    if(i%3===0)piece(gold,0,h*.19,front-.0006,w*.50,.014,.001,0)
   }
   last=tilted?0:h;x+=span+.003
   if(i%8===1&&i>1){x+=.061;last=0}
  }
 }
 box(p,wood,-2.02,.174,-.526,2.36,.135,.351,.008)
 shade(p,-2.02,.1065,-.52,2.36,.37)
 // Los centros y el alféizar pertenecen a la casa Abeto.
 for(const x of [-2.595,-.215]){
  cyl(p,wood,x,2.642,-.211,.018,1.84).rotation.z=pi/2
  for(const s of [-1,1]){
   for(let j=0;j<5;j++)cyl(p,0x9e764e,x+s*(.797-j*.073),2.612,-.211,.01,.078)
   const geo=new T.PlaneGeometry(1,1,48,20),v=geo.attributes.position,colors=[]
   for(let i=0;i<v.count;i++){
    const u=v.getX(i)+.5,t=.5-v.getY(i),a=u*pi*8+.42*sin(3*t+4*u)+s*.29
    const wave=sin(a)+.21*sin(2*a)
    const width=.345+.086*t-.104*sin(t*2.97)
    v.setXYZ(i,s*(.839-width*u+.018*sin(t*3)),2.58-1.73*t+.018*t*cos(a),-.212+(.026+.011*t)*wave)
    const c=.79-.2*wave-.16*(t<.06?1:0)
    colors.push(c,c,c)
   }
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals()
   const m=new T.MeshLambertMaterial({map:cloth,color:0xb34835,vertexColors:true,side:T.DoubleSide})
   mesh(p,geo,m,x)
  }
 }
 return pack(p)
}

