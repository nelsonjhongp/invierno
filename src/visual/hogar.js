import * as T from 'three'

// 6c. La segunda muestra desplaza el fondo al mirar desde un lado.
export function llama(){
 return new T.ShaderMaterial({
  uniforms:{t:{value:0}},depthWrite:false,transparent:true,
  vertexShader:`varying vec2 u;
  varying vec3 ojo;
  void main(){
   u=uv;
   ojo=cameraPosition-modelMatrix[3].xyz;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,
  fragmentShader:`varying vec2 u;uniform float t;
float hash(vec2 p){return fract(sin(dot(p,vec2(46.2,14.1)))*3482.4);}
float n(vec2 p){vec2 a=floor(p),b=smoothstep(0.,1.,fract(p));return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+1.),b.x),b.y);}
  varying vec3 ojo;
  float lengua(vec2 q,float tiempo){
   float x=q.x,y=q.y;
   vec2 p=vec2(x*10.+sin(tiempo*3.+y*7.)*.35,y*3.-tiempo*2.);
   return n(p)*.68+n(p*2.)*.3+n(p*4.)*.17-y*.92-pow(abs(x-.5)*2.,4.)-.15;
  }
  void main(){
   float f=lengua(u,t);
   vec2 giro=clamp(ojo.xy/max(.35,ojo.z),vec2(-2.),vec2(2.));
   vec2 fondo=u-vec2(.046,.067)*giro;
   f=max(f,lengua(fondo,t+.42)*.81-.035);
   float base=smoothstep(.0,.10,u.y);
   float a=smoothstep(-.045,.19,f)*base;
   vec3 c=mix(vec3(1.,.29,.045),vec3(1.,.82,.18),smoothstep(-.03,.36,f));
   c=mix(c,vec3(1.,.96,.61),smoothstep(.34,.68,f));
   gl_FragColor=vec4(c,a);
  }`
 })
}

// Las coordenadas locales de la piedra ya incluyen las transformaciones de cada bloque.
export function piedraDelHogar(material){
 material.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 exceso=max(outgoingLight-vec3(.48),vec3(0.));
    outgoingLight=min(outgoingLight,vec3(.48))+.46*exceso/(.46+exceso);
    #include <opaque_fragment>`)
   s.vertexShader='varying vec3 localH;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalH=position;')
   s.fragmentShader='varying vec3 localH;\n'+s.fragmentShader.replace('#include <aomap_fragment>',`
    #include <aomap_fragment>
    float x=abs(localH.x),y=localH.y;
    float cornisa=exp(-abs(y-1.63)*14.)*step(y,1.63);
    float rincon=exp(-abs(x-.79)*17.)*(1.-smoothstep(1.48,1.55,y));
    float apoyo=exp(-abs(y-.31)*19.)*smoothstep(.70,.83,x);
    reflectedLight.indirectDiffuse*=1.-.72*max(max(cornisa,rincon),apoyo);`)
 }
 return material
}
