import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export function cristales(scene){
 const material=new T.MeshBasicMaterial({color:0xfff9ed,transparent:true,depthWrite:false,fog:false})
 const crystals=[0,1,2].map(style=>{
  const parts=[]
  function branch(x,y,length,width,angle=0){
   const g=new T.OctahedronGeometry(1)
   g.scale(width,length*.52,width*.7)
   g.translate(0,length/2,0)
   g.rotateZ(angle)
   g.translate(x,y,0)
   parts.push(g)
  }
  branch(0,0,1,.047)
  for(const side of [-1,1]){
   for(const h of [[.52,.73],[.42,.56,.7,.83],[.64]][style])
    branch(0,h,(1-h)*.65+.08,.033,side*.83)
   branch(0,.27,.27,.031,side*2.09)
   if(style===1)branch(0,.37,.37,.027,side*2.09)
   if(style===2){
    branch(0,.34,.38,.043,side*.53)
    branch(0,1,.38,.043,side*2.61)
   }
  }
  const arm=mergeGeometries(parts)
  const mesh=new T.Mesh(mergeGeometries(Array.from({length:6},(_,i)=>arm.clone().rotateZ(i*Math.PI/3))),material)
  mesh.renderOrder=4
  scene.add(mesh)
  return mesh
 })
 return crystals
}

export function atmosfera({scene,sky,snowMat,radial,player}){
 const veil={value:0}, drift={value:0}
 const m=sky.material
 Object.assign(m.uniforms,{veil,drift})
 m.fragmentShader=`
 uniform float veil,drift;
 float hashIce(vec2 q){return fract(sin(dot(q,vec2(41.31,71.17)))*15731.7);}
 float cloud(vec2 q){
  vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);
  return mix(mix(hashIce(i),hashIce(i+vec2(1,0)),f.x),mix(hashIce(i+vec2(0,1)),hashIce(i+1.),f.x),f.y);
 }
 `+m.fragmentShader.replace('#include <colorspace_fragment>',`
 if(veil>0.){
  vec3 d=normalize(p);
  vec2 q=d.xz*3.6+vec2(drift*.009,d.y*2.);
  float c=.52*cloud(q)+.26*cloud(q*2.3)+.15*cloud(q*5.)+.07*cloud(q*12.);
  vec3 dusk=mix(vec3(.048,.074,.135),vec3(.37,.295,.285),smoothstep(.24,.93,c));
  gl_FragColor.rgb=mix(gl_FragColor.rgb,dusk,veil*smoothstep(.08,.74,h));
 }
 #include <colorspace_fragment>`)
 const depth={value:0}
 snowMat.uniforms.depthIce=depth
 snowMat.vertexShader='uniform float depthIce;\n'+snowMat.vertexShader.replace('// Evaluar',`float nearIce=1.-smoothstep(.2,5.,length(q.xyz));
 gl_PointSize*=1.+depthIce*nearIce*1.7;
 alpha*=1.-depthIce*(.23+.34*nearIce);
 // Evaluar`)
 snowMat.fragmentShader='uniform float depthIce;\n'+snowMat.fragmentShader.replace('smoothstep(.17,.49','smoothstep(.17-depthIce*.17,.49')
 const haze=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({map:radial,color:0xfff6ed,size:.26,transparent:true,depthWrite:false}))
 const points=new Float32Array(240*3)
 haze.geometry.setAttribute('position',new T.BufferAttribute(points,3))
 haze.frustumCulled=false
 scene.add(haze)
 return (clock,style,strength)=>{
  veil.value=strength
  drift.value=clock
  depth.value=[0,.45,.88,1][style]*strength
  haze.visible=style>=2&&strength>0
  if(!haze.visible)return
  haze.material.opacity=(style===3?.58:.34)*strength
  haze.material.size=style===3?.39:.23
  for(let i=0;i<points.length;i+=3){
   points[i]=player.x+Math.sin(i*47.21)*5+Math.sin(clock*.66+i)*.58
   points[i+1]=((i*13.71-clock*(.51+.16*Math.cos(i)))%9+9)%9
   points[i+2]=24+Math.sin(i*14.27)*5+Math.cos(clock*.47+i)*.38
  }
  haze.geometry.attributes.position.needsUpdate=true
 }
}

