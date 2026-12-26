const fs=require('fs'), es=require('esbuild')
const stats=require('./models/mallas.json')
const files={}
fs.mkdirSync('dist/modelos',{recursive:true})
function chunk(data,type,fill=0){
  const n=Math.ceil(data.length/4)*4, b=Buffer.alloc(n+8,fill)
  b.writeUInt32LE(n); b.write(type,4); data.copy(b,8)
  return b
}
for(const key of Object.keys(stats)){
  const b=fs.readFileSync('assets/models/estudios/early-ps2/'+key+'.glb')
  const n=b.readUInt32LE(12), j=JSON.parse(b.toString('utf8',20,20+n))
  const view=j.bufferViews[j.images[0].bufferView]
  if(j.bufferViews.some(v=>v.byteOffset>view.byteOffset))throw Error('La imagen debe estar al final')
  const png=fs.readFileSync('tools/models/'+key+'.png')
  view.byteLength=png.length
  const bin=Buffer.concat([b.subarray(28+n,28+n+view.byteOffset),png])
  j.buffers[0].byteLength=bin.length
  if(key==='Abeto')j.materials[0].doubleSided=true
  const small=Buffer.concat([b.subarray(0,12),chunk(Buffer.from(JSON.stringify(j)),'JSON',32),chunk(bin,'BIN\0')])
  small.writeUInt32LE(small.length,8)
  fs.writeFileSync('dist/modelos/'+key+'.glb',small)
  files[key]=[b,small].map(x=>({bytes:x.length,data:x.toString('base64')}))
  console.log(key,b.length,small.length)
}
const js=es.buildSync({entryPoints:['tools/models/visor.js'],bundle:true,minify:true,write:false}).outputFiles[0].text
fs.writeFileSync('dist/Visor.html',fs.readFileSync('tools/models/visor.html','utf8')+'<script>const files='+JSON.stringify(files)+',stats='+JSON.stringify(stats)+';'+js.replaceAll('</script','<\\/script')+'</script>')
