import {traducir} from '../../idioma.js'
import {cloth} from '../../objetos/maps.js'
import textoBase from '../../../content/tapa.json'
const texto=traducir('tapa',textoBase)
export const telas=[
 ['Abeto','#30554e','#ebcf91'],['Burdeos','#863839','#f4d39c'],['Noche','#304361','#e6e0c7']
]
export function estampar(canvas,index){
 const [,tela,oro]=telas[index]
 canvas.width=960;canvas.height=1200
 const g=canvas.getContext('2d')
 g.fillStyle=tela;g.fillRect(0,0,960,1200)
 g.globalCompositeOperation='multiply'
 g.fillStyle=g.createPattern(cloth.image,'repeat')
 g.fillRect(0,0,960,1200)
 g.globalCompositeOperation='source-over'
 const sombrear=(x,y,X,Y,colors)=>{
  const l=g.createLinearGradient(x,y,X,Y)
  for(const [k,c] of colors)l.addColorStop(k,c)
  g.fillStyle=l;g.fillRect(0,0,960,1200)
 }
 sombrear(0,0,450,1200,[[0,'#ffc58c19'],[.42,'#190d110e'],[1,'#0c090e5a']])
 sombrear(0,0,960,0,[[0,'#0906099f'],[.024,'#fff2c831'],[.065,'#10050362'],[.077,'#0e040977'],[.082,'#fff5c332'],[.098,'#ffffff00'],[.985,'#ffffff00'],[1,'#11071065']])
 g.fillStyle=g.strokeStyle=oro
 g.shadowColor='#170d0a9c';g.shadowOffsetY=3
 for(const y of [110,136,1060,1086])g.fillRect(0,y,59,5)
 g.lineWidth=3;g.strokeRect(122,55,783,1090)
 g.lineWidth=1.3;g.strokeRect(132,65,763,1070)
 g.translate(514,0)
 const line=(...xy)=>{
  g.beginPath();g.moveTo(...xy.slice(0,2))
  for(let i=2;i<xy.length;i+=2)g.lineTo(xy[i],xy[i+1])
  g.stroke()
 }
 function estrella(x,y,r){
  g.beginPath();g.moveTo(x-r,y)
  for(let i=0;i<4;i++){const a=i*Math.PI/2;g.quadraticCurveTo(x,y,x+Math.sin(a)*r,y-Math.cos(a)*r)}
  g.fill()
 }
 for(const x of [-348,348])for(const y of [102,1098])estrella(x,y,17)
 g.save();g.translate(0,302);g.lineWidth=4
 for(let i=0;i<6;i++){
  line(0,0,0,-73)
  for(const y of [-31,-49])line(-15,y-15,0,y,15,y-15)
  line(0,-21,18,-10)
  g.rotate(Math.PI/3)
 }
 g.restore()
 g.textAlign='center'
 g.font='76px Georgia,serif';g.letterSpacing='14px'
 g.fillText(texto.titulo,7,508)
 estrella(0,579,13);line(-119,579,-23,579);line(23,579,119,579)
 // El porche iluminado, el pinar y la curva del camino.
 g.lineWidth=3
 const pino=(x,y,h)=>{
  line(x,y,x,y-h)
  for(let i=1;i<14;i++){
   const c=y-h+h*i/16,w=i*h*.015
   line(x-w,c+w*.86,x,c,x+w,c+w*.86)
  }
 }
 for(const sign of [-1,1])for(let i=0;i<5;i++)pino(sign*(131+i*41),926+Math.sin(i*8+sign)*13,100+31*i+Math.cos(i*9)*38)
 line(-89,920,-89,819,0,751,89,819,89,920,-89,920)
 line(-110,824,0,740,110,824);line(51,770,51,737,68,737,68,783)
 g.strokeRect(-16,865,32,55)
 for(const x of [-56,56])for(const dx of [-11,2])for(const dy of [0,14])g.fillRect(x+dx,850+dy,9,12)
 g.fillRect(-7,800,14,16)
 g.beginPath();g.moveTo(-320,965);g.quadraticCurveTo(-180,907,-28,936);g.moveTo(320,965);g.quadraticCurveTo(137,904,22,938);g.stroke()
 g.beginPath();g.moveTo(1,920);g.bezierCurveTo(-90,968,134,951,-45,1048);g.moveTo(11,920);g.bezierCurveTo(-64,960,177,949,31,1048);g.stroke()
 for(const [x,y] of [[-179,723],[157,682],[-46,692],[90,705],[-118,662],[213,747]])estrella(x,y,8)
}
