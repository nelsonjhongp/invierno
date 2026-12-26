import {Box3,DynamicDrawUsage,Frustum,Matrix4,Vector3} from 'three'

// Las copas son estáticas y están en la raíz. Conservar el orden y las
// matrices completas aunque Three dibuje solo un prefijo del lote.
function forest(mesh){
  const matrix=new Matrix4(),attribute=mesh.instanceMatrix
  mesh.computeBoundingSphere()
  mesh.geometry.computeBoundingBox()
  attribute.setUsage(DynamicDrawUsage)
  const trees=Array.from({length:mesh.count},(_,i)=>{
    mesh.getMatrixAt(i,matrix)
    const box=mesh.geometry.boundingBox.clone().applyMatrix4(matrix).expandByScalar(.01)
    return {box,data:attribute.array.slice(i*16,i*16+16),slot:i}
  })
  return frustum=>{
    let count=0,dirty=false
    for(const tree of trees){
      if(frustum&&!frustum.intersectsBox(tree.box)){
        tree.slot=-1
        continue
      }
      if(tree.slot!==count){
        attribute.array.set(tree.data,count*16)
        tree.slot=count
        dirty=true
      }
      count++
    }
    mesh.count=count
    if(dirty)attribute.needsUpdate=true
  }
}

// Las dos superficies de nieve son rejillas indexadas en coordenadas de
// mundo. Cada sector conserva los índices de sus caras y sus límites reales.
// Solo se suben índices cuando cambia el conjunto de sectores visibles.
function surface(geometry){
  const {index,attributes:{position},parameters:{widthSegments}}=geometry
  const original=index.array.slice(),tiles=new Map(),p=new Vector3()
  const stride=widthSegments+1,side=24
  for(let i=0;i<original.length;i+=6){
    const vertex=original[i]
    const key=Math.floor(vertex%stride/side)+stride*Math.floor(vertex/(stride*side))
    if(!tiles.has(key))tiles.set(key,{box:new Box3(),faces:[],visible:false})
    const tile=tiles.get(key)
    for(let j=i;j<i+6;j++){
      tile.faces.push(original[j])
      tile.box.expandByPoint(p.fromBufferAttribute(position,original[j]))
    }
  }
  const sectors=[...tiles.values()]
  for(const tile of sectors){
    tile.faces=new original.constructor(tile.faces)
    tile.box.expandByScalar(.01)
  }
  index.setUsage(DynamicDrawUsage)
  let full=true
  return frustum=>{
    if(!frustum){
      if(!full){
        index.array.set(original)
        geometry.setDrawRange(0,original.length)
        index.clearUpdateRanges()
        index.needsUpdate=true
        full=true
      }
      return
    }
    let dirty=full
    full=false
    for(const tile of sectors){
      const visible=frustum.intersectsBox(tile.box)
      if(visible!==tile.visible)dirty=true
      tile.visible=visible
    }
    if(!dirty)return
    let count=0
    for(const tile of sectors)if(tile.visible){
      index.array.set(tile.faces,count)
      count+=tile.faces.length
    }
    geometry.setDrawRange(0,count)
    index.clearUpdateRanges()
    if(count){
      index.addUpdateRange(0,count)
      index.needsUpdate=true
    }
  }
}

export function visibility(scene,terrain,patch,boughs){
  const frustum=new Frustum(),matrix=new Matrix4(),previous=new Matrix4()
  const update=scene.children.filter(o=>o.isInstancedMesh&&o.material===boughs).map(forest)
  update.push(surface(terrain.geometry),surface(patch.geometry))
  let enabled=true,valid=false
  // Three ya actualizó la cámara, incluso en las transiciones al sillón.
  scene.onBeforeRender=(_renderer,_scene,camera)=>{
    if(!enabled)return
    matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    if(valid&&matrix.equals(previous))return
    previous.copy(matrix)
    valid=true
    frustum.setFromProjectionMatrix(matrix)
    for(const apply of update)apply(frustum)
  }
  return active=>{
    enabled=active
    valid=false
    if(!enabled)for(const apply of update)apply(null)
  }
}
