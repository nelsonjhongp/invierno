import {T,pi,tau,group,rng,sin,cos,mat,mesh,cyl,ball,rod,box,shade,pack,cloth,oak,paint} from './kit.js'
const grooves=paint(512,512,g=>{
 g.fillStyle='#161619';g.fillRect(0,0,512,512)
 for(let i=86;i<251;i+=2){
  g.beginPath();g.arc(256,256,i,0,tau);g.strokeStyle=i%32<3?'#0a0a0d':'#343237';g.lineWidth=.82;g.stroke()
 }
})
import vinyls from '../../content/vinyls.json'
export const sleeveCount=vinyls.sleeves
export function sleeve(i){
 return paint(256,256,(g,r)=>{
  g.fillStyle=['#724234','#1f4540','#21394b','#58343b','#2d414b','#464b38','#9c613f','#3c323e','#4c6160','#6f3830','#213741','#716044'][i%12];g.fillRect(0,0,256,256)
  g.fillStyle='#ecb964';g.beginPath();g.arc(i===2?111:66+(i*47)%126,70+(i*11.5)%37,30+(i*11)%27,0,tau);g.fill()
  for(let j=0;j<3;j++){
   g.fillStyle=['#c89a74','#7b645b','#303935'][j]
   g.beginPath();g.moveTo(0,256)
   for(let x=0;x<=256;x+=16)g.lineTo(x,140+j*36+26*sin(x*.022+j*3+(i-2)*.86)+r()*12)
   g.lineTo(256,256);g.fill()
  }
  g.strokeStyle='#efd09f';g.lineWidth=3;g.strokeRect(9,9,238,238)
 })
}
export function turntable(ctx){
 const p=group('Nogal',3.31,0,-2.942);p.rotation.y=-pi/2
 const walnut=mat(0x785643,oak),honey=mat(0xbd8d64,oak),brass=mat(0xdab26c,null,32),silver=mat(0xd5d3cb,null,37),black=mat(0x29282b,null,18)
 // Conservar el tablero de Meowl en 0,9885 y el eje del vinilo en el punto de escucha.
 box(p,honey,-.338,.9535,-.02,2.44,.07,.924,.012)
 for(const s of [-1,1]){
  box(p,walnut,-.338,.849,-.02+s*.367,2.15,.139,.04,.005)
  box(p,walnut,-.338+s*1.09,.849,-.02,.043,.139,.76,.005)
  for(const t of [-1,1]){
   const x=-.338+s*1.09,z=-.02+t*.367
   box(p,walnut,x,.5125,z,.091,.812,.091,.007)
   box(p,brass,x,.136,z,.094,.047,.094,.003)
   shade(p,x,.1065,z,.121,.121)
  }
 }
 shade(p,-.338,.1065,-.02,1.75,.45)
 box(p,walnut,-.035,1.056,0,.62,.083,.503,.008)
 box(p,black,-.035,1.1,0,.599,.009,.482,.003)
 shade(p,-.035,.9885,0,.635,.53)
 for(const x of [-.294,.224])for(const z of [-.194,.194])cyl(p,black,x,1.002,z,.028,.027)
 cyl(p,silver,0,1.116,0,.201,.022,.201,64)
 cyl(p,black,0,1.129,0,.198,.006,.198,64)
 const vinyl=group('Disco',0,1.134,0);p.add(vinyl);ctx.vinyl=vinyl
 cyl(vinyl,black,0,0,0,.19,.004,.19,64)
 const disk=mesh(vinyl,new T.CircleGeometry(.19,64),mat(0xffffff,grooves,39),0,.0023,0)
 disk.rotation.x=-pi/2
 cyl(vinyl,0xa53124,0,.003,0,.061,.001,.061,40)
 const etiqueta=mesh(vinyl,new T.CircleGeometry(.057,48),new T.MeshLambertMaterial({map:sleeve(2)}),0,.0044,0)
 etiqueta.rotation.x=-pi/2
 cyl(vinyl,brass,0,.011,0,.005,.016)
 box(vinyl,0xf3d7a1,0,.0039,.032,.048,.0006,.012)
 cyl(p,black,-.274,1.132,-.15,.039,.055)
 cyl(p,silver,-.274,1.168,-.15,.029,.023)
 const arm=group('Brazo',-.274,1.179,-.15)
 p.add(arm)
 const first=p.children.length
 rod(p,black,[-.294,1.179,-.205],[-.278,1.179,-.16],.022)
 rod(p,silver,[-.274,1.179,-.15],[-.158,1.164,.087],.007,.007,10)
 box(p,black,-.151,1.157,.089,.032,.025,.05,.003).rotation.y=.47
 rod(p,brass,[-.151,1.146,.089],[-.151,1.1365,.089],.0016)
 for(const part of p.children.slice(first)){
   part.position.sub(arm.position)
   arm.add(part)
 }
 for(const x of [-.293,-.233]){cyl(p,silver,x,1.116,.186,.019,.022);box(p,black,x,1.128,.194,.003,.001,.012)}
 for(const x of [-.256,.192])box(p,silver,x,1.112,-.244,.061,.039,.031,.003)
 const lid=group('Tapa',-.035,1.114,-.242);p.add(lid);ctx.lid=lid
 lid.rotation.x=-1.71
 const glass=new T.MeshPhongMaterial({color:0xb7c1c3,transparent:true,opacity:.16,depthWrite:false,shininess:70,side:T.DoubleSide})
 const rim=glass.clone();rim.opacity=.43
 box(lid,glass,0,.096,.244,.618,.004,.49)
 for(const s of [-1,1]){
  box(lid,glass,s*.307,.047,.244,.004,.094,.49)
  box(lid,rim,s*.307,0,.244,.005,.005,.49)
  box(lid,glass,0,.047,.244+s*.243,.612,.094,.004)
  box(lid,rim,0,0,.244+s*.243,.616,.005,.005)
 }
 const palette=[0x365847,0xa9432f,0xf2d9aa,0x422e2b,0x384554]
 const lomos=group('Lomos de la colección')
 p.add(lomos)
 vinyl.userData.fundas=count=>{
   if(lomos.userData.count===count)return
   lomos.userData.count=count
   for(const part of lomos.children)part.geometry.dispose()
   lomos.clear()
   const step=Math.min(.029,.288/count)
   for(let i=0;i<count;i++){
    const x=.429+(i+.5)*step
    box(lomos,mat(palette[i%5],cloth),x,1.1725,.008,step*.92,.368,.369,.001)
    for(const y of [1.032,1.315])box(lomos,brass,x,y,.193,step*.62,.004,.002)
   }
   pack(lomos)
 }
 const items=typeof collection==='undefined'?[]:collection
 vinyl.userData.fundas(items.length+Number(!items.some(a=>a.id==='song')))
 const print=mesh(p,new T.PlaneGeometry(.358,.358),mat(0xffffff,sleeve(2)),.429,1.1725,.008)
 print.rotation.y=-pi/2
 // La funda abierta se apoya delante de los lomos, hacia el jugador.
 const soporte=group('Funda del tocadiscos',.565,.995,.305)
 soporte.rotation.x=-.21
 p.add(soporte)
 box(soporte,0xdec9a5,0,.18,0,.362,.36,.009,.003)
 const frente=mesh(soporte,new T.PlaneGeometry(.359,.359),new T.MeshLambertMaterial({map:sleeve(2)}),0,.18,.005)
 box(p,walnut,.565,.995,.303,.394,.013,.062,.004)
 box(p,brass,.565,1.005,.325,.388,.012,.009,.003)
 const loader=new T.TextureLoader()
 let anterior,version=0
 vinyl.userData.portada=url=>{
   const request=++version
   loader.load(url,map=>{
     if(request!==version){map.dispose();return}
     map.colorSpace=T.SRGBColorSpace
     map.anisotropy=4
     frente.material.map=etiqueta.material.map=print.material.map=map
     anterior?.dispose()
     anterior=map
   })
 }
 const portada=typeof collection!=='undefined'&&collection.find(a=>a.id==='song')?.image
 if(portada)vinyl.userData.portada(portada)
 for(const x of [.425,.721])box(p,brass,x,1.031,0,.007,.085,.25,.002)
 shade(p,.57,.9885,0,.32,.385)
 return pack(p)
}

