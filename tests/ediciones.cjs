const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const {createHash} = require('node:crypto')
const edition = require('../tools/edicion.cjs')
const hash = bytes => createHash('sha256').update(bytes).digest('hex')
const local = edition('local')
const audio = local.load('audio.json')
const library = local.load('var/vinilos/inventario.json').filter(row => row.file)
const manifest = require('../src/config/audio.json')
const expected = Object.fromEntries(['song','mei','meowl',...(audio.pet?['pet']:[])].map(id => [
  id, hash(fs.readFileSync(path.join(local.root, audio[id])))
]))

function verify(mode) {
  const e = edition(mode)
  const html = fs.readFileSync(e.html, 'utf8')
  function value(key, next) {
    const offset = html.indexOf(key)
    const end = html.indexOf(next, offset)
    assert.ok(offset >= 0 && end > offset, 'Falta el bloque ' + key)
    return JSON.parse(html.slice(offset + key.length, end))
  }
  const tracks = value(',tracks=', ',collection=')
  const albums = value(',collection=', ';document.currentScript.remove()')
  const pictures = value('const cuadros=', ',keepsake=')
  const book = value(',keepsake=', ',tracks=')
  assert.equal(Boolean(book), e.personal)
  const profile = local.load('personal.json')
  const names = e.personal || (mode === 'local' && profile.localPictures === true) ? profile.pictures : []
  assert.equal(pictures.length, names.length)
  names.forEach((name,i) => {
    const original = fs.readFileSync(path.join(e.root,'assets/private/cuadros',name))
    assert.equal(hash(Buffer.from(pictures[i].split(',')[1],'base64')),hash(original))
  })
  assert.deepEqual(Object.keys(tracks).sort(), Object.keys(manifest).sort())
  for (const [id, data] of Object.entries(tracks)) {
    const actual = hash(Buffer.from(data,'base64'))
    assert.equal(actual, e.local && expected[id] || hash(fs.readFileSync(manifest[id])), id)
  }
  if (e.personal) {
    const input = e.load('content/private/lectura.json')
    assert.ok(JSON.stringify(book.pages) === JSON.stringify(input.pages), 'Pliegos diferentes')
    assert.ok(JSON.stringify(book.letter) === JSON.stringify(input.letter), 'Carta diferente')
    assert.equal(Object.keys(book.images).length, Object.keys(input.photos).length)
  }
  const songs = albums.flatMap(a => a.songs)
  assert.equal(songs.length, e.local ? library.length : 0)
  if (e.local) {
    assert.equal(songs[0].id, 'song')
    assert.ok(songs.slice(1).every(s => s.data?.length))
    assert.equal(albums.length, new Set(library.map(row => path.dirname(row.file))).size)
    assert.ok(songs.every((song,i) => song.title === library[i].title), 'Orden de pistas diferente')
  }
  console.log(mode, albums.length, 'vinilos,', songs.length, 'pistas locales,', pictures.length, 'cuadros personales')
  return hash(JSON.stringify(albums))
}
verify('public')
assert.equal(verify('local'), verify('personal'), 'Las colecciones deben coincidir')
