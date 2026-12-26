import {T,group,mat,mesh,pack,paint,ball,box,rod,cloth,rng,pi,tau,sin,cos} from '../objetos/kit.js'
import {sprays} from '../objetos/abeto.js'

function ribbon(p){
 const m=mat(0xad2022,cloth,14)
 m.side=T.DoubleSide
 for(const s of [-1,1]){
   const loop=new T.PlaneGeometry(1,1,20,5)
   const v=loop.attributes.position
   for(let i=0;i<v.count;i++){
     const a=(v.getX(i)+.5)*tau,t=v.getY(i)
     const w=.065*(1-cos(a))
     v.setXYZ(i,s*(w-.015*t),.36*w+t*(.036+w*.37),.025*sin(a)+.012*cos(t*5))
   }
   loop.computeVertexNormals()
   mesh(p,loop,m,0,-.217,.097)
   const end=new T.PlaneGeometry(1,1,6,14),q=end.attributes.position
   for(let i=0;i<q.count;i++){
     const t=.5-q.getY(i),u=q.getX(i)
     q.setXYZ(i,s*(.078*t+.049*u+.012*sin(5*t)),-(.174+.018*s)*t+.021*(1-2*Math.abs(u))*t**10,-.021*t+.013*sin(t*7)+.006*cos(u*5))
   }
   end.computeVertexNormals()
   mesh(p,end,m,0,-.213,.086)
 }
 box(p,m,0,-.216,.114,.053,.048,.045,.01)
}

function wreath(){
 const p=group('Corona',.55,1.51,.109),r=rng(463)
 const branches=sprays()
 mesh(p,new T.TorusGeometry(.216,.032,8,40),mat(0x1d3828))
 for(let i=0;i<68;i++){
   const a=tau*i/68,d=.189+.052*r()
   branches.add([d*cos(a),-.023*r(),d*sin(a)],-a+(i%2?.35:-.64),.127+.056*r(),.049+.029*r(),.02,.006,.81+r()*.58,.41*r())
 }
 for(let i=0;i<45;i++){
   const a=tau*i/45
   branches.add([.207*cos(a),-.041,.207*sin(a)],-a+.47*r()-.27,.087+.03*r(),.036,.012,.014,1.06+r()*.42)
 }
 branches.finish(p).rotation.x=-pi/2
 const wood=mat(0x8f5230),berry=mat(0xb32725,null,29)
 for(const a of [.36,2.18,3.59,5.64]){
   const x=.23*cos(a),y=.23*sin(a)
   for(let j=0;j<13;j++){
     const t=j*2.4,d=.021*sin(pi*(j+1)/15)
     ball(p,wood,x+d*cos(t),y+.006*j-.021,.071+d*sin(t),.012,.016,.01,6).rotation.z=-.39*cos(t)
   }
   for(let j=0;j<3;j++)ball(p,berry,x-.041+.019*cos(2.1*j),y+.018*sin(2.1*j),.084,.012,.012,.012,8)
 }
 ribbon(p)
 return pack(p)
}

function doormat(p){
 const fiber=paint(512,256,(g,r)=>{
   g.fillStyle='#956840';g.fillRect(0,0,512,256)
   for(let i=0;i<54000;i++){
     g.fillStyle=r()>.56?'#ffe6a651':'#29170d72'
     g.fillRect(512*r(),256*r(),.7+r()*1.4,1+r()*4)
   }
   g.strokeStyle='#32251ee0';g.lineWidth=7;g.strokeRect(15,15,482,226)
   g.lineWidth=2;g.strokeRect(25,25,462,206)
   for(const x of [206,256,306]){
     g.save();g.translate(x,128);g.scale(.78,x===256?1:.72)
     g.fillStyle='#32291e';g.fillRect(-3,-34,6,81)
     for(let j=0;j<3;j++){
       const y=-52+j*22,w=18+7*j
       g.beginPath();g.moveTo(0,y);g.lineTo(w,y+39);g.lineTo(-w,y+39);g.fill()
     }
     g.restore()
   }
 })
 box(p,0x3e2c22,2.55,.159,.563,1.035,.018,.564,.006)
 const top=mesh(p,new T.PlaneGeometry(1.026,.555),mat(0xffffff,fiber),2.55,.1686,.563)
 top.rotation.x=-pi/2
}

function drift(p,s,m){
 const geo=new T.PlaneGeometry(1,1,14,45),v=geo.attributes.position
 for(let i=0;i<v.count;i++){
   const u=v.getX(i)+.5,t=v.getY(i)+.5
   const width=.12+.047*sin(13*t+s)+.052*cos(21*t)+.14*t+.21*t**8
   const lift=(.046+.046*t+.028*sin(17*t+s)+.07*Math.exp(-(((t-.81)*11)**2)))
   const h=lift*(1-u*u)*Math.min(1,u*8)*Math.min(1,t*10,(1-t)*26)
   v.setXYZ(i,2.55+s*(1.497-u*width),.147+h*(1+.11*sin(28*u+12*t)),.14+1.914*t)
 }
 geo.computeVertexNormals()
 mesh(p,geo,m)
}

export function porch(scene,door){
 const p=group('Porche de invierno'),r=rng(2581)
 const snow=new T.MeshLambertMaterial({color:0xe1ebfa,side:T.DoubleSide})
 const ice=new T.MeshPhongMaterial({color:0xc3d9eb,transparent:true,opacity:.72,depthWrite:false,specular:0xffffff,shininess:54})
 doormat(p)
 for(const s of [-1,1]){
   drift(p,s,snow)
   for(const [base,count] of [[1.47,5],[.92,3]]){
     for(let i=0;i<count;i++){
       const x=2.55+s*(base-i*.065+r()*.022),h=.062+.199*r()**2
       const needle=rod(p,ice,[x,2.568,2.171],[x+.011*r(),2.568-h,2.174],.012+h*.055,.002,7)
       needle.renderOrder=1
     }
   }
 }
 scene.add(pack(p))
 door.add(wreath())
}
