import * as T from 'three'
import {scene,V,materials} from './mesh'
import {rooms,zone} from './rooms'
import {ambience} from './radio'

export const cloud={value:0},rain={value:0}
const clock={value:0}
const lamp=new T.PointLight(0xffbd70,0,5.1,1.8),porch=new T.PointLight(0xffaf52,0,4.4,1.65)
scene.add(lamp,porch)
let shower,lastTime=-1
const fogColor=new T.Color(0x9bd9fa),mist=new T.Color(0x77869d),rainMist=new T.Color(0x48576a)
const day=new T.Color(0xe1f3ff),gray=new T.Color(0x9eb7dd)
function makeShower(){
  // Wrap a stable field of falling droplets around the camera.
  const points=[]
  for(let i=0;i<6700;i++){
    const p=[Math.random()*28,Math.random()*13,Math.random()*28]
    points.push(...p,...p)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  const roofs=rooms.map(r=>new T.Vector4(r.origin.x,r.origin.z,r.c,r.s))
  const bounds=rooms.map(r=>V(r.W+.23,r.D+.23,r.origin.y+r.height+.14))
  const mat=new T.ShaderMaterial({
    uniforms:{rain,clock,roofs:{value:roofs},bounds:{value:bounds}},
    defines:{ROOFS:rooms.length},
    transparent:true,depthWrite:false,
    vertexShader:`
      uniform float clock,rain;
      uniform vec4 roofs[ROOFS];
      uniform vec3 bounds[ROOFS];
      varying float alpha;
      void main(){
        float tip=float(gl_VertexID%2);
        vec3 span=vec3(28.,13.,28.);
        vec3 speed=vec3(1.13,-9.6,.47);
        vec3 rel=mod(position+clock*speed-cameraPosition+span*.5,span)-span*.5;
        vec3 p=cameraPosition+rel;
        alpha=rain*.48*(1.-smoothstep(5.,14.,length(rel)))*smoothstep(.5,2.,length(rel))*mix(.22,1.,tip);
        for(int k=0;k<ROOFS;k++){
          vec2 q=p.xz-roofs[k].xy;
          vec2 f=roofs[k].zw;
          vec2 localPos=abs(vec2(dot(q,vec2(f.x,-f.y)),dot(q,f.yx)));
          if(p.y<bounds[k].z&&all(lessThan(localPos,bounds[k].xy)))alpha=0.;
        }
        p+=speed*.024*tip;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying float alpha;
      void main(){gl_FragColor=vec4(.44,.59,.78,alpha);}
    `
  })
  shower=new T.LineSegments(geo,mat)
  shower.frustumCulled=false
  scene.add(shower)
}
materials.paving.onBeforeCompile=shader=>{
  shader.uniforms.rain=rain
  shader.uniforms.clock=clock
  shader.vertexShader='varying vec3 wetPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\nwetPos=(modelMatrix*vec4(transformed,1.)).xyz;')
  shader.fragmentShader='uniform float rain,clock; varying vec3 wetPos;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    if(rain>.01){
      vec2 p=wetPos.xz*2.65;
      float phase=fract(clock*1.52+fract(sin(dot(floor(p),vec2(21.3,12.1)))*531.6));
      float rings=(1.-smoothstep(.0,.048,abs(length(fract(p)-.5)-phase*.47)))*(1.-phase);
      vec3 eye=normalize(cameraPosition-wetPos);
      outgoingLight=mix(outgoingLight,outgoingLight*.66+vec3(.09,.127,.18)*pow(1.-abs(eye.y),2.)+.092*rings,rain);
    }
    #include <opaque_fragment>`)
}
export function weather(t,camera,hemi,sun){
  const mode=document.getElementById('weather').value
  const change=lastTime<0?1:1-Math.exp(-2.35*(t-lastTime))
  lastTime=t
  clock.value=t
  cloud.value+=((mode==='sunny'?0:1)-cloud.value)*change
  rain.value+=((mode==='rain'?1:0)-rain.value)*change
  const wet=rain.value,over=cloud.value
  if(wet>.002&&!shower)makeShower()
  if(shower)shower.visible=wet>.002
  hemi.color.copy(day).lerp(gray,over)
  hemi.intensity=1.54-.27*over-.52*wet
  sun.intensity=2.48-2.11*over-.245*wet
  scene.fog.color.copy(fogColor).lerp(mist,over).lerp(rainMist,wet)
  scene.fog.far=116-26*over-22*wet
  scene.fog.near=14-9*over
  const {x,z}=camera.position
  let best=Infinity
  for(const room of rooms){
    const d=camera.position.distanceTo(room.origin)
    room.decor.visible=d<31
    if(room.fan)room.fan.rotation.y=-t*1.75
    if(d<best){
      best=d
      lamp.position.copy(room.origin)
      lamp.position.y+=room.height-1.04
      const door=room.at(-.8,room.D+.61)
      porch.position.set(door.x,room.origin.y+1.68,door.z)
    }
  }
  lamp.intensity=5.3+over*2+wet*1.52
  porch.intensity=over*2.8+wet*2.65
  const area=zone(x,z)
  const sealed=area?.inside&&!area.room.door.open
  ambience(sealed?wet*.62:wet,!!area?.inside)
}
