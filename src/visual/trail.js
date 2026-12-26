import {addRockContact} from './rocas.js'
import * as T from 'three'
import woodURL from '../../assets/textures/wood/Wood049_1K-JPG_Color.jpg'

export const woodMap = new T.TextureLoader().load(woodURL)
woodMap.colorSpace=T.SRGBColorSpace
woodMap.anisotropy=2
woodMap.wrapS=woodMap.wrapT=T.RepeatWrapping

export function createTrail({scene,ambient,sun,terrain,rockField,perimeter}){
  addRockContact(terrain.material,rockField)
  perimeter.patch.material=perimeter.materialFor(terrain.material)
  function update(inside){
    ambient.intensity=1.33-inside*.99
    sun.intensity=.88-inside*.84
    scene.fog.density=.039-inside*.021
  }
  return {update}
}
