import sunburst from '../assets/audio/sunburst.webm?inline'
import lease from '../assets/audio/lease.mp3?inline'
import memories from '../assets/audio/with-memories.webm?inline'

const tracks=[
  {name:'フィジーSunburst',src:sunburst,credit:'Webinar™ — フィジーSunburst'},
  {name:'LEASE',src:lease,credit:'LEASE'},
  {name:'With memories',src:memories,credit:'Memories Off — With memories (Main Theme)'}
]
let ctx,master,general,music,ocean,noise,channel=0,shower,roof
let rainAmount=0,sheltered=false
const player=document.querySelector('#player')
const levels={master:.8,general:1,music:.57,waves:.46,rain:.56}
const storageKey='endless-summer-volume'
try{
  const saved=JSON.parse(localStorage.getItem(storageKey))
  for(const key in levels){
    const volume=saved?.[key]
    if(Number.isFinite(volume))levels[key]=Math.max(0,Math.min(1,volume))
  }
}catch{/* Local file storage may be disabled. */}
export const sound={
  on:false,playing:true,...levels,
  get title(){return tracks[channel].name},
  get credit(){return tracks[channel].credit}
}
function select(){
  player.src=tracks[channel].src
  player.title=sound.credit
}
player.addEventListener('ended',skip)
function play(){
  player.play().catch(error=>{
    if(error.name==='AbortError')return
    sound.playing=false
    player.dispatchEvent(new Event('radiochange'))
    console.warn('Unable to play',sound.title,error)
  })
}
function bus(parent,vol=1){
  const out=ctx.createGain()
  out.gain.value=vol
  out.connect(parent)
  return out
}
function tone(dest,type,f,time,len,vol,attack=.008,endFreq=f){
  let osc=ctx.createOscillator(),amp=bus(dest,0)
  osc.type=type
  osc.frequency.setValueAtTime(f,time)
  osc.frequency.exponentialRampToValueAtTime(endFreq,time+Math.min(len,.106))
  amp.gain.linearRampToValueAtTime(0,time)
  amp.gain.linearRampToValueAtTime(vol,time+attack)
  amp.gain.exponentialRampToValueAtTime(.00005,time+len)
  osc.connect(amp)
  osc.start(time);osc.stop(time+len+.015)
}
function hiss(dest,f,q,time,len,vol){
  let src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),amp=bus(dest,0)
  src.buffer=noise
  filter.type='bandpass';filter.frequency.value=f;filter.Q.value=q
  src.connect(filter);filter.connect(amp)
  amp.gain.setValueAtTime(0,time)
  amp.gain.linearRampToValueAtTime(vol,time+.01)
  amp.gain.exponentialRampToValueAtTime(.00001,time+len)
  src.start(time,Math.random()*3,len)
}
function create(){
  ctx=new AudioContext()
  master=bus(ctx.destination,0)
  general=bus(master,0)
  music=bus(master,0)
  ocean=bus(general,0)
  ctx.createMediaElementSource(player).connect(music)
  select()
  noise=ctx.createBuffer(1,ctx.sampleRate*8,ctx.sampleRate)
  let data=noise.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  // Layer filtered noise with randomly spaced, decaying impacts on the roof.
  shower=bus(general,0)
  roof=ctx.createBiquadFilter()
  roof.type='lowpass'
  roof.connect(shower)
  const drops=ctx.createBuffer(2,ctx.sampleRate*11,ctx.sampleRate)
  for(let side=0;side<2;side++){
    const samples=drops.getChannelData(side)
    for(let j=0;j<samples.length;j++)samples[j]=(Math.random()-.5)*.27
    for(let i=0;i<2100;i++){
      const start=Math.floor(Math.random()*samples.length),gain=Math.random()**3*.37
      const f=(550+Math.random()*4100)*Math.PI*2/ctx.sampleRate
      for(let k=0;k<1450;k++){
        const tail=Math.exp(-k/304)
        samples[(start+k)%samples.length]+=gain*tail*(Math.random()-.5+.34*Math.sin(f*k))
      }
    }
  }
  const src=ctx.createBufferSource()
  src.buffer=drops;src.loop=true;src.connect(roof);src.start()
  for(let i=0;i<3;i++){
    let src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),mod=ctx.createOscillator()
    src.buffer=noise;src.loop=true
    filter.type='bandpass';filter.frequency.value=[360,1280,4800][i];filter.Q.value=.61
    src.connect(filter)
    let vol=[.187,.055,.025][i],swell=bus(ocean,vol)
    filter.connect(swell)
    mod.frequency.value=.121+i*.043
    mod.connect(bus(swell.gain,vol*.67))
    mod.start()
    src.start(0,i*1.67)
  }
}
export function setSound(options={}){
  Object.assign(sound,options)
  if(Object.keys(levels).some(key=>key in options)){
    for(const key in levels)levels[key]=sound[key]
    try{localStorage.setItem(storageKey,JSON.stringify(levels))}catch{}
  }
  if(!ctx&&sound.on)create()
  if(!ctx)return
  if(sound.on&&ctx.state!=='running')ctx.resume()
  const now=ctx.currentTime
  master.gain.setTargetAtTime(sound.on?sound.master:0,now,.033)
  general.gain.setTargetAtTime(sound.general,now,.04)
  music.gain.setTargetAtTime(sound.music,now,.04)
  mixEnvironment()
  if(sound.on&&sound.playing){
    if(player.paused)play()
  }else player.pause()
}
function mixEnvironment(){
  const now=ctx.currentTime
  roof.frequency.setTargetAtTime(sheltered?1850:8300,now,.22)
  shower.gain.setTargetAtTime(sound.rain*rainAmount*(sheltered?.78:1.08),now,.19)
  ocean.gain.setTargetAtTime(sound.waves*(sheltered?.32:1),now,.26)
}
export function ambience(wet,indoors){
  if(Math.abs(wet-rainAmount)<.006&&indoors===sheltered&&!(wet<.002&&rainAmount>0))return
  rainAmount=wet<.002?0:wet
  sheltered=indoors
  if(ctx)mixEnvironment()
}
export function skip(){
  channel=(channel+1)%tracks.length
  if(ctx){
    player.pause()
    select()
  }
  setSound({on:true,playing:true})
  player.dispatchEvent(new Event('radiochange'))
}
export function effect(id){
  if(!ctx||!sound.on)return
  let t=ctx.currentTime
  if(id==='splash'||id==='stroke'){
    const volume=id==='splash'?.39:.15
    hiss(ocean,640,.69,t,.64,volume)
    hiss(ocean,1660,.77,t+.09,.53,volume*.62)
    tone(ocean,'sine',193,t+.16,.16,volume*.26,.02,420)
  }
  if(id==='open'||id==='close'){
    const latch=id==='open'?t:t+.397
    hiss(general,1180,1.2,latch,.091,.134)
    tone(general,'triangle',137,latch,.162,.061,.008,72)
    if(id==='open')tone(general,'sine',958,t+.06,.81,.035)
    else hiss(general,232,.8,latch+.018,.216,.18)
  }
  if(id==='cat'){
    tone(general,'triangle',490,t,.48,.049,.08,682)
    tone(general,'sine',682,t+.19,.45,.061,.075,468)
  }
  if(id==='fish')for(let i=0;i<8;i++){
    let at=t+.27+i*.16
    hiss(ocean,1700,.6,at,.52,.24)
    tone(ocean,'sine',340+Math.random()*210,at,.14,.09,.006,990)
  }
}
