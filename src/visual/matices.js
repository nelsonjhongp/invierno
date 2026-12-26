import {exterior} from './exterior.js'
import {sombras} from './sombras.js'

// Matices F. Aplicar después de preparar la visibilidad de las copas y
// construir la sala, antes de compactar las instancias por primera vez.
export const conjunto=[.83,.88,.85,.90]
export function crearAmbiente(world){
  const bosque=exterior(world)
  bosque.set(...conjunto)
  sombras(world)(true)
  return bosque.update
}
