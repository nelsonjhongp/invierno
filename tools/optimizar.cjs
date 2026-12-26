const fs=require('node:fs'),sharp=require('sharp')
const stats={metadata:0,models:0,photos:0,images:0}
function audio(data){
 const b=Buffer.from(data,'base64')
 if(b.toString('ascii',0,3)!=='ID3'||b[3]!==3||b[5]!==0)return data
 const start=10+b.subarray(6,10).reduce((s,x)=>s*128+x,0)
 if(b[start]!==255||(b[start+1]&224)!==224)return data
 stats.metadata+=start
 return b.subarray(start).toString('base64')
}
async function foto(url){
 if(!url?.startsWith('data:image/jpeg;'))return url
 const original=Buffer.from(url.split(',')[1],'base64')
 const webp=await sharp(original).autoOrient().webp({quality:93,smartSubsample:true}).toBuffer()
 if(webp.length>=original.length)return url
 const pixels=b=>sharp(b).autoOrient().removeAlpha().raw().toBuffer()
 const a=await pixels(original),b=await pixels(webp)
 if(a.length!==b.length)return url
 let error=0
 for(let i=0;i<a.length;i++)error+=(a[i]-b[i])**2
 if(error/a.length>6.5)return url
 stats.photos+=original.length-webp.length
 stats.images++
 return 'data:image/webp;base64,'+webp.toString('base64')
}
async function media(albums,book){
 for(const album of albums){
  album.image=await foto(album.image)
  for(const song of album.songs)if(song.data)song.data=audio(song.data)
 }
 if(!book)return null
 const data=JSON.parse(book)
 data.originals={}
 for(const id in data.images){
  const url=await foto(data.images[id])
  const raw=Buffer.from(url.split(',')[1],'base64')
  const {width,height}=await sharp(raw).metadata()
  data.images[id]=url
  if(Math.max(width,height)<=1024)continue
  const preview=await sharp(raw).autoOrient().resize(768,768,{fit:'inside'}).webp({quality:91}).toBuffer()
  data.originals[id]=url
  data.images[id]='data:image/webp;base64,'+preview.toString('base64')
 }
 return JSON.stringify(data).replaceAll('<','\\u003c')
}
const pad=n=>(4-n%4)%4
function chunk(type,data){
 const head=Buffer.alloc(8)
 head.writeUInt32LE(data.length,0)
 head.write(type,4)
 return Buffer.concat([head,data])
}
// Solo se sustituyen imágenes que conservan todos sus píxeles RGBA.
async function model(file){
 const source=fs.readFileSync(file),end=20+source.readUInt32LE(12)
 const g=JSON.parse(source.subarray(20,end)),bin=source.subarray(end+8)
 if(!g.images?.length||g.buffers.length!==1)return source
 const parts=[]
 let offset=0
 for(const [i,v] of g.bufferViews.entries()){
  const start=v.byteOffset||0
  let data=bin.subarray(start,start+v.byteLength)
  const img=g.images.find(x=>x.bufferView===i)
  if(img?.mimeType==='image/png'){
   const webp=await sharp(data).webp({lossless:true,effort:4}).toBuffer()
   const rgba=b=>sharp(b).ensureAlpha().raw().toBuffer()
   if(webp.length<data.length&&(await rgba(webp)).equals(await rgba(data))){
    data=webp
    img.mimeType='image/webp'
    for(const tex of g.textures.filter(t=>g.images[t.source]===img)){
     tex.extensions={...tex.extensions,EXT_texture_webp:{source:tex.source}}
     delete tex.source
    }
    for(const k of ['extensionsUsed','extensionsRequired'])g[k]=[...new Set([...(g[k]||[]),'EXT_texture_webp'])]
   }
  }
  v.byteOffset=offset
  v.byteLength=data.length
  parts.push(data,Buffer.alloc(pad(data.length)))
  offset+=data.length+pad(data.length)
 }
 g.buffers[0].byteLength=offset
 const json=Buffer.from(JSON.stringify(g)),head=Buffer.from(source.subarray(0,12))
 const result=Buffer.concat([head,chunk('JSON',Buffer.concat([json,Buffer.alloc(pad(json.length),32)])),chunk('BIN\0',Buffer.concat(parts))])
 if(result.length>=source.length)return source
 result.writeUInt32LE(result.length,8)
 stats.models+=source.length-result.length
 return result
}
const models={name:'peluches',setup(build){
 build.onLoad({filter:/[\\/]personajes[\\/].*\.glb$/},async args=>({contents:await model(args.path),loader:'binary'}))
}}
module.exports={media,models,stats}
