import * as T from 'three'
export function postes({tabla}){
 // Plano inferior del tejadillo a z=1,68. Corte superior paralelo al faldón.
 for(const x of [1.19,3.92]){
  for(const [z,w,h] of [[1.68,.23,2.665],[.181,.179,3.005]]){
   const base=.15
   tabla('estructura',x,(h+base)/2,z,w,h-base,w,.012,[],'y',1,(a,y)=>Math.abs(y)>(h-base)*.46?.73:1)
   tabla('canto',x,.19,z,w+.018,.078,w+.018,.007)
   tabla('estructura',x,h-.044,z,w+.047,.092,w+.042,.006,[.225])
  }
 }
}
export function puerta({tabla,torno},hoja){
 if(!hoja){
  for(const s of [-1,1]){
   tabla('bastidor',2.55+s*.604,1.26,.016,.093,2.26,.318)
   tabla('marfil',2.55+s*.62,1.246,.168,.108,2.20,.074,.008)
   tabla('marfil',2.55+s*.568,1.25,.187,.028,2.21,.048,.004,[],'y',.78)
  }
  tabla('bastidor',2.55,2.31,.005,1.145,.124,.282,.006)
  tabla('marfil',2.55,2.40,.054,1.36,.117,.30,.007)
  tabla('marfil',2.55,2.47,.150,1.445,.049,.188,.006)
  tabla('bastidor',2.55,.124,0,1.115,.046,.315,.005)
  return
 }
 // Coordenadas locales a la bisagra. Dos caras para poder inspeccionar desde dentro.
 for(const x of [.061,1.039,.55])tabla('bastidor',x,1.05,0,.122,2.10,.113,.006)
 for(const x of [.3055,.7945]){
  for(const [y,h] of [[.10,.20],[1.027,.144],[2.03,.14]])tabla('bastidor',x,y,0,.367,h,.113,.006)
  for(const [y,h] of [[.5775,.755],[1.5295,.861]]){
   tabla('roble',x,y,0,.371,h,.058,.004,[],'y',.72)
   tabla('roble',x,y,0,.306,h-.060,.095,.016,[],'y')
   for(const s of [-1,1]){
    tabla('roble',x+s*.17,y,0,.024,h,.094,.005,[],'y',.88)
    tabla('roble',x,y+s*(h/2-.014),0,.317,.023,.094,.005,[],'x',.88)
   }
  }
 }
 for(const s of [-1,1]){
  torno('laton',.963,1.025,.055*s,[[0,0],[.045,0],[.045,.009],[.038,.013],[.014,.016],[.013,.04],[.026,.05],[.0325,.064],[.03,.079],[.02,.09],[0,.095]],s*Math.PI/2)
 }
}
export function farol({tabla,pieza,torno}){
 const x=2.55,z=1.61
 tabla('hierro',x,2.672,z,.194,.033,.194,.004,[.225])
 torno('hierro',x,2.604,z,[[.069,0],[.036,.02],[.026,.051],[.042,.068],[0,.068]])
 function cuerpo(tipo,y,sup,inf,h){
  pieza(tipo,new T.CylinderGeometry(sup*Math.SQRT2,inf*Math.SQRT2,h,4,1,false,Math.PI/4),x,y,z,[],null)
 }
 cuerpo('hierro',2.582,.062,.155,.068)
 tabla('hierro',x,2.544,z,.318,.022,.318)
 cuerpo('miel',2.437,.119,.087,.198)
 for(const i of [-1,1])for(const j of [-1,1])
  tabla('hierro',x+i*.104,2.434,z+j*.104,.025,.218,.025,.003,[j*.157,0,-i*.157])
 tabla('hierro',x,2.33,z,.222,.024,.222)
 cuerpo('hierro',2.304,.104,.053,.031)
 torno('hierro',x,2.286,z,[[0,-.022],[.018,-.012],[.021,0],[.013,.02]])
}
export function tarima({tabla}){
 tabla('canto',2.55,.036,1,2.985,.103,2.09,.006)
 const paso=2.10/12
 for(let i=0;i<12;i++){
  tabla('piso',2.55,.119,-.05+paso*(i+.5),3,.062,paso-.004,.005,[],'x',
   i===11?.78:1,(x,y,z)=>Math.abs(z)>.083?.84:1)
 }
 tabla('estructura',2.55,.041,2.046,3,.096,.044,.005)
}
