import * as T from 'three'
export function lightWorld(scene){
scene.fog=new T.FogExp2(0x9faec3,.041);scene.background=scene.fog.color
let sky=new T.Mesh(new T.SphereGeometry(88,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p;void main(){float h=normalize(p).y;gl_FragColor=vec4(mix(vec3(.41,.48,.57),vec3(.055,.10,.19),smoothstep(.0,.65,h)),1.);
#include <colorspace_fragment>
}`}));scene.add(sky)
const ambient=new T.HemisphereLight(0xd5e5ff,0x908799,1.38),sun=new T.DirectionalLight(0xffebcd,1.05);sun.position.set(-7,10,4);scene.add(ambient,sun)
return {sky,ambient,sun}
}
