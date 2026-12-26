import {T,rng,paint} from './kit.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export function interior(scene,timber,round){
 const get=n=>scene.getObjectByName(n)
 for(const o of get('Vigas').children){
  const roof=o.userData.tipo==='roble'
  const g=o.geometry,{position:p,color:c,uv,normal:n}=g.attributes
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i)
   const board=Math.floor((4+x)*34/8)
   const factor=roof?1.08+.19*Math.sin(2.17*board):
    y<3.26?1.36+.84*Math.abs(n.getZ(i)):1.06+.22*Math.abs(n.getZ(i))
   if(roof)uv.setX(i,uv.getX(i)*.64)
   c.setXYZ(i,c.getX(i)*factor,c.getY(i)*factor,c.getZ(i)*factor)
  }

 }
 function finish(o,fn){
  const m=o.material.clone(),img=m.map.image
  m.map=paint(img.width,img.height,(g,rand)=>{g.drawImage(img,0,0);fn(g,img.width,rand)})
  m.map.wrapS=m.map.wrapT=T.RepeatWrapping
  o.material=m
 }
 for(const o of [get('Tablero'),...get('Biblioteca y cortinas').children.filter(o=>o.material.color.getHex()===0x9b6a47),...get('Tocadiscos').children.filter(o=>o.material?.color.getHex()===0xbd8d64)]){
  finish(o,(g,w)=>{
   g.fillStyle='#c99e7690';g.fillRect(0,0,w,w)
   for(let k=0;k<4;k++){
    g.fillStyle='#512c1c77';g.fillRect(0,k*128,w,2)
    g.fillStyle='#ffdc9855';g.fillRect(0,k*128+2,w,1)
   }
  })
 }
 finish(get('Tejido'),(g,w,rand)=>{
  for(let j=0;j<4;j++){
   g.fillStyle='#50242a';g.fillRect(0,0,w,17)
   for(let i=0;i<w;i+=6){
    g.strokeStyle=i%18?'#98593c':'#bf8858';g.lineWidth=3
    g.beginPath();g.moveTo(i,2);g.lineTo(i+4,12+rand()*3);g.stroke()
   }
   g.translate(w,0);g.rotate(Math.PI/2)
  }
 })
 for(const o of get('Biblioteca y cortinas').children.filter(o=>o.material.vertexColors&&o.material.color.getHex()===0xb34835)){
  finish(o,(g,w)=>{
   g.fillStyle='#531c1d99';g.fillRect(0,239,w,16)
   g.fillStyle='#ffc778';g.fillRect(0,242,w,2);g.fillRect(0,251,w,1)
   for(let i=0;i<w;i+=16)g.fillRect(i,246,7,2)
  })
 }

 // Sustituir solo los lotes que necesitan UV o siluetas distintas por pieza.
 const r=rng(123)
 return function construir(items){
  const a=items[0],wall=a.material===timber,floor=a.position.y===.054&&a.scale.x===8
  const arm=a.geometry===round&&items.some(o=>o.scale.z===.268)
  if(!floor&&!wall&&!arm)return false

  const gs=items.map(o=>{
   o.updateMatrix()
   const g=o.geometry.clone(),{position:p,uv}=g.attributes
   const offset=r(),tint=.84+r()*.32
   const colors=[]
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    let c=tint
    if(arm&&o.scale.z!==.268)c=1;else if(arm){
     const top=Math.max(0,y+.22)/.72,front=x+.5
     p.setY(i,y+(.095*Math.sin(front*3.9)-.065*front-.18*front**8)*top)
     p.setZ(i,z*(1+.30*top-.17*front**6))
     p.setX(i,x-.033*top**4*front**3)
     c=.71+.35*top+.13*front
    }else if(wall){
     uv.setXY(i,(x+.5)*o.scale.x/2.6+offset,(y+.5)*.86)
    }else{
     uv.setXY(i,(x+.5)*2+offset,(z+.5)*.68+offset)
     c*=a.material.color.getHex()===0x976342?1.13:.95
    }
    colors.push(c,c,c)
   }
   if(arm&&o.scale.z===.268)g.computeVertexNormals()
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   return g.applyMatrix4(o.matrix)
  })
  const m=a.material.clone();m.vertexColors=true
  if(wall){
   m.map=paint(512,256,g=>{
    g.drawImage(a.material.map.image,0,0,512,256)
    const grad=g.createLinearGradient(0,220,0,256)
    grad.addColorStop(0,'#30100900');grad.addColorStop(.75,'#26131032');grad.addColorStop(1,'#130b0aa1')
    g.fillStyle=grad;g.fillRect(0,220,512,36)
    g.fillStyle='#ffd8a52b';g.fillRect(0,36,512,4)
   });m.map.wrapS=T.RepeatWrapping
  }
  const mesh=new T.Mesh(mergeGeometries(gs),m)
  mesh.name=floor?'Piso interior':wall?'Revestimiento interior':'Butacas'
  scene.add(mesh)
  return true
 }
}
