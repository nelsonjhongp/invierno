import * as T from 'three'

// Proyectar una penumbra de las copas y la valla sobre las dos rejillas.
// Se lee antes del primer descarte para incluir todas las instancias.
function penumbra(scene,boughs){
 const c=document.createElement('canvas')
 c.width=c.height=1024
 const g=c.getContext('2d'),matrix=new T.Matrix4()
 g.setTransform(16,0,0,16,512,352)
 function shade(x,z,w,d,a){
   g.save()
   g.translate(x,z);g.rotate(-.51);g.scale(w,d)
   const ramp=g.createRadialGradient(0,0,0,0,0,1)
   ramp.addColorStop(0,'rgba(0,0,0,'+a+')')
   ramp.addColorStop(.52,'rgba(0,0,0,'+a*.61+')')
   ramp.addColorStop(1,'transparent')
   g.fillStyle=ramp;g.fillRect(-1,-1,2,2);g.restore()
 }
 for(const o of scene.children){
   if(!o.isInstancedMesh)continue
   const tree=o.material===boughs
   if(!tree&&o.name!=='Travesaños')continue
   for(let i=0;i<o.count;i++){
     o.getMatrixAt(i,matrix)
     const m=matrix.elements,x=m[12],z=m[14]
     if(tree){
       const r=Math.hypot(m[0],m[2])
       shade(x+r*.095,z-r*.05,r*.32,r*.245,.27)
     }else if(i%2===0){
       for(let j=-4;j<=4;j++)shade(x+.19+j*m[4]/9,z-.08+j*m[6]/9,.22,.31,.053)
     }
   }
 }
 const texture=new T.CanvasTexture(c)
 texture.flipY=false
 return texture
}

const snowGLSL=`
float senda=2.55-4.7*smoothstep(2.,14.,lugar.z)+3.*smoothstep(15.,25.,lugar.z);
float borde=abs(lugar.x-senda)-(.93+.13*sin(1.24*lugar.z)+.08*sin(3.*lugar.x+lugar.z));
float tramo=smoothstep(2.,4.,lugar.z)*(1.-smoothstep(29.,32.,lugar.z));
float huella=(1.-smoothstep(-.48,.14,borde))*tramo;
float banco=(1.-smoothstep(.04,.53,abs(borde)))*tramo;
vec2 tierra=lugar.xz;
float onda=sin(tierra.x*2.1+sin(tierra.y*1.63))*cos(tierra.y*1.21-tierra.x*.65);
float deriva=sin(tierra.y*3.3+tierra.x*1.2+onda)*.38+onda*.62;
vec3 polvo=mix(vec3(.70),sampledDiffuseColor.rgb,.43+.19*huella);
vec3 pisada=mix(vec3(1.045,1.034,1.008),vec3(.88,.93,.98),huella);
float loma=clamp(dot(normalize(vNormal * mat3(viewMatrix)),normalize(vec3(-.7,0.,.4))),-.45,.45);
vec3 nieve=polvo*pisada*(1.+.066*deriva+.14*banco+.16*loma);
diffuseColor.rgb*=mix(vec3(1.),nieve/max(sampledDiffuseColor.rgb,vec3(.01)),pesos.x);
`

// Conservar los recortes de la textura. La raíz de cada rama queda en sombra,
// y la variación de tono depende del árbol, nunca del orden del lote.
const pineGLSL=`
float hielo=smoothstep(.13,.47,sampledDiffuseColor.b);
vec3 agujas=mix(vec3(.72,.94,.87),vec3(1.13,1.08,.84),tono.x);
float interior=mix(.67,1.14,tono.y);
float luz=mix(.89,1.14,tono.z);
vec3 pino=agujas*interior*luz;
vec3 escarcha=vec3(1.13,1.11,1.08)*(.89+.20*tono.y);
diffuseColor.rgb*=mix(vec3(1.),mix(pino,escarcha,hielo),pesos.y);
`

function materialExterior(base,kind,uniforms){
 // MeshGouraudMaterial.copy lee uniforms ausentes en r180.
 const m=base.isShaderMaterial?new base.constructor({map:base.map,color:base.color.clone(),fog:base.fog}):base.clone()
 const tree=kind==='copa',ground=kind==='suelo',leaf=kind==='ramita'
 m.customProgramCacheKey=()=>base.customProgramCacheKey()+'-matices-'+kind
 m.onBeforeCompile=(s,renderer)=>{
   base.onBeforeCompile.call(base,s,renderer)
   Object.assign(s.uniforms,uniforms)
   const header='varying vec3 lugar; uniform vec4 pesos; uniform vec2 compensar;\n'+(tree?'varying vec3 tono;\n':'')
   s.vertexShader=header+'uniform float reloj;\n'+s.vertexShader.replace('#include <project_vertex>',`
     vec4 localMatices=vec4(transformed,1.);
     vec2 origen=modelMatrix[3].xz;
     #ifdef USE_INSTANCING
       localMatices=instanceMatrix*localMatices;
       origen=instanceMatrix[3].xz;
     #endif
     lugar=(modelMatrix*localMatices).xyz;
     ${tree?`
       float semilla=fract(dot(origen,vec2(.3421,.7923)));
       float punta=1.-uv.y;
       tono=vec3(semilla,punta,smoothstep(.12,.85,position.y));
       float brisa=.0015*pesos.y*punta*punta*sin(reloj*1.45+semilla*6.28+position.y*8.);
       transformed.x+=brisa;
     `:''}
     #include <project_vertex>`)
   s.fragmentShader=header+'uniform sampler2D penumbra;\n'+s.fragmentShader
   if(ground||tree||leaf){
     const treatment=ground?snowGLSL:tree?pineGLSL:
       'diffuseColor.rgb*=mix(vec3(1.),vec3(.84,.96,.91),pesos.y);'
     // Agrupar las agujas con el mip siguiente. La silueta usa el alfa original.
     const mapa=ground?T.ShaderChunk.map_fragment:T.ShaderChunk.map_fragment.replace(
       'diffuseColor *= sampledDiffuseColor;',`
         if(pesos.y>0.){
           vec4 conjunto=texture2D(map,vMapUv,1.3);
           sampledDiffuseColor.rgb=mix(sampledDiffuseColor.rgb,conjunto.rgb,.48*pesos.y*conjunto.a);
         }
         diffuseColor *= sampledDiffuseColor;`)
     s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',mapa+'\n'+treatment)
   }
   if(ground)s.fragmentShader=s.fragmentShader.replace('#include <alphamap_fragment>',`
     #include <alphamap_fragment>
     vec2 atlas=(lugar.xz+vec2(32.,22.))/64.;
     float margen=1.-smoothstep(.46,.5,max(abs(atlas.x-.5),abs(atlas.y-.5)));
     float sombreado=texture2D(penumbra,atlas).a*margen;
     diffuseColor.rgb*=1.-vec3(.98,.86,.66)*sombreado*pesos.z;`)
   // El interior mantiene su propia atenuación. Solo los materiales del bosque
   // recuperan la contribución de la luz del cielo al mirar por la ventana.
   const luces=shader=>shader
     .replace(/getDirectionalLightInfo\( [^;]+;/g,'$& directLight.color *= compensar.x;')
     .replace(/getHemisphereLightIrradiance\( hemisphereLights\[ i \], \w+ \)/g,'($& * compensar.y)')
   s.fragmentShader=luces(s.fragmentShader.replace('#include <lights_fragment_begin>',T.ShaderChunk.lights_fragment_begin))
   s.vertexShader=luces(s.vertexShader)
   s.fragmentShader=s.fragmentShader.replace('#include <fog_fragment>',`
     #ifdef USE_FOG
       float d=distance(cameraPosition,lugar);
       float bajo=1.-smoothstep(.25,7.,lugar.y);
       float densidad=.032+.010*bajo;
       float bruma=1.-exp(-pow(max(0.,d-2.)*densidad,2.));
       float original=1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth);
       vec3 lejano=fogColor+vec3(.026,.017,.009)*bajo;
       gl_FragColor.rgb=mix(mix(gl_FragColor.rgb,fogColor,original),
           mix(gl_FragColor.rgb,lejano,bruma),pesos.w);
     #endif`)
 }
 return m
}

export function exterior({scene,terrain,perimeter,boughs,twig,bark,ambient,sun}){
 const uniforms={pesos:{value:new T.Vector4()},compensar:{value:new T.Vector2(1,1)},
   penumbra:{value:penumbra(scene,boughs)},reloj:{value:0}}
 const rocks=scene.getObjectByName('Rocas 1').material
 const materials=new Map(),changes=[]
 scene.traverse(o=>{
   if(!o.isMesh)return
   const m=o.material
   const kind=o===terrain||o===perimeter.patch?'suelo':m===boughs?'copa':m===twig?'ramita':
     m===rocks||m===bark||/^(Matas |Postes|Travesaños|Nieve de valla)/.test(o.name)?'bosque':null
   if(!kind)return
   if(!materials.has(m))materials.set(m,materialExterior(m,kind,uniforms))
   changes.push({o,m,variant:materials.get(m),kind})
 })
 function set(b,c,d,e){
   uniforms.pesos.value.set(b,c,d,e)
   for(const {o,m,variant,kind} of changes){
     const active=e||(kind==='suelo'&&(b||d))||((kind==='copa'||kind==='ramita')&&c)
     o.material=active?variant:m
   }
 }
 function update(clock){
   uniforms.reloj.value=clock
   const weight=uniforms.pesos.value.w
   uniforms.compensar.value.set(1+weight*(.88/sun.intensity-1),1+weight*(1.33/ambient.intensity-1))
 }
 return {set,update}
}
