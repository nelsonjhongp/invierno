import {tr} from '../idioma.js'
import {encuadernar,pasarHoja,estilos} from './encuadernacion.js'
import styles from './album.css'

const sketches={
 pine:'M19 87Q55 53 78 13M30 76L29 47M34 72L37 36M39 67L44 31M46 59L50 23M53 51L60 18M60 43L70 10M69 30L74 8M30 76L62 72M36 70L73 60M43 62L80 53M51 53L83 43M58 45L87 32M66 33L87 23M72 23L85 14M32 74L13 52M30 72L15 62M33 74L42 87M36 71L53 82',
 duck:'M13 45L25 40C25 18 57 23 49 45L45 53Q64 59 83 44Q80 77 48 74Q18 73 31 49ZM34 37h2M40 59Q48 72 68 57M9 80h44m7 0h21M32 86h37',
 stars:'M32 14Q32 42 12 45Q32 45 32 73Q34 47 52 45Q33 42 32 14M69 44Q69 62 55 65Q69 65 69 82Q70 66 84 65Q70 62 69 44M66 9v20m-9-10h18'
}
export function createReader(panel,content,keys,send,data,estilo){
 const style=document.createElement('style')
 style.textContent=styles+estilos
 const libro=encuadernar(content,keys,button)
 let acabado
 document.head.append(style)
 let index=0,viewer,source
 const last=data.pages.length-1
 function button(label,text,action){
   const b=document.createElement('button')
   b.type='button'
   b.setAttribute('aria-label',label)
   b.textContent=text
   b.onclick=action
   return b
 }
 function dismiss(){
   if(!viewer)return
   viewer.querySelector('video')?.pause()
   viewer.remove()
   viewer=null
   content.inert=keys.inert=false
   source.focus()
 }
 function enlarge(name,b){
   source=b
   viewer=document.createElement('div')
   viewer.className='viewer'
   const close=button(tr('Volver al libro'),'×',dismiss)
   const video=data.videos[name]
   const media=document.createElement(video?'video':'img')
   media.setAttribute('aria-label',data.photos[name])
   if(video){
     media.muted=media.controls=media.playsInline=true
     media.poster=data.images[name]
   }else media.alt=data.photos[name]
   media.src=video||data.originals?.[name]||data.images[name]
   viewer.append(media,close)
   viewer.onclick=e=>{if(e.target===viewer||!video)dismiss()}
   content.inert=keys.inert=true
   panel.append(viewer)
   close.focus()
   if(video)media.play().catch(()=>{})
 }
 function item(name){
   if(data.images[name]){
     const clip=data.videos[name]
     const b=button((clip?tr('Reproducir vídeo · '):tr('Ampliar · '))+data.photos[name],'',()=>enlarge(name,b))
     b.className='print '+name+(clip?' clip':'')
     const img=new Image()
     img.alt=data.photos[name]
     img.src=data.images[name]
     const frame=document.createElement('span')
     frame.append(img)
     b.append(frame)
     return b
   }
   const el=document.createElement('div')
   if(sketches[name]){
     el.className='sketch '+name
     el.innerHTML='<svg aria-hidden="true" viewBox="0 0 100 100"><path d="'+sketches[name]+'"/></svg>'
   }else if(name==='title'){
     el.className='dedication'
     el.textContent=data.title
     const date=document.createElement('small')
     date.textContent=data.date
     el.append(date)
   }else el.textContent=name
   return el
 }
 function turn(d){
   libro.retirar()
   const old=content.querySelectorAll('.leaf')[d>0?1:0]
   const spread=document.createElement('div')
   spread.className='spread'
   for(const parts of data.pages[index]){
     const leaf=document.createElement('div')
     leaf.className='leaf'
     if(data.navidad)leaf.classList.add('navidad',spread.childElementCount?'relato':'foto')
     if(acabado!=='original')leaf.dataset.folio=String(2*index+spread.childElementCount+1)
     leaf.append(...parts.map(item))
     spread.append(leaf)
   }
   content.replaceChildren(spread)
   if(d&&old&&acabado!=='original')pasarHoja(spread,old,d)
   else if(d&&old&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
     old.inert=true
     old.classList.add('turning')
     old.classList.toggle('back',d<0)
     spread.append(old)
     const axis=matchMedia('(max-aspect-ratio: 4/5)').matches?'X':'Y'
     old.animate([{transform:'none'},{transform:'rotate'+axis+'('+(axis==='X'?d:-d)*96+'deg)',filter:'brightness(.65)'}],{duration:340,easing:'ease-in'}).onfinish=()=>old.remove()
   }
   const prev=button(tr('Página anterior'),'‹',()=>send('KeyA'))
   const next=button(tr('Página siguiente'),'›',()=>send('KeyD'))
   prev.disabled=index===0
   next.disabled=index===last
   const count=document.createElement('span')
   count.setAttribute('aria-live','polite')
   count.textContent=(index+1)+' / '+data.pages.length
   keys.replaceChildren(prev,count,next,button(tr('Cerrar libro'),panel.classList.contains('cabin')?'×':tr('Cerrar · E'),()=>send('KeyE')))
   if(acabado!=='original')libro.configurar(spread,index,last,acabado)
   const active=(d<0&&!prev.disabled)||next.disabled?prev:next
   active.focus({preventScroll:true})
 }
 function open(mode){
   acabado=estilo?.()??(panel.classList.contains('cabin')?'tapa':'original')
   document.exitPointerLock?.()
   panel.classList.add('reading')
   panel.setAttribute('role','dialog')
   panel.setAttribute('aria-label',mode==='book'?tr('Álbum'):tr('Carta'))
   content.className='reader'
   // La carta comparte el panel con el álbum. Solo el lector original
   // vuelve al primer pliego cada vez que se abre.
   if(acabado!=='hojas')index=0
   if(mode==='book'){
    turn(0)
    if(acabado==='tapa'&&!matchMedia('(prefers-reduced-motion: reduce)').matches)libro.mostrar(true)
    return
   }
   const note=document.createElement('div')
   note.className='letter'
   note.tabIndex=0
   for(const line of [data.letter.title,...data.letter.lines]){
     const p=document.createElement('p')
     p.textContent=line
     note.append(p)
   }
   content.replaceChildren(note)
   keys.replaceChildren(button(tr('Guardar carta'),panel.classList.contains('cabin')?tr('Guardar · Esc'):tr('Guardar · E'),()=>send('KeyE')))
   note.focus({preventScroll:true})
 }
 let touch
 content.addEventListener('touchstart',e=>{
   touch=e.touches.length===1?e.touches[0]:null
 },{passive:true})
 content.addEventListener('touchend',e=>{
   if(!touch||!content.querySelector('.spread'))return
   const end=e.changedTouches[0]
   const dx=end.clientX-touch.clientX,dy=end.clientY-touch.clientY
   touch=null
   if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5){
     if(e.cancelable)e.preventDefault()
     send(dx<0?'KeyD':'KeyA')
   }
 })
 panel.addEventListener('keydown',e=>{
   if(e.key!=='Tab'||!panel.classList.contains('reading'))return
   const list=[...(viewer||panel).querySelectorAll('button:enabled,video,.letter')].filter(b=>!b.closest('[inert]'))
   const target=list.indexOf(document.activeElement)+(e.shiftKey?-1:1)
   e.preventDefault()
   list[(target+list.length)%list.length].focus()
 })
 function input(code,sound){
   if(viewer){
     if(['Escape','KeyQ','KeyE'].includes(code))dismiss()
     return true
   }
   if(libro.visible&&['Space','Enter'].includes(code)){libro.abrir();return true}
   const d={KeyA:-1,ArrowLeft:-1,KeyD:1,ArrowRight:1}[code]
   if(!d||!content.querySelector('.spread'))return false
   if(libro.visible)libro.retirar()
   if(index+d>=0&&index+d<=last){
     index+=d
     sound.play('page',.28,1.14)
     turn(d)
   }
   return true
 }
 function clear(){
   libro.retirar()
   dismiss()
   panel.classList.remove('reading')
   panel.removeAttribute('role')
   panel.removeAttribute('aria-label')
   content.replaceChildren()
   keys.replaceChildren()
 }
 return {open,input,clear}
}
