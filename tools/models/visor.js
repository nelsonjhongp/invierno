import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
const $=s=>document.querySelector(s),canvas=$('canvas')
const r=new T.WebGLRenderer({canvas,antialias:true}),cam=new T.PerspectiveCamera(35,1,.01,100)
r.setPixelRatio(Math.min(devicePixelRatio,1.5))
const orbit=new OrbitControls(cam,canvas)
orbit.enablePan=false
orbit.minDistance=.5
orbit.maxDistance=10
const scenes=[new T.Scene(),new T.Scene()],cache={},loader=new GLTFLoader()
const names={'MeiMei-34-intermedia':'Mei Mei',Meowl:'Meowl',Muneco:'Muñeco',Abeto:'Abeto',Valla:'Valla'}
const lights=[[0xffd19d,0x899bbd],[0xc2dcff,0x697ba0],[0xffffff,0xc1c1c1]]
let key,wire=false,shader=true
function draw(){
  const w=canvas.clientWidth/2,h=canvas.clientHeight
  cam.aspect=w/h
  cam.updateProjectionMatrix()
  r.setScissorTest(true)
  scenes.forEach((s,i)=>{
    r.setViewport(i*w,0,w,h);r.setScissor(i*w,0,w,h)
    if(s.userData.sun)s.userData.sun.position.set(-.8,.8,.65).applyQuaternion(cam.quaternion)
    r.render(s,cam)
  })
}
function reset(back=false){
  const aspect=canvas.clientWidth/2/canvas.clientHeight
  cam.position.set(0,.12,(back?-1:1)*Math.max(2.35,1.92/aspect))
  orbit.update();draw()
}
new ResizeObserver(()=>{r.setSize(canvas.clientWidth,canvas.clientHeight,false);reset()}).observe(canvas)
orbit.addEventListener('change',draw)
function prepare(file){
  const bytes=Uint8Array.from(atob(file.data),c=>c.charCodeAt(0))
  return loader.parseAsync(bytes.buffer,'').then(({scene})=>{
    const box=new T.Box3().setFromObject(scene),scale=1/Math.max(...box.getSize(new T.Vector3()).toArray())
    scene.position.copy(box.getCenter(new T.Vector3())).multiplyScalar(-scale)
    scene.scale.setScalar(scale)
    scene.traverse(m=>{
      if(!m.isMesh)return
      const map=m.material.map
      m.diffuse=new T.MeshLambertMaterial({map,side:T.DoubleSide})
      m.vertex=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{tex:{value:map},sun:{value:new T.Color()},fill:{value:new T.Color()}},
        vertexShader:`uniform vec3 sun,fill; varying vec2 coord; varying vec3 light;
        void main(){
          coord=uv;
          vec3 n=normalize(normalMatrix*normal);
          float d=max(0.,dot(n,normalize(vec3(-.8,.8,.65))));
          light=fill*(.45+.2*n.y)+sun*d*1.12;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
        fragmentShader:`uniform sampler2D tex;varying vec2 coord;varying vec3 light;
        void main(){
          gl_FragColor=vec4(texture2D(tex,coord).rgb*light,1.);
          #include <colorspace_fragment>
        }`})
    })
    return scene
  })
}
async function show(k){
  key=k
  document.body.dataset.ready=''
  const pair=await (cache[k]??=Promise.all(files[k].map(prepare)))
  if(k!==key)return
  const [a,b]=lights[$('select').selectedIndex]
  scenes.forEach((s,i)=>{
    s.clear();s.background=new T.Color(0x293440)
    const sun=new T.DirectionalLight(a,3.52),sky=new T.HemisphereLight(b,b,1.42)
    sun.position.set(-.8,.8,.65)
    s.add(sun,sky);s.userData.sun=sun
    s.add(pair[i])
    pair[i].traverse(m=>{
      if(!m.isMesh)return
      m.vertex.uniforms.sun.value.set(a);m.vertex.uniforms.fill.value.set(b)
      m.material=shader?m.vertex:m.diffuse
      m.material.wireframe=wire
    })
    document.querySelectorAll('aside')[i].innerHTML=(i?'Ligero':'Original')+' · '+(i?stats[k].size:2048)+' px<small>'+Math.round(files[k][i].bytes/1024)+' KiB</small>'
  })
  document.querySelectorAll('nav button').forEach(btn=>btn.setAttribute('aria-pressed',btn.textContent===names[k]))
  $('p').textContent=stats[k].tris+' triángulos por modelo · Arrastra para girar · Rueda para acercar'
  draw();document.body.dataset.ready=k
}
for(const [k,label] of Object.entries(names)){
  const btn=document.createElement('button')
  btn.textContent=label;btn.onclick=()=>{reset();show(k)};$('nav').append(btn)
}
$('#wire').onclick=e=>{wire=!wire;e.target.setAttribute('aria-pressed',wire);show(key)}
$('#shader').onclick=e=>{shader=!shader;e.target.setAttribute('aria-pressed',shader);show(key)}
$('select').onchange=()=>show(key)
$('#back').onclick=()=>reset(true)
$('#reset').onclick=()=>reset()
show(Object.keys(names)[0])


