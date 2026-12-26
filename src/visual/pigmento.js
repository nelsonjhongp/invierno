// El color del material se agrupa antes de iluminar y la energía después.
const material=`
 vec3 pigmentoBase=max(diffuseColor.rgb,vec3(0.));
 float tinta=dot(pigmentoBase,vec3(.25,.65,.10));
 float sPig=sqrt(tinta)*10.;
 float nivelPig=(floor(sPig)+smoothstep(.34,.66,fract(sPig)))*.1;
 float curva=clamp(nivelPig* nivelPig/max(.0001,tinta),.65,1.34);
 float contraste=mix(.78,1.12,smoothstep(.036,.55,tinta));
 float cantidad=.91;
 #if defined(AMIGO) || defined(VIDRIO)
   cantidad*=.38;
 #endif
 diffuseColor.rgb*=mix(1.,curva*contraste,cantidad);
#include <alphatest_fragment>`
const acabado=`
{
 vec3 albedo=diffuseColor.rgb;
 vec3 antes=outgoingLight;
 vec3 c=antes;
 // Cuantizar la luz en un espacio perceptual, sin tocar UV ni el muestreo del color.
   vec3 energiaLab=sqrt(max(c/max(albedo,vec3(.038)),vec3(0.)));
   float lum=max(.05,dot(energiaLab,vec3(.30,.55,.15)));
   float q=(floor(lum*8.)+smoothstep(.23,.77,fract(lum*8.)))/8.;
   vec3 r=c*clamp(q*q/(lum*lum),.71,1.35);
   float valor=dot(r,vec3(.30,.55,.15));
   vec3 papel=mix(vec3(valor),r,.77);
   papel*=mix(vec3(.76,.79,.91),vec3(1.22,1.12,.97),smoothstep(.02,.46,valor));
   c=mix(c,papel,.85);

 #ifdef AMIGO
   c=mix(antes,c,.63);
 #endif
 #ifdef VIDRIO
   c=mix(antes,c,.55);
 #endif
 #ifdef OJO
   c=mix(antes,c,.29);
 #endif
 outgoingLight=max(c,vec3(0.));
}
#include <opaque_fragment>`

function aplicar(m,tipo,llama){
 const previo=m.onBeforeCompile,key=m.customProgramCacheKey()
 m.customProgramCacheKey=()=>key+'-pigmento-'+tipo
 m.onBeforeCompile=(s,r)=>{
   previo.call(m,s,r)
   const opaco='#include <opaque_fragment>'
   if(m.isMeshBasicMaterial){
     s.fragmentShader=s.fragmentShader.replace(opaco,'outgoingLight*=vec3(.87,1.,2.-.87);\n'+opaco)
     return
   }
   let f=s.fragmentShader
   if(f.includes('varying vec3 lugar;')){
     f='const vec4 diciembre=vec4(.84,.76,.78,.051);\n'+f
       .replace('float densidad=.032+.010*bajo;', 'float densidad=mix(.032+.010*bajo,diciembre.w*(.81+.25*bajo),diciembre.x);')
       .replace('sombreado*pesos.z;',`sombreado*pesos.z*(1.+diciembre.y*.62);
         vec2 um=lugar.xz-vec2(2.55,2.1);
         float porch=exp(-dot(um*vec2(1.4,.8),um*vec2(1.4,.8)));
         vec2 win=vec2(abs(lugar.x+1.405)-1.19,lugar.z-.92);
         float cristal=exp(-dot(win*vec2(1.32,.77),win*vec2(1.32,.77)));
         diffuseColor.rgb+=diciembre.z*vec3(.30,.127,.032)*(porch+cristal);`)
       .replace('mix(pino,escarcha,hielo),pesos.y);',`$&
         diffuseColor.rgb*=mix(vec3(1.),vec3(.49,.48,.46)+.43*tono.y+.28*hielo,diciembre.x);`)
   }
   if(f.includes('varying vec3 salaP;')){
     s.uniforms.llama=llama
     f='uniform float llama;\n'+f.replace(opaco,`
       vec3 q=salaP-vec3(-1.32,.96,-6.72);
       q*=vec3(.59,.63,.52);
       float rebote=exp(-dot(q,q));
       float esquinaSuave=clamp(sombra,0.,.68);
       outgoingLight*=1.-.76*esquinaSuave*vec3(.64,.74,.78);
       outgoingLight+=diffuseColor.rgb*.78*llama*rebote*vec3(.68,.245,.066)*(1.-esquinaSuave);
       #include <opaque_fragment>`)
   }
   const flags=tipo==='OJO'?'#define AMIGO\n#define OJO\n':tipo?'#define '+tipo+'\n':''
   s.fragmentShader=flags+f.replace('#include <alphatest_fragment>',material).replace(opaco,acabado)
 }
 m.needsUpdate=true
}

export function pigmento(scene,llama){
 const vistos=new Set()
 scene.traverse(o=>{
   if(!o.isMesh||vistos.has(o.material))return
   const m=o.material
   if(!(m.isMeshBasicMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial||m.type==='MeshGouraudMaterial'))return
   vistos.add(m)
   let raiz=o
   while(raiz.parent&&raiz.parent!==scene)raiz=raiz.parent
   const amigo=raiz.name==='Mei Mei'||raiz.name==='Meowl'
   const tipo=m.transparent&&m.isMeshPhongMaterial?'VIDRIO':amigo?(/eye|iris|pupil/i.test(o.name)?'OJO':'AMIGO'):''
   aplicar(m,tipo,llama)
 })
}
