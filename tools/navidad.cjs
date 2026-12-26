// Solo la copia revisada puede pasar de la biblioteca a la entrega de Navidad.
const fs = require('node:fs')
const {createHash} = require('node:crypto')
const assert = require('node:assert/strict')
const edition = require('./edicion.cjs')
const output = edition('navidad')
const bytes = fs.readFileSync(edition('local').html)
assert.equal(createHash('sha256').update(bytes).digest('hex'),
  'ed0fa84b093d3b36f54ea87b3a108953d93ab03145d03ecc5cd9f04b9c167527',
  'La copia cambió. Revisar recursos y privacidad antes de autorizar otra entrega.')
assert.ok(bytes.includes(',keepsake=null,tracks='))
fs.mkdirSync(output.output,{recursive:true})
assert.ok(!fs.lstatSync(output.output).isSymbolicLink())
fs.writeFileSync(output.html,bytes)
console.log('Navidad verificada', output.html)

// Los metadatos sociales solo se añaden a Pages. Conserva intacto el portable.
const html = bytes.toString('utf8')
const tags = fs.readFileSync('tools/portada.html','utf8').replaceAll('\r\n','\n')
assert.ok(html.includes('</title>'))
fs.mkdirSync('dist/pages',{recursive:true})
assert.ok(!fs.lstatSync('dist/pages').isSymbolicLink())
fs.copyFileSync('docs/media/Fachada.jpg','dist/pages/portada.jpg')
fs.writeFileSync('dist/pages/index.html',html.replace('</title>', '</title>\n' + tags))
