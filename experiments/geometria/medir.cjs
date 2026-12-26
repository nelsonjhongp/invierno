const fs=require('node:fs'),es=require('esbuild'),{chromium}=require('playwright')
const {pathToFileURL}=require('node:url'),path=require('node:path')
async function measure(){
 await charactersReady
 const results={}
 for(const [view,x,z,a,b] of [['Inicio'],['Sendero',path(24),24,.185,-.047],['Entrada',2.55,1.2,0,0],['Sala',1,-2,.65,-.18],['Mei',-1.62,-4.72,1.26,-.44],['Meowl',2.12,-3.54,-1.2,-.36],['Ventana',3.59,-3.77,-1.57,-.1],['Lago',-6,17,1.57,-.25],['Regreso',2.55,-1.1,Math.PI,0],['Cielo',0,17,2.1,1.32],['Suelo',0,8,-2,-1.32]]){
   if(x===undefined){cam.position.set(-1.46,1.62,10.84);cam.lookAt(.98,1.95,0)}
   else{cam.position.set(x,1.7,z);cam.rotation.set(b,a,0,'YXZ')}
   trail.update(z<0?1:0);actualizarAmbiente(clock);cabin.update(cam);cam.updateMatrixWorld()
   optimize(false)
   renderer.render(scene,cam)
   const draw=renderer.renderBufferDirect,byName={}

   renderer.renderBufferDirect=function(camera,s,g,m,o,group){
     const before=renderer.info.render.triangles
     draw.call(this,camera,s,g,m,o,group)
     const n=renderer.info.render.triangles-before
     let root=o
     while(root.parent&&root.parent!==scene)root=root.parent
     const name=o===terrain?'Suelo':root.name||o.name||g.type+' '+(o.count||1)
     const key=name.startsWith('Abetos')?'Abetos':name
     const entry=byName[key]??={calls:0,triangles:0}
     entry.calls++;entry.triangles+=n

   }
   renderer.render(scene,cam)
   renderer.renderBufferDirect=draw
   const {calls,triangles,points}=renderer.info.render

   const gl=renderer.getContext()
   function pixels(){
     const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,data=new Uint8Array(w*h*4)
     gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,data)
     return data
   }
   const before=pixels()
   optimize(true)
   renderer.render(scene,cam)
   const after=pixels(),filtered=renderer.info.render.triangles
   let different=0,maxDelta=0
   for(let i=0;i<after.length;i+=4){
     const delta=Math.max(Math.abs(before[i]-after[i]),Math.abs(before[i+1]-after[i+1]),Math.abs(before[i+2]-after[i+2]))
     if(delta)different++
     maxDelta=Math.max(maxDelta,delta)
   }

   results[view]={calls,triangles,points,filtered,different,maxDelta,byName:Object.fromEntries(Object.entries(byName).sort((a,b)=>b[1].triangles-a[1].triangles))}
 }
 return results
}
;(async()=>{
 const source=fs.readFileSync('src/main.js','utf8')+'\n window.measure='+measure.toString()
 const js=es.buildSync({stdin:{contents:source,resolveDir:path.resolve('src')},bundle:true,write:false,minify:true,loader:{'.css':'text','.jpg':'dataurl','.glb':'binary'}}).outputFiles[0].text
 const html=fs.readFileSync('dist/Invierno.html','utf8').split('<script>')[0]+'<script>const tracks=[],collection=[];',file='dist/qa/geometria.html'
 fs.mkdirSync('dist/qa',{recursive:true})
 fs.writeFileSync(file,html+js.replaceAll('</script','<\\/script')+'</script></html>')
 const browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage({offline:true,viewport:{width:960,height:540}})
 await page.goto(pathToFileURL(path.resolve(file)).href)
 const report=await page.evaluate(()=>window.measure())
 fs.writeFileSync('dist/qa/geometria.json',JSON.stringify(report,null,2))
 for(const [name,{calls,triangles,filtered,different,maxDelta,byName}] of Object.entries(report))console.log(name,calls,triangles,filtered,different,maxDelta,Object.entries(byName).slice(0,1).map(([k,v])=>k+' '+v.triangles).join(', '))
 if(Object.values(report).some(r=>r.maxDelta>3||r.filtered>=r.triangles))throw Error('Revisar comparación de geometría')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
