// Conservar los bytes originales. El contexto y el reloj del disco nacen con el clic.
export function bytesMP3(data){
 if(Uint8Array.fromBase64)return Uint8Array.fromBase64(data)
 const raw=atob(data),bytes=new Uint8Array(raw.length)
 for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
 return bytes
}
export function prepararPistas(tracks){
 return Object.fromEntries(Object.entries(tracks).map(([id,data])=>[id,bytesMP3(data)]))
}
