import characters from '../../content/characters.json'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import meiBytes from '../../assets/models/personajes/MeiMei.glb'
import meowlBytes from '../../assets/models/personajes/Meowl.glb'

// Misma respuesta a la luz que en el ensayo conjunto. COLOR_0 contiene la AO.
const colors={Eye:0x15131a,Lid:0x362d2d,Pad:0x332730,Whisker:0xddd7ce,Lip:0x231d1c,Nose:0x453837}
function material(mesh,mei){
  const key=mesh.name.split('_')[0]
  const {map,color}=mesh.material
  if(mei&&key==='Light')return new T.MeshBasicMaterial({color:0xf7fbff})
  if(mei&&colors[key])return new T.MeshPhongMaterial({
    color:colors[key],specular:key==='Eye'?0x888693:0x111111,shininess:75
  })
  return new T.MeshLambertMaterial({
    map,color:mei?(map?0xffffff:0xd9cdc1):color,vertexColors:!!mesh.geometry.attributes.color
  })
}
export async function loadCharacters(scene,plane,shade){
  const loader=new GLTFLoader()
  async function load(bytes,name,x,y,z,yaw,scale){
    const {scene:root}=await loader.parseAsync(bytes.buffer,'')
    root.name=name
    root.position.set(x,y,z)
    root.rotation.y=yaw
    root.scale.setScalar(scale)
    root.traverse(mesh=>{
      if(mesh.isMesh)mesh.material=material(mesh,name===characters.mei.name)
    })
    return root
  }
  const [mei,meowl]=await Promise.all([
    load(meiBytes,characters.mei.name,-2.9,.827,-5.12,1.05,.64),
    load(meowlBytes,characters.meowl.name,3.35,.9885,-4.023,-1.03,.65)
  ])
  function contact(root,x,y,z,w,d=w){
    const mesh=new T.Mesh(plane,shade)
    mesh.rotation.x=-Math.PI/2
    mesh.position.set(x,y,z)
    mesh.scale.set(w,d,1)
    mesh.userData.contact=true
    root.add(mesh)
  }
  contact(mei,0,.00625,0,1.08)
  for(const [x,z,w] of [[0,.31,.42],[-.23,.09,.44],[.16,.1,.38],[-.43,.04,.41],[-.37,.31,.39],[-.24,.44,.4]])
    contact(mei,x,.009,z,w)
  contact(meowl,0,.002,0,.59,.49)
  for(const x of [-.061,.061])contact(meowl,x,.002,.027,.17,.27)
  scene.add(mei,meowl)
  return [mei,meowl]
}
