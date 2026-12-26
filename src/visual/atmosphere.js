import * as T from 'three'
import {addRockContact} from './rocas.js'

// Static cloud field projected onto the sky, independent of camera translation.
const noise = `
float hash(vec2 p){
  vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));
  a+=dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
}
float noise2(vec2 p){
  vec2 i=floor(p), f=smoothstep(0.,1.,fract(p));
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
             mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}`

function overcast(base){
  const sky=base.clone()
  sky.fragmentShader=`varying vec3 p;
  ${noise}
  void main(){
    vec3 d=normalize(p);
    float h=max(d.y,0.);
    vec2 q=d.xz*vec2(2.3,3.6)/(h+.13);
    float clouds=0., weight=.52;
    for(int i=0;i<5;i++){
      clouds+=weight*(noise2(q)-.5);
      q=mat2(1.68,1.21,-1.21,1.68)*q+7.;
      weight*=.5;
    }
    vec3 col=mix(vec3(.216,.258,.332),vec3(.046,.071,.125),smoothstep(0.,.62,h));
    col+=vec3(.075,.032,.017)*exp(-90.*(h-.14)*(h-.14));
    col*=1.+clouds*.84*smoothstep(.015,.24,h);
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
  }`
  return sky
}

// Use radial distance on the exterior so fog stays stable while turning.
// The lower branches and ground disappear into mist before the treetops.
function outdoors(base,kind){
  const m=base.clone()
  m.customProgramCacheKey=()=>kind
  m.onBeforeCompile=s=>{
    const vertex=kind==='forest' ? `
      float cap=smoothstep(.16,.32,color.b);
      float light=smoothstep(.02,.78,position.y);
      float tone=fract(dot(instanceMatrix[3].xz,vec2(.178,.391)));
      vec3 pine=color.rgb*vec3(.81,.82,.99)+vec3(.019,.029,.043);
      vec3 snow=color.rgb*vec3(.49,.53,.61);
      vColor.rgb=mix(pine,snow,cap)*(.72+.35*light+.18*tone);
    ` : ''
    s.vertexShader='varying vec3 airPos;\n'+s.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      vec4 wp=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        wp=instanceMatrix*wp;
      #endif
      airPos=(modelMatrix*wp).xyz;
      ${vertex}`)
    s.fragmentShader='varying vec3 airPos;\n'+s.fragmentShader.replace('#include <fog_fragment>',`
      float low=1.-smoothstep(.2,6.,airPos.y);
      float haze=distance(cameraPosition,airPos)*(.042+.009*low);
      gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,1.-exp(-haze*haze));`)
    if(kind==='frost'){
     s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
       #include <map_fragment>
       if(abs(airPos.x)>4.5||airPos.z>1.){
         float ice=smoothstep(.52,.9,vMapUv.y+.12*sin(airPos.x*12.+airPos.z*7.));
         diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.43,.52,.65),ice*.71);
       }`)
    }
    if(kind==='forest'){
      s.fragmentShader=noise+s.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 q=vec2(airPos.x+airPos.z*.63,airPos.y*2.4-airPos.z*.38);
        float nearTree=1.-smoothstep(7.,19.,distance(cameraPosition,airPos));
        float clumps=noise2(q*3.)*.72+noise2(q*9.)*.28;
        float cover=smoothstep(.09,.18,diffuseColor.b);
        float shadow=1.-smoothstep(.24,.58,clumps);
        diffuseColor.rgb*=1.+nearTree*((clumps-.5)*.4-cover*shadow*.56);
      `)
    }
    if(kind==='ground'){
      s.fragmentShader=noise+s.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        vec2 q=airPos.xz;
        float drift=.55*noise2(q*.36)+.28*noise2(q*1.62)+.17*noise2(q*5.);
        diffuseColor.rgb=mix(vec3(.69),diffuseColor.rgb,.43)
          *mix(vec3(.70,.78,.91),vec3(1.06,1.04,1.02),drift);`)
    }
  }
  return m
}

export function createAtmosphere({scene,sky,terrain,firs,twig,snowMat,rockField,boughs,perimeter}){
  const changes=[]
  function swap(mesh,next){changes.push([mesh,mesh.material,next])}
  swap(sky,overcast(sky.material))
  const winterGround=outdoors(terrain.material,'ground')
  if(rockField){
    addRockContact(terrain.material,rockField)
    addRockContact(winterGround,rockField)
  }
  if(perimeter){
    const {patch,materialFor}=perimeter
    patch.material=materialFor(terrain.material)
    swap(patch,materialFor(winterGround))
  }
  swap(terrain,winterGround)
  const forest=new Map()
  for(const mesh of [...scene.children,...(scene.getObjectByName('Jardín de invierno')?.children??[])]){
    if(boughs && mesh.material===boughs || firs.includes(mesh.geometry)||mesh.material===twig){
      const base=mesh.material
      if(!forest.has(base))forest.set(base,outdoors(base,base===boughs?'bough':base===twig?(boughs?'frost':'twig'):'forest'))
      swap(mesh,forest.get(base))
    }
  }
  return active=>{
    for(const [mesh,original,next] of changes)mesh.material=active?next:original
    snowMat.uniforms.winter.value=active
  }
}
