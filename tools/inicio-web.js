// Arranque exclusivo de Pages. El HTML autónomo conserva sus pistas integradas.
(() => {
  let en=false
  try{en=localStorage.getItem('invierno.lang')==='en'}catch{}
  const juego = document.currentScript.dataset.juego
  const cubierta = document.querySelector('#cargando')
  const mensaje = cubierta.querySelector('span')
  const barra = document.createElement('progress')
  barra.max = 100
  barra.setAttribute('aria-label',en?'Loading Invierno':'Carga de Invierno')
  cubierta.append(barra)
  function progreso(valor,etapa){
    barra.value = valor
    const titulo = document.querySelector('#titulo span')
    if(titulo && valor < 100) titulo.after(barra)
    if(valor === 100) barra.remove()
    const destino = titulo || mensaje
    destino.textContent = etapa + ' · ' + valor + ' %'
  }

  const fallos = new Set()
  async function descargar(archivo, prioridad, avance, signal){
    const control = new AbortController()
    const cancelar=()=>control.abort()
    signal?.throwIfAborted()
    signal?.addEventListener('abort',cancelar,{once:true})
    let espera
    function vigilar(){
      clearTimeout(espera)
      espera = setTimeout(()=>control.abort(),30000)
    }
    vigilar()
    try {
      const respuesta = await fetch(archivo.url,{
        signal:control.signal, priority:prioridad, cache:fallos.has(archivo.url)?'reload':'force-cache'
      })
      if(!respuesta.ok) throw Error('HTTP '+respuesta.status)
      const lector = respuesta.body.getReader()
      const bytes = new Uint8Array(archivo.size)
      let n = 0
      for(;;){
        const {done,value} = await lector.read()
        if(done) break
        vigilar()
        bytes.set(value,n)
        n += value.length
        avance?.(Math.floor(80*n/archivo.size))
      }
      if(n !== archivo.size) throw Error('Descarga incompleta')
      const hash = await crypto.subtle.digest('SHA-256',bytes)
      const hex = Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('')
      if(hex !== archivo.sha) throw Error('Datos no válidos')
      fallos.delete(archivo.url)
      return bytes.buffer
    } catch(error){
      fallos.add(archivo.url)
      throw error
    } finally { clearTimeout(espera);signal?.removeEventListener('abort',cancelar) }
  }

  // Una precarga especulativa y hasta 16 MB de audio comprimido reciente.
  const cache=new Map()
  let bytes=0, previa
  function guardar(id,datos){
    if(cache.has(id))return
    cache.set(id,datos)
    bytes+=datos.byteLength
    while(bytes>16000000){
      const key=cache.keys().next().value
      bytes-=cache.get(key).byteLength
      cache.delete(key)
    }
  }
  function prever(s){
    if(!s?.archivo || navigator.connection?.saveData || cache.has(s.id) || previa?.id===s.id)return
    previa?.control.abort()
    const control=new AbortController()
    const tarea={id:s.id,control,progress:null}
    previa=tarea
    tarea.datos=descargar(s.archivo,'low',n=>tarea.progress?.(n),control.signal)
      .then(datos=>{guardar(s.id,datos);return datos}).catch(()=>null)
      .finally(()=>{if(previa===tarea)previa=null})
  }
  window.inviernoWeb = {
    progreso,prever,
    anticipar(discos){prever(discos.flatMap(d=>d.songs).find(s=>s.archivo))},
    async pista(s,avance,signal){
      let datos=cache.get(s.id)
      if(!datos&&previa?.id===s.id){
        const tarea=previa
        previa=null
        tarea.progress=avance
        const abort=()=>tarea.control.abort()
        signal?.addEventListener('abort',abort,{once:true})
        datos=await tarea.datos
        signal?.removeEventListener('abort',abort)
      }
      signal?.throwIfAborted()
      if(!datos){
        previa?.control.abort()
        datos=await descargar(s.archivo,'high',avance,signal)
        guardar(s.id,datos)
      }
      avance?.(90)
      return datos.slice(0) // decodeAudioData transfiere el búfer
    }
  }

  async function abrir(){
    progreso(0,en?'Downloading':'Descargando')
    try {
      const bytes = await descargar(JSON.parse(juego),'high',n=>progreso(n,en?'Downloading':'Descargando'))
      progreso(81,en?'Preparing the scene':'Preparando la escena')
      const script = document.createElement('script')
      script.src = URL.createObjectURL(new Blob([bytes],{type:'text/javascript'}))
      await new Promise((ok,fallo)=>{
        script.onload = ok
        script.onerror = fallo
        document.body.append(script)
      }).finally(()=>URL.revokeObjectURL(script.src))
    } catch(error){
      console.error(error)
      mensaje.textContent = en?'Unable to load. Check your connection.':'No se pudo cargar el juego. Revisa tu conexión.'
      const boton = document.createElement('button')
      boton.textContent = en?'Retry':'Reintentar'
      boton.onclick = ()=>{ boton.replaceWith(barra); abrir().catch(console.error) }
      barra.replaceWith(boton)
      boton.focus()
    }
  }
  if(juego) abrir().catch(console.error)
})()
