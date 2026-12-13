import {PI,TAU,world,local,movable,box,egg,pole,tube,face,shadow,sin,cos,pick,rand,tint} from './mesh'

export const rooms=[]
const oak=0xad6334,walnut=0x623b29,honey=0xe0a769,linen=0xffeed2,iron=0x293139,brass=0xd79945
const china=[0xfff4d3,0x6092ba,0x9fbbaa,0xffbb55,0xffede3]
const names={kitchen:'Seaside kitchen',reading:'Reading room',cabin:'Fishing cabin',keeper:'Keeper’s cottage'}

// Every shell shares its house's orientation, even the cottage on the rotated hill.
export function roomShell(w,d,h,paint,trim,kind,steps){
  const W=w/2,D=d/2,base=steps?.31:.14,ceiling=Math.min(3.24,h-.04)
  const origin=world(0,base,0),front=world(0,base,1).sub(origin)
  const s=front.x,c=front.z,angle=Math.atan2(s,c)
  function at(u,v){return {x:origin.x+c*u+s*v,z:origin.z-s*u+c*v}}
  const room={base,origin,angle,at,s,c,W,D,kind,trim,name:names[kind],height:ceiling-base,solid:[],fan:null}
  rooms.push(room)
  const inside=kind==='cabin'?0x996447:0xffe8bc
  const mat=kind==='cabin'?'grain':'plaster'
  // Bury the slab edges inside the walls and meet the upper storey at the ceiling.
  box(0,base/2,0,w-.16,base,d-.16,0xbfa684,'tile')
  box(0,(h+ceiling)/2,0,w,h-ceiling,d,paint,'plaster')
  box(0,ceiling/2,-D+.07,w,ceiling,.14,paint,'plaster')
  box(0,ceiling/2,-D+.147,w-.28,ceiling,.025,inside,mat)
  for(let a of [-1,1]){
    box(a*(W-.07),ceiling/2,.003,.14,ceiling,d-.274,paint,'plaster')
    box(a*(W-.151),ceiling/2,0,.032,ceiling,d-.25,inside,mat)
    // Leave a clear opening for each shuttered window.
    const edge=.76,mid=W*.654
    function wall(l,r,y0,y1){
      if(r<=l)return
      box(a*(r+l)/2,(y0+y1)/2,D-.067,r-l,y1-y0,.134,paint,'plaster')
      const end=Math.min(r,W-.14)
      box(a*(end+l)/2,(y0+y1)/2,D-.145,end-l,y1-y0,.027,inside,mat)
    }
    wall(edge,mid-.41,0,ceiling)
    wall(mid+.41,W,0,ceiling)
    wall(mid-.41,mid+.41,0,1.04)
    wall(mid-.41,mid+.41,2.26,ceiling)
    box(a*mid,1.02,D-.11,1.03,.092,.44,honey,'grain')
    box(a*.775,1.28,D-.049,.113,2.56,.29,trim,'grain')
  }
  box(0,(ceiling+2.55)/2,D-.068,1.52,ceiling-2.55,.136,paint,'plaster')
  box(0,(ceiling+2.55)/2,D-.145,1.52,ceiling-2.55,.027,inside,mat)
  box(0,2.55,D-.05,1.74,.15,.34,honey,'grain')
  box(0,base,D-.012,1.53,.074,.47,honey,'grain')
  if(!steps)box(0,.073,D+.2,1.84,.15,.54,0xcbb59b,'tile')
  const H=2.48-base
  const leaf=movable(.728,base,D-.116,()=>{
    box(.725,H/2,0,1.45,H,.078,trim,'grain')
    for(let a of [-1,1]){
      for(let i of [-1,1])for(let j of [-1,1]){
        const px=.725+i*.312,py=H*(.5+j*.23)
        box(px,py,a*.048,.564,H*.409,.03,tint(trim,1.52),'grain')
        box(px,py,a*.066,.492,H*.372,.021,trim,'grain')
      }
      box(1.321,1.026,a*.079,.107,.228,.035,walnut)
      egg(1.321,1.064,a*.134,.071,.069,.064,brass,0,0,0,1)
    }
    for(let y of [.22,H-.28])pole(0,y,0,.156,.034,brass)
  })
  leaf.rotation.set(0,angle+PI,0)
  room.door={...at(0,D-.116),leaf,open:false,progress:0,range:1.97}
}
export function updateDoors(dt,renderer){
  for(const {door,angle} of rooms){
    const goal=Number(door.open)
    if(door.progress===goal)continue
    const p=door.progress=Math.min(1,Math.max(0,door.progress+(door.open?1:-1)*dt*2.24))
    door.leaf.rotation.y=angle+PI-PI*.5*p*p*(3-2*p)
    if(p===goal)renderer.shadowMap.needsUpdate=true
  }
}

export function zone(x,z){
  for(let room of rooms){
    const {origin,s,c,W,D}=room
    const dx=x-origin.x,dz=z-origin.z
    const u=dx*c-dz*s,v=dx*s+dz*c
    if(Math.abs(u)>W+.14||v< -D-.14||v>D+1.62)continue
    const door=Math.abs(u)<.536
    const inside=v<D
    const gate=room.door
    const along=v-D+.116
    // Keep the threshold closed until the leaf is clear. The open panel
    // occupies the narrow strip just inside the right-hand jamb.
    const shut=(!gate.open||gate.progress<.8)&&Math.abs(along)<.222&&Math.abs(u)<.95
    const side=gate.open&&u>.536&&u<.94&&along> -1.62&&along<.16
    const blocked=shut||side||v<D+.14&&(
      Math.abs(u)>W-.36||v< -D+.36||(!door&&v>D-.36)||
      room.solid.some(([l,r,t,b])=>u>l&&u<r&&v>t&&v<b)
    )
    return {room,inside,blocked,threshold:door&&v>=D,height:origin.y}
  }
  return null
}
function cup(x,y,z,c=pick(china)){
  pole(x,y,z,.155,.064,c,.087,10)
  pole(x,y+.153,z,.006,.072,0x623622)
  for(let i=0;i<6;i++){
    const p=a=>[x+.072+.064*sin(a),y+.084+.052*cos(a),z]
    tube(p(i*PI/6),p((i+1)*PI/6),.013,.013,c,5)
  }
}
function plant(x,y,z){
  pole(x,y,z,.202,.111,0xc86436,.147)
  pole(x,y+.19,z,.04,.16,0xf58b56)
  for(let i=0;i<10;i++){
    const a=i*2.4
    egg(x+.11*sin(a),y+.31+rand(0,.09),z+.11*cos(a),.064,.177,.048,pick([0x579944,0x86b052,0x3d7434]),a,.79)
  }
}
function chair(x,z,angle){
  local(x,0,z,angle,()=>{
    for(let a of [-1,1]){
      for(let b of [-1,1])box(.237*a,.261,b*.23,.058,.522,.056,oak,'grain')
      box(a*.23,.836,-.24,.053,.747,.05,honey,'grain')
    }
    for(let i=-1;i<=1;i++)box(i*.107,.802,-.24,.046,.627,.036,honey,'grain')
    box(0,1.141,-.239,.57,.13,.086,honey,'grain')
    box(0,.5,0,.575,.086,.57,oak,'grain')
    box(0,.57,0,.54,.076,.533,0xe7ba74,'plaster')
    shadow(0,0,0,1,.95)
  })
}
function dining(room){
  const {W,D,solid}=room
  const x=-W+1.28,z=.62
  solid.push([-W,x+.79,z-1.45,z+1.5])
  local(x,0,z,0,()=>{
    shadow(0,0,0,2.32,2.62)
    for(let a of [-1,1]){
      for(let b of [-1,1])box(.48*a,.398,.53*b,.094,.795,.092,oak,'grain')
      chair(0,a*.947,a>0?PI:0)
    }
    box(0,.817,0,1.22,.115,1.32,honey,'grain')
    box(0,.879,0,.43,.012,1.34,linen)
    for(let a of [-1,1])for(let i=0;i<2;i++)box(a*(.13+i*.043),.887,0,.021,.005,1.32,room.trim)
    pole(-.17,.89,.198,.094,.15,0xfaf0df,.279,14)
    for(let i=0;i<7;i++)egg(-.17+.152*sin(i),.998+rand(0,.054),.198+.14*cos(i),.088,.084,.088,i%2?0xff8b1a:0xffc535,0,0,0,1)
    pole(.046,.895,-.376,.027,.19,linen,.214,16)
    egg(.046,.963,-.376,.134,.069,.097,0xe6a041,.16,0,0,1)
    cup(.355,.887,-.261,0x84b1ca)
    plant(-.378,.884,-.387)
  })
  const sitter=room.at(x,z-.95)
  room.chair={...room.at(x+.59,z-.99),range:1.31,name:'Sit by the window',action:{
    ...sitter,y:room.origin.y+1.29,yaw:PI-room.angle-.48,pitch:-.09
  }}
}
function kitchen(room){
  const {W,D}=room,x=W-.67
  room.solid.push([W-1.58,W,-D+1.03,D-.35])
  local(x,0,.46,0,()=>{
    const span=D*2-1.94
    box(-.09,.466,0,1.14,.93,span,0x457e78,'plaster')
    box(-.118,.947,0,1.239,.109,span+.08,0xe0c19a,'grain')
    for(let i=0;i<4;i++){
      const z=(i-1.5)*span/4
      box(-.67,.488,z,.052,.75,span/4-.048,0x6c9b8e,'grain')
      egg(-.713,.716,z,.031,.032,.037,brass)
    }
    const n=Math.floor(span/.217)
    for(let i=0;i<n;i++)for(let j=0;j<5;j++){
      let z=(i-(n-1)/2)*.217
      box(.387,1.115+j*.217,z,.032,.211,.211,(i+j)%2?linen:0xa8d1dc)
      box(.368,1.115+j*.217,z,.009,.066,.066,0x3372a3,'plain',0,PI/4)
    }
    local(-.236,0,.052,0,()=>{
    box(0,1.017,.37,.743,.055,.81,iron)
    pole(-.023,1.038,.37,.322,.242,0x9ba4ab,.259,14)
    pole(-.023,1.357,.37,.034,.274,0xd4cbac,.207,14)
    pole(-.023,1.388,.37,.065,.057,walnut)
    for(let s of [-1,1])box(-.023,1.25,.37+s*.28,.108,.063,.13,walnut)
    })
    tube([.24,1.98,-.45],[.24,1.98,.99],.027,.027,brass)
    for(let i=0;i<3;i++){
      let z=-.225+i*.473,y=1.524+sin(i*2)*.073
      pole(.222,y,z,2-y,.019,iron)
      tube([.24,y,z],[.129,y,z],.175,.193,0xc26936,14)
      tube([.128,y,z],[.113,y,z],.168,.168,0x813b27,14)
    }
    box(.219,2.18,0,.4,.076,span,honey,'grain')
    for(let i=0;i<6;i++){
      const z=(i-2.5)*.36
      pole(.208,2.22,z,.22,.122,pick(china),.115,9)
      pole(.208,2.441,z,.035,.129,oak)
    }
    plant(.08,1.01,-.85)
    cup(-.144,1.01,-.447)
  })
}
function shelves(x,z,books){
  local(x,0,z,0,()=>{
    for(let j=0;j<3;j++){
      const y=1.306+j*.342
      box(0,y,0,1.62,.058,.338,honey,'grain')
      for(let i=0;i<5;i++){
        const u=(i-2)*.284
        if(books||j===2){
          for(let k=0;k<2;k++){
            const h=rand(.19,.302)
            box(u+k*.112-.066,y+.03+h*.5,0,.102,h,.21,pick([0xc05439,0x326b70,0xc29a38,0x58789b,0x764536]),'plaster')
            box(u+k*.112-.066,y+.093,.107,.093,.014,.008,brass)
          }
        }else cup(u,y+.03,0)
      }
    }
    for(let s of [-1,1])box(s*.797,1.79,0,.073,1.06,.35,oak,'grain')
  })
}
function sofa(room){
  const {W,D}=room
  const x=W-.69
  room.solid.push([W-1.43,W,-1.41,1.39])
  box(x,.334,0,.964,.396,2.17,room.trim,'plaster')
  box(x+.33,.741,0,.264,.927,2.18,room.trim,'plaster')
  for(let s of [-1,1]){
    box(x-.08,.587,s*.481,.76,.16,.896,0xe2c197,'plaster')
    box(x,.64,s*1.03,.965,.335,.177,room.trim,'plaster')
    box(x+.051,.894,s*.595,.212,.53,.552,s===1?0xf4ba60:0xafd5c1,'plaster',0,.13,-.22)
  }
  shadow(x,0,0,1.7,3.14)
  plant(x,0,-D+.489)
  local(x+.344,0,0,-PI/2,()=>shelves(0,0,true))
}
function fishing(room){
  const {W,D}=room
  room.solid.push([W-1.23,W,-1.19,1.38])
  const x=W-.67
  box(x,.435,.03,.823,.837,2.15,walnut,'grain')
  box(x,.896,.03,.926,.092,2.21,honey,'grain')
  // A blue glass fish tank with a gravel bed and tiny silver fish.
  box(x,1.254,-.19,.731,.624,1.46,0x106c9f)
  for(let s of [-1,1])box(x,1.254+s*.319,-.19,.761,.08,1.49,iron)
  for(let i=0;i<27;i++)egg(x-.371,1.022,rand(-.863,.46),.036,.054,.054,pick([0x98937a,honey,0xc5cbcc]))
  for(let i=0;i<7;i++){
    let z=rand(-.76,.313),y=rand(1.11,1.464)
    egg(x-.374,y,z,.031,.045,.102,i%2?0xe59f32:0x93dce8)
    egg(x-.372,y,z+.102,.026,.056,.033,linen)
  }
  box(x,1.146,.869,.31,.4,.492,0xb0693e,'grain')
  box(x-.168,1.216,.865,.025,.098,.427,0xffd27e,'glow')
  for(let k=0;k<5;k++)box(x-.165,1.01+k*.026,.8,.02,.012,.257,iron)
  tube([x,1.28,.962],[x,1.96,1.163],.012,.009,iron)
  for(let i of [-1,1]){
    const z=.58*i
    pole(x+.338,1.61,z,.48,.025,honey)
    for(let j=0;j<18;j++){
      const p=a=>[x+.338,2.25+.31*cos(a),z+.239*sin(a)]
      tube(p(j*TAU/18),p((j+1)*TAU/18),.019,.019,honey)
    }
    for(let j=-4;j<=4;j++){
      let h=Math.sqrt(1-(j/5)**2)
      box(x+.34,2.25,z+.048*j,.008,.62*h,.009,linen)
      box(x+.34,2.25+j*.062,z,.008,.009,.48*h,linen)
    }
  }
}
function framedSea(x,y,z){
  local(x,y,z,0,()=>{
    box(0,0,0,1.24,.881,.066,walnut,'grain')
    box(0,0,.037,1.131,.78,.03,linen)
    box(0,0,.059,1.01,.681,.017,0x74bed5)
    egg(.274,.123,.078,.108,.108,.014,0xffce74)
    box(0,-.178,.085,1.01,.322,.019,0x206585)
    face([-.31,-.133,.102],[-.048,.24,.102],[-.05,-.133,.102],[-.26,-.133,.102],linen)
    face([-.019,-.133,.102],[-.019,.16,.102],[.157,-.133,.102],[.042,-.133,.102],0xf4a74e)
    box(-.073,-.16,.119,.57,.05,.017,walnut)
  })
}
function furnish(room){
  const {W,D,kind,height:H,trim}=room
  const cabin=kind==='cabin',small=kind==='keeper'
  // Timber ends sit halfway into the masonry, clear of both visible wall faces.
  const spanX=2*W-.16,spanZ=2*D-.16,n=Math.ceil(W*6)
  for(let i=0;i<n;i++){
    const x=spanX*((i+.5)/n-.5)
    box(x,H-.04,0,spanX/n-.006,.07,spanZ,0xba8758,'grain')
    if(kind!=='kitchen')box(x,-.029,0,spanX/n-.005,.066,spanZ,0xcd9661,'grain')
  }
  for(let i of [-1,0,1])box(0,H-.132,i*D*.655,spanX,.184,.174,walnut,'grain')
  for(let s of [-1,1]){
    box(s*(W-.18),.09,0,.065,.177,spanZ,walnut,'grain')
    plant(s*W*.654,1.075-room.base,D-.24)
    const winX=s*W*.654
    for(let j=-4;j<=4;j++){
      const len=.109+.012*j*j
      box(winX+j*.111,2.283-room.base-len*.5,D-.246,.119,len,.087,j%2?linen:0xffdfb1,'plaster',j*.026)
    }
    for(let a of [-1,1]){
      box(winX+a*.417,1.65-room.base,D-.214,.112,1.33,.091,0xffefcb,'plaster')
      box(winX+a*.417,1.65-room.base,D-.263,.112,.061,.029,trim)
    }
    box(winX,2.314-room.base,D-.194,1.12,.054,.121,walnut)
  }
  // Woven runner, with a narrow stripe and fringe at both ends.
  box(0,.014,-.211,1.22,.014,1.91,trim,'plaster')
  for(let s of [-1,1]){
    for(let i=0;i<3;i++)box(0,.022,-.211+s*(.72+i*.066),1.214,.009,i===1?.047:.02,linen)
    for(let j=-9;j<=9;j++)box(j*.064,.019,-.211+s*.986,.039,.013,.095,linen)
  }
  const drop=H-.67
  pole(0,drop,0,.52,.021,iron)
  if(cabin){
    room.fan=movable(0,drop+.148,0,()=>{
      for(let i=0;i<4;i++)local(0,0,0,i*PI/2,()=>box(.55,0,0,1.066,.042,.179,0xb47239,'grain',0,.14))
      pole(0,-.094,0,.18,.177,iron)
    })
  }
  pole(0,drop-.041,0,.138,.316,0x966036,.088,16)
  egg(0,drop-.095,0,.102,.127,.102,0xffeda6,0,0,0,1,'glow')
  framedSea(0,1.64,-D+.196)
  if(small){
    shelves(-.88,-D+.38,true)
    box(1.253,.415,0,.552,.818,1.732,oak,'grain')
    box(1.253,.853,0,.61,.075,1.789,honey,'grain')
    plant(1.21,.89,.561)
    cup(1.17,.89,0)
    room.solid.push([.757,W,-1.14,1.11])
    chair(-.985,-.423,.43)
    room.solid.push([-W,-.536,-1.03,.09])
    room.chair={...room.at(-.55,-.336),range:1.038,name:'Sit by the window',action:{...room.at(-.985,-.423),y:room.origin.y+1.24,yaw:PI-room.angle-.43,pitch:-.114}}
    return
  }
  // Mugs above a pair of gingham dish towels by the door.
  const rackX=-1.245
  if(W>2.9)local(rackX,0,D-.236,PI,()=>{
    for(const s of [-1,1])box(s*.339,1.83,0,.048,.671,.163,oak,'grain')
    for(let i=0;i<3;i++){
      box(0,1.52+.305*i,0,.711,.047,.208,honey,'grain')
      if(i<2)for(let j=-1;j<=1;j++)cup(.197*j,1.545+.305*i,.046,china[(j+i+2)%china.length])
    }
    tube([-.33,1.342,.05],[.33,1.342,.05],.014,.014,brass)
    for(const s of [-1,1]){
      box(s*.156,1.145,.071,.247,.412,.037,linen,'plaster')
      for(let j=-2;j<=2;j++)box(s*.156+.046*j,1.145,.093,.018,.412,.01,s<0?0xd4a363:trim)
    }
  })
  dining(room)
  if(kind==='kitchen')kitchen(room)
  else if(cabin)fishing(room)
  else sofa(room)
  shelves(-W+1.11,-D+.38,kind!=='kitchen')
  box(0,.375,-D+.477,2*W-1.12,.739,.61,oak,'grain')
  box(0,.757,-D+.477,2*W-1.045,.073,.699,honey,'grain')
  for(let i=-2;i<=2;i++){
    box(i*.686,.394,-D+.803,.612,.582,.057,trim,'grain')
    egg(i*.686,.581,-D+.859,.041,.04,.038,brass)
  }
  room.solid.push([-W,W,-D,-D+1.07])
  plant(-1.346,.798,-D+.49)
  cup(.88,.798,-D+.48)
  framedSea(W-1.17,1.655,-D+.19)
  local(-W+.211,0,0,PI/2,()=>framedSea(0,1.72,0))
}
export function furnishHomes(){
  for(const r of rooms){
    const {origin,angle}=r
    local(origin.x,origin.y,origin.z,angle,()=>{
      r.decor=movable(0,0,0,()=>furnish(r))
    })
  }
}
