// Servir únicamente la demo pública, nunca el árbol de desarrollo ni las pruebas.
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const crypto = require('node:crypto')
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex')
const {media} = require('./exportacion.json')
const html = fs.readFileSync('dist/Invierno.html','utf8')
const prefix = '<script>const cuadros=[],keepsake=null,tracks='
const start = html.indexOf(prefix)
const end = html.indexOf(',collection=[];document.currentScript.remove()',start)
assert.ok(start >= 0 && end > start, 'No se permite publicar la edición local')
const tracks = JSON.parse(html.slice(start + prefix.length,end))
const manifest = require('../src/config/audio.json')
assert.deepEqual(Object.keys(tracks).sort(), Object.keys(manifest).sort())
for (const [id, data] of Object.entries(tracks)) {
  assert.equal(hash(Buffer.from(data,'base64')),media[manifest[id]],'Audio inesperado: '+id)
}
assert.ok(html.includes(fs.readFileSync('node_modules/three/LICENSE','utf8')))
const dir = 'dist/web'
fs.mkdirSync(dir,{recursive:true})
for (const name of [dir,'dist']) assert.ok(!fs.lstatSync(name).isSymbolicLink())
for (const file of fs.readdirSync(dir)) {
  assert.ok(file === 'index.html' && fs.lstatSync(path.join(dir,file)).isFile(),'Revisar contenido adicional en dist/web')
}
fs.writeFileSync(path.join(dir,'index.html'),html)
console.log('Web verificada en dist/web/index.html')
