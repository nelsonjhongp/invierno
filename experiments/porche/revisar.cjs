const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),es=require('esbuild')
const dir='dist/porche/',before=process.argv.includes('--antes')
fs.mkdirSync(dir,{recursive:true})
const source=fs.readFileSync('src/main.js','utf8')
const code=(before?source.replace('porch(scene,door)','').replace('woodshed(scene,wall)','').replace('winterGarden(scene,wall,perimeter)',''):source)+`
window.review=async()=>{
 await penumbra.ready
 const list=['Corona','Porche de invierno','Leñero','Jardín de invierno'].map(n=>scene.getObjectByName(n)).filter(Boolean)
 const clay=new T.MeshLambertMaterial({color:0xe6e2db,side:T.DoubleSide})
 const stats={}
 for(const obj of list){
   const box=new T.Box3().setFromObject(obj,true)
   let tris=0,meshes=0
   obj.traverse(o=>{if(o.isMesh){meshes++;const g=o.geometry;tris+=(g.index?.count||g.attributes.position.count)/3*(o.isInstancedMesh?o.count:1)}})
   stats[obj.name]={meshes,tris,min:box.min.toArray(),max:box.max.toArray()}
 }
 const ao=perimeter.patch.geometry.attributes.occlusion
 const original=ao.array.slice()
 window.snap=([x,z,a,b,scale=1,gray=false,angle=0,contact=true])=>{
   if(contact)ao.array.set(original)
   else ao.array.fill(0)
   ao.needsUpdate=true
   for(const obj of list){
     if(obj.name==='Corona')obj.scale.setScalar(scale)
     obj.traverse(o=>{
       if(!o.isMesh||o.material.alphaTest||o.userData.contact||o.isInstancedMesh)return
       o.userData.original??=o.material
       o.material=gray?clay:o.userData.original
     })
   }
   door.rotation.y=angle
   cam.position.set(x,1.59+(cabinFloor(x,z)??ground(x,z)),z)
   cam.rotation.set(b,a,0,'YXZ')
   cam.updateMatrixWorld()
   cabin.update(cam)
   trail.update(0);actualizarAmbiente(clock)
   sky.position.copy(cam.position)
   snowMat.uniforms.time.value=1.4
   smoke.forEach(o=>o.visible=false)
   penumbra.actualizar(0)
   penumbra.dibujar()
   return renderer.domElement.toDataURL('image/jpeg',.94)
 }
 return {stats,near:obstacles.filter(([x,z,w,d])=>Math.abs(x)<9&&z<2&&z>-14&&w-x<.41)}
}
`
const js=es.buildSync({bundle:true,loader:{'.css':'text','.jpg':'dataurl','.glb':'binary'},stdin:{contents:code,resolveDir:path.resolve('src')},write:false,minify:true}).outputFiles[0].text
fs.writeFileSync(dir+'visor.html','<!doctype html><meta charset=utf-8><style>body{margin:0}</style><button hidden></button><script>const tracks={},collection=[]</script><script>'+js+'</script>')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({offline:true,viewport:{width:1200,height:675}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,170))})
 await p.goto(require('url').pathToFileURL(path.resolve(dir+'visor.html')).href)
 const {stats,near}=await p.evaluate(()=>review())
 if(before)console.log(near.map(([x,z])=>[x.toFixed(2),z.toFixed(2)]))
 else fs.writeFileSync(dir+'medidas.json',JSON.stringify(stats,null,2))
 async function shot(name,...args){
   const url=await p.evaluate(args=>snap(args),args)
   fs.writeFileSync(dir+(before?'antes-':'')+name+'.jpg',Buffer.from(url.split(',')[1],'base64'))
 }
 await shot('fachada',-.9,9.7,-.13,.08)
 await shot('porche',2.55,5.3,-.13,-.04)
 await shot('puerta',2.52,2.85,0,-.28)
 await shot('lateral',-5.75,2.7,-.39,-.015)
 await shot('leñero',-7.22,-.82,-1.16,-.23)
 await shot('trasera',4.5,-12.8,2.45,.13)
 await shot('jardin',-2.64,-12.18,-2.59,-.035)
 if(!before){
   await shot('sin-contacto',-7.22,-.82,-1.16,-.23,1,false,0,false)
   await shot('pila',-6.34,-2.27,-1.57,-.49)
   await shot('felpudo',2.55,1.92,0,-.84)
   await shot('abierta',2.78,2.06,.18,-.13,1,false,1.53)
   await shot('arcilla',2.51,3.6,0,-.08,1,true)
   for(const s of [.85,1,1.15])await shot('corona'+s,2.55,1.28,0,-.007,s)
   for(let j=0;j<8;j++)await shot('angulo'+j,2.55+1.08*Math.sin((j-3.5)*.26),.17+1.08*Math.cos((j-3.5)*.26),(j-3.5)*.26,-.04)
 }
 fs.copyFileSync('experiments/porche/galeria.html',dir+'galeria.html')
 if(errors.length)throw Error(errors.join(' '))
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
