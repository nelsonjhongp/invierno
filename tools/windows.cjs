const fs=require('node:fs'),cp=require('node:child_process'),path=require('node:path')
const crypto=require('node:crypto'),sharp=require('sharp')
const run=(cmd,args)=>cp.execFileSync(cmd,args,{stdio:'inherit'})
const edition=require('./edicion.cjs')(process.argv[2])
const out=name=>path.join(edition.output,name)
async function pack(){
 if(process.platform!=='win32')throw Error('Compila desde Windows x64')
 const sdk='dist/webview',zip=sdk+'.zip',managed=sdk+'/lib/net462/Microsoft.Web.WebView2.'
 const v='1.0.4402.50'
 if(!fs.existsSync(zip))run('curl.exe',['-fsSL','https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/'+v+'/microsoft.web.webview2.'+v+'.nupkg','-o',zip])
 if(crypto.createHash('sha256').update(fs.readFileSync(zip)).digest('hex')!=='ce932a5fc2e49a050839434eec3d31f8ff0b7cb8e2ffcc79cb541b256f4b1f2b')throw Error('Verifica la descarga del SDK WebView2')
 fs.mkdirSync(sdk,{recursive:true})
 run('tar',['-xf',zip,'-C',sdk,'lib/net462','runtimes/win-x64/native','LICENSE.txt'])
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect x="6" y="6" width="244" height="244" rx="60" fill="#203042"/><circle cx="172" cy="85" r="36" fill="#ffdaa3"/><path d="M28 182 Q130 140 228 189 Q200 239 63 222Z M94 38L59 105H74L43 147H60L32 182H155L127 146H144L112 105H128Z" fill="#f6f3e8"/><circle cx="47" cy="55" r="6" fill="white"/><circle cx="208" cy="143" r="7" fill="white"/></svg>'
 const source=edition.personal?path.join(edition.root,'assets/private',edition.profile.icon):Buffer.from(svg)
 const sizes=[16,24,32,48,64,96,128,256]
 const ico=Buffer.alloc(6+16*sizes.length),images=[]
 ico.writeUInt16LE(1,2)
 ico.writeUInt16LE(sizes.length,4)
 let offset=ico.length
 for(const [index,size] of sizes.entries()){
  const png=await sharp(source).resize(size,size).ensureAlpha().png().toBuffer()
  const entry=6+index*16
  ico[entry]=ico[entry+1]=size%256
  ico.writeUInt16LE(1,entry+4)
  ico.writeUInt16LE(32,entry+6)
  ico.writeUInt32LE(png.length,entry+8)
  ico.writeUInt32LE(offset,entry+12)
  images.push(png)
  offset+=png.length
 }
 fs.writeFileSync(out('invierno.ico'),Buffer.concat([ico,...images]))
 fs.writeFileSync(out('paseo.gz'),require('node:zlib').gzipSync(fs.readFileSync(edition.html),{level:5}))
 fs.writeFileSync(out('Licencias.txt'),['dist/webview/LICENSE.txt','node_modules/three/LICENSE'].map(f=>fs.readFileSync(f,'utf8')).join('\r\n\r\n'))
 const code=fs.readFileSync('windows/Invierno.cs','utf8')
   .replaceAll('"Invierno"',JSON.stringify(edition.title))
   .replace('"InviernoBase"',JSON.stringify(edition.local?'Invierno-'+edition.mode:'InviernoBase'))
   .replace('1.0.0.0',require('../package.json').version.split('-')[0]+'.0')
 fs.writeFileSync(out('Invierno.cs'),code)
 const dlls=['Core','WinForms'].flatMap(name=>['/reference:'+managed+name+'.dll','/resource:'+managed+name+'.dll,Microsoft.Web.WebView2.'+name])
 run(path.join(process.env.WINDIR,'Microsoft.NET/Framework64/v4.0.30319/csc.exe'),[
 '/nologo','/optimize+','/codepage:65001','/platform:x64','/target:winexe','/out:'+edition.exe,
 '/win32icon:'+out('invierno.ico'),'/resource:'+out('paseo.gz')+',paseo','/resource:'+out('Licencias.txt')+',licencias',
 '/resource:'+sdk+'/runtimes/win-x64/native/WebView2Loader.dll,loader',...dlls,out('Invierno.cs')].map(a=>a.replaceAll('/','\\').replace(/^\\/,'/')))
 if(edition.mode==='navidad')require('./pages.cjs')(fs.readFileSync(edition.html,'utf8'))
 console.log(edition.exe,fs.statSync(edition.exe).size)
}
pack().catch(e=>{console.error(e);process.exitCode=1})
