import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Los recortes se miden en metros en el espacio local, antes de orientar las piezas.
export function taller(id,grupo,wood){
 const lotes=new Map()
 let seed=137+id
 const azar=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function pieza(tipo,g,x,y,z,angulo=[],eje='x',valor=1,tono=()=>1){
  if(g.index)g=g.toNonIndexed()
  const {position:p,uv,normal:n}=g.attributes
  const rgb=[],u=azar(),v=azar(),k=valor*(.93+.14*azar())
  for(let i=0;i<p.count;i++){
   const a=p.getX(i),b=p.getY(i),c=p.getZ(i)
   if(eje){
    const s=eje==='x'?a:eje==='y'?b:c,t=eje==='x'?b+c:eje==='y'?a+c:a+b
    uv.setXY(i,u+s*.76,v+t*1.08)
   }
   const f=k*tono(a,b,c,i)
   rgb.push(f,f,f)
  }
  if(tipo==='pintura'){
   g.computeBoundingBox()
   const {min}=g.boundingBox,data=[]
   for(let j=0;j<p.count;j++)data.push(p.getX(j),p.getY(j),p.getY(j)-min.y,u)
   g.setAttribute('plank',new T.Float32BufferAttribute(data,4))
  }
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...angulo)))
  g.translate(x,y,z)
  if(!lotes.has(tipo))lotes.set(tipo,[])
  lotes.get(tipo).push(g)
 }
 function tabla(tipo,x,y,z,w,h,d,r=.006,rot=[],eje,valor,tono){
  pieza(tipo,r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),x,y,z,rot,
   eje??(w>=h&&w>=d?'x':h>=d?'y':'z'),valor,tono)
 }
 function torno(tipo,x,y,z,perfil,giro=0){
  const g=new T.LatheGeometry(perfil.map(([a,b])=>new T.Vector2(a,b)),16)
  pieza(tipo,g,x,y,z,[giro],null)
 }
 function nieve(x,y,z,w,h,d,rot=[]){
  const densidad=d>4?4:10
  const g=new T.BoxGeometry(w,h,d,Math.ceil(w*densidad),4,Math.ceil(d*densidad))
  const p=g.attributes.position
  for(let i=0;i<p.count;i++){
   const a=p.getX(i),b=p.getY(i),c=p.getZ(i),t=Math.max(0,Math.min(1,b/h+.5))
   const r=Math.min(.09,h*.7),wave=.16*Math.sin(a*4+c*2)+.085*Math.cos(a*11-c*7)+.04*Math.sin(a*22+c*13)
   const dx=Math.max(0,Math.abs(a)-w/2+r),dz=Math.max(0,Math.abs(c)-d/2+r)
   const round=.55*t*t+.16*(1-t)**3
   p.setXYZ(i,a-Math.sign(a)*dx*(round+wave),b+h*t*wave-.2*t*Math.max(dx,dz),c-Math.sign(c)*dz*(round+.17*Math.sin(8*a)+wave))
  }
  g.computeVertexNormals()
  pieza('nieve',g,x,y,z,rot,'x',1,(a,b)=>.92+.24*b/h)
 }
 function terminar(){
  for(const [tipo,gs] of lotes){
   const geom=mergeGeometries(gs)
   const mesh=new T.Mesh(geom,material(tipo,wood))
   mesh.userData.tipo=tipo
   grupo.add(mesh)
   for(const g of gs)g.dispose()
  }
 }
 return {pieza,tabla,torno,nieve,terminar}
}

export const tonos={
 pintura:[0x416554,0x465f59,0x60694e],marfil:[0xd6cdb4,0xc0c7be,0xceb99a],
 estructura:[0x71503d,0x52443e,0x805a40],canto:[0x53382e,0x423737,0x6b4832],
 roble:[0xa3734b,0x805838,0x97563d],bastidor:[0x785035,0x60412e,0x713d2a],
 piso:[0x966e4e,0x786356,0xac7951],tela:[0x8e3931,0x6d2732,0xad5942],
 hierro:[0x423b39,0x505359,0x77543b],laton:[0xc08c4e,0xb6a385,0xc07840],
 miel:[0xffdf94,0xffedba,0xffca79],nieve:[0xe1eaff,0xd0e0f5,0xf2f3fa],
 vidrio:[0xf5cb9c,0xc2d5de,0xffba78],sombra:[0x261c1a,0x241f22,0x33231a]
}
function material(tipo,wood){
 const opts={vertexColors:true,color:tonos[tipo][0]}
 if(tipo==='vidrio')return new T.MeshPhongMaterial({...opts,transparent:true,depthWrite:false,opacity:.17,shininess:18,specular:0x394855,side:T.DoubleSide})
 if(tipo==='miel'){
  const m=new T.MeshBasicMaterial(opts)
  m.onBeforeCompile=s=>{
   s.vertexShader='varying vec2 paneUV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npaneUV=uv;')
   s.fragmentShader='varying vec2 paneUV;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 lens=vec2(fract(paneUV.x*4.),paneUV.y)-vec2(.5,.56);
    float warmth=1.-smoothstep(.04,.71,length(lens));
    diffuseColor.rgb*=mix(vec3(.75,.43,.18),vec3(1.42,1.24,1.),warmth);`)
  }
  return m
 }
 if(tipo==='hierro'||tipo==='laton')return new T.MeshPhongMaterial({...opts,shininess:14,specular:tipo==='hierro'?0x393635:0x8b7352})
 const m=new T.MeshLambertMaterial({...opts,side:T.DoubleSide,map:wood})
 const fuerza=tipo==='pintura'?.83:tipo==='marfil'?.34:.96
 m.customProgramCacheKey=()=>tipo
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 localWood;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalWood=position;')
  s.fragmentShader='varying vec3 localWood;\n'+s.fragmentShader
  let code=`
   vec2 q=vMapUv;
   float ring=length((fract(q*.9)-vec2(.54,.46))*vec2(5.,13.));
   q.y+=.028*exp(-ring*ring)+.003*sin(q.x*16.);
   float veta=texture2D(map,q).g;
   float lavado=texture2D(map,q*.42).g;
   float fibra=clamp(.98+2.85*(veta-.14)+.82*(lavado-.14),.53,1.62);
   fibra*=1.-.33*exp(-ring*ring*3.)-.16*exp(-60.*pow(abs(ring-.54),2.));
   diffuseColor.rgb*=mix(1.,fibra,${fuerza});`
  if(tipo==='tela')code=`vec2 q=vMapUv;diffuseColor.rgb*=.95+.32*texture2D(map,q*vec2(1.,.25)).g+.035*sin(q.x*185.)*sin(q.y*227.);`
  if(tipo==='nieve')code='diffuseColor.rgb*=.965+.21*texture2D(map,vMapUv*.21).g;'
  if(tipo==='piso')code+=`
   vec2 corner=vec2(abs(localWood.x-2.555)-1.365,localWood.z-1.68);
   vec2 delta=max(abs(corner)-vec2(.115),vec2(0.));
   float contact=1.-smoothstep(0.,.17,length(delta));
   diffuseColor.rgb*=(1.-.54*contact)*(.55+.45*smoothstep(.09,.46,localWood.z));`
  if(tipo==='pintura')code+=`
   float exposed=smoothstep(.205,.32,veta+.31*(lavado-.14));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.165,.122,.077),.28*exposed);
   float under=1.-smoothstep(0.,.52,abs(localWood.y-3.12));
   float porch=smoothstep(.87,1.22,localWood.x);
   diffuseColor.rgb*=(1.-.39*under*porch)*(.78+.22*smoothstep(.0,.23,abs(localWood.y-3.45)));`
  s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',code)
 }
 return m
}
