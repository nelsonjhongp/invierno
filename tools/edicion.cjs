const path = require('node:path')
const fs = require('node:fs')

// La edición pública no consulta el entorno local ni examina carpetas hermanas.
module.exports = function edition(mode = 'public') {
  if (mode === 'navidad') {
    const output = 'dist/navidad'
    return {mode, output, title:'Invierno', local:false, personal:false,
      html:path.join(output,'Invierno.html'), exe:path.join(output,'Invierno.exe')}
  }
  if (!['public', 'local', 'personal'].includes(mode)) throw Error('Edición desconocida')
  const personal = mode === 'personal'
  const local = mode !== 'public'
  const root = local ? path.resolve(process.env.INVIERNO_DATOS || '../invierno-private') : null
  const output = local ? path.join(root, 'dist', mode) : 'dist'
  const load = file => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'))
  const settings = personal || (local && fs.existsSync(path.join(root,'personal.json')))
    ? load('personal.json') : null
  const profile = personal ? settings : null
  const pictureNames = personal || settings?.localPictures === true ? settings.pictures : []
  if (!Array.isArray(pictureNames) || (pictureNames.length !== 0 && pictureNames.length !== 3)) {
    throw Error('Configura los tres cuadros o deja la lista vacía')
  }
  const title = profile?.title || 'Invierno'
  if (!/^[\p{L}\p{N} ._-]{1,80}$/u.test(title)) throw Error('Título de edición inválido')
  return {mode, local, personal, root, output, load, profile, pictureNames, title,
    html: path.join(output, 'Invierno.html'), exe: path.join(output, title + '.exe')}
}
