// Medición local reproducible. No cambia ajustes del juego.
const {chromium}=require('playwright'),fs=require('node:fs')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-unsafe-swiftshader']})
 try{
   const page=await browser.newPage({offline:true,viewport:{width:960,height:540}})
   const file='dist/Invierno.html'
   await page.goto(require('node:url').pathToFileURL(require('node:path').resolve(file)).href)
   const report=await page.evaluate(async()=>{
     const canvas=document.querySelector('canvas'),gl=canvas.getContext('webgl2')
     const times=[]
     for(let i=0;i<51;i++)times.push(await new Promise(requestAnimationFrame))
     const ms=times.slice(11).map((v,i)=>v-times[i+10]).sort((a,b)=>a-b)
     return {scene:'Inicio',width:canvas.width,height:canvas.height,frames:ms.length,medianMs:ms[20],p95Ms:ms[37],renderer:gl.getParameter(gl.RENDERER)}
   })
   report.bytes=fs.statSync(file).size
   fs.mkdirSync('dist/qa',{recursive:true})
   fs.writeFileSync('dist/qa/benchmark.json',JSON.stringify(report,null,2))
   console.log(report)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
