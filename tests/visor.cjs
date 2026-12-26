require('node:fs').mkdirSync('dist/qa',{recursive:true})
const {chromium}=require('playwright')
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:820,height:540}})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
await p.goto(require('url').pathToFileURL(require('path').resolve('dist/Visor.html')).href)
for(let i=0;i<5;i++){
 await p.locator('nav button').nth(i).click()
 await p.waitForFunction(()=>document.body.dataset.ready)
 await p.screenshot({path:'dist/qa/modelo'+i+'.jpg'})
 await p.click('#back')
 await p.screenshot({path:'dist/qa/dorso'+i+'.jpg'})
}
await p.click('#wire');await p.click('#shader');await p.selectOption('select',{index:1})
if(errors.length)throw Error(errors.join(' ').slice(0,500))
console.log('OK')
}finally{await b.close()}
})()
