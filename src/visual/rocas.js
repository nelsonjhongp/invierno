import * as T from 'three'
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'

// Preserve UV splits but share lighting normals at coincident positions.
function softened(g){
 const copy=g.clone()
 copy.deleteAttribute('uv');copy.deleteAttribute('normal')
 const welded=mergeVertices(copy)
 welded.computeVertexNormals()
 const smoothNormals=welded.toNonIndexed().attributes.normal
 const result=g.clone(),n=result.attributes.normal,v=new T.Vector3(),w=new T.Vector3()
 for(let i=0;i<n.count;i++){
   v.fromBufferAttribute(n,i).lerp(w.fromBufferAttribute(smoothNormals,i),.78).normalize()
   n.setXYZ(i,v.x,v.y,v.z)
 }
 return result
}


function profile(j){
  const g=new T.DodecahedronGeometry(1,1),p=g.attributes.position
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const t=.94+.12*Math.sin(4*x+3*z+j)*Math.cos(3*y-j)
    p.setXYZ(i,x*t*[1.23,.91,1.04][j]+y*.13,Math.min(y*t,[.46,.89,.68][j])+.15*x,z*t)
  }
  g.computeVertexNormals()
  return softened(g)
}

function mineral(map){
 const m=new T.MeshLambertMaterial({map,color:0x817977})
 m.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 rockP,rockN,worldP;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     rockP=position;rockN=normalize(normal*vec3(1.,1.45,1.));
     worldP=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;`)
   s.fragmentShader='varying vec3 rockP,rockN,worldP;\n'+s.fragmentShader.replace('#include <map_fragment>',`
     vec3 weights=pow(abs(normalize(rockN)),vec3(3.));
     weights/=dot(weights,vec3(1.));
     vec3 p=worldP*.64;
     float grain=dot(weights,vec3(texture2D(map,p.zy).r,texture2D(map,p.xz).r,texture2D(map,p.xy).r));
     float blotch=texture2D(map,p.xz*.34+p.y*.18).r;
     float shelf=rockP.y*.68+rockN.y*.27+.17*(grain-.7)+.23*(blotch-.7);
     float cap=smoothstep(.32,.44,shelf);
     vec3 rock=diffuseColor.rgb*(.39+.58*grain+.44*blotch);
     rock*=mix(vec3(.45,.5,.59),vec3(1.),smoothstep(-.12,.32,rockP.y));
     rock*=.79+.21*smoothstep(.20,.31,shelf);
     vec3 ice=mix(vec3(.49,.59,.76),vec3(.78,.85,.94),smoothstep(.28,.76,shelf));
     diffuseColor.rgb=mix(rock,ice*(.93+.1*grain),cap);`)
 }
 return m
}

// Campo estático de 32 metros, compartido entre A, B y C.
function contactMap(stones){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=1024
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='white'
  ctx.fillRect(0,0,1024,1024)
  for(const stone of stones){
    const x=(stone.x+16)*32,z=stone.z*32,r=stone.r*32
    const gradient=ctx.createRadialGradient(x,z,r*.45,x,z,r*1.65)
    gradient.addColorStop(0,'#555')
    gradient.addColorStop(.49,'#999')
    gradient.addColorStop(1,'white')
    ctx.fillStyle=gradient
    ctx.fillRect(x-r*1.7,z-r*1.7,r*3.4,r*3.4)
  }
  const field=new T.CanvasTexture(canvas)
  field.flipY=false
  return field
}

export function addRockContact(material,field){
  const compile=material.onBeforeCompile
  const key=material.customProgramCacheKey()
  material.customProgramCacheKey=()=>key+'-contact'
  material.onBeforeCompile=function(s,renderer){
    compile.call(this,s,renderer)
    s.uniforms.contactField={value:field}
    s.vertexShader='varying vec2 contactUV;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      contactUV=(position.xz+vec2(16.,0.))/32.;`)
    s.fragmentShader='uniform sampler2D contactField; varying vec2 contactUV;\n'+s.fragmentShader.replace('#include <alphamap_fragment>',`
      float edgeFade=1.-smoothstep(.47,.5,max(abs(contactUV.x-.5),abs(contactUV.y-.5)));
      float contact=(1.-texture2D(contactField,contactUV).r)*edgeFade;
      diffuseColor.rgb*=1.-contact*vec3(.86,.76,.61);
      #include <alphamap_fragment>`)
  }
}

export function placeRocks(scene,stones,map){
  const material=mineral(map)
  for(let j=0;j<3;j++){
    const subset=stones.filter((_,i)=>i%3===j)
    const mesh=new T.InstancedMesh(profile(j),material,subset.length)
    mesh.name='Rocas '+(j+1)
    subset.forEach(({x,y,z,r},i)=>{
      const matrix=new T.Matrix4().makeRotationY(i*2.4)
      matrix.scale(new T.Vector3(r,r*.69,r)).setPosition(x,y,z)
      mesh.setMatrixAt(i,matrix)
    })
    scene.add(mesh)
  }
  return contactMap(stones)
}
