import {fir} from './abeto.js'
import {decorations,presents} from './navidad.js'
import {fireplace} from './hogar.js'
import {makeSet} from './mesa.js'
import {snowman} from './nieve.js'
import {library} from './biblioteca.js'
import {turntable} from './vinilo.js'

export function decorar({scene,ground,radial,wall}){
 const ctx={ground,radial,sy:ground(4.32,3.16)}
 const tree=fir(2)
 const gifts=presents(false)
 gifts.children[0].position.y=.125 // El primer paquete descansa en la alfombra.
 const groups=[
  ['Muñeco de nieve',snowman(ctx)],['Hogar',fireplace(radial)],
  ['Abeto frondoso',tree.p],['Adornos',decorations(tree,radial)],
  ['Regalos',gifts],['Mesa y alfombra',makeSet()],
  ['Biblioteca y cortinas',library()],['Tocadiscos',turntable(ctx)]
 ]
 for(const [name,obj] of groups){
  obj.name=name
  scene.add(obj)
 }
 wall(4.32,3.16,1,1)
 wall(-1.32,-7.19,2.9,1.59)
 wall(2.28,-6.2,1.65,1.7)
 wall(-.68,-4,1.45,.83)
 wall(-2.02,-.47,2.5,.55)
 wall(3.33,-3.28,.924,2.44)
 return ctx.vinyl
}