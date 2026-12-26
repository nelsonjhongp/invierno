import {createReader} from '../album.js'

// El lector secundario prepara sólo el pliego vecino, fuera del documento.
export function prepararFondo(keepsake){
 const panel=document.createElement('section'),contenido=document.createElement('article')
 const datos={...keepsake,pages:[null]}
 const lector=createReader(panel,contenido,document.createElement('footer'),()=>{},datos,()=> 'hojas')
 return (h,d)=>{
  const folio=Number(h.dataset.folio)+2*d
  datos.pages[0]=keepsake.pages[Math.floor((folio-1)/2)]
  lector.open('book')
  const fondo=contenido.firstChild.children[d>0?1:0]
  fondo.dataset.folio=folio
  fondo.inert=true
  fondo.classList.add('turning')
  fondo.classList.toggle('back',d<0)
  h.parentElement.append(fondo)
  const curva=curvar(h,d)
  return {mover:curva.mover,quitar(){fondo.remove();curva.quitar()}}
 }
}
// Cada franja conserva su longitud. Su extremo es el inicio de la siguiente.
export function medirHoja(pagina){
 const {width:ancho,height:alto}=pagina.getBoundingClientRect()
 return {ancho,alto,top:pagina.offsetTop}
}
export function curvar(pagina,d,{ancho,alto,top}=medirHoja(pagina)){
 const capa=document.createElement('div')
 capa.className=d<0?'curva izquierda':'curva'
 capa.inert=true
 capa.style.cssText='top:'+top+'px;left:50%;height:'+alto+'px'
 const base=pagina.cloneNode(true)
 base.querySelectorAll('.borde').forEach(b=>b.remove())
 base.className='leaf'
 base.style.cssText='position:absolute;top:0;width:'+ancho+'px;height:'+alto+'px;box-shadow:none'
 const n=8,paso=ancho/n
 const partes=Array.from({length:n},(_,i)=>{
  const tira=document.createElement('div'),copia=base.cloneNode(true)
  tira.style.width=(paso+1.3)+'px'
  copia.style.left=-(d>0?i:n-1-i)*paso+'px'
  const sombra=document.createElement('i')
  tira.append(copia,sombra)
  capa.append(tira)
  return tira
 })
 pagina.parentElement.append(capa)
 pagina.style.opacity=0
 return {
  mover(t){
   let x=0,z=0
   partes.forEach((p,i)=>{
    const ang=t*Math.PI/2+Math.sin(t*Math.PI)*(.56-.99*(i+.5)/n)
    const dx=d*paso*Math.cos(ang),dz=paso*Math.sin(ang)
    if(d<0){x+=dx;z+=dz}
    p.style.transform='translate3d('+x+'px,0,'+z+'px) rotateY('+(-d*ang)+'rad)'
    p.lastChild.style.opacity=.26*(1-Math.cos(ang))
    if(d>0){x+=dx;z+=dz}
   })
  },
  quitar(){capa.remove();pagina.style.opacity=''}
 }
}
export function animar(ms,frame,fin){
 const inicio=performance.now()
 function paso(now){
  const t=Math.min(1,Math.max(0,(now-inicio)/ms))
  frame(t)
  if(t<1)requestAnimationFrame(paso)
  else fin()
 }
 requestAnimationFrame(paso)
}

