import * as T from 'three'
import characters from '../../content/characters.json'

// Proyección de los muebles fijos desde la luz central. El mapa cubre los
// 8 × 8 m de la sala, sin depender de las UV repetidas de las tablas.
function proyectar(scene, fuente) {
  const lado = 512
  function lienzo() {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = lado
    return canvas.getContext('2d')
  }
  const mascara = lienzo(), suave = lienzo()
  const v = new T.Vector3()
  for (const nombre of ['Mesa', 'Butacas', 'Regalos', 'Lámpara de lectura']) {
    const grupo = scene.getObjectByName(nombre)
    if (!grupo) continue
    grupo.updateWorldMatrix(true, true)
    grupo.traverse(o => {
      if (!o.isMesh || o.material.transparent || o.parent.name === 'Tapa del regalo') return
      const {index, attributes: {position}} = o.geometry
      const puntos = new Float32Array(position.count * 2)
      for (let i = 0; i < position.count; i++) {
        v.fromBufferAttribute(position, i).applyMatrix4(o.matrixWorld)
        const k = (fuente.y - .11) / (fuente.y - v.y)
        puntos[i*2] = (4 + fuente.x + (v.x - fuente.x) * k) * lado / 8
        puntos[i*2+1] = (8 + fuente.z + (v.z - fuente.z) * k) * lado / 8
      }
      // Un solo sentido de giro evita que las caras opuestas se cancelen.
      mascara.beginPath()
      const n = index ? index.count : position.count
      for (let i = 0; i < n; i += 3) {
        const a = 2 * (index ? index.getX(i) : i)
        const b = 2 * (index ? index.getX(i+1) : i+1)
        const c = 2 * (index ? index.getX(i+2) : i+2)
        const x = puntos[a], y = puntos[a+1]
        if ((puntos[b]-x)*(puntos[c+1]-y) <= (puntos[c]-x)*(puntos[b+1]-y)) continue
        mascara.moveTo(x, y)
        mascara.lineTo(puntos[b], puntos[b+1])
        mascara.lineTo(puntos[c], puntos[c+1])
        mascara.closePath()
      }
      mascara.fill()
    })
  }
  suave.filter = 'blur(6px)'
  suave.drawImage(mascara.canvas, 0, 0)
  const mapa = new T.CanvasTexture(suave.canvas)
  mapa.flipY = false
  return mapa
}

function suelo(material, mapa, fuente) {
  const m = material.clone()
  m.customProgramCacheKey = () => 'sombra-central'
  m.onBeforeCompile = s => {
    s.uniforms.sombraSala = {value: mapa}
    s.uniforms.fuenteSala = {value: fuente}
    s.vertexShader = 'varying vec2 uvSala;\n' + s.vertexShader.replace('#include <project_vertex>', `
      #include <project_vertex>
      uvSala = ((modelMatrix * vec4(transformed, 1.)).xz + vec2(4.,8.)) / 8.;`)
    // El fuego, el árbol y la lámpara de lectura siguen iluminando la sombra.
    const punto = 'getPointLightInfo( pointLight, geometryPosition, directLight );'
    const luces = T.ShaderChunk.lights_fragment_begin.replace(punto, punto + `
      if (distance(pointLight.position, centroSala) < .01) directLight.color *= luzSala;`)
    s.fragmentShader = `varying vec2 uvSala;
      uniform sampler2D sombraSala;
      uniform vec3 fuenteSala;
    ` + s.fragmentShader.replace('#include <lights_fragment_begin>', `
      vec3 centroSala = (viewMatrix * vec4(fuenteSala, 1.)).xyz;
      float luzSala = 1. - .84 * texture2D(sombraSala, uvSala).a;
      ${luces}`)
  }
  return m
}

function pelaje(material) {
  const m = material.clone()
  m.customProgramCacheKey = () => 'mei-rebote'
  m.onBeforeCompile = s => {
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `
      vec3 nSala = normal * mat3(viewMatrix);
      float rebote = max(0., dot(nSala, normalize(vec3(.8,.36,.55))));
      outgoingLight += diffuseColor.rgb * (vec3(.049,.054,.068) + vec3(.19,.147,.105)*rebote);
      #include <opaque_fragment>`)
  }
  return m
}

// El cielo de C usa otro material. Compartir la dirección de la fuente
// con ambos cielos para sugerir un claro difuso entre las nubes.
function cielo(sky, sun) {
  const normal = sun.color.clone(), fria = new T.Color(0xd4e3ff)
  const direccion = sun.position.clone().normalize()
  const variantes = new Map()
  let base, ensayo
  return (enabled, inside) => {
    sun.color.copy(normal)
    if (sky.material !== ensayo) base = sky.material
    if (!enabled) {
      sky.material = base
      return
    }
    if (!variantes.has(base)) {
      const m = base.clone()
      m.uniforms.claro = {value: 1}
      m.uniforms.direccionLuz = {value: direccion}
      m.fragmentShader = 'uniform float claro; uniform vec3 direccionLuz;\n' +
        m.fragmentShader.replace('#include <colorspace_fragment>', `
          float nube = max(0., dot(normalize(p), direccionLuz));
          vec3 frio = gl_FragColor.rgb * vec3(.72,.83,.99);
          gl_FragColor.rgb = mix(gl_FragColor.rgb, frio + vec3(.23,.26,.32) * pow(nube, 7.), claro);
          #include <colorspace_fragment>`)
      variantes.set(base, m)
    }
    ensayo = variantes.get(base)
    sky.material = ensayo
    sun.color.lerp(fria, 1-inside)
  }
}

export function luzEnsayo({scene, ambient, sun, sky}) {
  const actualizarCielo = cielo(sky, sun)
  const cambios = []
  let activo = false, preparado = false, meiLista = false
  function preparar() {
    const central = scene.children.find(o => o.isPointLight && o.position.y === 2.57)
    if (!central) return
    const mapa = proyectar(scene, central.position)
    scene.traverse(o => {
      if (o.name === 'Piso interior' || o.name === 'Tejido') {
        cambios.push([o, o.material, suelo(o.material, mapa, central.position)])
      }
    })
    const contacto = scene.getObjectByName('Sombra bajo tablero')
    if (contacto) {
      const tenue = contacto.material.clone()
      tenue.opacity = .12
      cambios.push([contacto, contacto.material, tenue])
    }
  }
  return function update(enabled, inside) {
    if (!enabled && !activo) return
    actualizarCielo(enabled, inside)
    if (!preparado) {
      preparar()
      preparado = true
    }
    // El GLB puede terminar de cargar después de activar la comparación.
    if (enabled && !meiLista) {
      const mei = scene.getObjectByName(characters.mei.name)
      if (mei) {
        mei.traverse(o => {
          if (!o.material?.isMeshLambertMaterial) return
          const m = pelaje(o.material)
          cambios.push([o, o.material, m])
          o.material = m
        })
        meiLista = true
      }
    }
    if (activo !== enabled) {
      for (const [o, base, ensayo] of cambios) o.material = enabled ? ensayo : base
      activo = enabled
    }
    // trail.update restablece ambas intensidades antes de cada fotograma.
    if (enabled) {
      ambient.intensity += .13 * inside
      sun.intensity += .06 * inside
    }
  }
}
