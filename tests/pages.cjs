const fs = require('node:fs')
const assert = require('node:assert/strict')
const {chromium} = require('playwright')
const {pathToFileURL} = require('node:url')
const files = require('../dist/pages-files.json')
const read = name=>fs.readFileSync('dist/pages/'+name)
const html = fs.readFileSync('dist/navidad/Invierno.html','utf8')
const juego = read(files[3]).toString()
const datos = s=>JSON.parse(s.split(',collection=')[1].split(';document.currentScript.remove()')[0])
const discos = datos(juego)
for(const s of discos.flatMap(d=>d.songs)){
  if(s.archivo){
    s.data = read(s.archivo.url).toString('base64')
    delete s.archivo
  }
}
assert.deepEqual(discos,datos(html))
assert.ok(html.includes(juego.split(',collection=')[0]))
assert.ok(html.includes(juego.split('document.currentScript.remove();\n')[1]))
assert.equal(files.filter(x=>x.endsWith('.mp3')).length,15)
assert.ok(files.includes('galeria/index.html'))
// Las solicitudes solo eligen entre respuestas ya preparadas en memoria.
const recursos = new Map(files.map(file=>['/'+file,read(file)]))
recursos.set('/',recursos.get('/index.html'))
let fallo = 'js'
let pistas = 0
const server = require('node:http').createServer((req,res)=>{
  const name = req.url
  const contenido = recursos.get(name)
  if(!contenido){res.writeHead(404);return res.end()}
  if(name.endsWith('.mp3')) pistas++
  if(fallo && name.endsWith('.'+fallo)){fallo='';res.writeHead(503);return res.end()}
  res.setHeader('Content-Type',(name==='/'||name.endsWith('.html'))?'text/html; charset=utf-8':'application/octet-stream')
  res.end(contenido)
})
async function test(){
  const b = await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-unsafe-swiftshader']})
  try{
    fs.mkdirSync('dist/qa',{recursive:true})
    const errors=[]
    const p=await b.newPage({viewport:{width:960,height:540}})
    p.on('pageerror',e=>errors.push(e.message))
    await p.addInitScript(()=>{
      window.valores=[]
      const proto=HTMLProgressElement.prototype
      const descriptor=Object.getOwnPropertyDescriptor(proto,'value')
      Object.defineProperty(proto,'value',{...descriptor,set(v){window.valores.push(v);descriptor.set.call(this,v)}})
    })
    await p.goto('http://127.0.0.1:'+server.address().port+'/')
    await p.getByText('Reintentar',{exact:true}).click()
    await p.waitForSelector('button.comenzar:enabled')
    assert.equal(pistas,0)
    const pasos=await p.evaluate(()=>[...new Set(window.valores)])
    console.log('Progreso',pasos.slice(-12))
    assert.ok(pasos.includes(80)&&pasos.includes(88)&&pasos.includes(98)&&pasos.at(-1)===100)
    await p.screenshot({path:'dist/qa/pages-inicio.jpg'})
    await p.click('button.comenzar')
    await p.keyboard.press('Space')
    await p.waitForFunction(()=>performance.getEntriesByType('resource').some(r=>r.name.endsWith('.mp3')))
    assert.equal(pistas,1)
    // En la página los datos del juego son constantes léxicas, no propiedades de window.
    const catalogo=await p.evaluateHandle('collection')
    fallo='mp3'
    assert.ok(await catalogo.evaluate(async collection=>{
      try{await window.inviernoWeb.pista(collection.at(-1).songs[0]);return false}catch{return true}
    }))
    const n=await catalogo.evaluate(async collection=>{
      const ctx=new AudioContext()
      let count=0
      for(const s of collection.flatMap(d=>d.songs)){
        if(s.archivo){
          const buffer=await ctx.decodeAudioData(await window.inviernoWeb.pista(s))
          if(buffer.duration>0)count++
        }
      }
      await ctx.close()
      return count
    })
    assert.equal(n,15)
    assert.deepEqual(errors,[])
    await p.close()
    const q=await b.newPage({offline:true,viewport:{width:960,height:540}})
    q.on('pageerror',e=>errors.push(e.message))
    await q.goto(pathToFileURL('dist/navidad/Invierno.html').href)
    await q.click('button.comenzar')
    const juegoLocal=await q.evaluateHandle('({collection,cuadros,keepsake})')
    assert.deepEqual(await juegoLocal.evaluate(({collection,cuadros,keepsake})=>[collection.length,collection.flatMap(a=>a.songs).length,cuadros.length,keepsake]),[10,16,3,null])
    assert.deepEqual(errors,[])
    console.log('OK · recursos idénticos, reintentos, 15 pistas y HTML sin conexión')
  } finally {await b.close()}
}
server.listen(0,'127.0.0.1',()=>test().catch(e=>{console.error(String(e).slice(0,500));process.exitCode=1}).finally(()=>server.close()))
