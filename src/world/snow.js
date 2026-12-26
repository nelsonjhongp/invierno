import * as T from 'three'

// La integral de la velocidad mantiene la deriva continua al cambiar la ráfaga.
// x es el recorrido en metros, y es la intensidad, negativa con el ensayo apagado.
export function ventisca(snowMat,clock,enabled){
  const wind=snowMat.uniforms.wind.value
  if(!enabled){
    wind.set(0,-1)
    return 0
  }
  const a=.79*clock, b=1.23*clock
  const gust=.5+.33*Math.sin(a)+.17*Math.sin(b)
  const distance=1.54*clock+.84*(1-Math.cos(a))/.79+.43*(1-Math.cos(b))/1.23
  wind.set(distance,gust)
  return .2+2*gust
}

const vertexShader=`
uniform bool winter;
uniform float time,pixelScale;
uniform vec2 wind;
varying float alpha;
varying vec2 streak;
void main(){
  vec3 p=position;
  float fall=.53+.18*cos(position.x*12.);
  p.y=mod(p.y-time*fall,16.);
  p.x+=sin(time*.7+p.z)*.55;
  p.z+=sin(p.x+time*.55)*.41;

  float size=1., opacity=1.;
  streak=vec2(0.);
  if(wind.y>=0.){
    float seed=fract(position.y*17.3+position.z*6.1);
    float speed=.73+.54*seed;
    // Una fracción de la nieve se arremolina baja sobre el sendero.
    if(seed<.12){
      float wave=sin(time*1.65+position.z*2.+position.x);
      p.y=.18+seed*5.+.21*wave+.19*wind.y;
      speed=1.35;
      opacity=.8*wind.y;
    }
    p.x=mod(p.x+wind.x*speed+20.,40.)-20.;
    size=(.84+.42*seed)*(1.+.52*wind.y);
    opacity*=smoothstep(0.,.65,20.-abs(p.x))*(1.-smoothstep(15.,16.,p.y));
    // Atenuar el rastro si el viento apunta hacia la cámara.
    vec2 motion=(modelViewMatrix*vec4(speed*(.27+2.54*wind.y),-fall,0.,0.)).xy;
    streak=motion*.38*wind.y;
    size*=1.+length(streak);
  }

  vec4 q=modelViewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*q;
  gl_PointSize=clamp(16./-q.z,1.,8.)*pixelScale*size;
  alpha=smoothstep(0.,.5,p.y)*.8*(1.-smoothstep(11.,26.,-q.z))*opacity;
  if(winter){
    float d=length(q.xyz);
    gl_PointSize*=1.+.43*(1.-smoothstep(1.,7.,d));
    alpha*=.84*(1.-smoothstep(8.,20.,d));
  }
  // Evaluar los refugios en la posición final, después del viento.
  if(abs(p.x)<4.72&&p.z<.75&&p.z>-8.72)alpha=0.;
  if(abs(p.x-2.55)<1.62&&p.z>0.&&p.z<2.22&&p.y<3.13-.23*p.z)alpha=0.;
}`

const fragmentShader=`
varying float alpha;
varying vec2 streak;
void main(){
  vec2 uv=gl_PointCoord-.5;
  float blur=length(streak);
  if(blur>.001){
    vec2 direction=vec2(streak.x,-streak.y)/blur;
    uv+=blur*(uv-dot(uv,direction)*direction);
  }
  gl_FragColor=vec4(.94,.96,1.,alpha*(1.-smoothstep(.17,.49,length(uv))));
}`

export function snowfall(scene,range){
  const flakes=new Float32Array(6600*3)
  for(let i=0;i<flakes.length;i+=3){
    flakes[i]=range(-20,20)
    flakes[i+1]=range(0,16)
    flakes[i+2]=range(-16,35)
  }
  const dust=new T.BufferGeometry()
  dust.setAttribute('position',new T.BufferAttribute(flakes,3))
  const snowMat=new T.ShaderMaterial({
    uniforms:{
      winter:{value:false},time:{value:0},pixelScale:{value:1},
      wind:{value:new T.Vector2(0,-1)}
    },
    transparent:true,depthWrite:false,vertexShader,fragmentShader
  })
  scene.add(new T.Points(dust,snowMat))
  return snowMat
}
