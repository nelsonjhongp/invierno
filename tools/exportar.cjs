// El árbol de trabajo tiene historia local. Exportar únicamente archivos revisados.
const fs = require('node:fs')
const path = require('node:path')
const { createHash } = require('node:crypto')
const inventory = require('./exportacion.json')
const root = path.resolve(__dirname, '..')
const selected = new Set([...inventory.sources, ...Object.keys(inventory.media), 'tools/exportacion.json'])
const digest = data => createHash('sha256').update(data).digest('hex')

function read(file) {
  const parts = file.split('/')
  if (!/^(src|assets|tools|tests|experiments|content|docs|windows)\/|^(LICENSE|AVISOS\.md|README\.md|CHANGELOG\.md|ROADMAP\.md|package(-lock)?\.json|\.gitignore)$/.test(file) ||
      parts.some(p => !p || p === '..' || p === '.' || p === 'private' || /[:\\]/.test(p))) {
    throw Error('Ruta fuera de la selección permitida: ' + file)
  }
  let current = root
  for (const part of parts) {
    current = path.join(current, part)
    if (fs.lstatSync(current).isSymbolicLink()) throw Error('Enlace inesperado: ' + file)
  }
  const data = fs.readFileSync(current)
  if (inventory.media[file]) {
    if (digest(data) !== inventory.media[file]) throw Error('Revisar recurso modificado: ' + file)
  } else if (data.includes(0) || /-----BEGIN (?:\w+ )?PRIVATE KEY|[A-Z]:[\\/]Users[\\/]|data:(?:image|video|audio)\/[\w.+-]+;base64,[\w+/]{1024}/i.test(data.toString())) {
    throw Error('Revisar contenido incrustado o ruta local: ' + file)
  }
  return data
}

const files = new Map([...selected].map(file => [file, read(file)]))
for (const file of Object.values(JSON.parse(files.get('src/config/audio.json')))) {
  if (!file.startsWith('assets/audio/') || !inventory.media[file]) throw Error('Audio sin revisar: ' + file)
}
console.log(files.size, 'archivos seleccionados. Revisa textos y derechos antes de publicar.')
if (!process.argv.includes('--check')) {
  const dir = path.join(root, 'dist')
  fs.mkdirSync(dir, {recursive: true})
  if (fs.lstatSync(dir).isSymbolicLink()) throw Error('dist debe ser una carpeta local')
  const out = fs.mkdtempSync(path.join(dir, 'fuentes-'))
  for (const [file, data] of files) {
    const dest = path.join(out, file)
    fs.mkdirSync(path.dirname(dest), {recursive: true})
    fs.writeFileSync(dest, data, {flag: 'wx'})
  }
  console.log(out)
}
