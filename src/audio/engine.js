import {bytesMP3} from './carga.js'
import {binaural} from './binaural.js'
import {createFootsteps} from './footsteps.js'
import {turntable} from './turntable.js'
const clamp=x=>Math.min(1,Math.max(0,x))

export function createSound(ctx,tracks,{alcance=33,acustica}={}){
  const buffers={}
  const master=ctx.createDynamicsCompressor()
  master.threshold.value=-10
  master.knee.value=8
  const volume=ctx.createGain()
  master.connect(volume).connect(ctx.destination)
  function setVolume(value){
    const gain=volume.gain,now=ctx.currentTime
    gain.cancelScheduledValues(now)
    if(ctx.state==='suspended')gain.setValueAtTime(clamp(value),now)
    else gain.setTargetAtTime(clamp(value),now,.018)
  }
  function channel(stereo=true){
    const gain=ctx.createGain(),filter=ctx.createBiquadFilter(),pan=stereo?ctx.createStereoPanner():null
    gain.gain.value=0
    filter.Q.value=-3
    gain.connect(filter)
    if(pan)filter.connect(pan).connect(master)
    return {gain,filter,pan}
  }
  const loops={song:channel(!!acustica),wind:channel(),fire:channel()}
  const espacio=acustica?acustica(ctx,loops.song,master):binaural(ctx,loops.song.filter,master)
  const vinyl=turntable(ctx,buffers,loops.song.gain)
  // Conservar decodificado únicamente el álbum que está en el plato.
  async function prepareRecord(songs){
    const decoded=[]
    for(const s of songs){
      if(buffers[s.id]){decoded.push(buffers[s.id]);continue}
      const bytes=s.data?bytesMP3(s.data).buffer:await window.inviernoWeb?.pista(s)
      if(!bytes)throw Error('Falta el audio del vinilo')
      decoded.push(await ctx.decodeAudioData(bytes))
    }
    for(const id of Object.keys(buffers))if(id.startsWith('vinilo-'))delete buffers[id]
    songs.forEach((s,i)=>buffers[s.id]=decoded[i])
  }
  const ready=Promise.all(Object.entries(tracks).map(async ([name,data])=>{
    const bytes=typeof data==='string'?bytesMP3(data):data
    const buffer=buffers[name]=await ctx.decodeAudioData(bytes.buffer)
    if(name==='song')return vinyl.resumeRecord()
    if(!loops[name])return
    const source=ctx.createBufferSource()
    source.buffer=buffer
    source.loop=true
    source.connect(loops[name].gain)
    source.start()
  }))
  function play(name,volume,rate=1,side=0,length){
    if(!buffers[name])return false
    const source=ctx.createBufferSource(),gain=ctx.createGain(),pan=ctx.createStereoPanner()
    source.buffer=buffers[name]
    source.playbackRate.value=rate
    pan.pan.value=side
    gain.gain.value=volume
    source.connect(gain).connect(pan).connect(master)
    const now=ctx.currentTime
    if(length){
      gain.gain.setValueAtTime(0,now)
      gain.gain.linearRampToValueAtTime(volume,now+.018)
      gain.gain.setValueAtTime(volume,now+length-.18)
      gain.gain.linearRampToValueAtTime(0,now+length)
    }
    source.start(now)
    if(length)source.stop(now+length)
    return {source,gain,pan,stop(){
      gain.gain.cancelScheduledValues(ctx.currentTime)
      gain.gain.setTargetAtTime(0,ctx.currentTime,.035)
      source.stop(ctx.currentTime+.18)
    }}
  }
  const foot=createFootsteps(ctx,buffers,master)
  function mix({x,z},yaw,inside,angle,greeting,boost=0,radio=alcance){
    const opening=clamp(Math.abs(angle)*2/Math.PI)*clamp(1-Math.hypot(x-2.55,z)/4)
    const clear=inside+(1-inside)*opening
    const distance=Math.hypot(x-3.31,z+2.94)
    const nearFire=Math.hypot(x+1.32,z+6.72)
    function side(dx,dz){return .78*(dx*Math.cos(yaw)-dz*Math.sin(yaw))/Math.max(1,Math.hypot(dx,dz))}
    function fade(param,value){param.setTargetAtTime(value,ctx.currentTime,.13)}
    function set(channel,volume,hz,pan){
      fade(channel.gain.gain,volume)
      fade(channel.filter.frequency,hz)
      if(channel.pan)fade(channel.pan.pan,pan)
    }
    // Fuera de la casa, prolongar la caída sin volver a atenuar por el cuadrado de la distancia.
    const exterior=radio>24
    const cerca=Math.max(0,(exterior?Math.min(9,distance):distance)-1)
    const cola=exterior?Math.max(0,distance-9):0
    const limite=exterior?clamp((radio-distance)/6):clamp((radio-distance)/(radio-9))
    const vinyl=limite*(.31+.31*clear)/(1+.026*cerca*cerca+.065*cola)
    const exteriorHz=exterior?2150:1150
    set(loops.song,vinyl*(greeting ? .46 : 1),exteriorHz+(17550-exteriorHz)*clear,side(3.31-x,-2.94-z))
    espacio?.({x,z,yaw,inside,clear,distance})
    set(loops.fire,((.79+boost*.35)*inside+.12*opening)/(1+.16*nearFire**2),1550+14500*clear,side(-1.32-x,-6.72-z))
    const shelter=inside*(1-.58*opening)
    set(loops.wind,.54-.49*shelter,14500-13700*shelter,0)
  }
  return {ready,buffers,play,foot,mix,setVolume,prepareRecord,vinyl,resumeRecord:vinyl.resumeRecord,pauseRecord:vinyl.pauseRecord,get paused(){return vinyl.paused},get current(){return vinyl.current}}
}
