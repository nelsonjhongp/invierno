import * as T from 'three'
import {cloth} from './maps.js'
import texto from '../../content/tapa.json'

// La vista de lectura y el modelo sobre la mesa comparten el mismo estampado.
const c=document.createElement('canvas')
c.width=1200;c.height=880
const g=c.getContext('2d')
g.fillStyle='#a63936'
g.fillRect(0,0,c.width,c.height)
g.globalCompositeOperation='multiply'
g.fillStyle=g.createPattern(cloth.image,'repeat')
g.fillRect(0,0,c.width,c.height)
g.globalCompositeOperation='source-over'
const luz=g.createLinearGradient(0,0,0,880)
luz.addColorStop(0,'#ffc57d16')
luz.addColorStop(1,'#3a091854')
g.fillStyle=luz;g.fillRect(0,0,1200,880)
const lomo=g.createLinearGradient(0,0,100,0)
for(const [t,v] of [[0,'#24070cac'],[.26,'#ffb89927'],[.62,'#47070a6e'],[.8,'#260908aa'],[.87,'#ffcb8c3d'],[1,'#40080000']])lomo.addColorStop(t,v)
g.fillStyle=lomo;g.fillRect(0,0,100,880)
const oro='#f3ce8f'
g.fillStyle=g.strokeStyle=oro
for(const y of [92,120,758,786])g.fillRect(0,y,65,6)
g.lineWidth=3;g.strokeRect(140,56,1000,768)
g.lineWidth=1.5;g.strokeRect(151,67,978,746)
g.translate(640,0)
g.textAlign='center'
g.shadowColor='#421317';g.shadowOffsetY=3
g.font='74px Georgia,serif'
g.letterSpacing='14px'
g.fillText(texto.titulo,7,449)
g.save()
g.translate(0,272)
g.lineWidth=4
for(let i=0;i<6;i++){
 g.beginPath();g.moveTo(0,0);g.lineTo(0,-71)
 for(const y of [-35,-49]){
  g.moveTo(-14,y-14);g.lineTo(0,y);g.lineTo(14,y-14)
 }
 g.stroke();g.rotate(Math.PI/3)
}
g.restore()
g.lineWidth=2
for(const lado of [-1,1]){
 g.beginPath();g.moveTo(18*lado,514);g.lineTo(128*lado,514);g.stroke()
}
g.save();g.translate(0,514);g.rotate(Math.PI/4);g.fillRect(-6,-6,12,12);g.restore()
for(let i=-8;i<=8;i++){
 const h=56+Math.round(42*Math.sin(i*7)**2)+Math.abs(i)*10
 const x=i*54,y=758-17*Math.cos(i*.7)
 g.beginPath();g.moveTo(x,y);g.lineTo(x,y-h)
 for(let n=1;n<=10;n++){
  const a=y-h+h*n*.077
  for(const k of [-1,1]){
   g.moveTo(x,a);g.lineTo(x+k*n*2.55,a+n*2+4)
  }
 }
 g.stroke()
}
export const tapa=new T.CanvasTexture(c)
tapa.colorSpace=T.SRGBColorSpace
tapa.anisotropy=4
export const portada=c.toDataURL('image/jpeg',.95)
