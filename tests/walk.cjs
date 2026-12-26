require('node:fs').mkdirSync('dist/qa',{recursive:true})
const {chromium}=require('playwright'),fs=require('fs'),es=require('esbuild');(async()=>{
let b=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-unsafe-swiftshader']}),p=await b.newPage({offline:true,viewport:{width:640,height:360}});p.on('pageerror',e=>console.log(e.message));p.on('console',m=>{if(m.type()=='error')console.log(m.text().slice(0,350))})
await p.addInitScript(()=>{Element.prototype.requestPointerLock=undefined})
let test=fs.readFileSync('src/main.js','utf8')+`window.trailState=()=>({width:renderer.domElement.width,z:player.z,audio:ctxA.state});window.ready=()=>Object.keys(sound.buffers).length===Object.keys(tracks).length;window.check=(enter)=>{let history=[];time=10;key={KeyW:true};for(let i=0;i<1050;i++){yaw=Math.atan2(player.x-path(player.z-.2),.2);walk(.02);cam.updateMatrixWorld();entrance.update(.02,cam,true);if(!enter&&player.z<.36)break;if(i%100===0)history.push([player.x.toFixed(2),player.z.toFixed(2)]);if(player.z< -3)break}key={};return !enter ? player.z>.30&&player.z<.36&&door.rotation.y===0 : player.z < -3 && Object.keys(sound.buffers).length===Object.keys(tracks).length && ctxA.state==='running'}`
test+=`;window.checkAssets=async()=>{
 const [mei,meowl]=await charactersReady
 const profiles=scene.children.filter(o=>o.name.startsWith('Rocas '))
 return mei.parent===scene&&meowl.parent===scene&&profiles.length===3&&profiles.every(o=>o.count>0)&&
   profiles.reduce((sum,o)=>sum+o.count,0)===stones.length&&door.userData.width===1.10
}`
test+=`;window.inspectAt=(x,z,a,b)=>{player.set(x,1.7,z);yaw=a;pitch=b;walk(0)}
window.gesture=()=>friends.active?.clip
window.currentTrack=()=>sound.current
window.statusGame=()=>({pair:scene.getObjectByName('Dos láminas')?.visible&&!scene.getObjectByName('Panorámica'),programs:renderer.info.programs.length,angle:cam.quaternion.toArray(),light:scene.getObjectByName('Adornos').getObjectByProperty('isLight',true).intensity,mode:actions.mode,panel:actions.panel,label:actions.label,paused:sound.paused})
window.doorAngle=()=>door.rotation.y
window.checkSteps=async()=>{
 await sound.ready
 const names=new Map(Object.entries(sound.buffers).map(([name,b])=>[b,name]))
 if(['snow','snow2','wood','wood2','fx0'].some(id=>tracks[id]))throw Error('Pasos antiguos en el HTML')
 const proto=AudioBufferSourceNode.prototype,start=proto.start
 const steps=[]
 // Inspeccionar el buffer que se iba a reproducir sin lanzar todos a la vez.
 proto.start=function(){steps.push(names.get(this.buffer))}
 try{
   for(const [wood,prefix,count] of [[false,'nieve/',6],[true,'madera/',8]]){
     steps.length=0
     for(let i=0;i<count*3;i++)sound.foot(wood,i>=count)
     if(steps.length!==count*3||steps.some((id,i)=>!id.startsWith(prefix)||id===steps[i-1]))throw Error('Paso duplicado o superficie incorrecta')
     for(let i=0;i<steps.length;i+=count)if(new Set(steps.slice(i,i+count)).size!==count)throw Error('Falta variedad de pasos')
   }
 }finally{proto.start=start}
}`
let js=(await es.build({plugins:[require('../tools/optimizar.cjs').models],bundle:true,loader:{'.css':'text','.jpg':'dataurl','.glb':'binary'},stdin:{contents:test,resolveDir:require('path').resolve('src')},write:false,minify:true})).outputFiles[0].text
let html=fs.readFileSync('dist/Invierno.html','utf8');fs.writeFileSync('dist/qa/qa.html',html.slice(0,html.lastIndexOf('<script>')+8)+js+'</script>');await p.goto(require('url').pathToFileURL(require('path').resolve('dist/qa/qa.html')).href);await p.screenshot({path:'dist/qa/inicio.jpg'});await p.click('button');
await p.evaluate(()=>window.checkSteps())
await p.keyboard.down('w')
await p.waitForFunction(()=>window.trailState().z<23.9)
await p.waitForFunction(()=>window.trailState().z<23.5)
await p.keyboard.up('w')
await p.screenshot({path:'dist/qa/sendero.jpg'})
if(!await p.evaluate(()=>window.checkAssets()))throw Error('Falló la carga de personajes, rocas o casa')
const state=await p.evaluate(()=>window.trailState())
if(state.z>=23.5||state.audio!=='running')throw Error('Falló el recorrido o el audio')
for(const tecla of ['v','k','l','n','1','6'])await p.keyboard.press(tecla)
if(await p.locator('output:visible').count()||state.width!==(await p.evaluate(()=>window.trailState().width)))throw Error('Hay un selector gráfico activo')
await p.waitForFunction(()=>window.ready(),null,{timeout:15000});
if(!await p.evaluate(()=>window.check(false)))throw Error("Closed door")
await p.waitForSelector('kbd')
await p.screenshot({path:'dist/qa/entrada.jpg'})
await p.keyboard.press('e')
async function checkBlocked(direction){
 await p.evaluate(d=>window.inspectAt(2.55,-.55*d,Math.PI/2,0),direction)
 await p.waitForFunction(()=>window.statusGame().label==='Apártate para cerrar la puerta')
 if(await p.locator('kbd:visible').count())throw Error('Tecla activa con puerta bloqueada')
 await p.screenshot({path:'dist/qa/bloqueo-'+(direction>0?'entrada':'salida')+'.jpg'})
 await p.keyboard.press('e')
 await p.waitForTimeout(300)
 if(!await p.evaluate(d=>window.doorAngle()*d>1.35,direction))throw Error('Cierre bloqueado')
}
await p.waitForFunction(()=>window.doorAngle()>1.35)
await checkBlocked(1)

await p.evaluate(()=>window.inspectAt(2.55,.8,.39,0))
await p.waitForFunction(()=>window.statusGame().label==='Cerrar')
await p.keyboard.press('e')
await p.waitForFunction(()=>Math.abs(window.doorAngle())<.1)
await p.evaluate(()=>window.inspectAt(2.55,.8,0,0))
await p.waitForFunction(()=>window.statusGame().label==='Abrir')
await p.keyboard.press('e')
if(!await p.evaluate(()=>window.check(true)))throw Error("Falló recorrido o audio");await p.waitForTimeout(800);await p.screenshot({path:'dist/qa/walk.jpg'});
await p.waitForFunction(()=>Math.abs(window.doorAngle())<.04)
await p.evaluate(()=>window.inspectAt(2.55,-1.2,Math.PI,0))
await p.waitForFunction(()=>window.statusGame().label==='Abrir')
await p.keyboard.press('e')
await p.waitForFunction(()=>window.doorAngle()< -1.35)
await checkBlocked(-1)
await p.evaluate(()=>window.inspectAt(2.55,-1.2,Math.PI,0))

await p.keyboard.down('w')
await p.waitForFunction(()=>window.trailState().z>1.35)
await p.keyboard.up('w')
for(const [clip,x,z,yaw,pitch] of [['mei',-1.62,-4.72,1.26,-.44],['meowl',2.12,-3.54,-1.2,-.36]]){
 await p.evaluate(args=>window.inspectAt(...args),[x,z,yaw,pitch])
 await p.waitForSelector('kbd')
 await p.screenshot({path:'dist/qa/'+clip+'.jpg'})
 for(let i=0;i<2;i++){
   await p.keyboard.press('e')
   await p.waitForFunction(id=>window.gesture()===id,clip,{timeout:3000})
   await p.waitForTimeout(550)
   await p.keyboard.press('e')
   await p.waitForFunction(()=>!window.gesture(),null,{timeout:4000})
   await p.waitForSelector('kbd:visible')
 }
}
await b.close()})().catch(e=>{console.error(e);process.exit(1)})



