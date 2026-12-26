import * as T from 'three'

// Pigmento sRGB, contraste de fibra, desgaste, decoloración, humedad y nudos.

const functions=`
varying vec4 vPlank;
varying vec3 vHouse;
uniform vec4 surface;
uniform float knots;
float dice(vec2 v){
 vec3 a=fract(vec3(v.xyx)*vec3(.1031,.1030,.0973));
 a+=dot(a,a.yzx+33.33);
 return fract((a.x+a.y)*a.z);
}
float mottling(vec2 p){
 vec2 k=floor(p),t=fract(p);
 t=t*t*(3.-2.*t);
 return mix(mix(dice(k),dice(k+vec2(1,0)),t.x),
            mix(dice(k+vec2(0,1)),dice(k+vec2(1,1)),t.x),t.y);
}
`
const grain=`
 // El eje X local sigue la veta incluso al girar el muro.
 float seed=vPlank.w;
 vec2 p=vPlank.xy;
 float edge=1.-smoothstep(.001,.014,vPlank.z);
 float wallY=vHouse.y;
 float along=abs(vHouse.x)>4.10 && vHouse.z> -8.1 ? vHouse.z:vHouse.x;
 float weather=mottling(vec2(along*.67,wallY*1.1)+3.1);
 float shade=1.-smoothstep(.04,.58+.22*weather,wallY);
 float sheltered=1.-smoothstep(.0,.30,abs(wallY-3.46));
 float porch=smoothstep(.87,1.22,vHouse.x)*step(-.15,vHouse.z)
             *(1.-smoothstep(0.,.52,abs(wallY-3.12)));
 // Nudo elíptico de tamaño y posición variables. La fibra se desvía alrededor.
 float station=p.x*.63+seed*23.;
 vec2 cell=vec2(floor(station),seed*87.);
 float h=dice(cell);
 vec2 delta=vec2((fract(station)-(.24+.51*dice(cell+11.)))/.63,
                  p.y-.117*(dice(cell+7.)-.5));
 delta.y+=delta.x*(h-.5)*.17;
 float ring=length(delta/vec2(.041,.018))*(.78+.65*dice(cell+2.));
 float detail=1.-smoothstep(.002,.017,max(length(dFdx(p)),length(dFdy(p))));
 float rough=mottling(p*vec2(31.,91.)+seed*177.);
 ring*=.91+.19*rough+.06*sin(100.*delta.x+seed*17.);
 float knot=knots*smoothstep(.24,.55,h)*detail;
 vec2 uv=p*vec2(.66+seed*.18,1.32)+vec2(seed*9.,seed*17.);
 uv.y+=knot*delta.y*1.54*exp(-ring*ring*.24)+.006*sin(p.x*4.+seed*40.);
 float a=texture2D(map,uv).g;
 float b=texture2D(map,uv*vec2(-.63,1.73)+seed*6.7).g;
 float fine=texture2D(map,uv*vec2(1.9,3.1)).g;
 float wash=mottling(p*vec2(1.83,14.)+seed*127.);
 float stripe=clamp(3.7*(a-.137)+1.83*(b-.137)+1.54*(fine-.137),-.48,.65);
 float fibre=1.+surface.x*stripe;
 float heart=1.-smoothstep(.21,.83,ring);
 float rim=exp(-58.*pow(abs(ring-1.05),2.));
 float line=abs(delta.y+.0017*(rough-.5)+.0012*sin(delta.x*87.+h*22.));
 float width=max(fwidth(delta.y),.0006);
 float splitLine=(1.-smoothstep(.0003,.0008+width,line))*
    (1.-smoothstep(.018,.063+.11*h,abs(delta.x)))*min(1.,.0017/width);
 fibre*=1.-knot*(.52*heart+.26*rim+.32*splitLine);
 // Mate, marcas largas y pequeñas pérdidas de pintura en el labio expuesto.
 float fade=surface.z*(.28*weather+.23*wash+.18*seed)*(1.-.52*sheltered);
 vec3 tint=mix(diffuseColor.rgb,vec3(.34,.36,.325),fade);
 float scuff=.46*wash+.31*weather+.48*stripe+.21*edge+.22*heart*knot;
 // El desgaste se concentra en los resaltes, en manchas discontinuas.
 float chips=mottling(p*vec2(8.,53.)+seed*83.);
 float peel=(.52*chips+.36*rough+.34*wash+.28*edge+.31*stripe);
 float broken=smoothstep(.865,1.01,peel)*detail;
 float bare=max(smoothstep(.58,.84,scuff),broken*.82)*surface.y;
 vec3 pine=vec3(.304,.190,.102)*(.86+.29*wash);
 tint=mix(tint,pine,bare);
 tint*=fibre*(.91+.14*seed+.099*wash);
 tint*=1.+edge*(.065+.12*surface.y*wash);
 tint*=1.-surface.w*shade*(.6+.58*weather);
 diffuseColor.rgb=tint*(1.-.39*porch)*(1.-.22*sheltered);
`

// Textura 2 envejecida y verde 1. Compartir el shader en los cuatro muros.
export function pinturaAbeto(scene){
 const uniforms={surface:{value:new T.Vector4(1.03,.74,.47,.32)},knots:{value:.81}}
 scene.traverse(mesh=>{
  if(mesh.userData.tipo!=='pintura')return
  const next=mesh.material
  next.color.setHex(0x507561)
  next.customProgramCacheKey=()=>'invierno-madera-02'
  next.onBeforeCompile=s=>{
   Object.assign(s.uniforms,uniforms)
   s.vertexShader='attribute vec4 plank; varying vec4 vPlank; varying vec3 vHouse;\n'+
     s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPlank=plank;vHouse=position;')
   s.fragmentShader=functions+s.fragmentShader.replace('#include <map_fragment>',grain)
  }
 })
}
