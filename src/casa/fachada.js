import * as T from 'three'
const centros=[-2.595,-.215]
export function fachada({tabla}){
 // Mantener los huecos de la opción 3. El solape tapa las juntas incluso en escorzo.
 const fila=(a,b,y,h,alto=false)=>{
  tabla('pintura',(a+b)/2,y,.066,b-a,h+.006,.099,.005,[-.072,0,0],'x',alto?.92:1,
   (x,t)=> (.78+.22*Math.min(1,y*1.9))*(t>h*.43?.76:1)*(Math.abs(x)>(b-a)/2-.009?.84:1))
 }
 const tramos=[[0,1,5],[1,2.36,7],[2.36,2.5,1],[2.5,3.58,6]]
 for(const [a,b,n] of tramos)for(let j=0;j<n;j++){
  const h=(b-a)/n,y=a+(j+.5)*h
  let start=-4
  const huecos=y>1&&y<2.5?centros.map(c=>[c-.71,c+.71]):[]
  if(y<2.36)huecos.push([1.98,3.12])
  for(const [l,r] of huecos){fila(start,l,y,h);start=r}
  fila(start,4,y,h)
 }
 for(let i=0;i<12;i++){
  const w=8.28-i*.71
  fila(-w/2,w/2,3.645+i*.164,.164,true)
 }
}
export function ventana({tabla,pieza,nieve}){
 const marco=(c,y,z,w,h,d)=>{
  for(const s of [-1,1])tabla('marfil',c+s*(w-.09)/2,y,z,.09,h,d,.007)
  for(const s of [-1,1])tabla('marfil',c,y+s*(h-.095)/2,z,w-.18,.095,d,.007)
 }
 for(const c of centros){
  marco(c,1.75,.003,1.56,1.65,.30)
  for(const lado of [-1,1]){
   tabla('marfil',c+lado*.745,1.75,.163,.102,1.58,.065,.008)
   tabla('marfil',c+lado*.692,1.75,.135,.025,1.48,.04,.004,[],'y',.81)
  }
  tabla('marfil',c,1.75,.091,.052,1.462,.077)
  for(const h of [1.52,2.185])for(const s of [-1,1])tabla('marfil',c+s*.354,h,.087,.656,.042,.066)
  tabla('vidrio',c,1.75,.042,1.41,1.50,.014,0)
  tabla('marfil',c,.923,.16,1.655,.12,.16,.008,[],'x',.74)
  tabla('marfil',c,.999,.172,1.74,.069,.362,.008,[.06])
  nieve(c,1.055,.247,1.67,.063,.19)
  // Cabecero tallado. Los rombos descansan en una pieza continua.
  const shape=new T.Shape()
  shape.moveTo(-.815,0);shape.lineTo(.815,0);shape.lineTo(.815,.09)
  shape.lineTo(.57,.09);shape.lineTo(0,.235);shape.lineTo(-.57,.09);shape.lineTo(-.815,.09);shape.closePath()
  pieza('marfil',new T.ExtrudeGeometry(shape,{depth:.06,bevelThickness:.005,bevelSize:.005,bevelSegments:1}),c,2.50,.135)
  tabla('marfil',c,2.515,.185,1.68,.044,.094)
  for(let i=-2;i<=2;i++){
   const l=.083-.016*Math.abs(i)
   tabla('estructura',c+i*.146,2.629-.024*Math.abs(i),.202,l,l,.018,.003,[0,0,Math.PI/4])
  }
 }
}
