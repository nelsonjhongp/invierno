require('node:fs').mkdirSync('dist/qa',{recursive:true})
const {chromium}=require('playwright'),fs=require('fs'),es=require('esbuild'),path=require('path')
;(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-unsafe-swiftshader']})
const p=await b.newPage({viewport:{width:1120,height:630},offline:true})
await p.addInitScript(()=>{Element.prototype.requestPointerLock=undefined})
p.on('pageerror',console.error)
p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,900))})
const src=fs.readFileSync('src/main.js','utf8')+`
window.view=(x,y,z,X,Y,Z)=>{
 player.set(x,y,z);cam.position.copy(player);cam.rotation.order='YXZ';cam.lookAt(X,Y,Z);yaw=cam.rotation.y;pitch=cam.rotation.x
}
window.stepTo=(target)=>{
 return new Promise(resolve=>{
   let count=0
   function advance(){
     if(player.z<=target||++count>400){key={};resolve(player.toArray());return}
     yaw=Math.atan2(player.x-path(player.z-.25),.25)
     pitch=-.065; key={KeyW:true,ShiftLeft:true};requestAnimationFrame(advance)
   }
   advance()
 })
}`
const js=es.buildSync({bundle:true,loader:{'.css':'text','.jpg':'dataurl','.glb':'binary'},stdin:{contents:src,resolveDir:path.resolve('src')},write:false,minify:true}).outputFiles[0].text
const html=fs.readFileSync('dist/Invierno.html','utf8')
fs.writeFileSync('dist/qa/weather.html',html.slice(0,html.lastIndexOf('<script>')+8)+js+'</script>')
await p.goto(require('url').pathToFileURL(path.resolve('dist/qa/weather.html')).href)
const dir='dist/qa/clima/'
fs.mkdirSync(dir,{recursive:true})
async function shot(name,view){
 if(view)await p.evaluate(a=>window.view(...a),view)
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
 await p.screenshot({path:dir+name+'.jpg',quality:94})
 console.log(name)
}
await shot('Inicio')
await p.click('button')
await p.waitForTimeout(700);await shot('Cielo')
await p.keyboard.press('Space')
const walk=async z=>console.log(await p.evaluate(z=>window.stepTo(z),z))
await walk(15);await shot('Curva')
const view=[-1.46,1.59,10.84,.98,1.95,0]
await walk(11);await shot('Sendero',view)
await shot('Bosque',[-1.46,1.59,10.84,6,4,7])
await walk(6);await shot('Fachada')
await walk(1.85);await shot('Entrada')
await p.keyboard.press('e');await p.waitForTimeout(800);await shot('Abierta')
await walk(-.1);await shot('Umbral')
await walk(-2.6);await shot('Sala',[2.55,1.7,-2.65,-1.3,1.35,-5.2])
await shot('Peluches',[.45,1.7,-4,-3,1,-4])
await shot('Buho',[2,1.7,-3.18,3.35,1.34,-4.02])
await b.close()
})().catch(e=>{console.error(e);process.exit(1)})

