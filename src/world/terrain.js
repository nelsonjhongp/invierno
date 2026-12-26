import {MathUtils} from 'three'
const {abs,max,sin,cos}=Math
const smooth=x=>MathUtils.smoothstep(x,0,1)
export const path=z=>2.55-4.7*smooth((z-2)/12)+3*smooth((z-15)/10)
export function lake(x,z){return Math.hypot((x+9.7)/4.7,(z-17)/5.3)}
export function ground(x,z){let edge=smooth((lake(x,z)-.92)/.31)*smooth((abs(x-path(z))-1.05)/2)*smooth(max(abs(x)-4.5,z-2,-z-8)/3);return edge*(.26+.17*sin(x*1.13+z*.66)+.14*cos(z*1.4)+.32*cos(x*.55)+smooth((abs(x)-6)/9)*(1.4+1.3*sin(z*.33+x*.3)))}
