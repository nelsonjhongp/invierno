// Inventario privado. Solo se leen archivos locales, sin credenciales ni red.
const fs = require('node:fs')
const path = require('node:path')
const {execFileSync} = require('node:child_process')
const {root,load}=require('./edicion.cjs')('local')
const selection=load('content/seleccion-vinilos.json')
const {record,song}=load('audio.json')
const library=process.env.INVIERNO_MUSICA || load('biblioteca.json').library
const out=path.join(root,'var/vinilos')
const norm = s => s.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g,'')
const safe = s => s.replace(/[\\/:*?"<>|]/g, '_')
const html = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const run = (bin,args) => execFileSync(bin,args,{windowsHide:true,encoding:'utf8'})
for(const bin of ['ffprobe','ffmpeg']) run(bin,['-version'])
fs.mkdirSync(out,{recursive:true})
const files = fs.readdirSync(library,{recursive:true,withFileTypes:true})
  .filter(f=>f.isFile() && /\.mp3$/i.test(f.name)).map(f=>path.join(f.parentPath,f.name))
const intro = path.resolve(root,song)
if(fs.existsSync(intro)) files.push(intro)
const tracks = []
for(const file of files){
  try {
    const {format,streams} = JSON.parse(run('ffprobe',['-v','error','-show_entries',
      'format=duration:format_tags=title,artist,album,track:stream=codec_type:stream_disposition=attached_pic','-of','json',file]))
    if(!streams.some(s=>s.codec_type==='audio')) continue
    const tags = Object.fromEntries(Object.entries(format.tags||{}).map(([k,v])=>[k.toLowerCase(),v]))
    if(file===intro) Object.assign(tags,record)
    tracks.push({file,...tags,seconds:Math.round(+format.duration),art:streams.some(s=>s.disposition?.attached_pic)})
  } catch(e){console.warn('No se pudo leer',file,e.message)}
}
const rows = [], cards = []
for(const [artist,album,titles,singles={}] of selection){
  const folder = safe(artist+' - '+album)
  const dir = path.join(out,folder)
  const cover = path.join(dir,'cover.jpg')
  const songs = []
  for(const [i,title] of titles.entries()){
    const candidates = tracks.filter(t=>norm(t.artist||'')===norm(artist)&&norm(t.title||'')===norm(title))
    const editions = candidates.filter(t=>norm(t.album||'')===norm(album))
    // Mantener la versión ambiental del juego y aprovechar la portada de la otra copia.
    const single = singles[title] && candidates.find(item=>item.album===singles[title])
    const t = editions.find(item=>item.file===intro) || editions[0] || single
    const artwork = editions.find(item=>item.art)
    const row = {artist,album,title,search:'https://www.deezer.com/search/'+encodeURIComponent(artist+' '+title)}
    rows.push(row)
    let state = candidates.length?'Revisar edición':'Pendiente'
    if(t){
      fs.mkdirSync(dir,{recursive:true})
      const name = String(i+1).padStart(2,'0')+' - '+safe(title)+'.mp3'
      const target = path.join(dir,name)
      if(!fs.existsSync(target)) fs.copyFileSync(t.file,target,fs.constants.COPYFILE_EXCL)
      if(fs.readFileSync(target).equals(fs.readFileSync(t.file))){
        Object.assign(row,{file:folder+'/'+name,seconds:t.seconds,track:t.track})
        if(t===single) row.sourceAlbum=t.album
        state = Math.floor(t.seconds/60)+':'+String(t.seconds%60).padStart(2,'0')
        if(t===single) state+=' · sencillo'
        if(t!==single && !fs.existsSync(cover)){
          const jpg = path.join(path.dirname(t.file),'cover.jpg')
          if(path.dirname(t.file)!==path.resolve(library)&&fs.existsSync(jpg))
            fs.copyFileSync(jpg,cover,fs.constants.COPYFILE_EXCL)
          else if(artwork) run('ffmpeg',['-v','error','-n','-i',artwork.file,'-map','0:v:0','-frames:v','1',cover])
        }
      } else state='Revisar copia existente'
    }
    row.status = row.file?'Lista':state
    songs.push('<li><span>'+html(title)+'</span><small>'+state+'</small>'+
      (row.file?'':'<a target="_blank" rel="noreferrer" href="'+row.search+'">Buscar en Deezer ↗</a>')+'</li>')
  }
  const art = fs.existsSync(cover)?'<img alt="" src="'+encodeURIComponent(folder)+'/cover.jpg">':'<aside>Sin portada</aside>'
  cards.push('<article>'+art+'<div><b>'+html(artist)+'</b><h2>'+html(album)+'</h2><ul>'+songs.join('')+'</ul></div></article>')
}
const count = rows.filter(r=>r.file).length
const summary = count+' de '+rows.length+' pistas listas · '+selection.length+' vinilos'
fs.writeFileSync(path.join(out,'inventario.json'),JSON.stringify(rows,null,2))
fs.writeFileSync(path.join(out,'index.html'),`<!doctype html><html lang="es"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Invierno · Vinilos</title>
<style>
body{background:#162523;color:#f6ebd7;font:16px/1.45 system-ui;max-width:820px;margin:5vh auto;padding:0 5%}
h1,h2{font:normal 2rem Georgia;margin:4px 0 12px}h1{font-size:3rem}b,small,p{color:#becec3}
article{display:flex;gap:5%;padding:24px 0;border-top:1px solid #42554d}img,aside{width:22%;aspect-ratio:1;align-self:start}
aside{display:grid;place-items:center;background:#253933;color:#becec3;font-size:.8rem}div{flex:1}
ul{padding:0;margin:0}li{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:5px 0}span{margin-right:auto}
a{color:#ffcc8b;font-size:.9rem}h2{font-size:1.55rem}</style>
<h1>Vinilos de Invierno</h1><b>${summary}</b>
<p>Comprueba el álbum al buscar. Cuando tengas nuevos MP3 en tu biblioteca local, vuelve a ejecutar npm run vinilos para actualizar esta lista.</p>
${cards.join('')}</html>`)
console.log(summary)
