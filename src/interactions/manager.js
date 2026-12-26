import {tr,traducir} from '../idioma.js'
import {album as crearAlbum} from '../ui/abeto/album.js'
import {respuestas} from './respuestas.js'
import textsBase from '../../content/messages.json'
const texts=traducir('messages',textsBase)
import charactersBase from '../../content/characters.json'
const characters=traducir('characters',charactersBase)
import * as T from 'three'
import {interfaceLayer} from '../ui/lectura.js'
import {rod,mat,oak} from '../objetos/kit.js'

const V=T.Vector3
const ease=t=>T.MathUtils.smoothstep(t,0,1)
export function interactions({corner,scene,cam,disc,entrance,friends,readKey}){
 const ui=interfaceLayer(readKey,false,()=>'hojas')
 const lectura=crearAlbum({scene,cam,web:ui,finish:reset})
 const get=name=>scene.getObjectByName(name)
 const cup=get('Taza')
 const tree=get('Adornos'),arm=get('Brazo')
 const bulbs=new Set(),halos=new Set()
 let lamp
 tree.traverse(o=>{
   if(o.isSprite)halos.add(o.material)
   if(o.isLight)lamp=o
   if(o.material?.isMeshBasicMaterial)bulbs.add(o.material)
 })
 const fullPower=lamp.intensity,lit=new T.Color(0xffe9a3)
 let glow=1,speed=1
 const feedback=respuestas(get('Cabeza del señor de nieve'))
 let lights=true,boost=0,mode='',target,elapsed=0,clock=0
 let origin,rotation,album,placed=false,saved,view,returning=false
 let automatic=0,lastSong='',liftUntil=0
 const wood=rod(scene,mat(0x70432d,oak),[-.29,0,0],[.29,0,0],.083)
 wood.visible=false
 const aim=new V()
 function lookAround(dx,dy){
   if(mode!=='seat'||returning)return
   view.angles.y-=dx*.002
   view.angles.x=T.MathUtils.clamp(view.angles.x-dy*.002,-1.38,1.38)
   view.q.setFromEuler(view.angles)
 }
 function begin(value,obj,sound){
   mode=value
   target=null
   elapsed=0
   origin=cam.position.clone()
   rotation=cam.quaternion.clone()
   if(obj){
     saved={obj,p:obj.position.clone(),q:obj.quaternion.clone()}
     obj.children.forEach(o=>{if(o.userData.contact)o.visible=false})
   }
   if(value==='seat'||value==='window'){elapsedBack=0;startBack=0}
   if(value==='book'||value==='gift')lectura.iniciar(value,sound)
   if(value==='albums')ui.open('albums',sound)
 }
 function reset(){
   disc.userData.fundas?.(ui.count)
   if(saved){
     saved.obj.children.forEach(o=>{if(o.userData.contact)o.visible=true})
     saved.obj.position.copy(saved.p)
     saved.obj.quaternion.copy(saved.q)
     saved=null
   }
   cam.position.copy(origin)
   cam.quaternion.copy(rotation)
   cam.updateMatrixWorld()
   ui.open('')
   mode=''
   returning=false
   target=null
 }
 function keys(code,sound,ctx){
   if(mode){
     if(mode==='book'||mode==='gift')return lectura.input(code)
     if(mode==='placing')return
     if(ui.mode){
       ui.input(code,sound,selection=>{
         disc.userData.fundas?.(ui.count)
         album=selection
         disc.userData.portada?.(album.image)
         placed=false
         sound.pauseRecord()
         sound.vinyl.slide()
         begin('placing')
       })
       if(!ui.mode)reset()
     }else if(['Escape','KeyE','KeyQ'].includes(code)){
       if(mode==='seat'||mode==='window'){
         if(code!=='KeyE'||elapsed>=.4)returning=true
       }else if(code!=='KeyE'){
         if(mode==='log')wood.visible=false
         reset()
       }
     }
     return
   }
   if(code==='KeyE'&&target?.run){
     target.run()
     target=null
   }else if(code==='KeyR'&&target?.next){
     sound.resumeRecord(target.next,true)
     target=null
   }else if(code==='KeyR'&&target?.actor&&!friends.active){
     friends.start(target.actor,sound,ctx,true)
     feedback.decir(target.actor.clip,characters[target.actor.clip].pet,1.4)
     target=null
   }
 }
 function lift(distance,height,u,tilt=0){
   const {obj,p,q}=saved
   const pos=new V(0,height,-distance).applyQuaternion(rotation).add(origin)
   obj.position.lerpVectors(p,obj.parent.worldToLocal(pos),u)
   const end=rotation.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(tilt,0,0)))
   obj.quaternion.slerpQuaternions(q,end,u)
 }
 function animate(dt,sound){
   elapsed+=dt
   const t=elapsed,u=ease(t/.72)
   ui.show('')
   if(mode==='coffee'){
     const up=u*(1-ease((t-1.65)/.75))
     const sip=ease((t-.7)/.46)*(1-ease((t-1.4)/.36))
     // Levantar la mirada y girar el borde hacia la boca, con el asa a la derecha.
     const level=new T.Euler().setFromQuaternion(rotation,'YXZ')
     level.x=-.09
     const upright=new T.Quaternion().setFromEuler(level)
     cam.quaternion.slerpQuaternions(rotation,upright,up)
     const tilt=.48*sip
     const rim=new V(0,.109,.05).applyAxisAngle(new V(1,0,0),tilt)
     const base=new V(0,-.032-.019*sip,-.17+.082*sip).sub(rim).applyQuaternion(upright).add(origin)
     cup.position.lerpVectors(saved.p,cup.parent.worldToLocal(base),up)
     cup.quaternion.slerpQuaternions(saved.q,upright.multiply(new T.Quaternion().setFromAxisAngle(new V(1,0,0),tilt)),up)
     if(t>2.4){reset();feedback.beber()}
   }else if(mode==='seat'||mode==='window'){
     const w=returning?ease((elapsedBack+=dt)/.8):ease(t/.85)
     const amount=returning?startBack*(1-w):w
     cam.position.lerpVectors(origin,view.eye,amount)
     cam.quaternion.slerpQuaternions(rotation,view.q,amount)
     if(!returning&&t>=.4)ui.show(mode==='seat'?tr('[E] Levantarse'):tr('[E] Volver'))
     if(!returning){startBack=w;elapsedBack=0}
     if(returning&&w>=1)reset()
   }else if(mode==='log'){
     wood.visible=true
     wood.position.lerpVectors(new V(.22,-.27,-.62).applyQuaternion(rotation).add(origin),new V(-1.3,.51,-6.61),u)
     wood.rotation.y=.32*u
     if(u===1){boost=1;wood.visible=false;reset();feedback.decir('fuego',texts.fire)}
   }else if(mode==='book'||mode==='gift'){
     lectura.update(dt)
   }else if(mode==='placing'){
     if(t>.84&&ui.mode)ui.open('')
     const focus=ease(t/.76)*(1-ease((t-2.35)/.65))
     const eye=new V(2.58,1.65,-2.94)
     cam.position.lerpVectors(origin,eye,focus)
     cam.quaternion.slerpQuaternions(rotation,look(eye,new V(3.31,1.12,-2.94)),focus)
     disc.position.y=1.134+.35*(1-ease((t-.85)/.92))
     disc.position.x=.47*(1-ease((t-.85)/.92))
     disc.rotation.z=.65*(1-ease((t-.85)/.92))
     if(t>2.05&&!placed){placed=true;sound.resumeRecord(album.id,true,album.order)}
     if(t>3)reset()
   }
 }
 let startBack=0,elapsedBack=0
 function look(eye,at){
   return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(eye,at,cam.up))
 }
 function rest(kind,eye,at){
   const q=look(eye,at)
   view={eye,q,angles:new T.Euler().setFromQuaternion(q,'YXZ')}
   begin(kind)
 }
 function update(dt,playing,sound,ctx,yaw){
   if(playing){clock+=dt;feedback.actualizar(dt)}
   corner.lamp.update(playing?dt:0)
   friends.update(cam,ctx,cam.rotation.y)
   const doorAction=entrance.update(dt,cam,playing&&!mode)
   target=null
   if(!playing){ui.show('');return}
   boost=Math.max(0,boost-dt/38)
   speed+=((sound.paused?0:1)-speed)*(1-Math.exp(-dt*6))
   disc.rotation.y-=dt*speed*Math.PI*2/1.8
   // Mantener constante el número de luces evita recompilar los materiales.
   const goal=lights?1:0
   if(glow!==goal){
     glow=T.MathUtils.damp(glow,goal,13,dt)
     if(Math.abs(glow-goal)<.002)glow=goal
     lamp.intensity=fullPower*glow
     for(const halo of halos)halo.opacity=.54*glow
     for(const bulb of bulbs)bulb.color.setHex(0x554432).lerp(lit,glow)
   }
   const position=sound.vinyl.position()
   if(position.automatic!==automatic){
     automatic=position.automatic
     const song=ui.info(sound.current)
     if(song&&!mode&&!feedback.activo)ui.announce(song.subject)
   }
   if(lastSong!==sound.current){lastSong=sound.current;liftUntil=clock+.26}
   const parked=position.finished||mode==='placing'&&!placed
   const liftArm=parked||clock<liftUntil||sound.paused
   arm.rotation.x=T.MathUtils.damp(arm.rotation.x,liftArm?-.21:0,14,dt)
   arm.rotation.y=T.MathUtils.damp(arm.rotation.y,parked?-.42:.41*position.fraction,9,dt)
   if(mode){animate(dt,sound);return}
   const {x,z}=cam.position
   let best=Infinity
   function offer(pos,radius,reach,label,run,actor,info){
     const distance=pos.distanceTo(cam.position)
     if(distance>reach)return
     aim.copy(pos).project(cam)
     if(aim.z>=1||aim.z<=-1)return
     const error=Math.hypot(aim.x*cam.aspect,aim.y)*.601*distance
     const score=error/(radius+.075*distance)
     if(score>1||score>=best)return
     best=score
     target={label,run,actor,...info}
   }
   if(z>0&&(!feedback.terminado||feedback.activo))
     offer(new V(4.32,1.37,3.16),.6,2.65,tr('Saludar al señor de nieve'),feedback.saludar,null,{id:'nieve'})
   if(z<0&&z>-8&&Math.abs(x)<4){
     for(const a of friends.actors){
       if(!sound.buffers[a.clip])continue
       const busy=friends.active
       if(busy&&busy.clip!==a.clip)continue
       offer(a.center,.32,2.35,busy?tr('Detener'):tr('Saludar a ')+a.name+tr('　[R] Acariciar'),()=>friends.start(a,sound,ctx),a,{id:a.clip})
     }
     offer(new V(3.31,1.18,-2.37),.24,2.35,tr('Explorar vinilos'),()=>begin('albums',null,sound),null,{subject:tr('Colección de vinilos'),action:tr('Explorar')})
     const song=ui.info(sound.current)
     offer(new V(3.31,1.12,-2.97),.29,2.35,position.finished?tr('Repetir disco'):sound.paused?tr('Reanudar disco'):tr('Pausar disco'),()=>sound.paused?sound.resumeRecord():sound.pauseRecord(),null,{...song,position})
     offer(new V(-.39,.67,-4),.16,2.15,tr('Leer el cuaderno'),()=>begin('book',null,sound))
     offer(new V(-1.08,.71,-3.91),.105,2,tr('Beber café'),()=>begin('coffee',cup),null,{id:'cafe'})
     offer(new V(1.78,.34,-5.29),.22,2.6,tr('Abrir el regalo'),()=>begin('gift',null,sound))
     offer(new V(-1.32,.83,-6.64),.69,2.65,tr('Añadir leña'),()=>begin('log'),null,{id:'fuego'})
     offer(new V(2.28,1.68,-6.2),.87,2.95,lights?tr('Apagar las luces'):tr('Encender las luces'),()=>{
       lights=!lights
       feedback.esperar('arbol',.55)
     },null,{id:'arbol'})
     offer(new V(-3.18,1.69,-1.62),.365,2.25,corner.lamp.on?tr('Apagar lámpara'):tr('Encender lámpara'),()=>{
       corner.lamp.toggle()
       feedback.esperar('lampara',.35)
     },null,{id:'lampara'})
     offer(new V(.59,.5,-7.02),.41,2.15,tr('Añadir leña al fuego'),()=>begin('log'),null,{id:'fuego'})
     offer(new V(-2.97,.91,-2.85),.66,2.45,tr('Sentarse'),()=>rest('seat',new V(-2.89,1.41,-2.85),new V(.35,1.02,-5.65)))
     offer(new V(4,2,-3.36),.86,2.85,tr('Mirar la nieve'),()=>rest('window',new V(3.59,1.84,-3.77),new V(8,1.5,-3.77)))
   }
   if(doorAction)target=doorAction.blocked?{label:texts.doorBlocked}:doorAction
   const message=feedback.mostrar(target?.id)
   if(message||!feedback.disponible(target?.id)||target?.id==='fuego'&&boost>.55||
      target?.id==='nieve'&&feedback.terminado||target?.actor&&friends.active?.pet){
     target=null
     ui.show(message||'',null,!!message)
     return
   }
   const pet=target?.actor&&!friends.active
   const subject=pet?target.actor.name:target?.subject||''
   const action=pet?tr('Saludar　[R] Acariciar'):target?.action||(target?.label||'')+(target?.next?tr('　[R] Siguiente'):'')
   const hint=target?.run?'[E] '+action:action
   ui.show(hint||'',target?.anchor,false,subject)
   if(target?.position)ui.progress(position)
 }
 return {update,keys,lookAround,get loading(){return ui.loading},get mode(){return mode},get boost(){return boost},get panel(){return ui.mode||((mode==='book'||mode==='gift')?lectura.fase:'')},get label(){return target?.label}}
}
