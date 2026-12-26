// Solo la copia revisada puede pasar de la biblioteca a la entrega de Navidad.
const fs = require('node:fs')
const {createHash} = require('node:crypto')
const assert = require('node:assert/strict')
const edition = require('./edicion.cjs')
const output = edition('navidad')
const bytes = fs.readFileSync(edition('local').html)
assert.equal(createHash('sha256').update(bytes).digest('hex'),
  'b18f0f2e60da6cc107215a790f52be5cccd912e28aa60c7304ff549e0771e1c9',
  'La copia cambió. Revisar recursos y privacidad antes de autorizar otra entrega.')
assert.ok(bytes.includes(',keepsake=null,tracks='))
fs.mkdirSync(output.output,{recursive:true})
assert.ok(!fs.lstatSync(output.output).isSymbolicLink())
fs.writeFileSync(output.html,bytes)
console.log('Navidad verificada', output.html)
