import * as T from 'three'
import './style.css'
import {finish,sin,cos} from './mesh'
import {rooms,zone,furnishHomes,updateDoors} from './rooms'
import {village,obstacles} from './village'
import {mouseLook} from './mouse'
import {ground,insideBay} from './coast'
import {islands} from './islands'
import {harbor,animate,spots,hulls} from './harbor'
import {draw} from './sea'
import {feed,shoal} from './fish'
import {effect} from './radio'
import {$,photo,panel,listen} from './ui'

const canvas=$('game')
const renderer=new T.WebGLRenderer({canvas,preserveDrawingBuffer:true,powerPreference:'high-performance'})
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false
renderer.shadowMap.needsUpdate=true
const camera=new T.PerspectiveCamera(65,1,.045,315)
function resize(){
  camera.aspect=innerWidth/innerHeight
  camera.updateProjectionMatrix()
  const scale=Math.min(devicePixelRatio,1480/innerWidth,960/innerHeight)
  renderer.setSize(innerWidth*scale,innerHeight*scale,false)
}
resize()
window.addEventListener('resize',resize)
village()
harbor()
shoal()
finish()
islands()
furnishHomes()

let x,z,yaw,pitch,seat=null,near=null,travel=0,step=0,activity=0
let swim=0,swimming=false,nextStroke=0
let turnTo=null,drag=null,stick=null,joyX=0,joyY=0,goal=null
const keys=new Set(),clamp=T.MathUtils.clamp
const mouse=mouseLook(canvas,aim)
function reset(){
  mouse.release()
  keys.clear()
  swim=step=travel=nextStroke=0
  swimming=false
  canvas.setAttribute('aria-label','Exploring the coast on foot')
  x=0;z=8;yaw=camera.aspect<.85?.378:.33;pitch=-.048
  seat=goal=turnTo=null
  camera.position.set(x,2.57,z)
  camera.rotation.set(pitch,-yaw,0,'YXZ')
  activity=0
  panel(false)
}
reset()
$('home').onclick=reset
$('photo').onclick=()=>{mouse.release();photo(true,camera)}
$('settings').addEventListener('click',mouse.release)
$('exit').onclick=()=>photo(false,camera)
function focus(u,y,w){
  let a=Math.atan2(u-x,z-w)
  turnTo={yaw:yaw+Math.atan2(sin(a-yaw),cos(a-yaw)),pitch:Math.atan2(y-camera.position.y,Math.hypot(u-x,z-w))}
}
function interact(){
  if(!near&&!seat)return
  listen()
  if(seat){seat=null;return}
  const action=near.action
  goal=null
  if(near.leaf){
    near.open=!near.open
    effect(near.open?'open':'close')
    return
  }
  if(typeof action==='function'){
    action(x,z)
    focus(near.x,near.y??1.9,near.z)
    effect('cat')
  }else if(action==='fish'){
    feed()
    focus(7.91,.15,-5.01)
    effect('fish')
  }else{
    seat=action
    focus(x+sin(seat.yaw),camera.position.y+seat.pitch,z-cos(seat.yaw))
  }
}
$('interact').onclick=interact
function walkable(u,w){
  const area=zone(u,w)
  if(area?.blocked)return false
  if(area?.inside)return true
  if(!insideBay(u,w)&&!area?.threshold)return false
  // Keep solid walls, pier rails and bridge ropes separate from open beach.
  if(u>1.08&&u<2.01&&((w> -7.29&&w<11)||(w> -11&&w< -8.71)))return false
  if(u>1.32&&u<11.23){
    if(Math.abs(w+8.92)<.22)return false
    if(Math.abs(w+7.08)<.22&&(u<6.73||u>8.24))return false
  }
  if(w>27.26&&w<44.58&&Math.abs(Math.abs(u)-1.11)<.26)return false
  for(const {boat,angle} of hulls){
    const a=u-boat.position.x,b=w-boat.position.z
    if(Math.abs(a)>2.5||Math.abs(b)>2.5)continue
    const radius=(dx,dz)=>((dx*cos(angle)-dz*sin(angle))/2.34)**2+((dz*cos(angle)+dx*sin(angle))/1.08)**2
    const distance=radius(a,b)
    // A drifting sailboat must never trap the swimmer inside its collision hull.
    if(distance<1&&distance<radius(x-boat.position.x,z-boat.position.z))return false
  }
  return !obstacles.some(([l,r,t,b])=>u>l-.21&&u<r+.21&&w>t-.21&&w<b+.21)
}
function move(dt){
  let h=joyX+Number(keys.has('KeyD'))-Number(keys.has('KeyA'))
  let v=joyY+Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'))
  let rot=Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'))
  if(rot||v||h){seat=turnTo=goal=null;activity+=dt}
  if(rot)yaw+=rot*dt*1.5
  if(turnTo){
    let f=1-Math.exp(-5*dt)
    yaw+=(turnTo.yaw-yaw)*f
    pitch+=(turnTo.pitch-pitch)*f
  }
  let len=Math.max(1,Math.hypot(h,v))
  let dx=(v*sin(yaw)+h*cos(yaw))/len,dz=(h*sin(yaw)-v*cos(yaw))/len
  if(goal){
    let d=Math.hypot(goal.x-x,goal.z-z)
    if(d<.17)goal=null
    else{dx=(goal.x-x)/d;dz=(goal.z-z)/d}
  }
  let fast=keys.has('ShiftLeft')||keys.has('ShiftRight')
  let speed=dt*(fast?4.7-.94*swim:2.58-.48*swim)
  const oldX=x,oldZ=z
  const slices=Math.max(1,Math.ceil(speed/.16))
  for(let i=0;i<slices;i++){
    if(walkable(x+dx*speed/slices,z))x+=dx*speed/slices
    if(walkable(x,z+dz*speed/slices))z+=dz*speed/slices
  }
  let dist=Math.hypot(oldX-x,oldZ-z)
  if(!dist)goal=null
  travel+=dist
  step+=((dist>0?1:0)-step)*dt*6
  const area=zone(x,z)
  const bed=area?.inside?area.height:area?.threshold?Math.max(area.height-.17,ground(x,z)):ground(x,z)
  const location=area?.inside?area.room.name:null
  if(canvas.dataset.room!==(location||'')){
    canvas.dataset.room=location||''
    canvas.setAttribute('aria-label',location||'Exploring the coast on foot')
  }
  const afloat=bed< -1.24
  if(afloat!==swimming){
    swimming=afloat
    canvas.setAttribute('aria-label',afloat?'Swimming in the bay':'Exploring the coast on foot')
    if(afloat){
      effect('splash')
      nextStroke=travel+1.6
    }
  }
  swim+=((afloat?1:0)-swim)*(1-Math.exp(-dt*6))
  if(afloat&&dist>0&&travel>=nextStroke){
    effect('stroke')
    nextStroke=travel+2.36
  }
  const bob=.047*sin(t*2.08)+.049*step*sin(travel*2.66)
  const eyes=Math.max(.41,bed+(area?.inside?1.54:1.65))+swim*bob+(1-swim)*.026*step*sin(travel*4.4)
  camera.position.x+=((seat?seat.x:x)-camera.position.x)*(1-Math.exp(-dt*14))
  camera.position.z+=((seat?seat.z:z)-camera.position.z)*(1-Math.exp(-dt*14))
  camera.position.y+=((seat?seat.y:eyes)-camera.position.y)*(1-Math.exp(-dt*7))
  camera.rotation.set(pitch,-yaw,0,'YXZ')
}
function prompts(){
  let best=Infinity
  near=null
  const current=zone(x,z)
  if(!swimming){
    const options=current?.inside?[current.room.chair]:spots
    for(const spot of options){
      const d=Math.hypot(x-spot.x,z-spot.z)
      if(d<spot.range&&d<best){near=spot;best=d}
    }
    for(const room of rooms){
      const door=room.door,dx=door.x-x,dz=door.z-z
      const d=Math.hypot(dx,dz)
      if(d>door.range||Math.abs(dx*room.c-dz*room.s)>1.35)continue
      const facing=(dx*sin(yaw)-dz*cos(yaw))/Math.max(.01,d)
      // Don't close a door on the player or offer it through a side wall.
      if(door.open&&Math.abs(dx*room.s+dz*room.c)<.24)continue
      if(facing<.25&&door.open)continue
      if(!near||d<best||facing>.86){near=door;best=d}
    }
  }
  $('interact').hidden=!(near||seat)
  const label=seat?'Stand up':near?.leaf?(near.open?'Close door':'Open door'):near?.name||''
  if($('interact').lastChild.textContent!==label)$('interact').lastChild.textContent=label
  $('tips').style.opacity=near||seat||activity>4||!$('panel').hidden?0:1
}
function aim(dx,dy){
  let sens=Number($('sensitivity').value)*.000042
  turnTo=null
  yaw+=dx*sens
  pitch=clamp(pitch-dy*sens,-1.42,1.38)
}
function tap(px,py){
  if(seat||!$('shoot').hidden)return
  const ray=new T.Raycaster()
  ray.setFromCamera(new T.Vector2(2*px/innerWidth-1,1-2*py/innerHeight),camera)
  for(let distance=.2;distance<65;distance+=.16){
    const p=ray.ray.at(distance,new T.Vector3())
    if(p.y<=Math.max(0,zone(p.x,p.z)?.height??ground(p.x,p.z))){
      if(walkable(p.x,p.z))goal=p
      break
    }
  }
}
canvas.onpointerdown=e=>{
  if(!$('panel').hidden){panel(false);return}
  if(drag||e.button!==0)return
  listen()
  if(e.pointerType==='mouse'&&$('shoot').hidden){
    mouse.capture()
    return
  }
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,dist:0}
  canvas.setPointerCapture(e.pointerId)
}
canvas.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  let dx=e.clientX-drag.x,dy=e.clientY-drag.y
  drag.x=e.clientX;drag.y=e.clientY
  drag.dist+=Math.hypot(dx,dy)
  aim(-dx,-dy)
}
canvas.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return
  if(drag.dist<6)tap(e.clientX,e.clientY)
  drag=null
}
canvas.onpointercancel=()=>{drag=null}
const pad=$('stick')
pad.onpointerdown=e=>{
  stick=e.pointerId
  pad.setPointerCapture(stick)
  listen()
  pad.onpointermove(e)
}
pad.onpointermove=e=>{
  if(e.pointerId!==stick)return
  const b=pad.getBoundingClientRect()
  let u=e.clientX-b.x-b.width/2,v=e.clientY-b.y-b.height/2
  let r=Math.max(32,Math.hypot(u,v))
  joyX=u/r;joyY=-v/r
  pad.firstChild.style.transform='translate('+joyX*29+'px,'+-joyY*29+'px)'
}
pad.onpointerup=pad.onpointercancel=()=>{
  joyX=joyY=0;stick=null;pad.firstChild.style.transform=''
}
window.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||e.repeat)return
  if(e.code==='Escape'){
    if(mouse.active()){mouse.release();return}
    if(!$('shoot').hidden)photo(false,camera)
    else if(!$('panel').hidden)panel(false)
    else if($('hud').hidden)$('hud').hidden=false
    else seat=goal=null
  }
  if(e.code==='KeyM')$('sound').click()
  if(e.code==='KeyP'){mouse.release();photo($('shoot').hidden,camera)}
  if(e.code==='KeyH'&&$('shoot').hidden)$('hud').hidden=!$('hud').hidden
  if(!$('panel').hidden)return
  if(e.code==='KeyE')interact()
  if(e.code==='Space'&&!$('shoot').hidden){e.preventDefault();$('capture').click()}
  if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){
    listen();e.preventDefault()
  }
  keys.add(e.code)
})
window.addEventListener('keyup',e=>keys.delete(e.code))
window.addEventListener('blur',()=>{keys.clear();drag=null;pad.onpointerup()})
let last=performance.now(),t=0
function render(now){
  let dt=clamp((now-last)*.001,0,.1)
  last=now;t+=dt
  updateDoors(dt,renderer)
  move(dt)
  animate.forEach(fn=>fn(t,dt,camera.position))
  prompts()
  draw(renderer,camera,t,$('glow').checked,swim,step,$('pixels').value)
  requestAnimationFrame(render)
}
// Don't present the initial frame until the bundled textures have decoded.
T.DefaultLoadingManager.onLoad=()=>{
  last=performance.now()
  render(last)
}
