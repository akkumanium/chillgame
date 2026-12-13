import {local,box,pole,tube,egg,shadow,rand,pick,tint,face,PI,TAU,cos,sin,rope} from './mesh'
import {roomShell} from './rooms'
import {pot,bush,cypress,palm,vine,pink,blue,ivory} from './garden'
const white=0xfff3d6,stone=0xc4ad91,wood=0x714533,teal=0x168277, dark=0x283b47
export const obstacles=[]
export function block(x,z,w,d){obstacles.push([x-w/2,x+w/2,z-d/2,z+d/2])}

function windowAt(x,y,z,c,detail,open=false){
  if(!open){
  box(x,y,z,.92,1.36,.14,white,'plaster')
  box(x,y,z+.07,.76,1.22,.09,0x234354)
  }else{
    box(x,y+.65,z,.98,.08,.24,white)
    for(const s of [-1,1])box(x+s*.43,y,z,.064,1.32,.24,white)
  }
  if(!detail){
    if(open&&Math.abs(x)<1.4)return
    for(let i of [-1,1])box(x+i*.63,y,z+.09,.38,1.29,.09,c)
    return
  }
  for(let i of [-1,1]){
    let k=x+i*.65
    box(k,y,z+.09,.43,1.31,.11,c,'grain',i*.24)
    for(let j=-4;j<=4;j++)box(k,y+j*.124,z+.155,.34,.093,.051,tint(c,1.18),'plain',i*.24,.24)
    box(x,y+i*.22,z+.13,.76,.042,.06,white)
    if(!open)box(x+i*.18,y+.32,z+.118,.3,.48,.012,0x467182)
  }
  box(x,y,z+.14,.055,1.23,.06,white)
  box(x,y-.71,z+.1,1.23,.12,.39,white,'plaster')
}
export function house(x,y,z,w,d,h,angle,c,shutter,detail=false,awning=false,kind=null){
  local(x,y,z,angle,()=>{
    if(kind)roomShell(w,d,h,c,shutter,kind,detail)
    else box(0,h*.5,0,w,h,d,c,'plaster')
    const front=d/2,top=h+d*.255
    for(let i of [-1,1]){
      let side=i*w*.5
      face([side,h,-front],[side,h,front],[side,top,0],[side,top,-.01],c,'plaster')
      let roof=pick([0xea6932,0xce4d29,0xff863b])
      box(0,h+d*.12,i*d*.26,w+.51,.17,d*.61,roof,'plaster',0,i*.47)
      if(detail){
        for(let a=-w/2-.21;a<=w/2+.21;a+=.19){
          tube([a,top+.055,0],[a,h-.044,i*(front+.24)],.082,.096,pick([0xd84922,0xea6a30,0xff883f,0xda552c]),7,'plaster')
        }
        box(0,h-.17,i*(front+.055),w+.38,.16,.25,wood,'grain')
        for(let a=-w/2;a<=w/2;a+=.52)box(a,h-.27,i*(front+.078),.097,.15,.34,wood,'grain')
      }
      windowAt(i*w*.327,1.65,front,shutter,detail,!!kind)
      if(h>4.5)windowAt(i*w*.32,h-1.33,front,shutter,detail)
      if(detail)local(side,0,0,i*PI/2,()=>{
        windowAt(.1,1.74,0,shutter,true)
        if(h>4.5)windowAt(.1,h-1.24,0,shutter,true)
      })
    }
    tube([-w/2-.27,top+.12,0],[w/2+.27,top+.12,0],.125,.125,0xe36531)
    box(-w*.31,top,0,.47,1.53,.53,white,'plaster')
    box(-w*.31,top+.74,0,.62,.14,.65,0xc05632)
    if(!kind){
      box(0,1.27,front,1.47,2.56,.16,stone,'plaster')
      box(0,1.22,front+.09,1.21,2.37,.13,shutter,'grain')
    }
    if(!detail)return
    for(let i=0;i<2;i++){
      box(0,.085+i*.164,front+.25-i*.12,1.91-i*.24,.17,.85-i*.23,stone,'paving')
      if(!kind)for(let s of [-1,1])box(s*.27,.83+i*.99,front+.17,.45,.79,.07,tint(shutter,1.26),'grain')
    }
    if(!kind)egg(.39,1.27,front+.26,.066,.07,.08,0xffb94c)
    for(let i=-w/2+.35;i<w/2;i+=.67)if(Math.abs(i)>1.12)box(i,.23,front,.663,.46,.11,stone,'cliff')
    if(h>4.5)box(0,h-2.39,front+.05,w+.06,.14,.17,white,'plaster')
    if(awning){
      for(let j=0;j<14;j++){
        let col=j%2?0xfff4d9:0xf05932
        let u=(j-6.5)*.34
        box(u,2.938,front+.694,.34,.066,1.58,col,'plain',0,.29)
        box(u,2.61,front+1.44,.34,.22,.055,col)
        egg(u,2.53,front+1.44,.173,.09,.034,col)
      }
      for(let s of [-1,1])tube([s*2.28,2.14,front],[s*2.28,2.72,front+1.42],.034,.034,dark)
    }
    for(let i of [-1,1]){
      let u=i*(w/2-.57)
      pot(u,0,front+.5,.58,i===1?blue:pink)
      box(i*.985,2.32,front+.18,.08,.09,.48,dark)
      pole(i*.985,1.94,front+.34,.37,.112,0xffcc79,.146,6,'glow')
      pole(i*.985,2.3,front+.34,.16,.222,dark,.04,6)
      pole(i*.985,1.91,front+.34,.07,.14,dark)
    }
    if(awning){
      for(let j of [-1,1]){
        box(j*w*.32,h-2.04,front+.28,1.45,.31,.4,0xc75832,'plaster')
        vine(j*w*.32,h-1.72,front+.45,1.09,1.18)
      }
      vine(w*.45,h-.27,front+.26,.8,2.72)
    }
  })
}
function island(x,z,size,h){
  egg(x,-h*.32,z,size,h*1.27,size*.67,0x7c7970,0,0,0,1,'cliff')
  egg(x,h*.36,z,size*.91,h*.66,size*.58,0x69a137,0,0,0,1)
  for(let i=0;i<25;i++){
    let a=i*2.4,r=rand(.09,.28)*size
    egg(x+size*cos(a)*.88,.03,z+size*.57*sin(a),r,rand(.13,.62)*h,r*.9,pick([0x544952,0x383843,0x867564]),a,0,.15,0,'cliff')
  }
}
function lighthouse(){
  block(31,-40,3.66,3.66)

  local(31,4.45,-40,-.52,()=>{
    pole(0,0,0,.85,2.02,0x696262,1.99,14)
    for(let k=0;k<4;k++){
      pole(0,.8+k*2.12,0,2.13,1.78-k*.177,k===2?0xe43724:0xfff6de,1.78-(k+1)*.177,16,'plaster')
      box(0,1.82+k*2.12,1.7-k*.177,.43,.87,.09,dark)
    }
    pole(0,9.24,0,.48,1.26,dark,1.7,16)
    pole(0,9.72,0,1.58,.89,0x386579,.89,12)
    for(let j=0;j<12;j++){
      let a=j*TAU/12,b=a+TAU/12
      pole(1.55*sin(a),9.69,1.55*cos(a),.77,.04,dark)
      tube([1.55*sin(a),10.44,1.55*cos(a)],[1.55*sin(b),10.44,1.55*cos(b)],.041,.041,dark)
      pole(.895*sin(a),9.71,.895*cos(a),1.6,.055,white)
    }
    pole(0,11.28,0,.85,1.32,0xe3361b,.23,12)
    pole(0,12,0,1.15,.064,dark)
    house(-3,0,1,3.7,3,2.95,.05,white,teal,false,false,'keeper')
    for(let i=0;i<5;i++){
      let x=2.54+i*.56,z=rand(-1,1)
      cypress(x,-.28,z,rand(2,4))
      block(31+x*cos(.52)-z*sin(.52),-40+x*sin(.52)+z*cos(.52),.62,.62)
    }
  })
}
export const floor=.92
export function village(){
  box(-10,-.04,5.5,23.2,1.92,33,0xfff8eb,'paving')
  box(-12,0,-2,5,4,26,0x73a836,'cliff')
  for(let i=0;i<33;i++){
    let z=i-10.5
    box(1.58,.29,z,.35,1.25,.989,pick([0x93877b,0xbeb09c,0x887869]),'cliff')
    if(z< -9 ||(z>-7 && z<11)){
      box(1.48,1.078,z,.46,.36,.985,0xcabfae,'cliff')
      box(1.48,1.275,z,.54,.114,.988,0xffe3bb,'plaster')
    }
  }
  for(let i=0;i<13;i++)box(.99-i,.25,-10.96,1.02,1.28,.28,stone,'cliff')
  const homes=[
    [-5.64,.48,6.25,5.5,5.91,white,teal,true],
    [-6.14,-6.11,5.5,4.5,4.13,0xffdc93,0x167aa3,false],
    [-6.24,7.8,6.7,5.85,4.87,0xffbd84,0x18769c,false],
    [-5.68,15.52,5.7,5.45,5.4,white,0x308465,true]
  ]
  for(let [x,z,w,d,h,c,s,a] of homes){
    house(x,floor,z,w,d,h,PI/2,c,s,true,a,a?'kitchen':'reading')
    shadow(x+d/2,floor,z,2.45,w+1,.44)
  }
  for(let z of [-9.4,-3.17,3.77,11.8,19.7]){
    bush(-2.5,floor,z,.86,1.12,blue)
    bush(-1.91,floor,z+.65,.55,.7,pink)
    block(-2.42,z,1.5,1.57)
  }
  for(let i=0;i<5;i++){
    bush(-1.88+rand(-.28,.28),floor,4.6+i*.52,.56,.69,i%2?blue:ivory)
  }
  block(-1.94,5.72,1,3.19)
  for(let [x,z,h,lean,a] of [[1.01,-2.9,5.3,.192,-.25],[-2.58,4.64,6.7,.18,-.4],[-2.45,-9.4,5,.26,.6],[.95,10.1,5.4,.32,.6]]){
    palm(x,floor,z,h,lean,a)
    block(x,z,.67,.67)
    bush(x,floor,z,.63,.49)
  }
  for(let z of [-3.74,-2.32,6.26,7.1,8.25,9.51]){
    bush(1.08,floor,z,.55,.74,z===6.26||z===-2.32?pink:blue)
    block(1.08,z,.65,.73)
  }
  for(let j=0;j<3;j++)cypress(-3.43-j*.3,floor,-10-j*.29,rand(3.8,6))
  for(let z of [-9.7,3.57,12.14]){
    pole(-1.91,floor,z,5.9,.081,wood,.081,9,'grain')
    box(-1.91,6.32,z,1.39,.09,.11,wood)
    for(let i of [-.53,.53]){
      pole(-1.91+i,6.35,z,.19,.058,dark)
      if(z<10)rope([-1.91+i,6.52,z],[-1.91+i,6.52,z<0?3.57:12.14],.85,.016,dark)
    }
  }
  lighthouse()
  island(-15,-29,19,8)
  island(-12,-17,8,4)
  island(91,-9,13,5)
  island(93,39,19,8)
  for(let i=0;i<16;i++){
    if(i>=4 && i<=8)continue
    let a=i*TAU/16
    island(sin(a)*113,cos(a)*113,rand(16,36),rand(6,18))
  }
  for(let i=0;i<14;i++){
    let tier=Math.floor(i/5),x=-23+(i%5)*5.3-tier*1.53
    let y=tier*2.37+1.1
    let z=-20-tier*4.41+rand(-.58,.78)
    house(x,y,z,rand(3.72,5.11),4,rand(2.92,4.13),rand(-.28,.36),pick([white,0xffe3b2,0xffaa7d]),pick([teal,0x2376ac,0x317149]))
    cypress(x+2.42,y,z+1.73,rand(3.8,6.4))
    bush(x+1.04,y-.22,z+2.54,1.53,1.46,null,.18)
  }
  for(let i=0;i<16;i++)cypress(rand(-19,-3),rand(4,6),rand(-33,-26),rand(4,8))
  for(let i=0;i<20;i++){
    let x=rand(-16,2)
    egg(x,.25,-17+rand(-1.3,1.2),2.41,rand(.83,2.1),2.32,0x696054,x,0,.2,0,'cliff')
  }
}
