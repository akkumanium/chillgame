import * as T from 'three'
export const PI=Math.PI, TAU=2*PI, {sin,cos}=Math
export const V=(...p)=>new T.Vector3(...p)
let seed=88
export function rand(a=0,b=1){seed=(1664525*seed+1013904223)>>>0;return a+seed/4294967296*(b-a)}
export const pick=a=>a[Math.floor(rand(0,a.length))]
export const tint=(c,f)=>new T.Color(c).multiplyScalar(f)
export const scene=new T.Scene()
const loader=new T.TextureLoader()
const assets=import.meta.glob('../assets/*.jpg',{eager:true,import:'default'})
export function texture(id,linear=false){
  let m=loader.load(assets['../assets/'+id+'.jpg'])
  if(!linear)m.colorSpace=T.SRGBColorSpace
  m.wrapS=m.wrapT=T.RepeatWrapping
  m.anisotropy=4
  return m
}
export const materials={}
const tiles={tile:3.7,paving:3.7,sand:4,grain:1.6,plaster:3,cliff:3.5}
for(const name of ['plain',...Object.keys(tiles),'leaves','glow']){
  const opts={vertexColors:true,side:T.DoubleSide}
  if(tiles[name])opts.map=name==='paving'?materials.tile.map:texture(name==='tile'?'paving':name)
  materials[name]=name==='glow'?new T.MeshBasicMaterial(opts):new T.MeshLambertMaterial(opts)
}
const cube=new T.BoxGeometry(), geoCache={}
let parent=scene, frame=new T.Matrix4(), batches={}
function matrix(x,y,z,rx=0,ry=0,rz=0,w=1,h=1,d=1){
  return new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).scale(V(w,h,d)).setPosition(x,y,z)
}
export function world(x,y,z){return V(x,y,z).applyMatrix4(frame)}
export function local(x,y,z,angle,fn,rx=0,rz=0){
  let save=frame
  frame=frame.clone().multiply(matrix(x,y,z,rx,angle,rz))
  fn()
  frame=save
}
export function movable(x,y,z,fn){
  let save=[parent,batches,frame],g=new T.Group()
  g.applyMatrix4(frame.clone().multiply(matrix(x,y,z)))
  parent.add(g)
  parent=g;batches={};frame=new T.Matrix4()
  fn(g);finish()
  ;[parent,batches,frame]=save
  return g
}
function batch(mat){
  return batches[mat]??={position:[],normal:[],color:[],uv:[],index:[]}
}
export function finish(){
  for(let [name,b] of Object.entries(batches)){
    let geo=new T.BufferGeometry()
    for(let attr of ['position','normal','color','uv'])geo.setAttribute(attr,new T.Float32BufferAttribute(b[attr],attr==='uv'?2:3))
    geo.setIndex(b.index)
    let m=new T.Mesh(geo,materials[name])
    m.castShadow=name!=='glow' && name!=='sand' && name!=='paving'
    m.receiveShadow=true
    parent.add(m)
  }
  batches={}
}
const pos=V(),n=V(),co=new T.Color(),normalMatrix=new T.Matrix3()
function append(geo,transform,color,mat='plain',shade=0){
  let b=batch(mat), idx=b.position.length/3
  transform.premultiply(frame)
  normalMatrix.getNormalMatrix(transform)
  let attr=geo.attributes
  co.set(color)
  for(let i=0;i<attr.position.count;i++){
    pos.fromBufferAttribute(attr.position,i)
    let ao=1+shade*(pos.y-.5)
    pos.applyMatrix4(transform)
    n.fromBufferAttribute(attr.normal,i).applyMatrix3(normalMatrix).normalize()
    b.position.push(pos.x,pos.y,pos.z)
    b.normal.push(n.x,n.y,n.z)
    b.color.push(co.r*ao,co.g*ao,co.b*ao)
    if(mat==='grain')b.uv.push(attr.uv.getX(i),attr.uv.getY(i))
    else{
      let u=Math.abs(n.x)>.61?pos.z:pos.x,v=Math.abs(n.y)>.62?pos.z:pos.y
      b.uv.push(u/(tiles[mat]||1),v/(tiles[mat]||1))
    }
  }
  if(geo.index)for(let j of geo.index.array)b.index.push(idx+j)
  else for(let i=0;i<attr.position.count;i++)b.index.push(idx+i)
}
export function box(x,y,z,w,h,d,c,mat,ry=0,rx=0,rz=0){
  append(cube,matrix(x,y,z,rx,ry,rz,w,h,d),c,mat,.08)
}
export function egg(x,y,z,w,h,d,c,ry=0,rx=0,rz=0,detail=0,mat='plain'){
  let geo=geoCache['e'+detail]??=new T.IcosahedronGeometry(1,detail)
  append(geo,matrix(x,y,z,rx,ry,rz,w,h,d),c,mat,.33)
}
export function tube(a,b,r,rt,c,sides=8,mat='plain'){
  const v=V(...b).sub(V(...a)),len=v.length()
  if(len<.0001)return
  const mid=v.clone().multiplyScalar(.5).add(V(...a))
  let tr=new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()))
  tr.scale(V(r,len,r)).setPosition(mid)
  const ratio=Math.round(rt/r*100)/100
  let geo=geoCache[sides+':'+ratio]??=new T.CylinderGeometry(ratio,1,1,sides)
  append(geo,tr,c,mat,.14)
}
export function pole(x,y,z,h,r,c,rt=r,sides=10,mat='plain'){tube([x,y,z],[x,y+h,z],r,rt,c,sides,mat)}
export function rope(a,b,sag,r,c,steps=10){
  let last=a
  for(let i=1;i<=steps;i++){
    let t=i/steps,q=a.map((v,j)=>v+(b[j]-v)*t)
    q[1]-=sag*4*t*(1-t)
    tube(last,q,r,r,c,6)
    last=q
  }
}
export function face(a,b,c,d,color,mat='plain',shade=1){
  let out=batch(mat),i=out.position.length/3
  let norm=V(...b).sub(V(...a)).cross(V(...c).sub(V(...a))).normalize()
  co.set(color)
  for(let p of [a,b,c,d]){
    let q=V(...p).applyMatrix4(frame)
    out.position.push(q.x,q.y,q.z)
    n.copy(norm).transformDirection(frame)
    out.normal.push(n.x,n.y,n.z)
    let f=p===a||p===b?shade:1
    out.color.push(co.r*f,co.g*f,co.b*f)
    if(mat==='sand')out.uv.push(q.x*.25,q.z*.25)
    else out.uv.push(q.x*.48+q.z*.33,q.y*.51+q.z*.2)
  }
  out.index.push(i,i+1,i+2,i,i+2,i+3)
}
const canvas=document.createElement('canvas')
canvas.width=canvas.height=64
const ctx=canvas.getContext('2d'),grad=ctx.createRadialGradient(32,32,0,32,32,32)
grad.addColorStop(0,'#fffffffa');grad.addColorStop(.5,'#ffffff77');grad.addColorStop(1,'#ffffff00')
ctx.fillStyle=grad;ctx.fillRect(0,0,64,64)
const shadeMap=new T.CanvasTexture(canvas),plane=new T.PlaneGeometry()
export function shadow(x,y,z,w,d,opacity=.52,color=0x231b36){
  let obj=new T.Mesh(plane,new T.MeshBasicMaterial({map:shadeMap,transparent:true,opacity,color,depthWrite:false}))
  obj.applyMatrix4(frame.clone().multiply(matrix(x,y+.012,z,-PI/2,0,0,w,1,d)))
  obj.scale.y=d
  parent.add(obj)
}
