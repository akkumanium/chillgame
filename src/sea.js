import * as T from 'three'
import {weather,cloud,rain} from './weather'
import {seabed} from './coast'
import {scene,V,texture} from './mesh'
const time={value:0},sun={value:V(.77,.468,-.78).normalize()}
const skyMap=texture('sky',true)
skyMap.wrapT=T.ClampToEdgeWrapping
const sky=new T.Mesh(new T.SphereGeometry(265,48,28),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  uniforms:{time,sun,cloud,rain,noiseMap:{value:texture('water',true)},clouds:{value:skyMap}},
  vertexShader:`
    varying vec3 dir;
    void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
  `,
  fragmentShader:`
    uniform sampler2D clouds,noiseMap;
    uniform float cloud,rain;
    varying vec3 dir;
    uniform float time;
    uniform vec3 sun;
    void main(){
      vec3 v=normalize(dir);
      vec2 uv=vec2(atan(v.x,-v.z)/6.283185+.5+time*.00023,(asin(v.y)*866.+50.)/690.);
      vec3 rgb=textureLod(clouds,uv,0.).rgb;
      float a=max(0.,dot(v,sun));
      rgb+=vec3(1.,.88,.61)*(.05*pow(a,10.)+.31*pow(a,120.)+.47*pow(a,680.)+smoothstep(.99960,.99978,a));
      if(cloud>.001){
        vec2 p=v.xz/(max(.0,v.y)+.19)*.31+vec2(time*.004,.0);
        float n=texture2D(noiseMap,p*.42).x*.6+texture2D(noiseMap,p*1.21).y*.28+texture2D(noiseMap,p*3.4).x*.12;
        vec3 horizon=mix(vec3(.58,.645,.729),vec3(.31,.376,.462),rain);
        vec3 cap=mix(vec3(.34,.422,.556),vec3(.148,.195,.29),rain)+vec3(n-.46)*.55;
        rgb=mix(rgb,mix(horizon,cap,smoothstep(.0,.59,v.y)),cloud);
      }
      gl_FragColor=sRGBTransferEOTF(vec4(rgb,1.));
      #include <colorspace_fragment>
    }
  `
}))
sky.renderOrder=-5
scene.add(sky)
scene.fog=new T.Fog(0x9bd9fa,14,116)
const hemi=new T.HemisphereLight(0xe1f3ff,0xc1b7e0,1.54)
const light=new T.DirectionalLight(0xfff0cd,2.48)
light.position.set(14,24,-15)
light.castShadow=true
Object.assign(light.shadow.camera,{left:-25,right:25,top:24,bottom:-24,near:.5,far:75})
light.shadow.mapSize.set(2048,2048)
light.shadow.bias=-.00025
light.shadow.normalBias=.022
light.shadow.radius=2
scene.add(hemi,light)

const mirror=new T.PerspectiveCamera(), target=new T.WebGLRenderTarget(768,448)
const mirrorMatrix=new T.Matrix4()
// Sample the same coastline as player movement, once, for the shoals and surf.
function depthMap(){
  const size=512,bytes=new Uint8Array(size*size)
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const x=(i+.5)/size*192-80,z=(j+.5)/size*192-88
    bytes[i+j*size]=Math.min(255,Math.max(0,Math.round(32-18*seabed(x,z))))
  }
  const map=new T.DataTexture(bytes,size,size,T.RedFormat)
  map.magFilter=map.minFilter=T.LinearFilter
  map.needsUpdate=true
  return map
}
const wake={value:new T.Vector4()}
const ocean=new T.Mesh(new T.PlaneGeometry(500,500).rotateX(-Math.PI/2),new T.ShaderMaterial({
  uniforms:{time,sun,wake,cloud,rain,depthMap:{value:depthMap()},wave:{value:texture('water',true)},reflection:{value:target.texture},mirrorMatrix:{value:mirrorMatrix}},
  vertexShader:`
    uniform mat4 mirrorMatrix;
    varying vec4 ref;
    varying vec3 p;
    void main(){
      p=position;
      ref=mirrorMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }
  `,
  fragmentShader:`
    varying vec4 ref;
    varying vec3 p;
    uniform sampler2D wave,reflection,depthMap;
    uniform vec4 wake;
    uniform float cloud,rain;
    uniform float time;
    uniform vec3 sun;
    void main(){
      vec3 toEye=cameraPosition-p;
      float dist=length(toEye);
      vec3 eye=normalize(toEye);
      float t=time*.32;
      vec2 uv=p.xz;
      vec2 q=uv*.068;
      vec2 n1=texture2D(wave,q+vec2(.015,.043)*t).rg-.5;
      vec2 n2=texture2D(wave,uv.yx*.157+vec2(-.054,.032)*t+n1*.093).rg-.5;
      vec2 n3=texture2D(wave,uv*.38+n2*.048+vec2(.01,-.055)*t).rg-.5;
      vec2 normal=n1+.55*n2+.3*n3;
      vec3 N=normalize(vec3(normal.x*.58,1.,normal.y*.65));
      vec2 shore=max(vec2(0.),abs(uv-vec2(-10.,5.5))-vec2(11.45,16.5));
      vec2 mapUV=(uv+vec2(80.,88.))/192.;
      float beach=(texture2D(depthMap,mapUV).r*255.-32.)/6.;
      beach+=smoothstep(.43,.5,max(abs(mapUV.x-.5),abs(mapUV.y-.5)))*52.;
      float wakeRadius=distance(uv,wake.xy);
      float rings=sin(19.*wakeRadius-time*6.+n2.x*3.);
      float ripple=wake.z*(1.-smoothstep(.14,1.85,wakeRadius));
      normal+=ripple*rings*.11;
      N.xz+=ripple*rings*.08;
      float depth=min(beach,length(shore))+n1.r*2.+n2.g*.87;
      float farSea=smoothstep(10.,48.,depth);
      vec3 water=mix(vec3(.05,.875,.87),vec3(.0,.59,.72),smoothstep(.0,16.,depth));
      water=mix(water,vec3(.025,.38,.68),farSea);
      float caustic=texture2D(wave,uv*.092+n1*.086+n2*.064+vec2(.014,.013)*t).b;
      float caustic2=texture2D(wave,uv.yx*.074+n1*.094-vec2(.014,.012)*t).b;
      water+=vec3(1.,.7,.41)*(caustic*caustic2*1.45+.18*(caustic+caustic2))*(1.-smoothstep(1.,14.,depth));
      water*=1.-.34*(1.-smoothstep(.0,1.75,depth))-.36*(1.-smoothstep(.7,1.9,abs(uv.y+8.+normal.x)))*(1.-smoothstep(9.,11.,uv.x));
      water+=(n1.x*.22+n2.y*.105+n3.y*.065);
      vec2 projected=ref.xy/ref.w*.5+.5;
      projected+=normal*vec2(.046,.135)*min(1.,11./dist);
      vec3 reflected=sRGBTransferOETF(texture2D(reflection,clamp(projected,.002,.998))).rgb;
      float fresnel=.10+.29*pow(1.-max(0.,eye.y),3.);
      float shadow=1.-smoothstep(.22,.78,reflected.b);
      water=mix(water,reflected*vec3(.54,.89,.93),min(.84,fresnel+shadow*.48));
      float edge=min(length(shore),abs(beach));
      float foam=1.-smoothstep(.04,.32,edge+n2.r*.48+n1.g*.31);
      water=mix(water,vec3(.77,.97,.89),.72*(1.-smoothstep(.0,2.4,beach+n2.g)));
      float crest=abs(beach-.65-.41*sin(t*2.1+uv.y*.52)-n1.x);
      water+=.46*(1.-smoothstep(0.,.18,crest));
      water+=foam*(.32+caustic)*vec3(.94,1.,1.);
      water+=vec3(.49,.76,.83)*ripple*smoothstep(.75,1.,rings)*(.12+wake.w);
      vec3 r=reflect(-eye,N);
      float glint=max(dot(r,sun),0.);
      float glitter=pow(glint,340.)*2.6+pow(glint,39.)*.18;
      float fleck=smoothstep(.32,.44,normal.x*.67+normal.y*.61+n3.x*.22);
      water+=vec3(1.,1.,.93)*(glitter+fleck*1.35)*(1.-smoothstep(38.,85.,dist))*(1.-cloud);
      water=mix(water,vec3(.34,.69,.89),smoothstep(36.,176.,dist));
      if(cloud>.001){
        vec3 steel=water*vec3(.4,.58,.68)+vec3(.075,.111,.164);
        steel*=1.-.36*rain;
        vec2 tiles=uv*2.18;
        float phase=fract(time*1.28+fract(sin(dot(floor(tiles),vec2(18.13,91.47)))*774.3));
        float crest=abs(length(fract(tiles)-.5)-phase*.47);
        steel+=rain*.32*(1.-smoothstep(.0,.042,crest))*(1.-phase)*(1.-smoothstep(4.,20.,dist));
        steel=mix(steel,mix(vec3(.58,.645,.729),vec3(.31,.376,.462),rain),smoothstep(18.,78.-rain*14.,dist));
        water=mix(water,steel,cloud);
      }
      gl_FragColor=sRGBTransferEOTF(vec4(water,1.));
      #include <colorspace_fragment>
    }
  `
}))
scene.add(ocean)
let last=-1
const clip=new T.Plane(V(0,1,0),.015)

const frame=new T.WebGLRenderTarget(1,1,{
  samples:4, minFilter:T.LinearMipMapLinearFilter, generateMipmaps:true
})
const screen=new T.Scene(),quadCamera=new T.OrthographicCamera(-1,1,1,-1,0,1)
const film=new T.ShaderMaterial({
  uniforms:{img:{value:frame.texture},time,softness:{value:1},blockSize:{value:1}},
  vertexShader:`
    varying vec2 vUv;
    void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}
  `,
  fragmentShader:`
    varying vec2 vUv;
    uniform sampler2D img;
    uniform float time,softness,blockSize;
    void main(){
      // Sample an entire block at one texel center, including glow and grain.
      vec2 pixel=floor(gl_FragCoord.xy/blockSize)+.5;
      vec2 uv=blockSize>1.?pixel/vec2(textureSize(img,0)):vUv;
      vec2 d=uv-.5;
      float lodShift=log2(blockSize);
      vec3 base=textureLod(img,uv,0.).rgb;
      vec3 soft=textureLod(img,uv,1.25).rgb;
      vec3 bloom=textureLod(img,uv,3.1-lodShift).rgb*.6+textureLod(img,uv,4.65-lodShift).rgb*.4;
      vec3 c=mix(base,soft,.215*softness/blockSize);
      c+=softness*(.275*max(bloom-.42,0.)+.059*bloom);
      c=sRGBTransferOETF(vec4(c,1.)).rgb;
      c=mix(vec3(dot(c,vec3(.299,.587,.114))),c,1.11);
      c=(c-.43)*1.055+.43;
      c+=vec3(.006,.007,.043)*(1.-c);
      c*=1.-.36*dot(d,d);
      float grain=fract(52.982*fract(dot(pixel+floor(time*12.)*.51,vec2(.06711,.005837))));
      gl_FragColor=vec4(c+(grain-.5)*.024*softness,1.);
    }
  `
})
screen.add(new T.Mesh(new T.PlaneGeometry(2,2),film))
scene.add(light.target)
const pixelSizes={off:1,fine:2,classic:3,chunky:5}
export function draw(renderer,camera,t,soft,swimming,speed,filter){
  const {x,z}=camera.position
  wake.value.set(x,z,swimming,speed)
  if(Math.abs(light.target.position.x-x)>13||Math.abs(light.target.position.z-z)>13){
    light.target.position.set(Math.round(x/12)*12,0,Math.round(z/12)*12)
    light.position.copy(light.target.position).add(V(14,24,-15))
    renderer.shadowMap.needsUpdate=true
  }
  weather(t,camera,hemi,light)
  time.value=t
  sky.position.copy(camera.position)
  if(t-last>.055){
    last=t
    mirror.copy(camera)
    mirror.position.y*=-1
    const dir=camera.getWorldDirection(V())
    dir.y*=-1
    mirror.up.set(0,-1,0)
    mirror.lookAt(dir.add(mirror.position))
    mirror.updateMatrixWorld()
    mirrorMatrix.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
    ocean.visible=false
    renderer.clippingPlanes=[clip]
    renderer.setRenderTarget(target)
    renderer.render(scene,mirror)
    renderer.setRenderTarget(null)
    renderer.clippingPlanes=[]
    ocean.visible=true
  }
  const {width,height}=renderer.domElement
  const size=pixelSizes[filter]??1
  // Keep square pixels and a similar level of detail at different display sizes.
  const block=size===1?1:Math.max(size,Math.round(size*Math.min(width,height)/720))
  frame.setSize(Math.ceil(width/block),Math.ceil(height/block))
  film.uniforms.blockSize.value=block
  film.uniforms.softness.value=soft?1:0
  renderer.setRenderTarget(frame)
  renderer.render(scene,camera)
  renderer.setRenderTarget(null)
  renderer.render(screen,quadCamera)
}
