import {bytesMP3} from './carga.js'

// La aguja necesita una pista. La siguiente se prepara durante la reproducción.
export function discos(ctx,buffers){
 const catalogo=new Map(), pendientes=new Map(), recientes=[]
 let activa='song'
 function conservar(id){
   if(id==='song')return
   const i=recientes.indexOf(id)
   if(i>=0)recientes.splice(i,1)
   recientes.push(id)
   while(recientes.length>3){
     const index=recientes.findIndex(k=>k!==activa)
     delete buffers[recientes.splice(index,1)[0]]
   }
 }
 async function cargar(id,signal,progress){
   if(buffers[id]){conservar(id);return buffers[id]}
   const song=catalogo.get(id)
   if(!song)throw Error('Pista desconocida')
   if(!pendientes.has(id)){
     const tarea=(async()=>{
       const bytes=song.data?bytesMP3(song.data).buffer:await window.inviernoWeb?.pista(song,progress,signal)
       if(!bytes)throw Error('Falta el audio del vinilo')
       signal?.throwIfAborted()
       const buffer=await ctx.decodeAudioData(bytes)
       signal?.throwIfAborted()
       buffers[id]=buffer
       conservar(id)
       return buffer
     })().finally(()=>pendientes.delete(id))
     pendientes.set(id,tarea)
   }
   return pendientes.get(id)
 }
 async function preparar(songs,index=0,signal,progress){
   songs.forEach(s=>catalogo.set(s.id,s))
   const id=songs[index].id
   await cargar(id,signal,progress)
   signal?.throwIfAborted()
   activa=id
   progress?.(100)
 }
 return {preparar,cargar,duracion:id=>buffers[id]?.duration||catalogo.get(id)?.seconds||0,
   reproducir(id,next){
     activa=id
     conservar(id)
     if(next)cargar(next).catch(()=>{}) // Se vuelve a intentar al terminar la pista.
   }}
}
