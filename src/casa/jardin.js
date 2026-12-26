import {T,group,cyl,rod,mat,pack,rng,sin,cos} from '../objetos/kit.js'

// El parche de nieve de la casa se subdivide cada 5 cm. Las huellas se
// calculan sobre él porque el mapa de rocas del sendero solo cubre z >= 0.
export function winterGarden(scene,wall,perimeter){
 const garden=group('Jardín de invierno'),r=rng(72265)
 const {position,occlusion}=perimeter.patch.geometry.attributes
 const footprints=[[-4.69,-2.27,.62,1.48,.57],[-5.33,-1.79,.45,.62,.65]]
 for(const a of [-4.349,-4.941])for(const b of [-3.309,-1.231])footprints.push([a,b,.18,.18,.66])
 function height(x,z){
   const {widthSegments:w}=perimeter.patch.geometry.parameters
   return position.getY(Math.round((z+10.8)*20)*(w+1)+Math.round((x+7)*20))
 }
 const source=scene.getObjectByName('Abetos 2')
 const crown=new T.Mesh(source.geometry,source.material)
 const x=2.32,z=-9.56,h=3.98,base=height(x,z)
 crown.position.set(x,base-.2,z)
 crown.scale.set(3.62,h,3.62)
 garden.add(crown)
 cyl(garden,0x4d4036,x,base+.95,z,.045,2.3,.101)
 wall(x,z,.24,.24)
 footprints.push([x,z,1.1,1.06,.52])
 const rocks=[[-2.85,-8.93,.69],[-2.12,-9.13,.37],[-3.37,-9.38,.26],[1.24,-9.05,.38],[1.63,-9.49,.21]]
 for(let j=0;j<3;j++){
   const rock=scene.getObjectByName('Rocas '+(j+1))
   const items=rocks.filter((_,i)=>i%3===j)
   const batch=new T.InstancedMesh(rock.geometry,rock.material,items.length)
   items.forEach(([a,b,s],i)=>{
     const matrix=new T.Matrix4().makeRotationY(1.3*j+i)
     matrix.scale(new T.Vector3(s,s*.69,s)).setPosition(a,height(a,b),b)
     batch.setMatrixAt(i,matrix)
     footprints.push([a,b,s*1.45,s*1.32,.63])
     if(s>.32)wall(a,b,s*1.16,s*1.14)
   })
   batch.userData.loose=true
   garden.add(batch)
 }
 const twig=mat(0x624538),tip=mat(0x91654d)
 for(const [a,b,s] of [[-3.36,-8.63,.86],[-2.18,-8.64,.58],[-1.54,-8.85,.37],[.86,-8.79,.62],[3.35,-8.83,.43]]){
   const y=height(a,b)-.047
   footprints.push([a,b,.34,.29,.32])
   for(let j=0;j<9;j++){
     const angle=2.4*j,length=s*(.46+.6*r()),dx=cos(angle)*length*.54,dz=sin(angle)*length*.49
     const mid=[a+dx*.58,y+length*.49,b+dz*.58],end=[a+dx,y+length,b+dz]
     rod(garden,twig,[a+.11*dx,y,b+.11*dz],mid,.012,.008,5)
     rod(garden,twig,mid,end,.008,.002,5)
     for(const side of [-1,1]){
       const fork=[end[0]+side*.16*s,end[1]-.1*s,end[2]+side*.14*s]
       rod(garden,tip,mid,fork,.006,.001,4)
       const bud=fork.map((q,i)=>q*.67+mid[i]*.33)
       rod(garden,twig,bud,[bud[0]+side*.093,bud[1]+.053,bud[2]-.074],.003,.001,4)
     }
   }
 }
 for(let i=0;i<position.count;i++){
   const a=position.getX(i),b=position.getZ(i)
   if(b> -8&&a> -4)continue
   let shadow=occlusion.getX(i)
   for(const [cx,cz,w,d,strength] of footprints){
     const dist=((a-cx)/w)**2+((b-cz)/d)**2
     if(dist<1)shadow=Math.max(shadow,strength*(1-dist)**1.4)
   }
   occlusion.setX(i,shadow)
 }
 occlusion.needsUpdate=true
 scene.add(pack(garden))
}
