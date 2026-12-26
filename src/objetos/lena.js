import {T,paint,rng,shade,pack,mesh} from './kit.js'

// Atlas difuso. La primera mitad contiene corteza y cara partida. Abajo, la testa.
function atlas(){
 return paint(256,256,(g,r)=>{
  const burn=rng(1234)
  function line(points,c,w){
   g.strokeStyle=c;g.lineWidth=w;g.beginPath()
   for(const [x,y] of points)g.lineTo(x,y)
   g.stroke()
  }
  for(let j=0;j<2;j++){
   g.fillStyle=j?'#824e32':'#352426';g.fillRect(0,j*64,256,64)
   g.save();g.beginPath();g.rect(0,j*64,256,64);g.clip()
   for(let i=0;i<165;i++){
    let x=r()*316-60,y=r()*64+64*j,pts=[]
    for(let k=0;k<9;k++){pts.push([x,y]);x+=r()*15;y+=(r()-.5)*(j?1.4:4)}
    line(pts,i%3===0?'#bb865638':'#160e1660',.4+r()**3*(j?1.9:5))
   }
   {
    for(let i=0;i<92;i++){
     const x=65+burn()*123,y=64*j+burn()*64
     g.fillStyle=i%3?'#1b1518ce':'#332a28bb'
     g.fillRect(x,y,4+burn()*22,3+burn()*8)
     if(i%7===0)line([[x,y],[x+6,y-1],[x+9,y+2]],'#bb4721',1.4)
    }
   }
   {
    for(let k=0;k<82;k++){
     const x=47+burn()*142,y=j*64+burn()*64
     line([[x,y],[x+5,y+2],[x+8,y],[x+13,y+2]],'#100e13b0',1+burn()*3)
    }
   }
   g.restore()
  }
  g.fillStyle='#351c17';g.fillRect(0,128,256,128)
  g.translate(64,192)
  for(let j=5;j>0;j--){
   const pts=[]
   for(let i=0;i<=64;i++){
    const a=Math.PI*i/32,b=j*13.4+1.5*Math.sin(4*a)+r()*1.5
    pts.push([b*Math.cos(a),b*Math.sin(a)+3])
   }
   line(pts,'#633526',5);g.fillStyle=j%2?'#945f3b':'#875232';g.fill()
  }
  line([[-45,-32],[-24,-18],[-25,-13],[-7,-5],[-24,-9],[-48,-23]],'#351e1b',2);g.fillStyle='#351e1b';g.fill()
  line([[34,48],[19,22],[20,17],[12,8]],'#45221b',3)
 })
}
export function lena(){
 const p=new T.Group(),wood=new T.MeshLambertMaterial({map:atlas(),side:T.DoubleSide})
 const floor=.3095,r=rng(229),h=.115
 // Coordenadas locales. Los dos largueros tienen un plano de apoyo superior común.
 function wedge(x,z,X,Z,w,height,bottom,base,flip){
  const dx=X-x,dz=Z-z,l=Math.hypot(dx,dz),pos=[],uv=[]
  const shape=base?[[-.77,0],[.72,0],[1,.31],[.96,.68],[.64,1],[-.65,1],[-1,.54]]:
   [[-.84,0],[.74,0],[1,.24],[.86,.64],[.44,.92],[-.06,1],[-.97,.37]]
  const rings=[0,.05,.4,.91,1].map((t,k)=>shape.map(([a,b],i)=>{
   const side=a*w*(base?1:1-.13*t)*(k===0||k===4?.94:1)
   const u=t*l+(k>0&&k<4&&b>0&&(!base||b!==1)?(r()-.5)*.023:0)
   const flatFoot=!base&&dx>0; const xx=x+(dx*u-dz*side)/l,zz=z+(dz*u+(flatFoot?0:dx*side))/l
   return [xx,floor+bottom(zz)+height*b*(base?1:1-.15*t),zz]
  }))
  const add=(v,u,b)=>{pos.push(...v);uv.push(u/256,1-b/256)}
  for(let k=0;k<4;k++)for(let i=0;i<shape.length;i++){
   const j=(i+1)%shape.length,split=base?i===4:i===5
   for(const [a,b] of [[0,0],[1,0],[0,1],[1,0],[1,1],[0,1]]){
    const t=[0,.05,.4,.91,1][k+a]
    add(rings[k+a][b?j:i],4+248*(flip?1-t:t),4+64*Number(split)+b*46+(i*7)%10)
   }
  }
  for(const k of [0,4])for(let i=1;i<shape.length-1;i++)
   for(const j of [0,i,i+1])add(rings[k][j],64+shape[j][0]*54,192+(shape[j][1]-.5)*108)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals()
  mesh(p,g,wood)
 }
 wedge(-.52,.197,.47,.197,.086,h,()=>0,true,false)
 wedge(-.49,.45,.515,.45,.091,h,()=>0,true,true)
 // La cuña inclinada toca el borde superior de la cara frontal y la losa.
 const slope=h/(.69-(.45+.64*.091))
 const z0=.69
 wedge(-.363,z0,-.097,z0-.31,.122,.128,z=>(.69-z)*slope,false,true)
 wedge(.329,.626,.011,.133,.094,.16,()=>h,false,false)
 const coal=new T.MeshLambertMaterial({color:0x110e10})
 const heat=new T.MeshBasicMaterial({color:0xff6518})
 const ash=new T.MeshLambertMaterial({color:0x312928})
 for(const [x,z] of [[-.168,.554],[.076,.572],[.028,.33]]){
  for(let j=0;j<15;j++){
   const a=x+(r()-.5)*.21,b=z+(r()-.5)*.043,s=.015+r()*.032
   const g=new T.IcosahedronGeometry(s,0);g.scale(1,.36,.60);g.rotateY(r()*3)
   g.computeBoundingBox()
   mesh(p,g,j%6===2?heat:j%4?coal:ash,a,floor-g.boundingBox.min.y,b)
  }
  shade(p,x,floor,z,.23,.062)
 }
 for(const z of [.197,.45])shade(p,0,floor,z,1.025,.132)
 shade(p,-.363,floor,.675,.165,.047)
 pack(p)
 p.name='Cuñas 2'
 return p
}
