export function turntable(ctx,buffers,output,biblioteca){
  let record,envelope,offset=0,started=0,paused=false,current='song',queue=['song']
  let automatic=0,finished=false
  function mechanism(id,level){
    if(!buffers[id])return
    const fx=ctx.createBufferSource(),gain=ctx.createGain()
    fx.buffer=buffers[id]
    gain.gain.value=level
    fx.connect(gain).connect(output)
    fx.start()
  }
  function position(){
    const duration=buffers[current]?.duration||0
    const elapsed=record?ctx.currentTime-started:offset
    const seconds=record?.loop?elapsed%duration:Math.min(duration,elapsed)
    const total=queue.reduce((n,id)=>n+biblioteca.duracion(id),0)
    const before=queue.slice(0,queue.indexOf(current)).reduce((n,id)=>n+biblioteca.duracion(id),0)
    return {seconds,duration,fraction:total?(before+seconds)/total:0,automatic,finished}
  }
  let token=0
  function pauseRecord(){
    token++
    if(!record)return
    offset=(ctx.currentTime-started)%record.buffer.duration
    const now=ctx.currentTime
    envelope.gain.cancelAndHoldAtTime(now)
    envelope.gain.linearRampToValueAtTime(0,now+.28)
    record.stop(now+.28)
    record=null
    paused=true
    mechanism('stopDeck',.21)
  }
  function resumeRecord(name=current,restart=false,order){
    const solicitud=++token
    if(!buffers[name]){
      biblioteca.cargar(name).then(()=>{
        if(token===solicitud)resumeRecord(name,restart,order)
      },()=>{
        if(token!==solicitud||record)return
        paused=true
        current=name
        offset=0
      })
      return
    }
    if(paused||restart)mechanism('needle',.85)
    finished=false
    if(order)queue=order
    record?.stop()
    if(restart)offset=0
    current=name
    biblioteca.reproducir(name,queue[queue.indexOf(name)+1])
    const source=record=ctx.createBufferSource()
    source.buffer=buffers[name]
    source.loop=name==='song'
    source.onended=()=>{
      if(record!==source)return
      record=null
      offset=0
      const next=queue[queue.indexOf(name)+1]
      if(next){automatic++;resumeRecord(next,true)}
      else {paused=finished=true;current=queue[0];mechanism('stopDeck',.21)}
    }
    envelope=ctx.createGain()
    envelope.gain.setValueAtTime(0,ctx.currentTime)
    envelope.gain.linearRampToValueAtTime(1,ctx.currentTime+.38)
    source.connect(envelope).connect(output)
    started=ctx.currentTime-offset
    source.start(ctx.currentTime,offset)
    paused=false
  }
  return {pauseRecord,resumeRecord,position,slide:()=>mechanism('sleeve',2.3),get paused(){return paused},get current(){return current}}
}
