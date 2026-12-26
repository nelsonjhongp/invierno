// Solo la copia revisada puede pasar de la biblioteca a la entrega de Navidad.
const fs = require('node:fs')
const {createHash} = require('node:crypto')
const assert = require('node:assert/strict')
const edition = require('./edicion.cjs')
const output = edition('navidad')
const bytes = fs.readFileSync(edition('local').html)
assert.equal(createHash('sha256').update(bytes).digest('hex'),
  '1abaee581dd67970ba2966585be3dbad298addbbd6d3fe9cb2f8851f1c98cc83',
  'La copia cambió. Revisar recursos y privacidad antes de autorizar otra entrega.')
assert.ok(bytes.includes(',keepsake=null,tracks='))
fs.mkdirSync(output.output,{recursive:true})
assert.ok(!fs.lstatSync(output.output).isSymbolicLink())
fs.writeFileSync(output.html,bytes)
console.log('Navidad verificada', output.html)
