import * as T from 'three'

// Conservar la luz del farol y de los dos ventanales frontales. Las fuentes de
// la sala no atraviesan el muro para iluminar la nieve de la cara opuesta.
function lightBlock(){
 const point='getPointLightInfo( pointLight, geometryPosition, directLight );'
 const code=T.ShaderChunk.lights_fragment_begin
 if(!code.includes(point))throw Error('Revisar iluminación puntual de Three')
 return code.replace(point,point+`
  {
   vec3 worldLamp=pointLight.position*mat3(viewMatrix)+cameraPosition;
   if(worldLamp.z < -.18 && abs(worldLamp.x)<4.){
     float glass=smoothstep(3.5,3.6,worldLamp.x)*smoothstep(4.,4.2,snowPos.x)
      *(1.-smoothstep(1.,2.,abs(snowPos.z+3.36)));
     directLight.color*=glass;
   }
  }`)
}
export function localSnow(scene,terrain,shape){
 const {frame,bank,span}=shape
 terrain.geometry=frame
 const gain={value:.96},heights={value:bank.map}
 function materialFor(base){
 const snow=base.clone()
 snow.customProgramCacheKey=()=>base.customProgramCacheKey()+'-nieve-local'
 snow.onBeforeCompile=(s,r)=>{
  base.onBeforeCompile(s,r)
  s.uniforms.contactGain=gain
  s.vertexShader='varying vec3 snowPos;attribute float occlusion; varying float snowAO;\n'+s.vertexShader
   .replace('#include <begin_vertex>','#include <begin_vertex>\nsnowAO=occlusion;snowPos=position;')
  s.fragmentShader='varying vec3 snowPos;varying float snowAO; uniform float contactGain;\n'+s.fragmentShader
   .replace('#include <lights_fragment_begin>',lightBlock())
   .replace('#include <alphamap_fragment>',`
    diffuseColor.rgb*=1.-vec3(1.,.92,.78)*contactGain*snowAO;
    #include <alphamap_fragment>`)
 }
 return snow
 }
 const patch=new T.Mesh(bank.geo,terrain.material)
 patch.name='Nieve perimetral'
 scene.add(patch)
 // La oclusión de la primera tabla sigue la altura de la nieve, incluso en la esquina.
 scene.traverse(mesh=>{
  if(mesh.userData.tipo!=='pintura')return
  const m=mesh.material,compile=m.onBeforeCompile
  m.customProgramCacheKey=()=>'abeto-contacto'
  m.onBeforeCompile=(s,r)=>{
   compile(s,r)
   Object.assign(s.uniforms,{snowHeight:heights,patchRect:{value:span},contactGain:gain})
   s.fragmentShader='uniform sampler2D snowHeight; uniform vec4 patchRect; uniform float contactGain;\n'+
    s.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     if(contactGain>0. && vHouse.y<.8){
       float bank=texture2D(snowHeight,(vHouse.xz-patchRect.xy)/patchRect.zw).r*.6375;
       float gap=max(0.,vHouse.y-bank);
       diffuseColor.rgb*=1.-vec3(.45,.42,.34)*contactGain*exp(-gap/.047);
     }`)
  }
 })
 return {patch,materialFor}
}
