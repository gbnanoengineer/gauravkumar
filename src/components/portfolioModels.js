import * as T from 'three'
import { SVGRenderer } from 'three/addons/renderers/SVGRenderer.js'
const navy=0x253450,white=0xf2f6ff,blue=0x496df8,gold=0xffad40,teal=0x2b9c86
export function display(el,index){
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches
const hero=index===0,scene=new T.Scene(),model=new T.Group(),r=new SVGRenderer(),cam=new T.OrthographicCamera(-5,5,hero?4:2.65,hero?-4:-2.65,.1,100)
r.setSize(600,hero?480:318);r.setPrecision(2);r.overdraw=.65
el.appendChild(r.domElement)
const sun=new T.DirectionalLight(0xffffff,1.24);sun.position.set(4,7,6);scene.add(sun,new T.AmbientLight(0xffffff,1.35),model)
cam.position.set(0,0,18)
function add(geo,color,x,y,z){let m=new T.Mesh(geo,new T.MeshLambertMaterial({color}));m.position.set(x,y,z);model.add(m);return m}
function box(x,y,z,w,h,d,c){return add(new T.BoxGeometry(w,h,d),c,x,y,z)}
if(hero){
let ring=add(new T.TorusGeometry(.47,.15,10,32),blue,3.27,1.8,0)
let cube=box(-3.23,-1.3,0,.84,.84,.84,gold)
cube.rotation.set(.48,.73,.18);ring.rotation.set(.5,.62,.3)
add(new T.IcosahedronGeometry(.22,1),navy,-2.8,2.25,0)
add(new T.IcosahedronGeometry(.19,1),blue,3,-2.29,0)
}else if(index===1){
for(let x of [-1.15,1.15])box(x,-.15,0,.41,2.83,1.12,blue)
box(0,1.35,0,2.71,.44,1.12,blue)
box(0,-1.58,0,3.6,.24,2.35,navy)
for(let i=-2;i<=2;i++)box(0,0,i*1.34,.55,.55,.55,i===0?gold:white)
}else if(index===2){
for(let j=-1;j<=1;j++){
let y=j*1.09
box(0,y,0,3.65,.87,2.22,j===0?teal:navy)
box(-.56,y,1.14,1.8,.15,.085,white).renderOrder=2
for(let k=0;k<3;k++)box(.79+k*.29,y,1.14,.14,.14,.1,k===2?gold:white).renderOrder=2
}
}else{
box(0,-.64,0,3.3,.24,2.67,navy)
box(0,-.29,0,3.18,.5,2.54,white)
box(0,.03,0,3.3,.15,2.67,navy)
add(new T.CylinderGeometry(1.02,1.02,.76,28),blue,0,.49,0)
box(0,.94,0,3.15,.2,3.15,blue).rotation.y=.36
box(.84,1.09,0,1.92,.07,.09,gold).renderOrder=1
box(1.79,.59,0,.09,1.05,.09,gold).renderOrder=2
add(new T.CylinderGeometry(.09,.18,.5,10),gold,1.79,-.05,0).renderOrder=3
}
let base=hero?0:-.62,tilt=hero?0:.38,frame=0
function draw(y,x){model.rotation.set(x,y,0,'XYZ');r.render(scene,cam)}
draw(base,tilt)

const area=hero?el.parentNode:el.parentNode
let tx=tilt,ty=base
function step(){let {x,y}=model.rotation;draw(y+(ty-y)*.2,x+(tx-x)*.2);frame=Math.abs(ty-y)+Math.abs(tx-x)>.002?requestAnimationFrame(step):0}
function aim(x,y){tx=tilt+x;ty=base+y;if(!frame)frame=requestAnimationFrame(step)}
const move=e=>{let a=area.getBoundingClientRect();aim(((e.clientY-a.top)/a.height-.5)*.26,((e.clientX-a.left)/a.width-.5)*(hero?.5:1.25))}
const reset=()=>aim(0,0)
if (!reduce) {
  area.addEventListener('pointermove', move)
  area.addEventListener('pointerleave', reset)
}
return () => {
  cancelAnimationFrame(frame)
  area.removeEventListener('pointermove', move)
  area.removeEventListener('pointerleave', reset)
  r.domElement.remove()
  model.children.forEach(mesh=>{ mesh.geometry.dispose(); mesh.material.dispose() })
}
}
