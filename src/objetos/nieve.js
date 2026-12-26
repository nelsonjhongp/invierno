import {T,pi,tau,V,group,rng,sin,cos,mat,mesh,cyl,ball,rod,cord,box,pack,cloth,oak,paint} from './kit.js'
const frost=paint(256,256,(g,r)=>{
 g.fillStyle='#fbfbff';g.fillRect(0,0,256,256)
 for(let j=0;j<40000;j++){g.fillStyle='rgba(87,107,139,'+(.14*r())+')';g.fillRect(r()*256,r()*256,1.7,1.4)}
})
export function snowman(ctx){
 const p=group('Nieve',4.32,ctx.sy,3.16),r=rng(926)
 const snow=mat(0xe1e8ef,frost),coal=mat(0x202025),wood=mat(0x593924,oak)
 const felt=mat(0x252430,cloth),red=mat(0xbc3234,cloth)
 function lump(parent,x,y,z,w,h,d,amp){
  const geo=new T.SphereGeometry(1,w<.1?10:28,w<.1?6:18),v=geo.attributes.position
  for(let i=0;i<v.count;i++){
   const a=v.getX(i),b=v.getY(i),c=v.getZ(i),f=1+amp*(sin(5*a+3*b)*cos(7*c)+.4*cos(11*b-7*a))
   v.setXYZ(i,a*w*f,b*h*f,c*d*f)
  }
  geo.computeVertexNormals()
  return mesh(parent,geo,snow,x,y,z)
 }
 lump(p,0,.412,0,.561,.514,.54,.034)
 lump(p,-.017,1.049,.01,.421,.433,.412,.026)
 const cabeza=group('Cabeza del señor de nieve')
 p.add(cabeza)
 lump(cabeza,.006,1.627,.019,.329,.331,.326,.02)
 // Borde de nieve continuo. El anillo exterior se hunde en el suelo.
 const bank=new T.PlaneGeometry(1,1,48,5),bp=bank.attributes.position
 for(let i=0;i<bp.count;i++){
  const a=(bp.getX(i)+.5)*tau,t=bp.getY(i)+.5
  const radius=.31+t*(.314+.05*sin(5*a)+.036*cos(9*a))
  const x=radius*sin(a),z=radius*cos(a)
  bp.setXYZ(i,x,ctx.ground(x+4.32,z+3.16)-ctx.sy+(1-t)*(.154+.028*sin(a*7))-.038,z)
 }
 bank.computeVertexNormals()
 const drift=snow.clone();drift.side=T.DoubleSide
 mesh(p,bank,drift)
 const shade=mesh(p,new T.PlaneGeometry(1.82,1.82,24,24),new T.MeshBasicMaterial({color:0x233046,map:ctx.radial,transparent:true,opacity:.84,depthWrite:false}))
 shade.rotation.x=-pi/2;shade.userData.contact=true
 const v=shade.geometry.attributes.position
 for(let i=0;i<v.count;i++)v.setZ(i,ctx.ground(4.32+v.getX(i),3.16-v.getY(i))-ctx.sy+.012)
 for(const s of [-1,1]){
  ball(cabeza,coal,.006+s*.124,1.685,.316,.036,.043,.031)
  const elbow=[s*.657,1.337,.025*s],twig=[s*.851,1.502,.047]
  rod(p,wood,[s*.316,1.115,.053],elbow,.039,.03)
  rod(p,wood,elbow,twig,.031,.022)
  rod(p,wood,twig,[s*.971,1.586+.044*s,.071],.023,.012)
  rod(p,wood,[s*.727,1.405,.032],[s*.733,1.651-.028*s,.022],.021,.011)
 }
 for(let i=-3;i<=3;i++){
  const x=i*.046,y=-.129+i*i*.005
  ball(cabeza,coal,x+.008,1.627+y,.019+Math.sqrt(.326**2-x*x-y*y),.017,.015,.014,8)
 }
 rod(cabeza,mat(0xea772e),[.004,1.59,.311],[.069,1.619,.615],.067,.006,13)
 const hat=group('Sombrero',-.012,1.882,.012);hat.rotation.z=.124;cabeza.add(hat)
 cyl(hat,felt,0,0,0,.371,.045,.375,32)
 cyl(hat,felt,0,.174,0,.233,.311,.215,24)
 cyl(hat,mat(0x4a3040,cloth),0,.078,0,.224,.075,.221,24)
 lump(hat,-.023,.325,0,.224,.038,.224,.084)
 for(let i=0;i<9;i++)lump(hat,-.281+.047*i,.026,.13+.143*sin(i*.31),.072,.018+r()*.012,.052,.06)
 pack(hat)
 cabeza.position.set(.006,1.43,.019)
 for(const pieza of cabeza.children)pieza.position.sub(cabeza.position)
 pack(cabeza)
 const collar=new T.LatheGeometry([[.19,1.29],[.312,1.301],[.339,1.342],[.327,1.39],[.337,1.433],[.316,1.476],[.19,1.474]].map(q=>new T.Vector2(...q)),32)
 const cv=collar.attributes.position
 for(let i=0;i<cv.count;i++)cv.setY(i,cv.getY(i)+.026*sin(cv.getX(i)*9+cv.getZ(i)*6))
 collar.computeVertexNormals();mesh(p,collar,red)
 for(const s of [0,1]){
  const geo=new T.PlaneGeometry(1,1,10,16),v=geo.attributes.position
  for(let i=0;i<v.count;i++){
   const u=v.getX(i),t=.5-v.getY(i),x=.092+s*.14+.145*u+.056*t,y=1.411-(.603-s*.119)*t+.01*cos(u*7)
   const z=Math.sqrt(Math.max(.08,.427**2-x*x-(y-1.053)**2))
   v.setXYZ(i,x,y,.019+Math.max(z,.30)+.012*sin(10*u+3*t))
  }
  geo.computeVertexNormals()
  const scarf=red.clone();scarf.side=T.DoubleSide
  mesh(p,geo,scarf)
  for(let j=0;j<11;j++){
   const a=176+j,x=v.getX(a),y=v.getY(a),z=v.getZ(a)
   rod(p,red,[x,y,z],[x+.004,y-.023-r()*.02,z+.004],.005)
  }
 }
 ball(p,red,.151,1.368,.301,.115,.092,.075)
 return pack(p)
}

