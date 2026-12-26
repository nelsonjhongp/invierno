const fs = require('node:fs')
const assert = require('node:assert/strict')
const {createHash} = require('node:crypto')

module.exports = function pages(html){
  const dir = 'dist/pages'
  fs.mkdirSync(dir,{recursive:true})
  assert.ok(!fs.lstatSync(dir).isSymbolicLink())
  const write = (name,data)=>fs.writeFileSync(dir+'/'+name,data)
  function recurso(tipo,bytes,ext){
    const sha = createHash('sha256').update(bytes).digest('hex')
    const url = tipo+'-'+sha.slice(0,20)+'.'+ext
    write(url,bytes)
    return {url,sha,size:bytes.length}
  }
  const start = html.indexOf('<script>const cuadros=')
  const pos = html.indexOf(',collection=',start)
  const end = html.indexOf(';document.currentScript.remove()',pos)
  const footer = html.lastIndexOf('</script><!--')
  assert.ok(start>0 && pos>start && end>pos && footer>end)
  const discos = JSON.parse(html.slice(pos+12,end))
  const pistas = discos.flatMap(d=>d.songs)
  assert.equal(discos.length,10)
  assert.equal(pistas.length,16)
  assert.equal(pistas[0].id,'song')
  for(const pista of pistas.slice(1)){
    const datos = Buffer.from(pista.data,'base64')
    assert.ok(datos.length)
    pista.archivo = recurso('pista',datos,'mp3')
    delete pista.data
  }
  const js = html.slice(start+8,pos)+',collection='+JSON.stringify(discos)+
    html.slice(end,footer).replace('</script><script>',';\n')
  const juego = recurso('invierno',Buffer.from(js),'js')
  const inicio = fs.readFileSync('tools/inicio-web.js','utf8').replace('__RECURSO__',JSON.stringify(juego))
  const tags = fs.readFileSync('tools/portada.html','utf8')
  const css = `
  progress,#cargando button{position:absolute;left:50%;transform:translateX(-50%);bottom:11%;width:min(54vw,285px)}
  progress{height:3px;appearance:none;border:0;background:#ffffff35;border-radius:3px;overflow:hidden}
  progress::-webkit-progress-bar{background:transparent}
  progress::-webkit-progress-value{background:#eed6ac}
  progress::-moz-progress-bar{background:#eed6ac}
  #cargando button{bottom:5%;width:auto;padding:.5em 1.5em;pointer-events:auto;background:#233148;color:#fff6e5;border:1px solid #eed6ac;border-radius:6px;cursor:pointer}
  body[data-carga] #titulo span{width:90%;text-align:center}
  `
  const head = html.slice(0,start).replace('</title>','</title>'+tags+
    '<link rel="icon" href="favicon.ico">').replace('</style>',css+'</style>')
  write('index.html',head+'<script>'+inicio+html.slice(footer))
  fs.copyFileSync('docs/media/Fachada.jpg',dir+'/portada.jpg')
  fs.copyFileSync('dist/navidad/invierno.ico',dir+'/favicon.ico')
  // Lista cerrada para publicar solo los recursos de esta compilación.
  const files = ['index.html','portada.jpg','favicon.ico',juego.url,...pistas.slice(1).map(p=>p.archivo.url)]
  fs.mkdirSync(dir+'/galeria/media',{recursive:true})
  fs.copyFileSync('docs/galeria.html',dir+'/galeria/index.html')
  files.push('galeria/index.html')
  for(const name of Object.keys(require('./exportacion.json').media)){
    if(!name.startsWith('docs/media/')||!name.endsWith('.jpg'))continue
    const dest='galeria/'+name.slice(5)
    fs.copyFileSync(name,dir+'/'+dest)
    files.push(dest)
  }
  fs.writeFileSync('dist/pages-files.json',JSON.stringify(files,null,2))
  console.log('Pages',juego.size,'bytes de juego y',pistas.length-1,'pistas diferidas')
}
