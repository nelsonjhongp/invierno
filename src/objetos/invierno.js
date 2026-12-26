import {T,mesh,box,ball,rod,cyl,cord,mat,group,pi,tau,sin,cos,shade,pack,paint,oak,cloth} from './kit.js'

function rack(){
 const p=group('Perchero',1.28,2.09,-.131)
 p.rotation.y=pi
 const wood=mat(0x9f6b42,oak),brass=mat(0xd69d51,null,25)
 box(p,wood,0,0,0,1.035,.142,.06,.014)
 box(p,wood,0,.08,.01,1.08,.036,.11,.008)
 for(const x of [-.39,-.13,.13,.39]){
   rod(p,brass,[x,-.02,.02],[x,.029,.136],.012)
   ball(p,brass,x,.029,.136,.026,.026,.026)
 }
 const wool=mat(0x617578,cloth),dark=mat(0x283537,cloth),scarf=mat(0xb74031,cloth)
 // Secciones del abrigo colgado. El bajo queda más ancho que los hombros.
 function drape(rows,m){
   const g=new T.PlaneGeometry(1,1,36,rows.length-1),v=g.attributes.position
   for(let i=0;i<v.count;i++){
     const [x,y,z,w,d]=rows[Math.floor(i/37)]
     const a=tau*(i%37)/36,fold=1+.064*sin(7*a+y)+.046*cos(11*a+2*y)
     v.setXYZ(i,x+w*fold*cos(a),y+.016*sin(a*3)*y,z+d*fold*sin(a))
   }
   g.computeVertexNormals()
   m.side=T.DoubleSide
   mesh(p,g,m)
 }
 drape([[.13,.025,.12,.034,.026],[.13,-.065,.148,.105,.069],[.13,-.155,.15,.233,.097],[.13,-.26,.16,.242,.096],[.12,-.57,.15,.204,.103],[.108,-.86,.148,.225,.116],[.102,-1.207,.15,.252,.124]],wool)
 for(const s of [-1,1]){
   drape([[.13+s*.158,-.12,.15,.038,.047],[.13+s*.202,-.18,.158,.07,.081],[.13+s*.239,-.38,.174,.077,.076],[.13+s*.25,-.617,.208,.072,.079],[.13+s*.258,-.85,.235,.067,.068]],wool)
   box(p,dark,.13+s*.076,-.224,.255,.082,.271,.033,.012).rotation.z=-s*.4
   box(p,dark,.12+s*.144,-.77,.24,.039,.168,.025,.009).rotation.z=s*.36
 }
 cord(p,dark,[[.113,-.3,.263],[.123,-.62,.266],[.106,-1.19,.285]],.009)
 for(let i=0;i<5;i++)ball(p,brass,.081,-.41-.151*i,.273,.014,.014,.009)
 for(const s of [-1,1]){
   const x=-.385+s*.043,z=.142+s*.042,h=s===1?.77:.97
   box(p,scarf,x,-h/2,z,.118,h,.041,.016).rotation.z=s*.038
   for(let i=0;i<2;i++)box(p,0xe3b272,x+s*.014,-h+.056+i*.027,z,.121,.012,.044)
   for(let i=0;i<10;i++)rod(p,scarf,[x-.055+i*.012,-h,z],[x-.05+i*.012,-h-.053-.011*sin(i),z],.004)
 }
 ball(p,scarf,-.39,-.02,.142,.093,.092,.094)
 return pack(p)
}

function wicker(){
 const p=group('Cesta de leña',.59,.1065,-7.02)
 p.rotation.y=-.25
 const straw=mat(0xc39158),reed=mat(0x935f37),bark=mat(0x69402a,oak)
 shade(p,0,0,0,.71,.51,true)
 function edge(a,y,offset=0){
   return [(.282+.205*y+offset)*cos(a),y,(.198+.156*y+offset)*sin(a)]
 }
 for(let i=0;i<28;i++){
   const a=tau*i/28
   rod(p,reed,edge(a,.012),edge(a,.332),.009)
 }
 const basket=cyl(p,reed,0,.166,0,.345,.319,.276,40)
 basket.scale.z=.706
 for(let i=0;i<16;i++){
   const y=.018+.0202*i
   const points=Array.from({length:113},(_,j)=>edge(tau*j/112,y,.009*cos(j*pi/2+i*pi)))
   const ring=new T.CatmullRomCurve3(points.slice(0,-1).map(q=>new T.Vector3(...q)),true)
   mesh(p,new T.TubeGeometry(ring,56,i===15?.016:.0097,4,true),i%3?straw:reed)
 }
 for(const s of [-1,1]){
   cord(p,straw,[[s*.26,.29,-.16],[s*.334,.47,-.107],[s*.34,.501,0],[s*.334,.47,.107],[s*.26,.29,.16]],.018)
 }
 for(let i=0;i<5;i++){
   const x=(i%3-1)*.117+(i>=3?.05:0),y=i<3?.361:.462
   const a=[x-.042,y+.035,-.21],b=[x+.042,y-.025,.219+.043*sin(i*7)]
   rod(p,bark,a,b,.077,.073,9)
   rod(p,mat(0xe2ae72,oak),b,[b[0]+.001,b[1],b[2]+.005],.066,.066,9)
 }
 return pack(p)
}

// Los cristales conservan su reflejo. La máscara se concentra en los bordes.
function frost(){
 const p=group('Escarcha')
 const map=paint(768,512,(g,r)=>{
   g.fillStyle='white'
   for(let side=0;side<4;side++){
     g.save()
     g.translate(side===1||side===2?768:0,side>=2?512:0)
     g.rotate(side*pi/2)
     const length=side%2?512:768
     for(let i=0;i<length;i++){
       const t=i/length,h=(side===2?39:15)+55*Math.pow(Math.abs(2*t-1),5)+4*sin(i*.09)+6*sin(i*.031)
       for(let j=0;j<h*1.35;j++){
         g.globalAlpha=r()*.68*(1-j/(1.35*h))**2
         g.fillRect(i,j,1.5,1.6)
       }
       if(r()<.05){
         const x=i,y=h*(.58+r())
         g.strokeStyle='white';g.globalAlpha=.27
         g.beginPath();g.moveTo(i,0);g.lineTo(x+y*.28,y)
         for(let u=.22;u<1;u+=.1)for(const sign of [-1,1]){
           const l=(1-u)*y*.27
           g.moveTo(x+y*.28*u,y*u);g.lineTo(x+y*.28*u+l*sign,y*u+l)
         }
         g.stroke()
       }
     }
     g.restore()
   }
 })
 const ice=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,color:0xb6cede,opacity:.84,side:T.DoubleSide})
 for(const x of [-2.595,-.215])mesh(p,new T.PlaneGeometry(1.41,1.5),ice,x,1.75,.026)
 mesh(p,new T.PlaneGeometry(2.44,1.47),ice,4.009,1.995,-3.36).rotation.y=-pi/2
 return p
}
export function season(scene,wall){
 scene.add(rack(),wicker(),frost())
 wall(.59,-7.02,.685,.51)
 wall(1.28,-.21,.98,.32)
}
