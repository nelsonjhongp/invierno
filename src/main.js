import {tr} from './idioma.js'
import {ajustes,menuPausa} from './ui/pausa.js'
import {prepararPistas} from './audio/carga.js'
import {refugio} from './inicio/index.js'
import {crearPenumbra} from './visual/penumbra.js'
import {crearAmbiente} from './visual/matices.js'
import {visibility} from './world/visibility.js'
import {createRenderer,resizeRenderer} from './core/renderer.js'
import {graphics} from './config/settings.js'
import {path,lake,ground} from './world/terrain.js'
import {lightWorld} from './world/lighting.js'
import {snowfall} from './world/snow.js'
import {createMovement} from './player/movement.js'
import {porch} from './casa/porche.js'
import {woodshed} from './casa/lenero.js'
import {winterGarden} from './casa/jardin.js'
import {readingCorner} from './objetos/rincon.js'
import {interactions} from './interactions/manager.js'
import {createSound} from './audio/engine.js'
import {greetings} from './personajes/animaciones.js'
import {steam} from './visual/vapor.js'
import {llama} from './visual/hogar.js'
import {interior} from './objetos/interior.js'
import {decorar} from './objetos/index.js'
import {nievePerimetral} from './casa/nieve.js'
import {installTrail,installFirs,firWidth} from './visual/arboleda.js'
import {loadCharacters} from './personajes/modelos.js'
import {placeRocks} from './visual/rocas.js'
import {createCabin,cabinFloor} from './casa/index.js'
import {createEntrance} from './interactions/door.js'
import {createTrail,woodMap} from './visual/trail.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const {scene,cam,renderer}=createRenderer()
const V=T.Vector3,pi=Math.PI,tau=2*pi,{sin,cos,abs,min,max}=Math
const settings=ajustes()
let redraw=true
const resize=()=>{resizeRenderer(renderer,cam,settings.scale/100);redraw=true}
resize()
window.onresize=resize
let seed=8723
const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),range=(a,b)=>a+rnd()*(b-a),clamp=(x,a=0,b=1)=>min(b,max(a,x)),smooth=x=>(x=clamp(x),x*x*(3-2*x)),pick=a=>a[Math.floor(rnd()*a.length)]
const {sky,ambient,sun}=lightWorld(scene)
function tex(type){
let c=document.createElement('canvas');c.width=c.height=256;let g=c.getContext('2d'),d=g.createImageData(256,256)
for(let y=0;y<256;y++)for(let x=0;x<256;x++){
let i=(x+y*256)*4,u=y+3*sin(x*.025+y*.04)+sin(x*.06),v=218+range(-22,22)+8*sin(x*.11+sin(y*.12))*cos(y*.06)
if(type=='wood')v+=14*sin(u*1.7)+12*sin(u*.35)-43*Math.pow(abs(sin(.27*u)),18)
if(type=='cloth')v+=12*((x+y)%2)-10
if(type=='stone')v+=20*sin(.09*x+sin(y*.08))*cos(y*.06)+range(-20,15)
if(type=='fur')v+=19*sin(x*2+sin(y*.24))-120*(sin(x*.36+sin(y*.22))*cos(y*.22)>.68)
d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}
g.putImageData(d,0,0);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t}
let maps={},mats={},batches=new Map,obstacles=[]
function mat(color,type='cloth'){if(color.isMaterial)return color;return mats[color+type]??=type=='lit'?new T.MeshBasicMaterial({color}):new T.MeshLambertMaterial({color,map:maps[type]??=tex(type)})}
const cube=new T.BoxGeometry,ball=new T.SphereGeometry(1,16,12),rock=new T.DodecahedronGeometry(1,0),round=new RoundedBoxGeometry(1,1,1,2,.095),cyl=new T.CylinderGeometry(1,1,1,12),cone=new T.ConeGeometry(1,1,12)
function obj(geo,m,x,y,z,w,h,d,rx=0,ry=0,rz=0,parent){
let a=new T.Mesh(geo,mat(m));a.position.set(x,y,z);a.scale.set(w,h,d);a.rotation.set(rx,ry,rz);if(parent)parent.add(a);else{let key=geo.uuid+a.material.uuid;if(!batches.has(key))batches.set(key,[]);batches.get(key).push(a)}return a}
const box=(...a)=>obj(cube,...a),orb=(...a)=>obj(ball,...a),wood=c=>mat(c,'wood'),lit=c=>mat(c,'lit')
function rod(m,x,y,z,X,Y,Z,r,parent){let v=new V(X-x,Y-y,Z-z),a=obj(cyl,m,(x+X)/2,(y+Y)/2,(z+Z)/2,r,v.length(),r,0,0,0,parent);a.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize());return a}
function wall(x,z,w,d){obstacles.push([x-w/2,z-d/2,x+w/2,z+d/2])}
function lamp(x,y,z,col,power,r){let l=new T.PointLight(col,power,r,1.6);l.position.set(x,y,z);scene.add(l);return l}
let canvas=document.createElement('canvas');canvas.width=canvas.height=128;let ctx=canvas.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64);['#fff','#ffffff60','#ffffff22','#ffffff08','#ffffff00'].forEach((v,i)=>grad.addColorStop(i/4,v));ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);let radial=new T.CanvasTexture(canvas)
function glow(x,y,z,s,opacity=.42,color=0xffae50){let a=new T.Sprite(new T.SpriteMaterial({map:radial,blending:T.AdditiveBlending,depthWrite:false,color,opacity}));a.position.set(x,y,z);a.scale.setScalar(s);scene.add(a);return a}
let shade=new T.MeshBasicMaterial({map:radial,color:0x151319,transparent:true,opacity:.73,depthWrite:false}),plane=new T.PlaneGeometry
function ao(x,y,z,w,d){obj(plane,shade,x,y+.009,z,w,d,1,-pi/2)}
obj(new T.CylinderGeometry(1,1,.022,42),new T.MeshPhongMaterial({color:0x758fa5,map:tex('stone'),shininess:40}),-9.7,.015,17,4.64,1,5.25)
let smoke=Array.from({length:13},()=>{let a=new T.Sprite(new T.SpriteMaterial({color:0xcdd1d9,transparent:true,depthWrite:false,map:radial}));scene.add(a);return a})
let land=new T.PlaneGeometry(94,100,235,250);land.rotateX(-pi/2);land.translate(0,0,10)
let pos=land.attributes.position,colors=[]
for(let i=0;i<pos.count;i++){let x=pos.getX(i),z=pos.getZ(i),p=abs(x-path(z)),t=smooth((p-.79+range(-.25,.25))/.74)*smooth((z-1)/2);pos.setY(i,ground(x,z)-.012+range(-.011,.011));let col=new T.Color(0xb5b8bf).lerp(new T.Color(0xe8efff),z<1?1:t).multiplyScalar(range(.86,1.05));colors.push(...col.toArray())}
land.setAttribute('color',new T.Float32BufferAttribute(colors,3));land.computeVertexNormals();land.attributes.uv.array.forEach((v,i,a)=>a[i]*=38)
const terrain=new T.Mesh(land,new T.MeshLambertMaterial({map:tex('snow'),vertexColors:true}));scene.add(terrain)
const snow=0xeff5ff,bark=wood(0x43362e),pine=0x253f38
// Irregular tiers of drooping evergreen boughs, with separate snow caps
function spruce(winter){
let pts=[],cs=[]
function tri(a,b,c,color,k){pts.push(...a,...b,...c);let v=new T.Color(color).multiplyScalar(k).toArray();cs.push(...v,...v,...v)}
for(let j=0;j<15;j++){let y=.145+j*.056+.021*sin(j*4),r=(1-y)*.32*range(.8,1.1)
for(let i=0;i<11;i++){
let a=(i/11+j*.372+rnd()*.04)*tau,l=r*range(.49,1.19),k=range(.6,1.18)
function p(t,h,f){return [sin(a+t)*l*f,y+h*l,cos(a+t)*l*f]}
for(let cap of winter?[0,1]:[0]){let col=cap?0xcddbea:pine,o=cap?.082:0,A=p(0,.36+o,0),B=p(-.31,-.28+o,.65),C=p(.31,-.28+o,.65),D=p(0,-.47+o,cap?.86:1),E=p(0,-.035+o,.61)
tri(A,B,E,col,k);tri(E,B,D,col,k);tri(A,E,C,col,k*.88);tri(E,D,C,col,k*.88)
if(!cap)for(let s of [-1,1])for(let h=0;h<2;h++)tri(p(s*.1,-.05,.43+.09*h),p(s*.43,-.38-h*.05,.58+.12*h),p(0,-.25,.8),col,k*.72)
}}}
let geo=new T.BufferGeometry;geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setAttribute('color',new T.Float32BufferAttribute(cs,3));geo.computeVertexNormals();return geo}
let firs=[spruce(true),spruce(true),spruce(true)],leaves=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
for(let i=0;i<365;i++){let x=range(-36,36),z=range(-27,49),h=range(5,15),y=ground(x,z)
if(abs(x-path(z))<3.8||abs(x)<6&&z<6&&z>-11||x<-5&&x>-14&&abs(z-17)<6)continue
obj(cyl,bark,x,y+h*.34-.5,z,h*.014,h*.72+1,h*.014);const width=firWidth(x,z,h);obj(pick(firs),leaves,x,y-.45,z,width,h,width,0,rnd()*tau);ao(x,y,z,4,4);wall(x,z,.39,.39)}
// Rocas integradas
const stones=[],stems=[]
for(let i=0;i<2200;i++){
 const z=range(2,32),x=path(z)+pick([-1,1])*range(1.46,12),y=ground(x,z)
 if(lake(x,z)<1||Math.hypot(x-4.32,z-3.16)<.95)continue
 if(i%10===0){
   const r=range(.1,.56)
   mat(0x817977,'stone') // Mantiene la semilla de generación del terreno.
   stones.push({x,y,z,r})
 }else for(let j=0;j<3;j++)stems.push({x,y,z,color:pick([0x8c8067,0x655d50]),height:range(.18,.52),rx:range(-.55,.55),rz:range(-.7,.7)})
}
const rockField=placeRocks(scene,stones,maps.stone)
installTrail({scene,land,path,stems,stones,rockField,woodMap,cloth:mat(snow).map,wall})

// Cabin shell
const timber=wood(0x74472e),oak=wood(0xb07a4d),trim=wood(0xecdcc2)
const cabin=createCabin({scene,woodMap,box,wall,lamp,glow,wood,timber,oak,trim})
const {door}=cabin
const perimeter=nievePerimetral(scene,terrain)
const disc=decorar({scene,ground,radial,wall})
let fire=lamp(-1.32,.79,-6.72,0xff7829,6.3,5.45);glow(-1.32,.71,-6.55,2.76,.55,0xff7024)
lamp(0,2.57,-3.48,0xffc78c,6,6.4);lamp(2.8,1.92,-3.9,0xffb45b,3,3.6)
for(let j=0;j<2;j++){
let z=-5.12+j*2.27,m=0x4d5b47
ao(-2.97,.11,z,2.45,2.5);wall(-2.97,z,1.31,1.45)
obj(round,m,-3.06,.44,z,1.17,.58,1.44);obj(round,m,-3.57,.99,z,.33,1.38,1.44,0,0,.13)
for(let s of [-1,1])obj(round,m,-2.96,.66,z+s*.629,1.31,.74,.268)
obj(round,0x788167,-2.89,.734,z,.93,.19,.992)
}
const charactersReady=loadCharacters(scene,plane,shade)
ao(3.33,.99,-4.023,1,.86)
// Mantener el azar del bosque y de los copos independiente de la decoración.
seed=2820748981
// Needle clusters on irregular branch cards
function needles(){
let c=document.createElement('canvas');c.width=c.height=256;let g=c.getContext('2d')
function line(x,y,X,Y,w,col){g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
for(let j=0;j<18;j++){
let x=128+(j%2?1:-1)*(1-j/19)*114,y=65+j*10
line(128,j*10,x,y,4,'#283632')
for(let i=0;i<74;i++){let t=i/74,u=128*(1-t)+x*t,v=y-65*(1-t),s=i%2?-1:1;line(u,v,u+(x-128)*.23+s*range(1,17),v+range(6,27),2.6,pick(['#1b2c29','#394740','#263b36','#697873']))}}
return new T.CanvasTexture(c)}
let needleMap=needles();needleMap.colorSpace=T.SRGBColorSpace
let twig=new T.MeshLambertMaterial({map:needleMap,side:T.DoubleSide,alphaTest:.45})
for(let items of [...batches.values()])if(items[0].material===leaves)for(let tree of items){
let {x,y,z}=tree.position;if(abs(x)>16||z>32||z< -13)continue
for(let i=0;i<111;i++){let k=.16+i*.0067,h=tree.scale.y,r=(1-k)*tree.scale.x*.29,a=i*2.41+range(-.17,.17)
obj(plane,twig,x+r*.72*sin(a),y+k*h-r*.29,z+r*.72*cos(a),r*.72,r*.82,1,-.79,a,range(-.38,.38)).rotation.order='YXZ'}}
seed=984559265
const fireMat=llama()
obj(plane,fireMat,-1.32,.86,-6.83,1.57,1.06,1,0,0,0,scene)


const construirInterior=interior(scene,timber,round)
function batch(items){
 if(construirInterior(items))return
 let a=items[0],mesh=new T.InstancedMesh(a.geometry,a.material,items.length);items.forEach((o,i)=>{o.updateMatrix();mesh.setMatrixAt(i,o.matrix)});scene.add(mesh)}
for(const items of batches.values())batch(items)
batches.clear()

const snowMat=snowfall(scene,range)
const boughs=installFirs(scene,firs)
porch(scene,door)
woodshed(scene,wall)
winterGarden(scene,wall,perimeter)
const trail=createTrail({perimeter,rockField,scene,ambient,sun,terrain})
let ctxA,sound
const optimize=visibility(scene,terrain,perimeter.patch,boughs)
const entrance=createEntrance(door,name=>sound?.play(name,name==='open' ? .84 : .52))
const friends=greetings(charactersReady)
const corner=readingCorner(scene,wall)
const actions=interactions({corner,scene,cam,disc,entrance,friends,readKey})
const actualizarAmbiente=crearAmbiente({scene,terrain,perimeter,boughs,twig,bark,ambient,sun})
const vapor=steam(scene.getObjectByName('Taza'))
const pistas=prepararPistas(tracks)
// La portada no crea fuentes ni adelanta el reloj del vinilo.
try{
  ctxA=new AudioContext()
  ctxA.suspend().catch(()=>{})
}catch{ /* Algunos navegadores exigen un gesto incluso para crear el contexto. */ }
function initSound(){
  ctxA??=new AudioContext()
  sound=createSound(ctxA,pistas)
}
let key={},running=false,started=false,time=0,yaw=0,pitch=0,button=document.querySelector('button'),drag=false,locked=false
let videoPausado,scale=settings.scale
function applySettings(){
 sound?.setVolume(settings.volume/100)
 if(scale!==settings.scale){scale=settings.scale;resize()}
}
const menu=menuPausa(settings,resume,applySettings)
function pause(){
 if(!running)return
 running=false
 recapture.hidden=true
 key={}
 drag=false
 videoPausado=document.querySelector('.overlay video')
 if(videoPausado?.paused)videoPausado=null
 videoPausado?.pause()
 ctxA?.suspend()
 if(document.pointerLockElement)document.exitPointerLock()
 menu.open()
}
const recapture=document.createElement('button')
recapture.className='recapture'
recapture.hidden=true
recapture.textContent=tr('Haz clic para recuperar el ratón')
recapture.style.cssText='inset:auto 50% 12% auto;transform:translateX(50%);padding:12px 20px;background:#151e30df;color:#fff6e5;border:1px solid #eed6ac;border-radius:6px;z-index:5'
document.body.append(recapture)
function capturar(){
 if(!running||actions.panel||document.pointerLockElement||!document.body.requestPointerLock)return
 function fallo(){if(running&&!actions.panel&&!document.pointerLockElement)recapture.hidden=false}
 let solicitud
 try{solicitud=document.body.requestPointerLock()}catch{fallo();return}
 solicitud?.catch(fallo)
}
recapture.onclick=capturar
function resume(){
 if(!started||running)return
 menu.close()
 previous=performance.now()
 running=true
 ctxA.resume()
 videoPausado?.play().catch(()=>{})
 if(!actions.panel)capturar()
}
button.onclick=()=>{
 if(!intro.comenzar())return
 initSound()
 started=true
 button.hidden=true
 applySettings()
 resume()
}
document.onpointerlockchange=()=>{
 const perdido=locked&&!document.pointerLockElement
 locked=!!document.pointerLockElement
 recapture.hidden=true
 if(!perdido||!running)return
 if(actions.loading)actions.keys('Escape',sound,ctxA)
 else if(!actions.mode)pause()
}
function readKey(code){
 if(!running)return
 actions.keys(code,sound,ctxA)
 if((!actions.mode||actions.mode==='placing')&&!locked)capturar()
}
onkeydown=e=>{
 if(menu.visible)return menu.key(e)
 if(e.repeat||!running)return
 if(e.code==='KeyP'){pause();return}
 if(e.code==='Escape'&&!recapture.hidden){pause();return}
 if(running&&time>=9&&(actions.mode||['KeyE','KeyR'].includes(e.code))){
   const before=actions.mode
   if(['tapa','sobre'].includes(actions.panel)&&['Space','Enter'].includes(e.code))e.preventDefault()
   actions.keys(e.code,sound,ctxA)
   if(actions.mode){
     key={}
     if(!locked&&before==='albums'&&actions.mode==='placing')capturar()
   }else if(before&&!locked)capturar()
   return
 }
 key[e.code]=true
 if(e.code==='Escape'){e.preventDefault();pause()}
 if(running&&time<9&&(e.code==='Space'||e.code==='KeyW'))time=9
}
onkeyup=e=>key[e.code]=false
onblur=pause
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
onmousedown=e=>{
 if(e.target===recapture)return
 if(!running)return
 drag=true
 if(!locked&&!actions.panel)capturar()
}
onmouseup=()=>drag=false
onwheel=e=>{
 if(!running||!['albums','book'].includes(actions.panel)||!e.deltaY)return
 if(performance.now()-lastWheel<145)return
 lastWheel=performance.now()
 actions.keys(e.deltaY>0?'KeyD':'KeyA',sound,ctxA)
}
let lastWheel=-Infinity
onmousemove=e=>{
 const speed=settings.sensitivity/100
 if(running&&actions.mode==='seat'&&(locked||drag))actions.lookAround(e.movementX*speed,e.movementY*speed)
 if(running&&time>=9&&!actions.mode&&(locked||drag)){yaw-=e.movementX*.002*speed;pitch=clamp(pitch-e.movementY*.002*speed,-1.45,1.44)}}
const player=new V(path(24),1.59,24);yaw=.185;pitch=-.047
const move=createMovement(player,cam,entrance,obstacles)
function walk(dt){
  move(dt,key,yaw,pitch,sound)
}
const penumbra=crearPenumbra({scene,cam,renderer,sky,sun,ambient,fire,charactersReady})
const intro=refugio({scene,cam,renderer,penumbra,button,player,path,sky,snowMat,radial})
let previous=performance.now(),clock=0
function update(now){let dt=min(.09,(now-previous)/1000);previous=now
if(menu.visible){
 if(!redraw){requestAnimationFrame(update);return}
 dt=0
}
redraw=false
if(running)time+=dt;if(running||!started)clock+=dt
if(!intro.update(started,time,clock)&&running&&!actions.mode)walk(dt)


let {x,z}=cam.position,inside=smooth((.9-z)/1.95)*smooth((4.52-abs(x))/.97)*smooth((z+8.56)/1.1)
trail.update(inside);snowMat.uniforms.pixelScale.value=renderer.getPixelRatio()/min(graphics.pixelRatio,graphics.width/innerWidth);cabin.update(cam)
cam.updateMatrixWorld()
const playing=running&&time>=9
actions.update(dt,playing,sound,ctxA,yaw)
actualizarAmbiente(clock)
vapor(clock)
smoke.forEach((a,i)=>{let u=(clock*.132+i/13)%1;a.position.set(-1.34+u*u*3,cabin.smokeY+u*3.8,-6.9);a.scale.setScalar(.83+u*2.45);a.material.opacity=.43*(1-u)})
sky.position.copy(cam.position);snowMat.uniforms.time.value=clock
fireMat.uniforms.t.value=clock;fire.intensity=.70*(8+actions.boost*3+sin(clock*13)*.49+sin(clock*7)*.75)
penumbra.actualizar(inside)
if(running)sound.mix(cam.position,cam.rotation.y,inside,door.rotation.y,!!(friends.active?.voice||friends.active?.reaction),actions.boost)
intro.antes();penumbra.dibujar();intro.despues(started,time);requestAnimationFrame(update)}
requestAnimationFrame(update)
