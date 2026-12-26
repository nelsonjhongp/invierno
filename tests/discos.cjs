const {buildSync}=require('esbuild')
const assert=require('node:assert/strict')
const path=require('node:path')
const salida=path.resolve('dist/qa/discos-test.cjs')
buildSync({stdin:{contents:"export {discos} from './src/audio/discos.js';export {turntable} from './src/audio/turntable.js'",resolveDir:process.cwd()},format:'cjs',bundle:true,outfile:salida})
const {discos,turntable}=require(salida)
async function test(){
 const llamadas=[],buffers={song:{duration:30}},fuentes=[]
 const ctx={currentTime:0,decodeAudioData:async()=>({duration:5}),
   createGain:()=>({connect(){},gain:{setValueAtTime(){},linearRampToValueAtTime(){}}}),
   createBufferSource(){const src={connect(node){return node},stop(){},start(){}};fuentes.push(src);return src}}
 global.window={inviernoWeb:{async pista(s){llamadas.push(s.id);return new ArrayBuffer(1)}}}
 const lib=discos(ctx,buffers),vinilo=turntable(ctx,buffers,{},lib)
 const songs=['a','b','c','d'].map(id=>({id,seconds:5}))
 const tick=()=>new Promise(ok=>setImmediate(ok))
 await lib.preparar(songs,1)
 assert.deepEqual(llamadas,['b'])
 vinilo.resumeRecord('b',true,songs.map(s=>s.id))
 await tick()
 assert.deepEqual(llamadas,['b','c'])
 fuentes.at(-1).onended()
 await tick()
 assert.equal(vinilo.current,'c')
 assert.deepEqual(llamadas,['b','c','d'])
 await lib.preparar(songs,1)
 assert.equal(llamadas.length,3)
 const ctrl=new AbortController()
 const carga=lib.preparar(songs,0,ctrl.signal)
 ctrl.abort()
 await assert.rejects(carga,{name:'AbortError'})
 assert.equal(buffers.a,undefined)
 await lib.preparar(songs,0)
 assert.equal(Object.keys(buffers).length,4)
 assert.ok(buffers.song)
 console.log('Pista elegida, continuidad, cancelación y caché verificadas')
}
test().catch(e=>{console.error(e);process.exitCode=1})
