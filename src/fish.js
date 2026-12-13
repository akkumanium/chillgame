import {animate} from './harbor'
import {egg,movable,face,sin,cos,rand,TAU,tube} from './mesh'
let feeding=0
export function feed(){feeding=7}
export function shoal(){
  const fish=[],crumbs=[]
  for(let j=0;j<9;j++){
    let fin
    let body=movable(0,.034,0,()=>{
      const c=[0xf97417,0xfdb835,0xffeed1][j%3]
      egg(0,0,0,.22,.029,.064,c,0,0,0,1)
      egg(.09,.009,.006,.055,.026,.056,j%3===2?0xeb4c16:0xffefcb)
      for(let s of [-1,1]){
        egg(.035,0,.066*s,.071,.009,.026,c,s*.34)
        egg(.15,.021,.026*s,.013,.009,.012,0x23333d)
      }
      fin=movable(-.184,0,0,()=>face([0,0,-.017],[0,0,.017],[-.161,0,.059],[-.161,0,-.059],c))
    })
    fish.push({body,fin})
  }
  for(let j=0;j<16;j++){
    let bread=movable(rand(7.31,8.56),0,rand(-5.62,-4.63),()=>egg(0,0,0,.036,.028,.032,0xffce7b))
    let ring=movable(bread.position.x,.039,bread.position.z,()=>{
      for(let k=0;k<16;k++){
        let a=k*TAU/16,b=(k+1)*TAU/16
        tube([sin(a),0,cos(a)],[sin(b),0,cos(b)],.025,.025,0xc5f6ff,4)
      }
    })
    crumbs.push({bread,ring})
  }
  let crowd=0
  animate.push((t,dt)=>{
    feeding=Math.max(0,feeding-dt)
    crowd+=((feeding>1?1:0)-crowd)*dt*1.64
    fish.forEach(({body,fin},i)=>{
      let a=t*(.39+.038*i)+i*2.03
      let r=(3.51+i*.23)*(1-crowd)+(.41+i*.089)*crowd
      body.position.x=7.87+r*cos(a)
      body.position.z=-5.11+r*.31*sin(a)+1.7*(1-crowd)
      body.rotation.y=Math.atan2(-.31*cos(a),-sin(a))
      fin.rotation.y=.6*sin(9*t+i)
    })
    crumbs.forEach(({bread,ring},i)=>{
      let u=(7-feeding)-i*.081
      bread.visible=feeding>0&&u>=0&&u<2.5+i*.18
      bread.position.y=Math.max(.057,1.61+u*1.88-8*u*u)
      ring.visible=u>.57&&u<1.46
      ring.scale.setScalar(Math.max(.01,(u-.56)*.6))
    })
  })
}
