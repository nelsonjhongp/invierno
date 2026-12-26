const fs = require('node:fs')
const path = require('node:path')
const {execFileSync} = require('node:child_process')

module.exports = function recuerdos({root, load, personal, pictureNames}) {
  const folder = path.join(root, 'assets/private')
  const url = (type, bytes) => 'data:' + type + ';base64,' + bytes.toString('base64')
  const pictures = pictureNames.map(name => {
    if (!/^[\w-]+\.(png|jpg)$/.test(name)) throw Error('Nombre de cuadro inválido')
    return url(name.endsWith('.png') ? 'image/png' : 'image/jpeg', fs.readFileSync(path.join(folder,'cuadros',name)))
  })
  if (!personal) return {pictures, css:'', book:null}
  const data = load('content/private/lectura.json')
  function media(id, ext) {
    if (!/^[a-z0-9-]+$/.test(id)) throw Error('Clave de álbum inválida')
    return path.join(folder, id + '.' + ext)
  }
  data.images = {}
  for (const id of Object.keys(data.photos)) {
    if (data.frames?.includes(id)) {
      const jpg = execFileSync('ffmpeg', ['-loglevel','error','-ss','1.5','-i',media(id,'mp4'),
        '-an','-frames:v','1','-q:v','2','-f','image2pipe','-vcodec','mjpeg','pipe:1'], {maxBuffer: 8000000})
      if (!jpg.length) throw Error('Fotograma vacío')
      data.images[id] = url('image/jpeg', jpg)
    } else {
      const png = fs.existsSync(media(id,'png'))
      data.images[id] = url(png ? 'image/png' : 'image/jpeg', fs.readFileSync(media(id, png ? 'png' : 'jpg')))
    }
  }
  data.videos = Object.fromEntries(data.clips.map(id => [id, url('video/mp4', fs.readFileSync(media(id,'mp4')))]))
  const css = fs.readFileSync(path.join(root,'content/private/album.css'), 'utf8')
  if (/<\/style/i.test(css)) throw Error('CSS de álbum inválido')
  return {pictures, css, book: JSON.stringify(data)}
}
