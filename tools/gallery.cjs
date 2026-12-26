const fs=require('node:fs')
const {execFileSync}=require('node:child_process')
for(const args of [['porche','--antes'],['porche'],['rincon']]){
  const [name,...options]=args
  execFileSync(process.execPath,['experiments/'+name+'/revisar.cjs',...options],{stdio:'inherit'})
}
fs.writeFileSync('dist/galeria.html',`<!doctype html><html lang="es"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Invierno · Galerías</title>
<style>body{background:#192323;color:#f7ebd3;max-width:1050px;margin:8vh auto;padding:0 4vw;font:16px system-ui}h1{font:42px Georgia}main{display:grid;gap:24px;grid-template-columns:repeat(auto-fit,minmax(min(100%,360px),1fr))}img{width:100%;border-radius:5px;margin-bottom:10px}a{color:#efd1a1;text-decoration:none;font-size:20px}</style>
<h1>Invierno</h1><p>Capturas del juego en Chrome</p>
<main><a href="rincon/galeria.html"><img src="rincon/sala.jpg" alt="">El rincón de lectura</a><a href="porche/galeria.html"><img src="porche/porche.jpg" alt="">La fachada y el jardín</a></main></html>`)
console.log('Galerías disponibles en dist/galeria.html')
