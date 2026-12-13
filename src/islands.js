import {PI,TAU,cos,sin,box,face,egg,pole,rope,rand,pick,finish,shadow} from './mesh'
import {block,house} from './village'
import {seat,gull} from './harbor'
import {palm,cypress,bush,blue,pink,ivory} from './garden'
import {southLine,southHeight,beaconHeight,cayHeight} from './coast'

const cream=0xfff2d6,wood=0x965937
function terrain(height,x0,x1,z0,z1,material){
  for(let i=x0*2;i<x1*2;i++)for(let j=z0*2;j<z1*2;j++){
    let x=i/2,z=j/2
    const p=(u,w)=>[u,height(u,w),w]
    const a=p(x,z),b=p(x,z+.5),c=p(x+.5,z+.5),d=p(x+.5,z)
    if(Math.max(a[1],b[1],c[1],d[1])<-.12)continue
    const [col,mat]=material(x+.25,z+.25,(a[1]+b[1]+c[1]+d[1])*.25)
    face(a,b,c,d,col,mat)
  }
}
const sand=[0xfff9ee,'sand'],grass=[0x86bd42,'sand']
function tree(x,z,height,h=rand(4.7,7.4)){
  const y=height(x,z)
  palm(x,y-.07,z,h,rand(.09,.24),rand(0,TAU),false)
  block(x,z,.77,.77)
  bush(x,y-.12,z,.84,.65,pick([null,null,blue,pink]),.32)
}
function bridge(){
  for(let i=0;i<60;i++){
    box(0,.92,26.66+i*.31,rand(2.35,2.46),.16,.302,pick([0xc88d64,0xe1ae78,0xc68e60]),'grain')
  }
  for(let s of [-1,1]){
    const x=s*1.11
    box(x,.76,35.8,.184,.21,18.6,wood,'grain')
    for(let i=0;i<8;i++){
      const z=27.4+i*2.43
      pole(x,-.25,z,2.01,.109,wood,.096,9,'grain')
      pole(x,1.76,z,.042,.108,cream)
      if(i<7)rope([x,1.58,z],[x,1.58,z+2.43],.29,.024,0xd7a568)
      if(i%3===0)pole(x,1.31,z,.18,.108,0x3784ab)
    }
  }
  gull(1.11,2.04,32.26,[1,0])
  gull(-1.11,2.04,41.98,[-1,0])
}
function lighthouseHill(){
  terrain(beaconHeight,15,47,-55,-25,(x,z,y)=>{
    const trail=Math.abs(x-31-1.72*sin((z+36)*.54))<1.19&&z> -38
    if(y<.86)return sand
    if(trail||Math.hypot(x-31,z+40)<3)return [0xedce99,'paving']
    return grass
  })
  for(let j=0;j<33;j++){
    let a=j*TAU/33
    if(cos(a)>.81)continue
    let r=rand(1.2,2.1),x=31+sin(a)*10,z=-40+cos(a)*9.1
    let y=beaconHeight(x,z)
    egg(x,y-.24,z,r,r*1.17,r,0x796e64,a,.22,.3,1,'cliff')
    block(x,z,r*1.5,r*1.5)
    bush(x-sin(a)*1.36,y+.64,z-cos(a)*1.36,1.23,1.05,null,.2)
  }
  for(let j=0;j<12;j++){
    let z=-37.24+j*.66,s=j%2?1:-1,x=31+1.72*sin((z+36)*.54)+s*2.23
    bush(x,beaconHeight(x,z)-.17,z,.78,.76,pick([blue,ivory,pink]),.61)
  }
  for(let j=0;j<4;j++){
    let x=26+j*1.58,z=-44.05
    cypress(x,beaconHeight(x,z)-.15,z,rand(2.1,4.35))
    block(x,z,.65,.65)
  }
  seat(33.15,-36.54,0,4.45)
  gull(31,12,-43)
  gull(35,9,-36)
  finish()
}
function clothesline(x,z){
  for(let dx of [-2,2]){
    pole(x+dx,.9,z,2.53,.061,wood)
    block(x+dx,z,.15,.15)
  }
  rope([x-2,3.31,z],[x+2,3.31,z],.23,.013,cream)
  for(let j=0;j<5;j++){
    const u=j*.75-1.5,v=3.08+u*u*.057,h=rand(.78,1.17)
    box(x+u,v-h/2,z+.07,.62,h,.035,pick([cream,0x53adca,0xffab52,0xe36160]),'plaster',0,-.15)
    box(x+u,v-h+.09,z+.15,.627,.041,.048,cream)
    for(let k of [-1,1])box(x+u+k*.23,v,z,.044,.161,.05,wood)
  }
}
function cottages(){
  terrain(southHeight,-29,45,35,68,(x,z,y)=>{
    if(y<.89)return sand
    if(y>1.12||z>southLine(x)+4+sin(x*.75)*.52)return grass
    return sand
  })
  const paint=[0x5ac4bd,0xff9780,0xffdc78,0x83c9e9]
  for(let [j,x] of [-15,-8,7,14].entries()){
    const z=southLine(x)+2.34
    house(x,.94,z,5.25,4.43,3.39,PI,paint[j],pick([0x167c83,0x28587d,0x397259]),false,false,j%2?'cabin':'kitchen')
    box(x,.86,z,5.37,.34,4.57,0xb89873,'cliff')
    for(let s of [-1,1]){
      bush(x+s*2.26,.88,z-2.98,.62,.67,pick([blue,pink,ivory]),.55)
      box(x+s*1.98,1.24,z-2.55,.91,.38,.72,wood,'grain')
    }
    shadow(x,.92,z-2.1,5,2)
    tree(x+3.38,z-2.97,southHeight)
  }
  clothesline(-3.01,53)
  for(let j=0;j<22;j++){
    let x=rand(-19,34),z=southLine(x)+rand(5.1,7.6)
    if(southHeight(x,z)<.8)continue
    if(j%2===0)tree(x,z,southHeight)
    else bush(x,southHeight(x,z),z,1.28,1.45,null,.25)
  }
  for(let x of [-18,-12,-5,4,11,18,27,34]){
    const z=southLine(x)-5.45
    tree(x,z,southHeight)
    if(x===4||x===-12||x===27){
      seat(x+1.9,z+.68,PI,southHeight(x+1.9,z+.68))
      for(let j=0;j<7;j++)box(x-1.45,.936,z-.4+j*.29,1.05,.018,.29,j%2?cream:0x25a8bc)
    }
  }
  seat(24, southLine(24)+1,0,southHeight(24,southLine(24)+1))
  for(let x of [17,20,26,30]){
    let z=southLine(x)+3.95
    bush(x,southHeight(x,z)-.21,z,1.5,1.51,blue,.35)
  }
  gull(10,7,47)
  gull(-9,8,54)
  finish()
}
function palmCay(){
  terrain(cayHeight,39,61,-6,24,()=>sand)
  for(let [x,z] of [[45,8],[48,3],[49.5,5],[55,11],[54,15],[48,16],[52,9]])tree(x,z,cayHeight)
  seat(46.5,11,-PI/2,.87)
  // A natural arch just offshore.
  for(let s of [-1,1]){
    for(let j=0;j<4;j++){
      egg(37,1.18*j,9+s*(3.7-j*.32),1.65,1.95,1.46,0x766c62,j*.64,.15,s*.13,1,'cliff')
    }
    block(37,9+s*3.5,3,3.2)
    bush(37,4.72,9+s*2.44,1.51,1.21,null,.37)
  }
  egg(37,4.15,9,1.57,1.16,3.68,0x827567,0,0,.06,1,'cliff')
  bush(37,5.05,9,1.21,.87,null,.46)
  gull(38,8,11)
  finish()
}
function markers(){
  function buoy(x,z){
    pole(x,-.06,z,.34,.13,0xfe5122,.105,8)
    pole(x,.18,z,.07,.131,cream,.12,8)
  }
  for(let i=-56;i<=72;i+=8)buoy(65,i)
  for(let i=-27;i<=61;i+=8){
    if(i>5)buoy(i,-60)
    buoy(i,72)
  }
  for(let i=32;i<72;i+=8)buoy(-29,i)
}
export function islands(){
  bridge()
  lighthouseHill()
  cottages()
  palmCay()
  markers()
  finish()
}
