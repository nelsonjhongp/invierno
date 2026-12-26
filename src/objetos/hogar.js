import {lena} from './lena.js'
import {piedraDelHogar} from '../visual/hogar.js'
import {T,pi,tau,box,mat,oak,group,pack,shade,ball,rod,mesh,cord,paint,rng,sin,cos} from './kit.js'
import {sprays} from './abeto.js'
const stone=paint(256,256,(g,r)=>{
 g.fillStyle='#ddd2c7';g.fillRect(0,0,256,256)
 for(let i=0;i<2400;i++){
  g.beginPath();g.ellipse(256*r(),256*r(),r()*22,r()*12,-.33,0,tau)
  g.fillStyle=i%2?'#93857511':'#fff5da11';g.fill()
 }
 for(let i=0;i<13500;i++){g.fillStyle=i%2?'#5b493621':'#ffffff25';g.fillRect(r()*256,r()*256,r()*4,r()*2)}
})
const foto=typeof cuadros!=='undefined'&&cuadros[2]
const painting=foto?new T.TextureLoader().load(foto):paint(512,320,(g,r)=>{
 const sky=g.createLinearGradient(0,0,0,205)
 sky.addColorStop(0,'#35496b');sky.addColorStop(1,'#bbafad');g.fillStyle=sky;g.fillRect(0,0,512,320)
 g.fillStyle='#d6cdb8';g.beginPath();g.arc(318,83,23,0,tau);g.fill()
 function fir(x,y,h,c){
  g.fillStyle=c;g.fillRect(x-h*.012,y-h,h*.024,h)
  for(let j=1;j<10;j++){
   const a=j/10,b=y-h+h*a,w=h*a*.24
   g.beginPath();g.moveTo(x,b-.27*h)
   for(let k=-5;k<=5;k++)g.lineTo(x+w*k/5,b-h*(r()*.07+.02))
   g.fill()
  }
 }
 for(let j=0;j<3;j++){
  const c=['#707c92','#445874','#263d50'][j]
  for(let i=0;i<128;i++){
   const x=i*4,y=165+32*j+15*sin(x*.014+j)+r()*12
   g.fillStyle=c;g.fillRect(x,y,5,320-y)
   fir(x,y,16+r()*44,c)
  }
 }
 g.fillStyle='#a1aec3';g.beginPath();g.moveTo(0,206);g.bezierCurveTo(145,180,330,248,512,186);g.lineTo(512,320);g.lineTo(0,320);g.fill()
 for(let j=0;j<46;j++){
  const side=j%2?1:-1,x=256+side*(87+r()*170),y=216+r()*68
  fir(x,y,48+Math.abs(x-256)*r()*.79,'#20394a')
 }
 for(let y=218;y<320;y++){
  const t=(y-218)/102,x=267+sin(8*t)*t*48,w=2+t*43
  g.fillStyle='#ddd9ce';g.fillRect(x-w,y,2*w,1)
 }
 for(let i=0;i<18000;i++){g.fillStyle='#e4e3dd12';g.fillRect(512*r(),320*r(),2+r()*8,1.5)}
})
export function fireplace(radial){
 const p=group('Piedra',-1.32,0,-7.19),r=rng(751)
 const timber=mat(0x825533,oak),gold=mat(0xca9353,oak,16)
 const stones=[0xb69f85,0x99867a,0xb5a192,0xa78f7c,0xc3ac96].map(c=>piedraDelHogar(mat(c,stone)))
 const mortar=piedraDelHogar(mat(0x614f44,stone))
 box(p,mortar,0,1.7,-.43,2.61,3.21,.59)
 box(p,0x291d1a,0,.9,-.111,1.64,1.26,.079)
 box(p,stones[2],0,.208,.27,2.86,.203,1.05,.026)
 shade(p,0,.1065,.28,2.88,1.04)
 for(let j=0;j<10;j++){
  const y=.307+(j+.5)*.296
  for(const [a,b] of j<4?[[-1.32,-.806],[.806,1.32]]:[[-1.32,1.32]]){
   box(p,mortar,(a+b)/2,y,-.05,b-a,.296,.341)
   const n=j<4?1:j%2?5:4
   let last=a
   for(let i=1;i<=n;i++){
    const next=i===n?b:a+(b-a)*(i+.45*(r()-.5))/n
    box(p,stones[Math.floor(r()*5)],(next+last)/2,y,.008,next-last-.012,.285,.39+r()*.038,.016+r()*.012)
    last=next
   }
  }
 }
 for(const s of [-1,1]){
  box(p,piedraDelHogar(mat(0x43312a,stone)),s*.793,.9,.06,.04,1.18,.29,.004)
  box(p,timber,s*1.1,1.532,.28,.153,.273,.32,.014)
 }
 box(p,timber,0,1.74,.176,2.96,.163,.73,.014)
 box(p,mat(0x633e2a,oak),0,1.657,.31,2.82,.056,.38,.006)
 for(const s of [-1,1]){
  box(p,gold,s*.703,2.45,.285,.067,.96,.082,.01)
  box(p,gold,0,2.45+s*.447,.285,1.35,.066,.082,.009)
  box(p,timber,0,2.45+s*.41,.288,1.356,.011,.045,.002)
 }
 const ink=mat(0xffffff,painting)
 if(foto){
  painting.colorSpace=T.SRGBColorSpace
  painting.anisotropy=4
  painting.repeat.set(1.354/.836*396/736,396/414)
  painting.offset.set((1-painting.repeat.x)/2,9/414)
  ink.emissiveMap=painting
  ink.emissive.setRGB(.185,.16,.14)
 }
 mesh(p,new T.PlaneGeometry(1.354,.836),ink,0,2.45,.267)
 const a=sprays(),lit=new T.MeshBasicMaterial({color:0xffe4a0})
 const halo=new T.SpriteMaterial({map:radial,color:0xffbc61,transparent:true,opacity:.51,depthWrite:false,blending:T.AdditiveBlending})
 const point=t=>[-1.346+2.692*t,1.737-.181*Math.abs(sin(t*tau)),.59+.055*Math.abs(sin(t*tau))]
 cord(p,0x253820,Array.from({length:41},(_,i)=>point(i/40)),.009,48)
 for(let j=0;j<=72;j++){
  const v=point(j/72),s=j%36<18?1:-1
  for(const sign of [-1,1]){
   const len=.084+r()*.102
   a.add(v,s*(.86+r()*.51),len,.048,.048+r()*.03,sign*.104,1.21+r()*.64,sign*1.3)
  }
 }
 a.finish(p)
 for(let j=0;j<=10;j++){
  const [x,y,z]=point(j/10)
  if(j%5===0)rod(p,gold,[x,y,.526],[x,y,z+.084],.028)
  ball(p,lit,x,y-.015,z+.09,.025)
  const q=new T.Sprite(halo);q.position.set(x,y,z+.108);q.scale.setScalar(.245);p.add(q)
 }
 pack(p)
 p.add(lena())
 return p
}

