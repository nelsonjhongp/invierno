import {tr} from '../idioma.js'
// La misma ruta de entrada sirve para los atajos y para los clics.
const two=n=>String(n).padStart(2,'0')
const duration=s=>s?Math.floor(s/60)+':'+two(s%60):''
function element(tag,text='',className=''){
 const el=document.createElement(tag)
 el.className=className
 el.textContent=text
 return el
}
export function carousel(header,content,footer,send){
 const panel=header.parentElement
 function button(code,key,label){
   const b=element('button')
   b.type='button'
   b.dataset.key=code
   b.append(element('kbd',key),label)
   b.onclick=e=>{e.stopPropagation();send(code)}
   return b
 }
 function sleeve(album,index){
   const card=element('div','','album')
   const jacket=element('div','','jacket')
   const img=element('img')
   img.alt=album.name
   img.src=album.image
   const back=element('div','','reverse')
   back.style.setProperty('--art','url("'+album.image+'")')
   back.append(element('small',album.artist),element('h3',album.name))
   for(const [i,s] of (album.songs||[]).entries()){
     const row=element('button')
     row.type='button'
     row.append(element('small',two(i+1)),element('span',s.title),element('small',duration(s.seconds)))
     row.onclick=e=>{e.stopPropagation();send('Track'+i)}
     back.append(row)
   }
   back.append(element('small','I N V I E R N O'))
   jacket.append(img,back)
   card.append(jacket,element('strong',album.name),element('span',album.artist))
   card.onclick=()=>send(card.classList.contains('chosen')?'KeyE':'Album'+index)
   return card
 }
 function nav(code,symbol,label){
   const b=element('button',symbol,'step')
   b.type='button'
   b.title=label
   b.setAttribute('aria-label',label)
   b.dataset.key=code
   b.onclick=()=>send(code)
   return b
 }
 return function render(albums,index,track,view,sound,rebuild){
   const focused=document.activeElement?.matches(':focus-visible')&&document.activeElement.dataset.key
   const album=albums[index],songs=album.songs||[album],song=songs[track]
   const n=albums.length,flipped=view==='back'
   const current=song.id===sound?.current,playing=current&&!sound.paused
   content.className='albums'
   if(rebuild||content.children.length!==n)content.replaceChildren(...albums.map(sleeve))
   header.replaceChildren(element('span',tr('Colección de vinilos')),element('small',two(index+1)+' / '+two(n)))
   for(const [i,card] of Array.from(content.children).entries()){
     const delta=(i-index+n+Math.floor(n/2))%n-Math.floor(n/2)
     const d=Math.abs(delta),turn=!d&&flipped
     card.classList.toggle('chosen',!d)
     card.classList.toggle('turned',turn)
     card.setAttribute('aria-hidden',d>3)
     const back=card.querySelector('.reverse')
     back.inert=!turn
     if(turn)Array.from(back.querySelectorAll('button')).forEach((b,j)=>b.setAttribute('aria-pressed',j===track))
     const props={shift:Math.sign(delta)*(.51+.34*Math.min(d,4)),turn:-Math.sign(delta)*44+'deg',zoom:d?.78:1,order:n-d,opacity:[1,.67,.38,.14][d]??0}
     for(const [key,value] of Object.entries(props))card.style.setProperty('--'+key,value)
   }
   const line=element('div','','pista')
   line.setAttribute('aria-live','polite')
   if(songs.length>1)line.append(nav('ArrowUp','‹',tr('Pista anterior (↑)')),element('small',two(track+1)+' / '+two(songs.length)))
   line.append(element('span',song.title||album.name),element('small',duration(song.seconds)))
   if(songs.length>1)line.append(nav('ArrowDown','›',tr('Pista siguiente (↓)')))
   if(playing)header.append(element('em',tr('Sonando')))
   const actions=element('div','','commands')
   if(n>1){
     const pair=element('div','','pair')
     pair.append(button('KeyA','A',''),button('KeyD','D',''),tr('Vinilo'))
     pair.firstChild.setAttribute('aria-label',tr('Vinilo anterior'))
     pair.children[1].setAttribute('aria-label',tr('Vinilo siguiente'))
     actions.append(pair)
   }
   const play=button('KeyE','E',playing?tr('Seguir escuchando'):current?tr('Reanudar'):tr('Poner disco'))
   play.className='action'
   actions.append(play)
   if(songs.length>1)actions.append(button('KeyR','R',flipped?tr('Portada'):tr('Pistas')))
   actions.append(button('KeyQ','Q',tr('Volver')))
   footer.replaceChildren(line,actions)
   if(focused)panel.querySelector('[data-key="'+focused+'"]')?.focus({preventScroll:true})
 }
}
