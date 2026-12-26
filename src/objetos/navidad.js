import {T,pi,tau,V,group,rng,sin,cos,mat,mesh,cyl,ball,rod,box,shade,pack,cloth,paint} from './kit.js'
export function decorations({anchors},radial){
 const p=group('Decorado',2.28,.1065,-6.2),r=rng(186)
 const brass=mat(0xe6b357,null,26),red=mat(0xbb2421,null,37)
 const lit=new T.MeshBasicMaterial({color:0xffe9a3})
 const halo=new T.SpriteMaterial({map:radial,transparent:true,color:0xffb745,opacity:.54,blending:T.AdditiveBlending,depthWrite:false})
 function glow(x,y,z,w){const a=new T.Sprite(halo);a.position.set(x,y,z);a.scale.setScalar(w);p.add(a)}
 const used=[]
 for(const {at:[x,y,z],angle,j,k} of anchors){
  if(y<.54||y>2.51)continue
  const pos=new V(x,y,z)
  const bauble=(j*3+k)%4===0&&used.every(a=>pos.distanceTo(a)>.26)
  if(bauble){
   used.push(pos)
   const radius=(.052+r()*.029)*(1.12-y*.13)
   rod(p,brass,[x,y,z],[x,y-.047,z],.003)
   cyl(p,brass,x,y-.048,z,.014,.018)
   ball(p,r()>.46?red:brass,x,y-.053-radius,z,radius,radius,radius,16)
  }else if(r()<.62){
   const u=x+.019*sin(angle),v=z+.019*cos(angle)
   cyl(p,0x294025,u,y-.012,v,.009,.025,.008,7)
   ball(p,lit,u,y-.034,v,.016,.021,.016,8);glow(u,y-.035,v,.19)
  }
 }
 const star=group('Estrella',-.055,2.906,.109);star.rotation.y=-.45;p.add(star)
 const pts=[]
 for(let i=0;i<10;i++){let a=i*pi/5,l=i%2?.082:.188;pts.push([l*sin(a),l*cos(a),0])}
 const vertices=[]
 for(let i=0;i<10;i++)for(const s of [-1,1])vertices.push(0,0,s*.055,...pts[i],...pts[(i+1)%10])
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.computeVertexNormals()
 mesh(star,geo,new T.MeshPhongMaterial({color:0xffce56,emissive:0x9b5711,side:T.DoubleSide,shininess:12,specular:0xffde79}))
 cyl(p,brass,0,2.707,0,.018,.14,.032);rod(p,brass,[0,2.73,0],[-.055,2.83,.109],.011);glow(-.056,2.91,.16,.45)
 const l=new T.PointLight(0xffc173,2.35,3.5,1.3);l.position.set(-.58,1.54,1.28);p.add(l)
 return pack(p)
}
const paper=paint(256,256,(g,r)=>{
 g.fillStyle='#f6efde';g.fillRect(0,0,256,256)
 for(let i=0;i<16000;i++){g.fillStyle='rgba(95,60,37,'+r()*.14+')';g.fillRect(r()*256,r()*256,1,1)}
 g.strokeStyle='#5f362537';g.lineWidth=2
 for(const x of [0,256]){g.beginPath();g.moveTo(x,0);g.lineTo(x===0?100:156,128);g.lineTo(x,256);g.stroke()}
})
export function presents(alt){
 const p=group(alt?'Abanico':'Dos grupos'),ribbon=mat(0xeabc66,cloth,23)
 const list=alt?[[1.24,-5.36,.35,.28,.32,.16],[1.79,-5.21,.37,.36,.34,-.16],[2.32,-5.01,.56,.13,.35,.08],[2.84,-5.32,.38,.3,.4,-.21],[3.3,-5.58,.31,.4,.34,-.31]]:
 [[1.25,-5.49,.39,.46,.35,.12],[1.78,-5.29,.36,.34,.35,-.12],[2.08,-4.81,.65,.14,.36,.1],[2.67,-5.13,.45,.36,.39,.09],[3.22,-5.24,.32,.24,.31,-.15]]
 list.forEach(([x,z,w,h,d,angle],i)=>{
  const y=i===0?.125:.1065
  const g=group('Paquete '+(i+1),x,y,z);p.add(g);g.rotation.y=angle
  const wrap=mat(i===1?0xffefd2:i%2?0xad2926:0x245641,paper)
  const band=i===1?mat(0x971b26,cloth,24):ribbon
  box(g,wrap,0,h/2,0,w,h,d,.006)
  const t=Math.min(w,d)*.134
  if(i===1){
   const cap=group('Tapa del regalo',0,h,0)
   g.add(cap)
   box(cap,wrap,0,-.014,0,w+.016,.045,d+.016,.005)
   const tag=box(cap,mat(0xffd892),.09,.013,.082,.105,.006,.062,.002)
   tag.rotation.y=.35
   for(let j=0;j<3;j++)box(cap,mat(0x834824),.09,.017,.082,.034,.002,.003).rotation.y=j*pi/3
  }
  for(const s of [-1,1]){
   box(g,band,s*w/2,h/2,0,.004,h,t)
   box(g,band,0,h/2,s*d/2,t,h,.004)
  }
  box(g,band,0,h+.001,0,w,.004,t)
  box(g,band,0,h+.003,0,t,.004,d)
  if(i===1||i===2){
   for(const s of [-1,1]){
    const loop=new T.PlaneGeometry(1,1,16,1),pos=loop.attributes.position
    for(let j=0;j<pos.count;j++){
     const a=tau*(pos.getX(j)+.5)
     pos.setXYZ(j,s*.051*(1-cos(a)),.007+.026*(1-cos(a))+.023*sin(a),pos.getY(j)*.033)
    }
    loop.computeVertexNormals()
    const m=band.clone();m.side=T.DoubleSide
    mesh(g,loop,m,0,h,0).rotation.y=.4
   }
   box(g,band,0,h+.017,0,.044,.033,.04,.009)
  }
  if(i===1){
   const cap=g.getObjectByName('Tapa del regalo')
   const bow=group('Lazo')
   cap.add(bow)
   for(const part of [...g.children])if(part.isMesh&&part.position.y>=h){
     part.position.y-=h-.01
     bow.add(part)
   }
  }
  shade(g,0,0,0,w*1.06,d*1.06);pack(g)
 })
 return p
}

