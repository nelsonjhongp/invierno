const fs=require('node:fs'),path=require('node:path')
module.exports=function vinilos(root,record){
 const index=path.join(root,'inventario.json')
 if(!fs.existsSync(index))throw Error('Falta el inventario local de vinilos')
 const albums=new Map()
 for(const row of JSON.parse(fs.readFileSync(index,'utf8'))){
   if(!row.file)continue
   const file=path.resolve(root,row.file),dir=path.dirname(file)
   if(path.dirname(dir)!==root||path.extname(file)!=='.mp3')throw Error('Ruta de vinilo inválida')
   if(!albums.has(dir)){
     const cover=path.join(dir,'cover.jpg')
     const image=fs.existsSync(cover)?'data:image/jpeg;base64,'+fs.readFileSync(cover,'base64'):null
     albums.set(dir,{name:row.album,artist:row.artist,image,songs:[]})
   }
   const album=albums.get(dir)
   const main=row.artist===record.artist&&row.title===record.title&&row.album===record.album
   const id=main?'song':'vinilo-'+albums.size+'-'+album.songs.length
   album.id??=id
   album.songs.push({id,title:row.title,seconds:row.seconds,data:main?undefined:fs.readFileSync(file,'base64')})
 }
 const records=[...albums.values()]
 if(records[0]?.id!=='song')throw Error('El primer vinilo debe empezar con la pista de entrada')
 return records
}
