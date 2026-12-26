const fs=require('fs'),es=require('esbuild')
const path=require('node:path')
const edition=require('./edicion.cjs')(process.argv[2])
fs.mkdirSync(edition.output,{recursive:true})
const manifest=require('../src/config/audio.json')
const allowed=require('./exportacion.json').media
const sources={}
for(const [name,file] of Object.entries(manifest)){
 if(!file.startsWith('assets/audio/')||!allowed[file])throw Error('Audio sin revisar. Consulta docs/PRIVACIDAD.md.')
 const bytes=fs.readFileSync(file)
 const hash=require('node:crypto').createHash('sha256').update(bytes).digest('hex')
 if(hash!==allowed[file])throw Error('Revisa el audio modificado en '+file+' antes de compilar.')
 sources[name]=bytes.toString('base64')
}
async function build(){
const {models,stats,media}=require('./optimizar.cjs')
let albums=[]
if(edition.local){
 const audio=edition.load('audio.json')
 for(const name of ['song','mei','meowl',...(audio.pet?['pet']:[])]){
   sources[name]=fs.readFileSync(path.join(edition.root,audio[name]),'base64')
 }
 albums=require('./vinilos.cjs')(path.join(edition.root,'var/vinilos'),audio.record)
}
const {pictures,css,book}=edition.local ? require('./recuerdos.cjs')(edition) : {pictures:[],css:'',book:null}
const reading=await media(albums,book)
const json=value=>JSON.stringify(value).replaceAll('<','\\u003c')
const bundle=(await es.build({plugins:[models],entryPoints:['src/main.js'],bundle:true,loader:{'.css':'text','.jpg':'dataurl','.glb':'binary'},minify:true,write:false,legalComments:'inline'})).outputFiles[0].text
const license=fs.readFileSync('node_modules/three/LICENSE','utf8')
fs.writeFileSync(edition.html,`<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${edition.title}</title><style>body{margin:0;overflow:hidden;background:#181a21}body>button{position:absolute;inset:0;border:0;background:linear-gradient(transparent 68%,#10141b9c);color:#eee9df;font:15px system-ui;text-shadow:0 1px 6px #111;cursor:pointer;padding-top:78vh;letter-spacing:.03em}canvas{display:block}
#cargando{position:fixed;inset:0;z-index:10;background:radial-gradient(ellipse at 50% 40%,#283347,#111722);color:#fff6e5;text-align:center;pointer-events:none;transition:opacity .42s}
#cargando strong{position:absolute;top:45%;left:0;width:100%;font:normal clamp(19px,min(6.66vh,8.14vw),85px)/1 Georgia;letter-spacing:.23em;text-indent:.105em}
#cargando i{position:absolute;top:33%;left:0;width:100%;font:clamp(21px,4.5vh,46px) Georgia;color:#eed6ac;animation:copo 2s ease-in-out infinite alternate}
#cargando span{position:absolute;left:0;bottom:calc(13% + 22px);width:100%;font:clamp(15px,1.82vh,18px) system-ui;letter-spacing:.03em}
@keyframes copo{from{opacity:.5;transform:rotate(-8deg)}to{opacity:1;transform:rotate(8deg)}}
@media(prefers-reduced-motion:reduce){#cargando i{animation:none}}
${css}</style><button disabled></button><div id="cargando" role="status"><i aria-hidden="true">❄</i><strong>INVIERNO</strong><span>Cargando…</span></div><script>const cuadros=${json(pictures)},keepsake=${reading},tracks=${json(sources)},collection=${json(albums)};document.currentScript.remove()</script><script>${bundle.replaceAll('</script','<\\/script')}</script><!--
${license}
--></html>`)
console.log(edition.html,albums.length,'álbumes locales',pictures.length,'cuadros personales',stats)
}
build().catch(error=>{console.error(error);process.exitCode=1})
