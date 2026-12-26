// Empaquetar solo la entrega jugable. Las ediciones locales nunca se escriben en dist público.
const fs = require('node:fs')
const path = require('node:path')
const {execFileSync} = require('node:child_process')
const edition = require('./edicion.cjs')(process.argv[2])
const {version} = require('../package.json')
const out = edition.output
const christmas = edition.mode === 'navidad'
const notice = christmas ? 'Navidad con música, vinilos y cuadros. Proyecto personal de nelsonjhongp.' : edition.local
  ? 'COPIA PRIVADA. Incluye la biblioteca y puede incluir fotos personales. No compartir.'
  : 'Edición de demostración con sonido ambiental.'
const notes = [
  'INVIERNO  ·  ' + version, notice, '',
  'Extrae el ZIP completo antes de jugar. Elige una de estas opciones.',
  '1. Abre ' + path.basename(edition.exe) + ' en Windows x64 con .NET Framework 4.8 y WebView2.',
  '2. Abre Invierno.html en Chrome con WebGL 2. No requiere servidor ni conexión.',
  '',
  'Haz clic para empezar. WASD para caminar, ratón para mirar, Mayús para correr.',
  'E para interactuar, R para acariciar, A y D para pasar páginas, P para pausar.',
  'El juego guarda ajustes locales. La aplicación usa un perfil en %LOCALAPPDATA%.',
  'Consulta Licencias.txt para los avisos de terceros.'
]
if(christmas)notes.splice(2,notes.length,'',fs.readFileSync('docs/MANUAL.txt','utf8').replaceAll('\r\n','\n').replaceAll('\n','\r\n'))
fs.writeFileSync(path.join(out,'LEEME.txt'),notes.join('\r\n')+'\r\n')
const label = christmas ? 'navidad' : edition.local ? 'PRIVADO-' + edition.mode : 'demo'
const file = 'Invierno-' + version + '-' + label + '-portable.zip'
const entries = [path.basename(edition.exe),'Invierno.html','LEEME.txt','Licencias.txt']
fs.copyFileSync('LICENSE',path.join(out,'MIT.txt'))
entries.push('MIT.txt')
execFileSync('tar.exe',['-a','-cf',file,...entries],{cwd:out})
console.log(path.join(out,file))
