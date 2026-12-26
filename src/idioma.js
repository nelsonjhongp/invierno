import en from '../content/en.json'
const key='invierno.lang'
export let english=false
try{english=localStorage.getItem(key)==='en'}catch{}
document.documentElement.lang=english?'en':'es'
export const tr=text=>english?en.ui[text]??text:text
export const traducir=(id,base)=>{
 if(!english)return base
 if(id==='book')return base.map((p,i)=>({...p,title:en.book[i][0],text:en.book[i][1]}))
 if(id==='tapa')return {...base,abrir:tr(base.abrir),portada:tr(base.portada)}
 return en[id]??base
}
export function idioma(){
 const link=document.createElement('button')
 link.type='button'
 link.textContent=english?'Español':'English'
 link.lang=english?'es':'en'
 link.style.cssText='position:fixed;inset:18px 20px auto auto;padding:8px 15px;border:1px solid #eed6ac77;border-radius:20px;background:#131c2a99;color:#fff6e5;z-index:4;font:14px Georgia'
 link.onclick=()=>{
  try{localStorage.setItem(key,english?'es':'en');location.reload()}
  catch{link.textContent=english?'Enable site storage':'Activa el almacenamiento'}
 }
 document.body.append(link)
 return link
}
