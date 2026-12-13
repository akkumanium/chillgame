import {PI,TAU,sin,cos,local,movable,rand,pick,egg,box,tube,pole,shadow,face,rope} from './mesh'
import {beachHeight} from './coast'
import {perchFlight} from './gullFlight'
import {block,floor} from './village'
import {bush,palm,pink,blue} from './garden'
const timber=0x985933,cream=0xfff2d6,ink=0x2c313b,ropeColor=0xe3b676,red=0xf53a1c
export const animate=[],spots=[],hulls=[]
function spot(x,z,name,action,range=2.43){spots.push({x,z,name,action,range})}
export function seat(x,z,angle,y=floor){
  local(x,y,z,angle,()=>{
    for(let i of [-1,1]){
      for(let j of [-1,1])box(i*.73,.25,j*.21,.09,.5,.09,ink)
      box(i*.73,.79,-.24,.085,.81,.08,ink,'plain',0,-.13)
    }
    for(let i=-1;i<=1;i++){
      box(0,.491,i*.19,1.94,.085,.177,0xd5924c,'grain')
      box(0,.91+i*.18,-.28-i*.022,1.94,.164,.08,0xe69e54,'grain',0,-.13)
    }
    shadow(0,0,0,2.52,1.61)
  })
  block(x,z,.61+1.28*Math.abs(cos(angle)),.61+1.28*Math.abs(sin(angle)))
  spot(x,z,'Sit & listen',{x,z,y:y+1.21,yaw:PI-angle,pitch:-.09},1.65)
}
function ring(x,y,z,r){
  for(let i=0;i<24;i++){
    let a=TAU*i/24,b=TAU*(i+1)/24
    tube([x+r*sin(a),y+r*cos(a),z],[x+r*sin(b),y+r*cos(b),z],r*.27,r*.27,i%6<2?cream:red)
  }
}
function pier(){
  for(let j=0;j<33;j++){
    box(1.78+j*.287,.824,-8,.277,.173,rand(1.98,2.06),pick([0xb07a52,0xbc865d,0xd89b65,0xc68f63]),'grain',rand(-.01,.01))
  }
  for(let side of [-1,1]){
    let z=-8+side*.925
    box(6.23,.63,z,9.64,.24,.18,timber,'grain')
    for(let i=0;i<5;i++){
      let x=1.87+i*2.24
      pole(x,-.25,z,1.93,.131,timber,.128,10,'grain')
      pole(x,1.68,z,.036,.11,ropeColor)
      for(let j=0;j<3;j++)pole(x,1.4+.044*j,z,.041,.149,ropeColor)
      if(i<4&&!(i===3&&side>0))rope([x,1.47,z],[x+2.24,1.47,z],.29,.027,ropeColor)
    }
  }
  // The opening in the rope rail has a two-sided swim ladder.
  for(const x of [7.12,7.86]){
    tube([x,.93,-7.34],[x,1.28,-7.34],.034,.034,cream)
    tube([x,1.28,-7.34],[x,1.28,-6.76],.034,.034,cream)
    pole(x,-.5,-6.76,1.78,.034,cream)
  }
  for(let y=.72;y>-.4;y-=.29)box(7.49,y,-6.76,.79,.04,.12,0xc4dbdb)
  ring(6.35,1.26,-6.87,.317)
  seat(10.37,-8,-PI/2)
  spot(7.88,-7.36,'Feed the fish','fish',1.69)
  // A small pail of breadcrumbs on the jetty
  pole(7.45,.93,-7.3,.32,.131,0x4ca7c5,.19,12)
  pole(7.45,1.245,-7.3,.029,.207,cream)
  for(let i=0;i<12;i++)egg(7.45+rand(-.1,.1),1.283,-7.3+rand(-.1,.1),.058,.034,.05,ropeColor)
}
function boat(x,z,angle,hull,sail=false){
  const boat=movable(x,0,z,()=>{
    const rows=[[-2,.52,.59],[-1.4,.74,.51],[-.55,.84,.47],[.44,.802,.48],[1.36,.553,.59],[2.16,.017,.79]]
    for(let s of [-1,1]){
      for(let j=0;j<rows.length-1;j++){
        let [a,w,h]=rows[j],[b,v,k]=rows[j+1]
        w*=s;v*=s
        face([a,-.1,w*.62],[b,-.1,v*.62],[b,k-.135,v],[a,h-.135,w],hull,'plain',.32)
        face([a,h-.135,w],[b,k-.135,v],[b,k,v*1.048],[a,h,w*1.048],cream)
        face([a,.12,w*.61],[b,.12,v*.61],[b,k,v],[a,h,w],0x935730)
        tube([a,h,w*1.043],[b,k,v*1.043],.045,.045,0x743c20)
        face([a,.12,0],[b,.12,0],[b,.12,v*.71],[a,.12,w*.71],0x965124)
      }
      for(let i of [-1.48,.93]){
        tube([i,.52,s*.7],[i,.38,s*.85],.013,.013,cream)
        egg(i,.292,s*.849,.088,.185,.092,cream,0,0,0,1)
      }
    }
    box(-1.96,.29,0,.097,.52,1.04,hull)
    for(let i of [-1.36,-.26,.87])box(i,.388,0,.29,.068,i===.87?1.22:1.34,0xe7ab64,'grain')
    if(sail){
      pole(0,.35,0,5.85,.045,cream)
      face([-.12,5.93,0],[-.12,.98,0],[-2.07,.98,0],[-2.07,1.12,0],cream,'glow')
      face([.1,5.31,0],[.1,1.15,0],[1.87,1.17,0],[1.87,1.36,0],0xffeed8,'glow')
      face([0,6.14,0],[0,5.72,0],[-.92,5.99,.11],[-.98,6.02,.12],red)
    }else{
      for(let i of [-1,1]){
        tube([-1.6,.55,i*.41],[1.4,.62,i*.51],.037,.032,0xf1c177)
        egg(-1.41,.57,i*.41,.44,.036,.117,0xe6ad62)
      }
      box(-.88,.42,0,.49,.44,.64,0x329eb1)
      box(-.88,.66,0,.526,.084,.66,cream)
    }
  })
  boat.rotation.y=angle
  hulls.push({boat,angle})
  animate.push(t=>{
    boat.position.y=.033+.037*sin(1.67*t+x)
    boat.rotation.x=.048*sin(t*1.5+z)
    boat.rotation.z=.026*cos(1.2*t+z)
    if(sail)boat.position.x=x+3*sin(.069*t+x)
  })
  shadow(x,.022,z,4.6,1.99,.36,0x004644)
}
export function gull(x,y,z,waterSide){
  const wings=[]
  let folded
  let g=movable(x,y,z,()=>{
    egg(0,0,0,.26,.145,.143,cream,0,0,0,1)
    egg(.18,.13,0,.121,.12,.114,cream,0,0,0,1)
    tube([.25,.127,0],[.441,.115,0],.049,.009,0xffab23)
    egg(-.225,.047,0,.196,.033,.093,0xfaf6ed)
    for(let s of [-1,1]){
      egg(.228,.15,.098*s,.018,.021,.017,ink)
      wings.push(movable(0,.077,0,()=>{
        face([-.19,0,0],[.17,0,0],[.066,.18,.51*s],[-.19,.18,.51*s],0xfff6e8)
        face([-.19,.18,.51*s],[.066,.18,.51*s],[-.26,.081,.97*s],[-.29,.081,.96*s],0x536074)
      }))
    }
    if(waterSide)folded=movable(0,0,0,()=>{
      for(const s of [-1,1]){
        egg(-.064,.052,.101*s,.23,.07,.046,0xa6afbc)
        tube([0,-.09,s*.051],[.016,-.23,s*.051],.016,.016,0xf08f21)
      }
    })
  })
  // The sun's cached shadow map shouldn't leave a bird on an empty post.
  g.traverse(m=>{m.castShadow=false})
  if(waterSide){
    animate.push(perchFlight(g,wings,folded,waterSide))
    return
  }
  animate.push(t=>{
    let a=t*.115+x
    g.position.set(x+cos(a)*13,y+.57*sin(a*5),z+sin(a)*10)
    g.rotation.y=-PI/2-a
    wings.forEach((w,i)=>w.rotation.x=(i?1:-1)*sin(4.6*t+x)*.48*Math.max(0,sin(a*4)))
  })
}
function cat(x,y,z){
  const ginger=0xef8127, stripe=0xa84919
  let head,tail,body,bib,collar,pet=0,look=0,phase=0,sit=1
  const legs=[]
  const cat=movable(x,y,z,()=>{
    shadow(0,0,0,.76,.94,.76)
    body=movable(0,0,0,()=>{
      egg(0,0,0,.175,.18,.345,ginger,0,0,0,2)
      for(let k=-1;k<=1;k++)egg(0,.163,k*.084,.093,.022,.022,stripe)
    })
    bib=movable(0,0,0,()=>{
      egg(0,0,0,.154,.195,.159,ginger,0,.29,0,2)
      egg(0,-.002,.09,.132,.174,.104,cream,0,.23,0,1)
    })
    for(let front of [true,false])for(let side of [-1,1]){
      const leg=movable(0,0,0,()=>{
        egg(0,-.062,0,front?.062:.088,.127,front?.065:.1,ginger,0,0,0,1)
        tube([0,-.259,0],[0,-.119,0],.046,.056,cream)
        egg(0,-.259,.029,.055,.046,.085,cream,0,0,0,1)
      })
      legs.push({leg,front,side})
    }
    collar=movable(0,0,0,()=>{
      pole(0,0,0,.051,.154,0x1da7a4)
      egg(0,-.023,.153,.03,.031,.027,0xffbe25)
    })
    head=movable(0,.662,.108,()=>{
      egg(0,.024,0,.208,.177,.178,ginger,0,0,0,2)
      egg(0,-.048,.094,.155,.094,.102,cream,0,0,0,1)
      for(let s of [-1,1]){
        tube([.112*s,.115,.001],[.162*s,.289,-.026],.091,.008,ginger,5)
        face([s*.075,.144,.096],[s*.183,.133,.056],[s*.157,.248,.01],[s*.153,.245,.02],0xf68d79)
        egg(.093*s,.022,.151,.027,.037,.018,0x261d1c,0,0,0,1)
        egg(.093*s,.034,.17,.007,.008,.005,0xffffff)
        for(let j=0;j<3;j++)tube([.048*s,-.062+j*.015,.195],[.245*s,-.079+j*.039,.184],.003,.001,cream,4)
        for(let j=0;j<2;j++)egg(s*.183,.034+j*.04,.022,.024,.015,.076,stripe)
      }
      egg(0,-.033,.197,.021,.015,.012,0x9b4839)
      for(let j=-1;j<=1;j++)egg(j*.051,.164,.077,.012,.016,.06,stripe,0,.49)
    })
    tail=movable(0,.126,-.22,()=>{
      let p=[0,0,0]
      for(let i=1;i<=12;i++){
        let a=i/12,q=[.11*sin(a*4),-.06-.45*a*a,-.53*sin(a*1.91)]
        tube(p,q,.049,.048,i>=11?cream:i%3?ginger:stripe)
        p=q
      }
      egg(...p,.049,.051,.049,cream)
    })
  })
  cat.rotation.y=1.15
  // Only the moving contact shadow should follow Miso. The sun map is cached.
  cat.traverse(m=>{m.castShadow=false})
  const route=[
    [x,z,y,5],[.28,3.78,floor,0],[-.78,2.31,floor,1],
    [-1.54,.4,floor,4],[-.34,-2.66,floor,0],[-.08,-7.92,floor,.6],
    [3.23,-8,floor,2],[6.87,-8.16,floor,4],[.09,-8,floor,0],
    [-.78,-4.43,floor,1],[-.49,1.11,floor,0],[.13,4.2,floor,.7]
  ]
  let index=0,rest=route[0][3],distance=0
  const target={x,z,y:y+.53,name:'Pet Miso',range:2.48,action(px,pz){
    pet=4
    const delta=Math.atan2(px-target.x,pz-target.z)-cat.rotation.y
    look=Math.max(-1.34,Math.min(1.34,Math.atan2(sin(delta),cos(delta))))
  }}
  spots.push(target)
  animate.push((t,dt)=>{
    pet=Math.max(0,pet-dt)
    const a=route[index],next=(index+1)%route.length,b=route[next]
    const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz)
    const hop=a[2]!==b[2]
    const yaw=rest>.95&&index===0?1.15:Math.atan2(dx,dz)
    const turn=yaw-cat.rotation.y
    if(!pet)cat.rotation.y+=Math.atan2(sin(turn),cos(turn))*Math.min(1,dt*5)
    if(!pet)rest=Math.max(0,rest-dt)
    const walking=(!rest&&!pet)||(hop&&distance>0)
    if(walking){
      const stride=Math.min(length-distance,dt*(hop?2.05:.9))
      distance+=stride
      phase+=stride*TAU/.64
    }
    const u=distance/length,arc=hop?sin(PI*u):0
    cat.position.set(a[0]+dx*u,a[2]+(b[2]-a[2])*u+.366*arc,a[1]+dz*u)
    if(distance>=length-.00001){index=next;distance=0;rest=b[3]}
    sit+=((rest>.7||pet?1:0)-sit)*Math.min(1,dt*6)
    const bob=walking?.015*sin(phase*2):.004*sin(t*3)
    body.position.set(0,.364-.092*sit+bob,-.043*sit)
    body.rotation.x=-1.04*sit
    body.scale.z=1-.22*sit
    bib.position.set(0,.401+.024*sit+bob,.226-.188*sit)
    collar.position.set(0,.484+.049*sit+bob,.257-.172*sit)
    head.position.set(0,.586+.073*sit+bob,.329-.22*sit)
    const glance=walking?.096*sin(t*2):-.58+.48*sin(t*.89)
    head.rotation.y+=((pet?look:glance)-head.rotation.y)*Math.min(1,dt*5)
    head.rotation.z=pet?.174*sin(6*t):.055*sin(1.35*t)
    head.rotation.x=pet?-.31:-.066
    for(const {leg,front,side} of legs){
      const cycle=phase+(side>0?PI:0)+(front?PI*.64:0)
      const swing=walking?.133*cos(cycle)*(1-arc):0
      const lift=walking?.073*Math.max(0,-sin(cycle))+.06*arc:0
      const h=.306-(front?0:.095*sit)
      leg.position.set(side*(front?.087:.109),h,(front?.212:-.212)*(1-.4*sit))
      leg.rotation.x=-Math.atan2(swing,h)
      leg.scale.y=Math.hypot(h-lift,swing)/.306
    }
    tail.position.set(0,.387-.254*sit,-.292+.064*sit)
    tail.rotation.x=1.84*(1-sit)+(index===0?0:.98*sit)
    tail.rotation.y=.36*sin(t*1.88)-.19
    target.x=cat.position.x;target.z=cat.position.z;target.y=cat.position.y+.54
  })
}
function beach(){
  // Lower the sand into the lagoon.
  function point(i,j){
    const x=i*.5,z=j*.5
    return [x,beachHeight(x,z),z]
  }
  for(let i=-33;i<32;i++)for(let j=21;j<66;j++){
    const a=point(i,j),b=point(i,j+1),c=point(i+1,j+1),d=point(i+1,j)
    if(Math.max(a[1],b[1],c[1],d[1])>-.04)face(a,b,c,d,0xffffff,'sand')
  }
  for(let i=0;i<17;i++){
    let x=rand(1.85,10.7)
    egg(x,.29,15.15,1.26,rand(.46,.81),rand(.55,1.26),0x967f65,i,0,0,0,'cliff')
  }
  for(let [x,z] of [[2.2,15.8],[9,16.7],[10,22.6],[2.6,24.4],[-2,21.3],[-5,25.8]]){
    palm(x,floor,z,rand(4.8,7),rand(.15,.34),rand(0,TAU))
    bush(x,floor,z,1.07,.92,pick([blue,pink,null]))
    block(x,z,1.45,1.45)
  }
  // Turn the hedge along the beach, leaving room for the outer leaves
  // beyond the seaside kitchen's south wall at z = 18.37.
  for(let i=0;i<14;i++){
    const x=i<7?-5:-5-(i-6)
    const z=i<7?21.75+i*.875:21.75
    bush(x,floor,z,1.99,1.9,null,.53)
  }
  pole(5,floor,19,2.64,.048,cream)
  for(let i=0;i<16;i++){
    let a=i/16*TAU,b=(i+1)/16*TAU
    face([5+1.63*sin(b),3.04,19+1.63*cos(b)],[5,3.75,19],[5+1.63*sin(a),3.04,19+1.63*cos(a)],[5+1.63*sin(b),3.04,19+1.63*cos(b)],i%2?0xe64219:cream)
  }
  block(5,19,.16,.16)
  seat(5.75,19,PI/2)
}
export function harbor(){
  pier()
  boat(7.12,1.04,.42,0xe23a1b)
  boat(3.5,-14,-.13,0x1a73bd)
  boat(48,-29,-.19,0x116f9a,true)
  boat(53,-12,-.09,0xee5532,true)
  boat(61,24,.3,0xc86234,true)
  rope([5.37,.58,1.84],[1.51,1.35,1.85],.64,.019,ropeColor)
  pole(1.5,1.33,1.85,.185,.061,ink)
  pole(1.5,1.48,1.85,.04,.104,ink)
  cat(1.45,1.339,4.27)
  gull(4.11,1.94,-7.075,[.6,.8])
  gull(8.59,1.94,-8.92,[0,-1])
  for(let i=0;i<7;i++)gull(rand(4,26),rand(5.88,10),rand(-30,-11))
  seat(-1.97,9.12,PI/2)
  beach()
}
