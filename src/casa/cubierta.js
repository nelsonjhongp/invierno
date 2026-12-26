export function cubierta({tabla,nieve}){
 const a=Math.PI/7,h=4.34+.22+2.27*(Math.tan(a)-Math.tan(.49))
 const l=5.28*Math.cos(.49)/Math.cos(a)
 for(const s of [-1,1]){
  tabla('marfil',3.95*s,1.716,.13,.18,3.43,.18)
  tabla('canto',s*2.27,h,-4,l,.225,9.24,.013,[0,0,-s*a],'z')
  tabla('marfil',s*2.27,h,.641,l,.177,.122,.009,[0,0,-s*a])
  tabla('estructura',s*4.52,h-2.25*Math.tan(a),-4,.134,.26,9.28,.008)
  nieve(s*2.27,h+.198,-4,l+.056,.208,9.43,[0,0,-s*a])
 }
 const ang=.225
 tabla('canto',2.55,2.917,1.03,3.20,.139,2.30,.009,[ang])
 for(let i=0;i<16;i++)
  tabla('estructura',1.05+.2*i,2.835,1.01,.197,.04,2.29,.004,[ang],'z')
 tabla('estructura',2.55,2.646,2.132,3.22,.186,.098,.008)
 for(const s of [-1,1])tabla('estructura',2.55+s*1.575,2.9,1.03,.081,.194,2.285,.006,[ang])
 nieve(2.55,3.030,1.04,3.30,.141,2.40,[ang])
}
