import * as T from 'three'
export const atticY=3.58+.68*Math.tan(Math.PI/7)/Math.tan(.49)

// Se trabaja en coordenadas locales, con +Z hacia fuera de la casa.
function marco(tabla,w,h,depth,centro,detalle){
 for(const s of [-1,1]){
  tabla('marfil',s*(w/2+.018),0,centro,.098,h+.13,depth,.005,[],'y')
  tabla('marfil',0,s*(h/2+.013),centro,w-.062,.092,depth,.005,[],'x')
  if(detalle){
   tabla('marfil',s*(w/2-.043),0,centro+.045,.027,h-.063,.045,.004,[],'y',.8)
   tabla('marfil',s*(w/2+.04),0,centro+depth/2+.017,.103,h+.185,.055,.006)
   tabla('marfil',0,s*(h/2-.044),centro+.045,w-.101,.025,.045,.004,[],'x',.8)
  }
 }
}
function repisa({tabla,nieve},w,h,detail,front){
 const y=-h/2-.046
 tabla('marfil',0,y,front,w+.3,.077,.30,.008,[.075])
 tabla('estructura',0,y-.078,front-.052,w+.14,.084,.135,.006,[],'x',.82)
 if(detail){
  tabla('marfil',0,h/2+.066,front-.038,w+.255,.092,.154,.006)
  tabla('marfil',0,h/2+.122,front-.026,w+.32,.036,.196,.005,[.11])
  nieve(0,h/2+.155,front-.01,w+.245,.047,.17,[.11])
  nieve(0,y+.051,front+.067,w+.25,.051,.166,[.075])
 }
}
export function lateral(t,g,detail){
 const w=2.44,h=1.47
 g.rotation.y=Math.PI/2;g.position.set(4,1.995,-3.36)
 marco(t.tabla,w,h,.365,.012,detail)
 repisa(t,w,h,detail,.205)
 // Un solo bastidor continuo a través del vidrio, con dos junquillos estrechos.
 t.tabla('marfil',0,0,.025,.064,h-.047,.106,.005,[],'y')
 for(const side of [-1,1])t.tabla('marfil',side*w/4,.195,.025,w/2-.055,.052,.106,.004)
 if(detail){
  t.tabla('marfil',0,0,.082,.031,h-.057,.018,.003,[],'y',1.10)
  for(const side of [-1,1])t.tabla('marfil',side*w/4,.195,.082,w/2-.029,.024,.018,.003)
 }
 const glass=new T.MeshPhongMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
  color:0xb5d0da,opacity:.1,shininess:23,specular:0x607b91})
 glass.customProgramCacheKey=()=>detail?'vidrio-frio':'vidrio-claro'
 glass.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 panel;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npanel=uv;')
  s.fragmentShader='varying vec2 panel;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 border=min(panel,1.-panel)*vec2(2.44,1.47);
   float d=min(min(border.x,border.y),min(abs(panel.x-.5)*2.44,abs(panel.y-.63265)*1.47));
   float rim=1.-smoothstep(.01,.1,d+.008*sin(panel.x*143.+panel.y*17.));
   float angle=abs(dot(normalize(vViewPosition),normalize(vNormal)));
   diffuseColor.a=.068+.32*pow(1.-angle,2.)+rim*${detail?'.20':'.04'};
   diffuseColor.rgb+=vec3(.14,.18,.21)*rim;`)
 }
 const pane=new T.Mesh(new T.PlaneGeometry(w,h),glass)
 pane.position.z=.019
 g.add(pane)
}
export function altillo(t,g,detail){
 const w=.74,h=.69
 g.position.set(0,atticY,0)
 marco(t.tabla,w,h,.25,.052,detail)
 repisa(t,w,h,detail,.175)
 t.tabla('marfil',0,0,.103,.05,h-.05,.072,.005,[],'y')
 t.tabla('marfil',0,0,.103,w-.05,.05,.068,.004)
 const light=new T.MeshBasicMaterial({side:T.DoubleSide})
 light.customProgramCacheKey=()=>detail?'resplandor-tibio':'resplandor-claro'
 light.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 panel;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npanel=uv;')
  s.fragmentShader='varying vec2 panel;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   vec2 d=abs(fract(panel*2.)-.5);
   float edge=smoothstep(.26,.53,max(d.x,d.y));
   float k=length((panel-vec2(.42,.38))*vec2(.94,.83));
   vec3 hue=mix(vec3(1.,.79,.4),vec3(.57,.245,.085),smoothstep(.11,.71,k));
   diffuseColor.rgb=mix(vec3(.995,.73,.35),hue,${detail?'1.':'.48'})*(1.-.34*edge);
   diffuseColor.rgb+=vec3(.065,.085,.12)*smoothstep(.73,.94,panel.y);`)
 }
 const back=new T.Mesh(new T.PlaneGeometry(w,h),light)
 back.position.z=.011
 g.add(back)
 if(detail){
  for(let i=-1;i<=1;i++)t.tabla('estructura',i*.102,h/2+.069,.224,.032,.032,.013,.002,[0,0,Math.PI/4])
 }
}
