// Arranque exclusivo de Pages. El HTML autónomo conserva sus pistas integradas.
(() => {
  const juego = __RECURSO__
  const cubierta = document.querySelector('#cargando')
  const mensaje = cubierta.querySelector('span')
  const barra = document.createElement('progress')
  barra.max = 100
  barra.setAttribute('aria-label','Carga de Invierno')
  cubierta.append(barra)
  function progreso(valor,etapa){
    barra.value = valor
    const titulo = document.querySelector('#titulo span')
    if(titulo && valor < 100) titulo.after(barra)
    if(valor === 100) barra.remove()
    ;(titulo || mensaje).textContent = etapa + ' · ' + valor + ' %'
  }

  const fallos = new Set()
  async function descargar(archivo, prioridad, avance){
    const control = new AbortController()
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
    } finally { clearTimeout(espera) }
  }

  // Una sola pista anticipada. El navegador administra el resto de la caché.
  let siguiente
  window.inviernoWeb = {
    progreso,
    anticipar(discos){
      if(navigator.connection?.saveData || siguiente) return
      const s = discos.flatMap(d=>d.songs).find(s=>s.archivo)
      if(!s) return
      siguiente = {id:s.id,datos:descargar(s.archivo,'low').catch(()=>null)}
    },
    async pista(s){
      if(siguiente?.id === s.id){
        const carga = siguiente
        siguiente = null
        const datos = await carga.datos
        if(datos) return datos
      }
      return descargar(s.archivo,'high')
    }
  }

  async function abrir(){
    progreso(0,'Descargando')
    try {
      const bytes = await descargar(juego,'high',n=>progreso(n,'Descargando'))
      progreso(81,'Preparando la escena')
      const script = document.createElement('script')
      script.src = URL.createObjectURL(new Blob([bytes],{type:'text/javascript'}))
      await new Promise((ok,fallo)=>{
        script.onload = ok
        script.onerror = fallo
        document.body.append(script)
      }).finally(()=>URL.revokeObjectURL(script.src))
    } catch(error){
      console.error(error)
      mensaje.textContent = 'No se pudo cargar el juego. Revisa tu conexión.'
      const boton = document.createElement('button')
      boton.textContent = 'Reintentar'
      boton.onclick = ()=>{ boton.replaceWith(barra); abrir() }
      barra.replaceWith(boton)
      boton.focus()
    }
  }
  abrir()
})()
