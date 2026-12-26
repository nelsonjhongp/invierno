// Una bolsa por superficie. Agotar las tomas antes de repetir y evitar
// que el último apoyo de una ronda sea también el primero de la siguiente.
function shuffleBag(buffers,prefix){
  let bag=[],last
  return ()=>{
    if(!bag.length){
      bag=Object.keys(buffers).filter(name=>name.startsWith(prefix))
      for(let i=bag.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1))
        ;[bag[i],bag[j]]=[bag[j],bag[i]]
      }
      const i=bag.length-1
      if(i>0&&bag[i]===last)[bag[0],bag[i]]=[bag[i],bag[0]]
    }
    last=bag.pop()
    return buffers[last]
  }
}

export function createFootsteps(ctx,buffers,master){
  const snow=shuffleBag(buffers,'nieve/'),wood=shuffleBag(buffers,'madera/')
  let side=.043
  return (onWood,fast)=>{
    const clip=onWood?wood():snow()
    if(!clip)return
    const source=ctx.createBufferSource(),level=ctx.createGain(),pan=ctx.createStereoPanner()
    source.buffer=clip
    source.playbackRate.value=(fast?1.08:1)*(.977+.046*Math.random())
    side=-side
    pan.pan.value=side
    const now=ctx.currentTime,end=now+clip.duration/source.playbackRate.value
    const gain=(onWood?.15:.255)*(fast?1.09:1)*(.94+.12*Math.random())
    level.gain.setValueAtTime(0,now)
    level.gain.linearRampToValueAtTime(gain,now+.013)
    level.gain.setValueAtTime(gain,end-.095)
    level.gain.linearRampToValueAtTime(0,end)
    source.connect(level).connect(pan).connect(master)
    source.start(now)
  }
}
