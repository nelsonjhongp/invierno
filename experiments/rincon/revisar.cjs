const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),es=require('esbuild')
const dir='dist/rincon/'
fs.mkdirSync(dir,{recursive:true})
const code=fs.readFileSync('src/main.js','utf8')+`
import {pictures} from './objetos/rincon.js'
window.review=async()=>{
 scene.add(pictures(false))
 await penumbra.ready
 const get=n=>scene.getObjectByName(n)
 const list=['Lámpara de lectura','Manta de cuadros','Dos láminas','Panorámica','Perchero','Cesta de leña','Escarcha']
 const clay=new T.MeshLambertMaterial({color:0xeee6df,side:T.DoubleSide})
 const stats={}
 for(const name of list){
   const obj=get(name),box=new T.Box3().setFromObject(obj,true)
   let tris=0,meshes=0
   obj.traverse(o=>{if(o.isMesh){meshes++;const g=o.geometry;tris+=(g.index?.count||g.attributes.position.count)/3}})
   stats[name]={meshes,tris,min:box.min.toArray(),max:box.max.toArray()}
 }
 window.snap=([x,z,a,b,option=1,y=1.7,scale=1,gray=false])=>{
   corner.lamp.p.getObjectByProperty('isLight',true).intensity=option===-1?0:2.85
   for(const name of list)get(name).visible=option!==-1&&(!['Dos láminas','Panorámica'].includes(name)||(option===1&&name==='Dos láminas')||(option===2&&name==='Panorámica'))
   corner.lamp.p.scale.setScalar(scale)
   for(const name of list)get(name).traverse(o=>{
     if(!o.isMesh||o.userData.contact||name==='Escarcha')return
     o.userData.normal??=o.material
     o.material=gray?clay:o.userData.normal
   })
   cam.position.set(x,y,z)
   cam.rotation.set(b,a,0,'YXZ')
   cam.updateMatrixWorld()
   cabin.update(cam)
   trail.update(1);actualizarAmbiente(clock)
   sky.position.copy(cam.position)
   penumbra.actualizar(1)
   penumbra.dibujar()
   return renderer.domElement.toDataURL('image/jpeg',.94)
 }
 return stats
}
`
const js=es.buildSync({bundle:true,loader:{'.css':'text','.jpg':'dataurl','.glb':'binary'},stdin:{contents:code,resolveDir:path.resolve('src')},write:false,minify:true}).outputFiles[0].text
const html=fs.readFileSync('dist/Invierno.html','utf8')
fs.writeFileSync(dir+'visor.html',html.slice(0,html.lastIndexOf('<script>')+8)+js+'</script>')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({offline:true,viewport:{width:1200,height:675}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,170))})
 await p.goto(require('url').pathToFileURL(path.resolve(dir+'visor.html')).href)
 const stats=await p.evaluate(()=>review())
 fs.writeFileSync(dir+'medidas.json',JSON.stringify(stats,null,2))
 async function shot(name,...args){
   const url=await p.evaluate(args=>snap(args),args)
   fs.writeFileSync(dir+name+'.jpg',Buffer.from(url.split(',')[1],'base64'))
 }
 for(const i of [-1,0,1,2])await shot(['antes','A','B','C'][i+1],1.4,-3.85,1.56,-.16,i)
 await shot('sala',2.55,-.9,.71,-.16)
 await shot('lectura',-.85,-4.45,2.23,-.19)
 await shot('entrada',.58,-4.6,-2.82,-.1)
 await shot('leña',-.54,-5.44,-.54,-.49)
 await shot('percha',1.02,-2.14,-3,-.115)
 await shot('ventana',2.36,-3.32,-1.56,.09)
 await shot('manta',-1.95,-1.46,.89,-.61)
 await shot('arcilla',1.4,-3.85,1.56,-.16,1,1.7,1,true)
 for(const s of [.88,1,1.12])await shot('escala'+s,-.92,-2.12,1.69,-.225,1,1.7,s)
 for(let j=0;j<8;j++){
   const a=j*Math.PI/4
   await shot('giro'+j,-3.18+.66*Math.cos(a),-1.62+.66*Math.sin(a),Math.PI/2-a,-.15,1,1.855)
 }
 fs.copyFileSync('experiments/rincon/galeria.html',dir+'galeria.html')
 if(errors.length)throw Error(errors.join(' '))
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
