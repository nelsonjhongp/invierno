import * as T from 'three'

const {abs,exp,max,min}=Math
const suave=(a,b,x)=>T.MathUtils.smoothstep(x,a,b)
const campana=t=>exp(-t*t)

// Plano de la sala en metros. R guarda oclusión, G rebote del hogar,
// B luz difusa de los huecos. El piso y la alfombra comparten el mapa.
function hornearSala(){
  const n=384,bytes=new Uint8Array(n*n*4)
  const apoyos=[
    // Centro XZ, ancho, fondo, penumbra y opacidad.
    [-3.06,-2.85,1.09,1.34,.26,.24],[-3.06,-5.12,1.09,1.34,.26,.24],
    [-1.32,-7.19,2.65,1.39,.28,.33],[.59,-7.02,.51,.51,.17,.26],
    [-2.02,-.47,2.42,.49,.23,.35],[3.33,-3.28,.83,2.29,.24,.31],
    [2.28,-6.2,1.11,1.04,.5,.27]
  ]
  // Proyección del tablero desde la lámpara central sobre la alfombra.
  const k=(2.57-.125)/(2.57-.6345)
  apoyos.push([-.68*k,-3.48-.52*k,1.45*k,.83*k,.30,.46])
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=(i+.5)*8/n-4,z=(j+.5)*8/n-8
    const borde=min(3.89-abs(x),z+7.89,-z-.13)
    const umbral=suave(-.63,-.14,z)*(1-suave(.38,.61,abs(x-2.55)))
    let luz=1-.41*campana(max(0,borde)/.34)*(1-umbral)
    for(const [cx,cz,w,d,r,f] of apoyos){
      const dx=max(0,abs(x-cx)-w*.5+r*.38)
      const dz=max(0,abs(z-cz)-d*.5+r*.38)
      luz*=1-f*exp(-(dx*dx+dz*dz)/(r*r))
    }
    const calor=campana((x+1.32)/1.36)*campana((z+6.46)/1.38)
    const lateral=campana((x-3.85)/1.75)*campana((z+3.36)/1.32)
    const frente=campana(z/1.36)*(campana((x+.215)/.82)+campana((x+2.595)/.82))
    const p=(j*n+i)*4
    bytes[p]=Math.round(255*(1-luz))
    bytes[p+1]=Math.round(255*calor)
    bytes[p+2]=Math.round(255*min(1,lateral+.72*frente))
    bytes[p+3]=255
  }
  const data=new T.DataTexture(bytes,n,n)
  data.magFilter=data.minFilter=T.LinearFilter
  data.needsUpdate=true
  return data
}

function acabado(base,mapa,pared){
  const m=base.clone()
  m.customProgramCacheKey=()=>pared?'matices-pared':'matices-piso'
  m.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 salaP;\n'+s.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      salaP=(modelMatrix*vec4(transformed,1.)).xyz;`)
    s.fragmentShader='varying vec3 salaP;\n'+s.fragmentShader
    if(!pared){
      s.uniforms.mapaSala={value:mapa}
      s.fragmentShader='uniform sampler2D mapaSala;\n'+s.fragmentShader
    }
    const tono=pared?`
      vec2 bordes=vec2(3.89)-abs(salaP.xz+vec2(0.,4.));
      float esquina=1.-smoothstep(0.,.54,max(bordes.x,bordes.y));
      float encuentro=1.-smoothstep(0.,.46,min(salaP.y-.11,3.54-salaP.y));
      vec3 hogar=salaP-vec3(-1.32,.88,-6.75);
      vec3 ventana=salaP-vec3(3.92,1.85,-3.36);
      vec3 aporte=vec3(.125,.052,.021)*exp(-.44*dot(hogar,hogar))
                 +vec3(.013,.024,.046)*exp(-.53*dot(ventana,ventana));
      float sombra=.27*esquina+.31*encuentro;`:`
      vec3 mapa=texture2D(mapaSala,(salaP.xz+vec2(4.,8.))*.125).rgb;
      float sombra=mapa.r;
      vec3 aporte=vec3(.129,.056,.022)*mapa.g+vec3(.027,.041,.067)*mapa.b;`
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',tono+`
      outgoingLight=(outgoingLight+aporte*diffuseColor.rgb)*(1.-sombra*vec3(1.,.97,.91));
      #include <opaque_fragment>`)
  }
  return m
}

// Cada lote de carpintería ya tiene color por vértice y coordenadas de mundo.
// Guardamos un segundo atributo y dejamos intactos sus materiales y UV.
function matizar(g,nombre){
  const {position:p,normal:n,color:base}=g.attributes
  const c=base.clone()
  for(let i=0;i<c.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    let luz=1,calor=0
    if(nombre==='Butacas'){
      luz=.75+.25*suave(.11,.91,y)
      calor=.13*suave(4.1,5.7,-z)*max(0,n.getX(i)*.74-n.getZ(i)*.67)
    }else if(nombre==='Vigas'){
      luz=1-.18*suave(3.45,3.94,abs(x))-.13*suave(3.31,3.59,y)
    }else if(nombre==='Fachada'){
      const alero=5.31-.48*abs(x)
      luz=1-.29*suave(alero-.56,alero,y)
      luz*=1-.17*suave(2.32,2.95,y)*(1-suave(2.95,3.39,y))*suave(.95,1.31,x)
    }else if(nombre==='Postes del porche'){
      luz=.72+.28*suave(.15,.65,y)-.17*suave(2.22,2.73,y)
    }else if(nombre==='Tarima'){
      luz=.86+.14*suave(.15,1.68,z)
      calor=.11*campana((x-2.55)/1.16)
    }
    c.setXYZ(i,base.getX(i)*(luz+calor),base.getY(i)*(luz+.49*calor),base.getZ(i)*(luz+.16*calor))
  }
  return c
}

export function sombras({scene}){
  let activo=false
  const cambios=[]
  function preparar(){
    const mapa=hornearSala()
    scene.traverse(o=>{
      if(!o.isMesh)return
      if(['Piso interior','Tejido','Revestimiento interior'].includes(o.name)){
        const base=o.material,ensayo=acabado(base,mapa,o.name==='Revestimiento interior')
        cambios.push(on=>{o.material=on?ensayo:base})
      }else if(o.name==='Sombra bajo tablero'){
        const base=o.material,tenue=base.clone()
        tenue.opacity=.09
        cambios.push(on=>{o.material=on?tenue:base})
      }
      const nombre=o.name==='Butacas'?o.name:o.parent.name
      if(!['Butacas','Vigas','Fachada','Postes del porche','Tarima'].includes(nombre))return
      const g=o.geometry,base=g.attributes.color
      if(!base)return
      const color=matizar(g,nombre)
      cambios.push(on=>g.setAttribute('color',on?color:base))
    })
  }
  return enabled=>{
    if(enabled===activo)return
    if(!cambios.length)preparar()
    activo=enabled
    for(const aplicar of cambios)aplicar(enabled)
  }
}
