const fs=require('node:fs')
const http=require('node:http')
const {execFileSync}=require('node:child_process')
const edition=require('./edicion.cjs')(process.argv[2])
const target=edition.html
let version=0,timer

function build(){
  execFileSync(process.execPath,['tools/build.cjs',edition.mode],{stdio:'inherit'})
  version++
}
build()
for(const dir of ['src','content','assets',...(edition.local?[edition.root+'/var/vinilos']:[]),...(edition.personal?[edition.root+'/content/private',edition.root+'/assets/private']:[])]){
  fs.watch(dir,{recursive:true},()=>{
    clearTimeout(timer)
    timer=setTimeout(()=>{
      try { build(); console.log('Juego actualizado') }
      catch { console.error('Revisa el cambio. Se conserva la última compilación válida.') }
    },180)
  })
}
const server=http.createServer((req,res)=>{
  res.setHeader('Cache-Control','no-store')
  if(req.url==='/version')return res.end(String(version))
  if(!['/','/Invierno.html'].includes(req.url))return res.writeHead(404).end()
  res.setHeader('Content-Type','text/html; charset=utf-8')
  const reload='<script>setInterval(async()=>{try{if(await (await fetch("/version")).text()!=="'+version+'")location.reload()}catch{}},1000)</script>'
  res.end(fs.readFileSync(target,'utf8').replace('</html>',reload+'</html>'))
})
const port=Number(process.env.PORT||({public:5173,local:5174,personal:5175})[edition.mode])
server.listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port))
