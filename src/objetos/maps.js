import * as T from 'three'
function paint(n,draw){
 const c=document.createElement('canvas');c.width=c.height=n
 const g=c.getContext('2d',{willReadFrequently:true})
 let seed=1234
 draw(g,()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296))
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 t.wrapS=t.wrapT=T.RepeatWrapping;return t
}
function noise(g,r,amount,weave=false){
 const n=g.canvas.width,d=g.getImageData(0,0,n,n)
 for(let i=0;i<n*n;i++){
  const x=i%n,y=Math.floor(i/n)
  let f=1+amount*(r()-.5)+(weave?((x+y)%2?.049:-.049)+.023*Math.sin(y*1.57):0)
  for(let k=0;k<3;k++)d.data[4*i+k]*=f
 }
 g.putImageData(d,0,0)
}
export const oak=paint(512,(g,r)=>{
 g.fillStyle='#dec3a1';g.fillRect(0,0,512,512)
 for(let j=0;j<640;j++){
  let y=r()*512,phase=y*.03,amp=2+r()*2
  g.lineWidth=.3+r()**4*4
  g.strokeStyle=r()<.65?'rgba(83,42,21,'+(.06+r()*.19)+')':'#fff0c733'
  g.beginPath()
  for(let x=0;x<=512;x+=4){
   let a=x*Math.PI/256
   g.lineTo(x,y+amp*Math.sin(a+phase)+1.6*Math.cos(2*a-phase)+
    8*Math.exp(-(((x-315)/63)**2))*Math.sin((y-245)*.068)+r()*.55)
  }
  g.stroke()
 }
 noise(g,r,.09)
})
export const cloth=paint(256,(g,r)=>{
 g.fillStyle='#ecdcc9';g.fillRect(0,0,256,256);noise(g,r,.16,true)
})
export const paper=paint(256,(g,r)=>{
 g.fillStyle='#fff0ce';g.fillRect(0,0,256,256)
 for(let i=0;i<90;i++){g.fillStyle='#734d3233';g.fillRect(0,r()*256,256,1+r()*2)}
 noise(g,r,.07)
})
export function rugMap(dense){
 return paint(1024,(g,r)=>{
  const square=(d,c)=>{g.fillStyle=c;g.fillRect(d,d,1024-2*d,1024-2*d)}
  square(0,'#704337');square(3,'#d49e64');square(8,'#8b3932')
  square(19,'#582c30');square(23,'#ce955e');square(28,'#632e30')
  square(48,'#bc8050');square(52,'#913e39')
  function diamond(x,y,s,c){
   g.fillStyle=c
   for(let j=-4;j<=4;j++)g.fillRect(x-(4.5-Math.abs(j))*s,y+(j-.5)*s,(9-2*Math.abs(j))*s,s+.5)
  }
  for(let i=0;i<32;i++)for(let a of [38,986]){
   diamond(62+i*29,a,1.25,'#ca935f');diamond(a,62+i*29,1.25,'#ca935f')
  }
  const limit=dense?4:2
  for(let j=-limit;j<=limit;j++)for(let i=-limit;i<=limit;i++){
   if(!dense&&Math.abs(i)+Math.abs(j)<2)continue
   const x=512+i*182*2/limit,y=512+j*182*2/limit
   const s=(dense?5.5:7.5)-.32*(Math.abs(i)+Math.abs(j))
   diamond(x,y,s,(i+j)%2?'#602c2b':'#c78b55')
   diamond(x,y,s*.54,'#8a3c33');diamond(x,y,s*.25,(i+j)%2?'#71322d':'#d8a468')
  }
  for(let j=0;j<1024;j++){g.fillStyle='rgba(255,210,158,'+r()*.07+')';g.fillRect(0,j,1024,1)}
  noise(g,r,.26,true)
 })
}
export function footprint(w,d,blur,round){
 return paint(128,g=>{
  g.fillStyle='#fff';g.filter='blur('+blur+'px)'
  if(round){g.beginPath();g.ellipse(64,64,w,d,0,0,Math.PI*2);g.fill()}
  else g.fillRect(64-w,64-d,w*2,d*2)
 })
}
