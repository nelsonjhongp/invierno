import * as T from 'three'
import {pigmento} from './pigmento.js'

// Tratamiento de salida en el espacio de color del framebuffer, sin reescalado.
const fragmentShader=`
uniform sampler2D imagen;
uniform vec2 salida;
void main(){
 vec3 c=texture2D(imagen,gl_FragCoord.xy/salida).rgb;
 float v=max(c.r,max(c.g,c.b));
 float p=v*10.;
 float plano=(floor(p)+smoothstep(.5-.135,.5+.135,fract(p)))/10.;
 float t=mix(v,plano,.78);
 vec3 oscuro=c*(t/max(v,.001))*vec3(.83,.785,.81);
 gl_FragColor=vec4(mix(oscuro,c,smoothstep(.46,.87,v)),1.);
}`

export function crearPenumbra({scene,cam,renderer,sky,sun,ambient,fire,charactersReady}){
 ambient.color.setHex(0xe0e4eb)
 ambient.groundColor.setHex(0x957d80)
 sun.color.setHex(0xffd4b1)
 scene.fog.color.setHex(0xbab7b8)
 sky.material.fragmentShader=sky.material.fragmentShader.replace('#include <colorspace_fragment>',
 'gl_FragColor.rgb=mix(vec3(.51,.48,.475),vec3(.135,.162,.199),smoothstep(-.06,.76,h));\n#include <colorspace_fragment>')
 for(const o of scene.children){
   if(!o.isPointLight||o===fire)continue
   if(o.position.y===2.57)o.intensity*=.78
   else if(o.position.z>0)o.intensity*=1.36
 }

 const llama={value:1}
 const ready=charactersReady.then(()=>pigmento(scene,llama))
 const salida=new T.Vector2(),imagen={value:null}
 const pantalla=new T.Scene(),camera=new T.Camera()
 const plano=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
   uniforms:{salida:{value:salida},imagen},depthTest:false,depthWrite:false,toneMapped:false,
   vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader
 }))
 plano.frustumCulled=false
 pantalla.add(plano)
 function actualizar(inside){
   scene.fog.density=.051*(1-inside)+.018*inside
   sun.intensity*=.61;ambient.intensity*=1.04
   fire.intensity*=1.06
   llama.value=.5+.5*fire.intensity/5.6
 }
 function dibujar(){
   renderer.render(scene,cam)
   const {x,y}=renderer.getDrawingBufferSize(salida)
   if(imagen.value?.image.width!==x||imagen.value.image.height!==y){
     imagen.value?.dispose()
     imagen.value=new T.FramebufferTexture(x,y)
     imagen.value.minFilter=imagen.value.magFilter=T.LinearFilter
   }
   renderer.copyFramebufferToTexture(imagen.value)
   renderer.render(pantalla,camera)
 }
 return {ready,actualizar,dibujar}
}
