const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const manifest=require('../src/config/audio.json')
const result=require('esbuild').buildSync({entryPoints:['src/main.js'],bundle:true,write:false,metafile:true,loader:{'.css':'text','.jpg':'dataurl','.glb':'binary'}})
const inputs=new Set([...Object.keys(result.metafile.inputs),...Object.values(manifest)])
const groups=new Map(),report={missing:[],duplicates:[],review:[],studies:[],bytes:0}
for(const file of inputs)if(!fs.existsSync(file))report.missing.push(file)
for(const entry of fs.readdirSync('assets',{recursive:true,withFileTypes:true})){
 if(!entry.isFile())continue
 const file=path.relative('.',path.join(entry.parentPath,entry.name)).replaceAll('\\','/')
 const data=fs.readFileSync(file)
 report.bytes+=data.length
 const hash=crypto.createHash('sha256').update(data).digest('hex')
 if(!groups.has(hash))groups.set(hash,[])
 groups.get(hash).push(file)
 if(file.startsWith('assets/models/estudios/'))report.studies.push(file)
 else if(!inputs.has(file))report.review.push(file)
}
report.duplicates=[...groups.values()].filter(g=>g.length>1)
fs.mkdirSync('dist/qa',{recursive:true})
fs.writeFileSync('dist/qa/assets.json',JSON.stringify(report,null,2))
console.log('Recursos ausentes',report.missing,'Duplicados',report.duplicates.length,'Por revisar',report.review,'Modelos de estudio',report.studies.length)
if(report.missing.length)process.exitCode=1
