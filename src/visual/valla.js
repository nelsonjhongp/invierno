import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {MeshGouraudMaterial} from 'three/addons/materials/MeshGouraudMaterial.js'
const {sin,cos}=Math,V=T.Vector3,smooth=x=>T.MathUtils.smoothstep(x,0,1)

function aged(woodMap,upright){
   const material=new MeshGouraudMaterial({map:woodMap,fog:true})
   material.color.setHex(0xd9ccbe)
   material.customProgramCacheKey=()=>upright?'agedPost':'agedRail'
   material.onBeforeCompile=s=>{
     s.vertexShader='varying vec3 timberP; varying float timberSeed;\n'+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       timberP=position;
       timberSeed=fract(instanceMatrix[3].z*.357);
     `)
     s.fragmentShader='varying vec3 timberP; varying float timberSeed;\n'+s.fragmentShader.replace('#include <map_fragment>',`
       vec2 uvWood=vMapUv*vec2(${upright?'0.64':'1.12'},1.3)+vec2(timberSeed,.39*timberSeed);
       vec2 knot=vec2((timberP.y+.24-.48*timberSeed)*${upright?'9.':'14.'},timberP.x*.6+timberP.z*.22);
       float ring=length(knot);
       uvWood.y+=.026*exp(-ring*ring*2.)+.0025*sin(uvWood.x*23.);
       vec3 fibre=texture2D(map,uvWood).rgb;
       float wash=texture2D(map,uvWood*.39).g;
       vec3 aged=mix(fibre,vec3(.38,.34,.30),.18+.38*wash);
       aged*=1.-.46*exp(-ring*ring*9.)-.19*exp(-95.*pow(abs(ring-.39),2.));
       float dry=${upright?'smoothstep(-.48,-.12,timberP.y)':'1.-smoothstep(.38,.5,abs(timberP.y))'};
       diffuseColor.rgb*=aged*mix(vec3(.48,.53,.59),vec3(1.),dry);
     `)
   }
   return material
}
export function buildFence({scene,path,ground,woodMap,cloth,wall,instances,place,range}){
// Fence rails run along local Y, like the base UVs.
const posts=[],caps=[],rails=[]
let prev
for(let i=0;i<14;i++){
 const z=5+2*i,x=path(z)-2,y=ground(x,z),h=range(1.08,1.23)
 const rot=new T.Matrix4().makeRotationZ(range(-.055,.055))
 const post=new T.Matrix4().makeTranslation(x,y-.08,z).multiply(rot)
 posts.push(post.clone().multiply(place(0,h/2,0,.166,h,.154)))
 caps.push(post.clone().multiply(place(0,h+.023,0,.183,range(.06,.105),.177)))
 if(prev)wall((prev.x+x)/2,z-1,.22+Math.abs(prev.x-x),2)
 if(prev)for(const height of [.42,.85]){
   const a=prev.clone(),b=new V(x,y,z)
   a.y+=height;b.y+=height
   const delta=b.clone().sub(a),len=delta.length()
   const m=new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),delta.normalize())).setPosition(a.lerp(b,.5))
   rails.push(m.scale(new V(.084,len,.078)))
   range(.031,.058) // Conservar la secuencia de alturas del estudio.
 }
 prev=new V(x,y,z)
}
function beam(post){
 const g=post?new RoundedBoxGeometry(1,1,1,1,.07):new T.CylinderGeometry(.89,1,1,8,16)
 const {position:p,uv}=g.attributes
 for(let i=0;i<p.count;i++){
   const t=p.getY(i)
   uv.setXY(i,uv.getY(i),uv.getX(i)*(post?.16:.31))
   if(!post){
     const sag=(1-4*t*t)*.42
     p.setZ(i,p.getZ(i)+sag)
   }
 }
 g.computeVertexNormals()
 return g
}
instances('Postes',beam(true),aged(woodMap,true),posts)
instances('Travesaños',beam(false),aged(woodMap,false),rails)
const banks=[]
for(const [i,m] of rails.entries()){
 const p=[],uv=[],faces=[]
 const phase=i*2.37
 for(let j=0;j<=64;j++){
   const t=j/64,v=t-.5
   const depth=smooth((.55+.31*sin(phase+t*9)+.22*cos(t*18-phase)+.09*sin(t*42+phase))/.72)
   for(let k=0;k<=8;k++){
     const u=k/4-1
     const a=u*(.72+.44*depth)+.12*sin(phase+13*t)
     const r=1-.11*t-.18+depth*(.88-.64*u*u-.32*u**6)+.03*sin(29*t+k+phase)
     const pt=new V(sin(a)*r,v,.42*(1-4*v*v)-cos(a)*r).applyMatrix4(m)
     p.push(...pt.toArray());uv.push(t*3,k/16)
     const n=j*9+k
     if(j&&k)faces.push(n-10,n-1,n,n-10,n,n-9)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(faces);g.computeVertexNormals();banks.push(g)
}
for(const [i,m] of caps.entries()){
 const cap=new T.SphereGeometry(1,12,8)
 const p=cap.attributes.position
 for(let k=0;k<p.count;k++){
   const x=p.getX(k),z=p.getZ(k)
   p.setXYZ(k,x*.66,p.getY(k)*.64-.16+.09*sin(i+x*4+z),z*.67)
 }
 cap.computeVertexNormals();cap.applyMatrix4(m);banks.push(cap)
}
const powder=new T.MeshLambertMaterial({color:0xe7efff,map:cloth,side:T.DoubleSide})
const bankMesh=new T.Mesh(mergeGeometries(banks),powder)
bankMesh.name='Nieve de valla';scene.add(bankMesh)
}
