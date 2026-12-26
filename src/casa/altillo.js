import * as T from 'three'
import {atticY} from './ventanas.js'
// Recortar triángulos con interpolación de UV, normales, color y coordenadas de tabla.
// Solo se recorta el revestimiento del altillo. El resto de la fachada queda idéntico.
export function abrirAltillo(geo){
 const attrs=Object.entries(geo.attributes),out=attrs.map(()=>[])
 const vertex=i=>attrs.flatMap(([,a])=>Array.from(a.array.subarray(i*a.itemSize,(i+1)*a.itemSize)))
 function emit(poly){
  for(let i=2;i<poly.length;i++)for(const v of [poly[0],poly[i-1],poly[i]]){
   let k=0
   for(let j=0;j<attrs.length;j++){
    const n=attrs[j][1].itemSize
    for(let l=0;l<n;l++)out[j].push(v[k++])
   }
  }
 }
 for(let i=0;i<geo.attributes.position.count;i+=3){
  let poly=[vertex(i),vertex(i+1),vertex(i+2)]
  for(const [axis,cut,sign] of [[1,atticY-.345,1],[1,atticY+.345,-1],[0,-.37,1],[0,.37,-1]]){
   const keep=[],outside=[]
   for(let j=0;j<poly.length;j++){
    const a=poly[j],b=poly[(j+1)%poly.length]
    const da=(a[axis]-cut)*sign,db=(b[axis]-cut)*sign
    ;(da>=0?keep:outside).push(a)
    if((da>=0)!==(db>=0)){
     const v=a.map((x,k)=>x+(b[k]-x)*da/(da-db))
     keep.push(v);outside.push(v)
    }
   }
   emit(outside);poly=keep
   if(!poly.length)break
  }
 }
 const result=new T.BufferGeometry()
 attrs.forEach(([key,a],i)=>result.setAttribute(key,new T.Float32BufferAttribute(out[i],a.itemSize)))
 return result
}
