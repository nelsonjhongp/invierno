// Capturas del juego con cámaras de inspección. No se escriben copias del audio.
const fs=require('fs'),es=require('esbuild'),path=require('path'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
;(async()=>{
 const album=process.argv.includes('--album')
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({offline:true,viewport:album?{width:1440,height:1152}:{width:960,height:540}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,600))})
  const src=fs.readFileSync('src/main.js','utf8')+`
  window.inspectTrail=()=>{
   const parts=scene.children.filter(o=>/^(Abetos |Matas |Postes|Travesaños|Nieve de valla)/.test(o.name))
   const m=new T.Matrix4(),v=new T.Vector3()
   for(const o of [...parts,scene.children.find(o=>o.geometry===plane&&o.isInstancedMesh&&o.material.map===needleMap)]){
    if(!o.visible)throw Error('Elemento oculto '+o.name)
    if(!o.isInstancedMesh)continue
    for(let i=0;i<o.count;i++){
     o.getMatrixAt(i,m)
     if(!m.elements.every(Number.isFinite))throw Error('Posición inválida '+o.name)
     const [x,y,z]=m.elements.slice(12)
     if(Math.abs(x)>11||z < -15||z>7||Math.abs(x)<4&&z<0&&z>-8)continue
     for(let j=0;j<o.geometry.attributes.position.count;j++){
      v.fromBufferAttribute(o.geometry.attributes.position,j).applyMatrix4(m)
      if(Math.abs(v.x)<4.1&&v.z<.1&&v.z>-8.1&&v.y<4)throw Error('Exterior dentro de la casa '+o.name)
     }
    }
   }
   return Object.fromEntries(parts.map(o=>[o.name,o.count??1]))
  }
  window.unified=charactersReady.then(roots=>({
   characters:roots.map(root=>{
    let count=0,ao=0
    root.traverse(o=>{if(o.isMesh&&o.geometry!==plane){count++;if(o.material.vertexColors)ao++}})
    return [root.name,root.scale.x,count,ao,new T.Box3().setFromObject(root,true).min.y]
   }),
   rocks:scene.children.filter(o=>o.name.startsWith('Rocas ')).map(o=>o.count)
  }))
  window.inspectRoom=()=>{
   scene.updateMatrixWorld(true)
   for(const name of ['Ventana lateral','Altillo','Vigas','Cubierta','Chimenea','Muñeco de nieve','Hogar','Abeto frondoso','Regalos','Mesa y alfombra','Biblioteca y cortinas','Tocadiscos']){
    if(!scene.getObjectByName(name)?.children.length)throw Error(name)
   }
   const logs=scene.getObjectByName('Cuñas 2')
   if(logs.children.filter(o=>o.userData.contact).length!==6||fire.position.z!==-6.72||fireMat.blending!==T.NormalBlending)throw Error('Hogar')
   for(const name of ['Piso interior','Revestimiento interior','Butacas']){
    if(!scene.getObjectByName(name)?.geometry.attributes.color)throw Error(name)
   }
   const ray=new T.Raycaster(new T.Vector3(3.35,1.04,-4.023),new T.Vector3(0,-1,0))
   return {support:ray.intersectObject(scene.getObjectByName('Tocadiscos'),true)[0].point.y,
    peak:new T.Box3().setFromObject(scene.getObjectByName('Estrella'),true).max.y,
    disc:disc.getWorldPosition(new T.Vector3()).toArray()}
  }
  window.inspectCabin=(x,y,z,X,Y,Z,angle=0)=>{
   started=true;running=false;button.hidden=true;time=10
   cam.position.set(x,y,z);cam.lookAt(X,Y,Z)
   door.rotation.y=angle
   return [door.userData.width,door.position.x,cabinFloor(2.55,2),cabinFloor(2.55,-1),entrance.blocks(2.55,0)]
  }`
  const js=es.buildSync({bundle:true,loader:{'.css':'text','.jpg':'dataurl','.glb':'binary'},stdin:{contents:src,resolveDir:path.resolve('src')},write:false,minify:true}).outputFiles[0].text
  const html=fs.readFileSync('dist/Invierno.html','utf8')
  await page.setContent(html.slice(0,html.indexOf('keepsake='))+'tracks=[],collection=[];'+js+'</script>')
  const {characters,rocks}=await page.evaluate(()=>window.unified)
  console.log(characters,rocks)
  assert.deepEqual(characters.map(a=>a.slice(0,3)),[['Mei Mei',.64,8],['Meowl',.65,6]])
  assert(characters.every(a=>a[3]>0))
  assert(Math.abs(characters[0][4]-.827)<.001&&Math.abs(characters[1][4]-.9885)<.001)
  const check=await page.evaluate(()=>window.inspectRoom())
  console.log(check)
  assert(check.peak>3 && check.peak<3.2615)
  assert(Math.abs(check.support-characters[1][4])<.001)
  assert(check.disc.every((v,i)=>Math.abs(v-[3.31,1.134,-2.942][i])<.001))
  assert.equal(rocks.length,3)
  assert(rocks.every(n=>n>0))
  const dir=album?'dist/qa/album-navidad':'dist/qa/casa'
  fs.mkdirSync(dir,{recursive:true})
  async function shot(name,...xyz){
   if(xyz.length){
    const [width,x,deck,floor,blocked]=await page.evaluate(v=>window.inspectCabin(...v),xyz)
    assert(Math.abs(x-2)<.001&&width===1.10&&deck===.15&&floor===.11)
    assert.equal(blocked,!xyz[6])
   }
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r)))))
   if(errors.length)throw Error(errors.join())
   await page.screenshot({path:dir+'/'+name+'.jpg',quality:album?94:95})
  }
  if(album){
    await page.waitForSelector('#cargando',{state:'detached'})
    await shot('Sendero',-1.46,1.59,10.84,.98,1.95,0)
    await shot('Fachada',3.04,1.53,5.88,3.65,1.53,2.05)
    await shot('Mei',-1.49,1.42,-4.5,-2.94,1.22,-5.12)
    await shot('Meowl',2.08,1.57,-3.68,3.35,1.32,-3.68)
    await page.setViewportSize({width:1600,height:900})
    await shot('Sala',.22,1.7,-.99,.55,1.21,-5)
    console.log('Tomas para el álbum en',dir)
    return
  }
  await shot('Inicio')
  const current=await page.evaluate(()=>window.inspectTrail())
  assert.equal(current.Postes,14)
  assert.equal(current['Travesaños'],26)
  assert.equal(current['Nieve de valla'],1)
  for(let i=0;i<3;i++)assert(current['Abetos '+(i+1)]>0&&current['Matas '+i]>0)
  await shot('Sendero',-1.46,1.59,10.84,.98,1.95,0)
  await shot('Hogar',-.84,.89,-5.72,-1.32,.59,-6.83)
  await shot('Perfil',-2.5,.84,-6.15,-1.32,.61,-6.81)
  await shot('Interior',.22,1.7,-.99,-1.32,1.21,-7)
  await shot('Valla',-2.05,.78,10.04,-2.38,.63,9)
  await shot('Fachada',.38,1.59,6.8,0,2.52,0)
  await shot('Porche',-1.35,1.73,3.38,1.45,1.67,.12)
  await shot('Entrada',2.55,1.74,1.65,2.55,1.35,0)
  await shot('Umbral',2.55,1.7,.3,2.55,1.55,-5,Math.PI/2)
  await shot('CuadroHogar',-1.32,1.7,-5.28,-1.32,2.32,-7.71)
  await shot('Cuadros',-2.35,1.81,-3.97,-3.884,2.19,-3.97)
  await shot('Peluches',.45,1.7,-4,-3,1,-4)
  await shot('Mei',-1.78,1.7,-4.46,-2.9,1.15,-5.12)
  await shot('Meowl',2.26,1.7,-3.37,3.35,1.31,-4.023)
  await shot('Juntos',.22,1.7,-.99,.55,1.21,-5)
  await shot('Rocas',3.05,1.35,6.35,5.8,.25,4.9)
  await shot('Mesa',.06,1.5,-2.46,-.68,.48,-4)
  await shot('Tocadiscos',1.61,1.72,-3.32,3.35,1.13,-3.32)
  await shot('Biblioteca',-1.73,1.65,-3.38,-1.99,1.36,-.5)
  await shot('Muneco',3.37,1.59,5.56,4.32,1.12,3.16)
  await shot('Contacto',5.67,.89,-10.25,3.85,.37,-8.06)
  await shot('Tejado',-2.4,7.6,-12.1,0,4.25,-6.65)
  await shot('Sala',2.55,1.70,-2.6,-1.2,1.8,-5)
  await shot('Vigas',.3,1.7,-2.4,-1.2,3.3,-5.2)
  await shot('Ventana',-.09,1.59,2.26,-.29,1.65,0)
  await shot('Altillo',1.06,4.24,2.05,0,4.20,0)
  await shot('Cubierta',-4.3,7.45,5.2,0,3.5,-2)
  await shot('Alero',5.35,3.86,3.25,2,3.22,0)
  await shot('Lateral',6.88,1.59,-2.5,4,2,-3)
  await shot('Chimenea',-.03,6.86,-4.9,-1.34,5.4,-6.9)
  await shot('Trasera',1.2,3.9,-11.4,0,4.12,-8)
  await shot('BajoAlero',-4.72,1.59,1.18,-4.18,3.6,-1.25)
  assert.equal(await page.evaluate(()=>document.pointerLockElement),null)
  console.log('Casa · capturas y colisiones verificadas')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
