// Ensayar el selector con datos reales sin añadir controles de prueba al juego publicado.
const fs=require('node:fs'),es=require('esbuild'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
async function test(){
 const files=require('../dist/pages-files.json')
 const read=f=>fs.readFileSync('dist/pages/'+f)
 const juego=read(files[3]).toString()
 const datos=juego.slice(0,juego.indexOf('document.currentScript.remove();'))
 const main=fs.readFileSync('src/main.js','utf8')+`
 window.mirar=(x,z,a,h,c)=>{time=10;player.set(x,1.7,z);yaw=Math.atan2(x-a,z-c);pitch=Math.atan2(h-1.7,Math.hypot(a-x,c-z));walk(0)}
 window.estado=()=>[actions.mode,actions.loading,sound.current,actions.label]
 `
 const code=(await es.build({stdin:{contents:main,resolveDir:require('path').resolve('src')},bundle:true,plugins:[require('../tools/optimizar.cjs').models],loader:{'.css':'text','.jpg':'dataurl','.glb':'binary'},write:false,minify:true})).outputFiles[0].text
 const base=read('index.html').toString().split('<script>')[0]
 const setup=fs.readFileSync('tools/inicio-web.js','utf8').replace('__RECURSO__','{}').replace('  abrir()\n})()', '})()')
 const html=base+'<script>'+setup+'</script><script>'+datos+'</script><script>'+code.replaceAll('</script','<\\/script>')+'</script>'
 const b=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:960,height:540}})
  const errors=[],requests=[]
  let bloquear=true
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('http://localhost/**',async route=>{
   const f=new URL(route.request().url()).pathname.slice(1)
   if(!f)return route.fulfill({contentType:'text/html; charset=utf-8',body:html})
   if(!files.includes(f))return route.abort()
   if(f.endsWith('.mp3')){
     requests.push(f)
     if(bloquear&&requests.length>1)await new Promise(r=>setTimeout(r,1800))
   }
   await route.fulfill({body:read(f)}).catch(()=>{})
  })
  await p.addInitScript(()=>{localStorage.setItem('invierno.lang','en');Element.prototype.requestPointerLock=undefined})
  await p.goto('http://localhost/')
  await p.click('.comenzar')
  await p.keyboard.press('Space')
  await p.evaluate(()=>mirar(2.1,-2.4,3.31,1.18,-2.37))
  await p.waitForFunction(()=>estado()[3]==='Browse records')
  const key=k=>p.keyboard.press(k)
  await key('e')
  await key('d')
  await key('ArrowDown')
  await key('e')
  await p.waitForFunction(()=>estado()[1])
  await key('Escape')
  assert.deepEqual(await p.evaluate(()=>estado().slice(0,3)),['albums',false,'song'])
  bloquear=false
  await key('e')
  await p.waitForFunction(()=>estado()[0]==='placing')
  const selected=await p.evaluate(()=>collection[1].songs[1])
  assert.equal(requests.at(-1),selected.archivo.url)
  await p.waitForFunction(id=>estado()[2]===id,selected.id)
  await p.waitForFunction(()=>!estado()[0])
  assert.ok(!requests.includes(await p.evaluate(()=>collection[1].songs[3].archivo.url)))
  assert.deepEqual(errors,[])
  console.log('Colección inglesa, cancelación, reintento y pista 2 sin esperar la pista 4 OK')
 }finally{await b.close()}
}
test().catch(e=>{console.error(String(e).slice(0,400));process.exitCode=1})
