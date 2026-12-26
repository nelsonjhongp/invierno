// Solo la copia revisada puede pasar de la biblioteca a la entrega de Navidad.
const fs = require('node:fs')
const {createHash} = require('node:crypto')
const assert = require('node:assert/strict')
const edition = require('./edicion.cjs')
const output = edition('navidad')
const bytes = fs.readFileSync(edition('local').html)
assert.equal(createHash('sha256').update(bytes).digest('hex'),
  'f6761b10535e3903a8403ef50175b190c900275debfd7cd911b8d6ba253ca352',
  'La copia cambió. Revisar recursos y privacidad antes de autorizar otra entrega.')
assert.ok(bytes.includes(',keepsake=null,tracks='))
fs.mkdirSync(output.output,{recursive:true})
assert.ok(!fs.lstatSync(output.output).isSymbolicLink())
fs.writeFileSync(output.html,bytes)
console.log('Navidad verificada', output.html)
