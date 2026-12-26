import {T,group,mesh,box,cyl,ball,cord,shade,mat,oak,pack,paint,pi,tau,sin,cos} from './kit.js'
import {season} from './invierno.js'

const brass=mat(0xc89956,null,28),walnut=mat(0x865330,oak,12)
function floorLamp(){
 const p=group('Lámpara de lectura',-3.18,.1065,-1.62)
 const profile=[[0,0],[.215,0],[.222,.014],[.214,.033],[.18,.044],[.155,.062],[.086,.081],[.06,.12],[.042,.14],[.036,.215],[.046,.24],[.032,.26],[.024,1.29],[.04,1.31],[.044,1.35],[.03,1.39],[.057,1.45],[.028,1.54],[0,1.55]]
 const geo=new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),32)
 mesh(p,geo,walnut)
 shade(p,0,0,0,.53,.53,true)
 for(const [y,r,h] of [[.034,.213,.008],[.13,.054,.019],[.25,.044,.016],[1.312,.045,.028],[1.52,.046,.083]])cyl(p,brass,0,y,0,r,h,r,32)
 const linen=paint(256,128,(g,r)=>{
   g.fillStyle='#fff2d8';g.fillRect(0,0,256,128)
   for(let i=0;i<6000;i++){g.fillStyle='rgba(122,76,33,'+r()*.09+')';g.fillRect(r()*256,r()*128,1,2+r()*5)}
 })
 const glow=new T.MeshBasicMaterial({color:0xffdc9a,map:linen,vertexColors:true,side:T.DoubleSide})
 const fabric=new T.CylinderGeometry(.207,.334,.414,96,8,true)
 const v=fabric.attributes.position,colors=[]
 for(let i=0;i<v.count;i++){
   const t=(v.getY(i)+.207)/.414
   const f=1+((i%97)%2?.025:-.013)*Math.min(1,8*t,8*(1-t))
   v.setXYZ(i,v.getX(i)*f,v.getY(i),v.getZ(i)*f)
   const l=(f>1?.99:.84)*(.76+.24*sin(t*pi))
   colors.push(l,l,l)
 }
 fabric.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 mesh(p,fabric,glow,0,1.679,0)
 for(const [y,r] of [[1.472,.334],[1.886,.207]]){
   cyl(p,brass,0,y,0,r,.012,r,64)
   mesh(p,new T.TorusGeometry(r,.007,6,64),walnut,0,y,0).rotation.x=pi/2
 }
 ball(p,brass,0,1.918,0,.024,.036,.024)
 for(let i=0;i<15;i++)ball(p,brass,.144,1.47-i*.013,0,.005,.007,.005,6)
 ball(p,walnut,.144,1.265,0,.017,.026,.017)
 const light=new T.PointLight(0xffbf76,2.85,3.6,1.55)
 light.position.set(.08,1.56,-.05)
 p.add(light)
 pack(p)
 let on=true,level=1
 const off=new T.Color(0x998976),lit=new T.Color(0xffdfa5)
 return {p,toggle(){on=!on},get on(){return on},update(dt){
   level=T.MathUtils.damp(level,on?1:0,11,dt)
   light.intensity=level*2.85
   glow.color.lerpColors(off,lit,level)
 }}
}

function throwBlanket(){
 const p=group('Manta de cuadros',-2.91,0,-2.221)
 const tartan=paint(512,512,(g,r)=>{
   g.fillStyle='#325049';g.fillRect(0,0,512,512)
   for(let axis=0;axis<2;axis++){
     for(let k=0;k<512;k+=128){
       for(const [a,w,c] of [[0,45,'#bb4335ce'],[15,15,'#6d2427af'],[54,4,'#efb96f'],[68,42,'#efe1bded'],[80,4,'#4b4a3a99'],[96,3,'#4b4a3a99'],[118,2,'#efd9ad']]){
         g.fillStyle=c;g.fillRect(k+a,0,w,512)
       }
     }
     g.translate(512,0);g.rotate(pi/2);g.globalAlpha=.58
   }
   g.globalAlpha=1
   for(let i=0;i<512;i++){
     g.fillStyle=i%2?'#3728201a':'#fff3e21c';g.fillRect(i,0,1,512)
     g.fillStyle='rgba(253,228,200,'+r()*.16+')';g.fillRect(0,i,512,1)
   }
 })
 const cloth=new T.MeshLambertMaterial({map:tartan,side:T.DoubleSide})
 const path=new T.CatmullRomCurve3([[.849,-.34],[.86,-.235],[.945,-.192],[1.027,-.169],[1.045,-.114],[1.049,.094],[1.018,.174],[.84,.192],[.585,.21],[.375,.24]].map(([y,z])=>new T.Vector3(0,y,z)))
 const grid=new T.PlaneGeometry(1,1,44,54),{position:v,uv}=grid.attributes
 function point(u,t){
   const a=path.getPointAt(t),x=(u-.5)*.65+.03*sin(5*t)
   // Mismo perfil superior que el reposabrazos de interior.js.
   const f=(x+.705)/1.31
   const top=.74*(.095*sin(f*3.9)-.065*f-.18*f**8)
   const fold=sin(24*u+t*2)*.014+.009*cos(43*u-3*t)
   a.x=x
   a.y+=top*Math.min(1,t*5)+(.017+fold)*sin(pi*Math.min(1,t*1.65))+.033*t**4*sin(u*11)
   a.z+=fold*(2*T.MathUtils.smoothstep(t,.28,.53)-1)*(1+t*.66)+.024*t
   return a
 }
 for(let i=0;i<v.count;i++){
   const u=uv.getX(i),t=1-uv.getY(i)
   v.setXYZ(i,...point(u,t).toArray())
   uv.setXY(i,u*.6,t)
 }
 grid.computeVertexNormals()
 mesh(p,grid,cloth)
 const fringe=mat(0xe6cca3)
 for(let i=0;i<=38;i++){
   const a=point(i/38,1)
   cord(p,fringe,[a,a.clone().add(new T.Vector3(.003,-.032,.005)),a.clone().add(new T.Vector3(.009*sin(i*5),-.065-.009*cos(i),.012))].map(q=>q.toArray()),.0034,3)
 }
 return pack(p)
}

// Estampas originales sobre papel, con grano y siluetas de pinos.
function print(index){
 return paint(768,448,(g,r)=>{
   g.scale(768,448)
   const sky=g.createLinearGradient(0,0,0,.72)
   sky.addColorStop(0,index===1?'#617b85':'#526575')
   sky.addColorStop(1,'#efcea4')
   g.fillStyle=sky;g.fillRect(0,0,1,1)
   g.fillStyle='#ffe6b8';g.beginPath();g.ellipse(index===1?.35:.65,.3,index===2?.034:.063,.09,0,0,tau);g.fill()
   for(let k=0;k<4;k++){
     g.fillStyle=['#829292','#596b70','#384e53','#26383c'][k]
     g.beginPath();g.moveTo(0,1)
     for(let i=0;i<=120;i++){
       const x=i/120
       const y=.44+.11*k+.082*sin(x*7+index*3+k*2)+.037*cos(x*16+index)+r()*.02
       g.lineTo(x,y)
     }
     g.lineTo(1,1);g.fill()
   }
   g.fillStyle='#ecdfcb';g.beginPath();g.moveTo(0,.88);g.quadraticCurveTo(.41,.71,1,.91);g.lineTo(1,1);g.lineTo(0,1);g.fill()
   for(let i=0;i<22;i++){
     const x=r(),h=.1+.48*Math.abs(x-.5)*r()*2
     g.fillStyle='#253637'
     for(let k=0;k<6;k++){
       const w=h*(.045+.024*k),y=.9-h+k*h*.128
       g.beginPath();g.moveTo(x,y);g.lineTo(x+w,y+h*.29);g.lineTo(x-w,y+h*.29);g.fill()
     }
   }
   g.resetTransform()
   for(let i=0;i<36000;i++){g.fillStyle=r()<.5?'#311e1830':'#fbefc732';g.fillRect(r()*768,r()*448,1+r()*2,1)}
 })
}
export function pictures(pair){
 const p=group(pair?'Dos láminas':'Panorámica',-3.884,2.255,-3.97)
 p.rotation.y=pi/2
 function frame(x,w,h,i){
   const paper=mat(0xf5dfb9)
   box(p,0x432a1e,x,-.013,.006,w+.045,h+.045,.012,.004)
   box(p,paper,x,0,.023,w,h,.034,.004)
   for(const s of [-1,1]){
     box(p,walnut,x+s*w/2,0,.037,.039,h+.037,.06,.006)
     box(p,walnut,x,s*h/2,.037,w-.035,.039,.06,.006)
     box(p,brass,x,s*(h/2-.023),.052,w-.04,.004,.004)
   }
   const image=pair&&typeof cuadros!=='undefined'&&cuadros[i]
   const a=w-.125,b=h-.125
   const map=image?new T.TextureLoader().load(image):print(i)
   if(image){
     map.colorSpace=T.SRGBColorSpace
     map.anisotropy=4
     // El paisaje se centra. En el retrato se reserva espacio para el sombrero.
     if(i===0){map.repeat.x=a/b/1.6;map.offset.x=(1-map.repeat.x)/2}
     else{map.repeat.y=b/a;map.offset.y=.055}
   }
   const ink=mat(0xffffff,map)
   if(image){
     ink.emissiveMap=map
     ink.emissive.setRGB(.115,.094,.078)
   }
   mesh(p,new T.PlaneGeometry(a,b),ink,x,0,.042)
 }
 if(pair){frame(-.454,.704,.536,0);frame(.454,.704,.536,1)}
 else frame(0,1.51,.636,2)
 return pack(p)
}
export function readingCorner(scene,wall){
 const lamp=floorLamp()
 const root=group('Rincón de lectura')
 root.add(lamp.p,throwBlanket(),pictures(true))
 scene.add(root)
 wall(-3.18,-1.62,.42,.42)
 season(scene,wall)
 return {lamp}
}
