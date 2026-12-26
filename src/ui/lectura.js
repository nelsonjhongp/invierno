import {tr,traducir} from '../idioma.js'
import path from '../../assets/images/book/Sendero.jpg'
import home from '../../assets/images/book/Fachada.jpg'
import mei from '../../assets/images/book/Mei.jpg'
import meowl from '../../assets/images/book/Meowl.jpg'
import room from '../../assets/images/book/Sala.jpg'
import {paper,cloth} from '../objetos/maps.js'
import {sleeve,sleeveCount} from '../objetos/vinilo.js'

import bookBase from '../../content/book.json'
const book=traducir('book',bookBase)
import vinyls from '../../content/vinyls.json'
import letterBase from '../../content/letter.json'
const letter=traducir('letter',letterBase)
import styles from './styles.css'
import vinylStyles from './vinilos.css'
import cabinStyles from './cabana.css'
import {carousel} from './carrusel.js'
import {createReader} from './album.js'


export function interfaceLayer(readKey,reference=false,estilo){
 const style=document.createElement('style')
 style.textContent=styles+(reference?'':cabinStyles)+vinylStyles
 document.documentElement.style.setProperty('--paper','url('+paper.image.toDataURL()+')')
 document.documentElement.style.setProperty('--cloth','url('+cloth.image.toDataURL()+')')
 document.head.append(style)
 const hint=document.createElement('div'),panel=document.createElement('section')
 hint.className='hud'
 hint.setAttribute('role','status')
 panel.className=reference?'overlay':'overlay cabin'
 hint.classList.toggle('integrated',!reference)
 panel.innerHTML='<header></header><article></article><footer></footer>'
 panel.hidden=hint.hidden=true
 document.body.append(hint,panel)
 const [title,content,keys]=panel.children
 const renderCarousel=carousel(title,content,keys,readKey)
 const data=typeof keepsake!=='undefined'&&keepsake||{
   navidad:true,images:{path,home,mei,meowl,room},photos:Object.fromEntries(book.map(p=>[p.image,p.title])),
   videos:{},pages:book.map(p=>[[p.image],[p.title,p.text]]),letter
 }
 const reader=createReader(panel,content,keys,readKey,data,estilo)
 let solicitud,espera
 let mode='',selected=0,loading=false,track=0
 const items=typeof collection==='undefined'?[]:collection
 const albums=items.some(a=>a.id==='song')?[]:[{...vinyls.main,name:tr(vinyls.main.name),image:sleeve(2).image.toDataURL()}]
 for(const item of items)albums.push({...item,image:item.image||sleeve(albums.length%sleeveCount).image.toDataURL()})
 let face='front',deck
 const byId=new Map()
 function register(album,index){
   const songs=album.songs||[album]
   songs.forEach((song,i)=>byId.set(song.id,{index,track:i,subject:(song.title||album.name)+' · '+album.artist,next:songs[i+1]?.id}))
 }
 albums.forEach(register)
 function show(label,anchor,comment=false,subject=''){
   hint.hidden=!label
   if(!label)return
   if(hint.dataset.label!==label||hint.dataset.subject!==subject){
     hint.dataset.subject=subject
     hint.dataset.label=label
     hint.classList.toggle('comment',comment)
     hint.innerHTML=comment?'<span>'+label+'</span>':label.replace(/\[([^\]]+)\]/g,'<kbd>$1</kbd>')
     if(subject&&!comment&&!reference){
       const name=document.createElement('span')
       name.className='subject'
       name.textContent=subject
       hint.prepend(name)
     }
   }
   if(comment){hint.style.left=hint.style.top='';return}
   hint.style.left=(anchor?50+Math.max(-30,Math.min(30,anchor.x*50)):50)+'%'
   hint.style.top=(anchor?Math.min(84,Math.max(15,50-anchor.y*50)):82)+'%'
 }
 const meter=document.createElement('span')
 meter.className='tiempo-disco'
 meter.innerHTML='<time></time><span><i></i></span><time></time>'
 function stamp(t){return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')}
 function progress({seconds,duration}){
   if(!duration)return
   if(meter.parentNode!==hint)hint.querySelector('.subject')?.after(meter)
   const value=Math.floor(seconds)+'/'+Math.floor(duration)
   if(meter.dataset.value!==value){
     meter.dataset.value=value
     meter.firstChild.textContent=stamp(seconds)
     meter.lastChild.textContent=stamp(duration)
   }
   meter.style.setProperty('--time',100*seconds/duration+'%')
 }
 const notice=document.createElement('div')
 notice.className='cambio-disco'
 notice.setAttribute('role','status')
 document.body.append(notice)
 function announce(text){
   notice.textContent=text
   notice.animate([{opacity:0},{opacity:1,offset:.14},{opacity:1,offset:.73},{opacity:0}],{duration:3100})
 }
 function draw(direction=0){
   clearTimeout(espera)
   panel.hidden=!mode
   if(!mode){reader.clear();return}
   show('')
   if(mode!=='albums'){
     title.textContent=''
     reader.open(mode)
   }else{
     const pista=albums[selected].songs?.[track]
     if(pista?.archivo)espera=setTimeout(()=>window.inviernoWeb?.prever(pista),350)
     renderCarousel(albums,selected,track,face,deck,!direction)
   }
 }
 function input(code,sound,place){
   if(loading){
     if(code==='Escape'||code==='KeyQ'){
       solicitud.abort()
       loading=false
       if(document.pointerLockElement)document.exitPointerLock()
       draw()
       clearTimeout(espera)
     }
     return
   }
   if(mode!=='albums'&&reader.input(code,sound))return
   if(code==='Escape'||code==='KeyQ'||(mode!=='albums'&&code==='KeyE')){
     if(mode==='albums'&&face!=='front'){face='front';return draw(1)}
     mode=''
   }else if(mode!=='albums')return
   else if(code==='KeyR'){
     if(albums[selected].songs?.length>1)face=face==='back'?'front':'back'
     return draw(1)
   }else if(/^Album[0-9]+$/.test(code)){
     selected=Number(code.slice(5));track=0;face='front'
     return draw(1)
   }else if(/^Track[0-9]+$/.test(code)){
     track=Number(code.slice(5))
     return draw(1)
   }else if(code==='KeyE'){
     const album=albums[selected],songs=album.songs||[{id:album.id}]
     if(songs[track].id===sound.current){
       if(sound.paused)sound.resumeRecord()
       mode=''
       return draw()
     }
     // La captura del ratón requiere el gesto original, antes de decodificar.
     if(!document.pointerLockElement)document.body.requestPointerLock?.()?.catch(()=>{})
     loading=true
     clearTimeout(espera)
     solicitud=new AbortController()
     const {signal}=solicitud
     const progreso=n=>{if(!signal.aborted)keys.textContent=tr('Preparando el disco… ')+n+' % · Esc'}
     progreso(0)
     sound.prepareRecord(songs,track,signal,progreso).then(()=>{
       if(signal.aborted)return
       loading=false
       content.querySelector('.chosen').classList.add('playing')
       keys.textContent=tr('Colocando el disco…')
       place({id:songs[track].id,order:songs.map(s=>s.id),image:album.image})
     },()=>{
       if(signal.aborted)return
       loading=false
       if(document.pointerLockElement)document.exitPointerLock()
       draw()
       clearTimeout(espera)
       title.textContent=tr('No se pudo abrir el disco. Pulsa E para reintentar.')
     })
     return
   }else if(mode==='albums'&&['ArrowUp','ArrowDown','KeyW','KeyS'].includes(code)){
     const n=albums[selected].songs?.length||1
     track=(track+n+(['ArrowUp','KeyW'].includes(code)?-1:1))%n
     return draw(1)
   }else if(mode!=='letter'&&['KeyA','KeyD','ArrowLeft','ArrowRight'].includes(code)){
     const d=code==='KeyA'||code==='ArrowLeft'?-1:1
     face='front'
     selected=(selected+d+albums.length)%albums.length
     track=0
     return draw(d)
   }else return
   draw()
 }
 return {panel,data,show,input,progress,announce,get loading(){return loading},info:id=>byId.get(id),get count(){return albums.length},open(value,sound){
   if(value==='albums'){
     deck=sound
     face='front'
     const playing=byId.get(sound?.current)
     selected=playing?.index??0
     track=playing?.track??0
   }
   if(value==='albums'&&!reference&&document.pointerLockElement)document.exitPointerLock()
   mode=value;draw()
 },get mode(){return mode}}
}
