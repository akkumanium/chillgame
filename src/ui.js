import {sound,setSound,skip} from './radio'
export const $=id=>document.getElementById(id)
const icons={
  sound:'<path d="M11 4 5 9H2v6h3l6 5zM15 8q4 4 0 8M18 5q7 7 0 14"/>',
  mute:'<path d="M11 4 5 9H2v6h3l6 5zM16 9l6 6m0-6-6 6"/>',
  photo:'<path d="M3 7h4l2-3h6l2 3h4a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="4"/>',
  settings:'<path d="m9.5 3 .55-1h3.9l.94 2.6 2.16 1.25 2.62-.48 1.96 3.39L19.9 11v2l1.73 2.24-1.96 3.39-2.62-.48-2.16 1.25-.94 2.6h-3.9l-.94-2.6-2.16-1.25-2.62.48-1.96-3.39L4.1 13v-2L2.37 8.76l1.96-3.39 2.62.48L9.11 4.6Z"/><circle cx="12" cy="12" r="3.45"/>',
  play:'<path d="M6 3.5 20 12 6 20.5Z"/>',
  pause:'<path d="M6 4h3v16H6zM15 4h3v16h-3z"/>',
  next:'<path d="M5 5 16 12 5 19ZM19 5v14"/>',
  close:'<path d="M5 5l14 14M19 5 5 19"/>'
}
function icon(id,name=id){$(id).innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[name]+'</svg>'}
for(const id of ['photo','settings','next','close'])icon(id)
icon('exit','close')
let decided=false
function radio(){
  const playing=sound.on&&sound.playing
  icon('play',playing?'pause':'play')
  icon('sound',sound.on?'sound':'mute')
  $('sound').title=(sound.on?'Mute':'Enable')+' sound (M)'
  $('sound').setAttribute('aria-label',$('sound').title)
  $('play').setAttribute('aria-label',playing?'Pause radio':'Play radio')
  $('track').textContent=sound.title
  $('track').title=sound.credit
}
$('player').addEventListener('radiochange',radio)
radio()
export function listen(){
  if(!decided){
    decided=true
    setSound({on:true})
    radio()
  }
}
$('sound').onclick=()=>{decided=true;setSound({on:!sound.on});radio()}
$('play').onclick=()=>{decided=true;setSound({on:true,playing:!sound.on||!sound.playing});radio()}
$('next').onclick=()=>{decided=true;skip()}
for(const input of document.querySelectorAll('.volume input')){
  const id=input.id,label=$(id+'Level')
  input.value=Math.round(sound[id]*100)
  label.value=input.value+'%'
  input.oninput=()=>{
    decided=true
    label.value=input.value+'%'
    setSound({on:true,[id]:input.valueAsNumber/100})
    radio()
  }
}
const weather=$('weather'),skyMode=$('skyMode')
const sunshine=skyMode.innerHTML
const skyKey='endless-summer-weather'
function skyIcon(){
  const drops=weather.value==='rain'?'<path d="M14 33l-3 6m15-6-3 6m15-6-3 6"/>':''
  skyMode.innerHTML=weather.value==='sunny'?sunshine:
    '<svg viewBox="0 0 48 44" aria-hidden="true"><path d="M12 29a8 8 0 1 1 1-16 12 12 0 0 1 23 3 7 7 0 1 1 0 13Z"/>'+drops+'</svg>'
  skyMode.title=weather.selectedOptions[0].text+' · Change weather (R)'
  skyMode.setAttribute('aria-label',skyMode.title)
}
try{
  const saved=localStorage.getItem(skyKey)
  if(['sunny','rain','cloudy'].includes(saved))weather.value=saved
}catch{}
skyIcon()
weather.onchange=()=>{
  skyIcon()
  listen()
  try{localStorage.setItem(skyKey,weather.value)}catch{}
}
skyMode.onclick=()=>{
  weather.selectedIndex=(weather.selectedIndex+1)%weather.length
  weather.onchange()
}
window.addEventListener('keydown',e=>{
  if(e.code==='KeyR'&&!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&e.target!==weather)skyMode.click()
})
const pixels=$('pixels')
const filterKey='endless-summer-pixels'
let lastFilter='classic'
try{
  const saved=JSON.parse(localStorage.getItem(filterKey))
  if(['fine','classic','chunky'].includes(saved?.mode)){
    lastFilter=saved.mode
    if(saved.enabled)pixels.value=lastFilter
  }
}catch{/* The filter works without browser storage. */}
pixels.onchange=()=>{
  const enabled=pixels.value!=='off'
  if(enabled)lastFilter=pixels.value
  try{localStorage.setItem(filterKey,JSON.stringify({enabled,mode:lastFilter}))}catch{}
}
window.addEventListener('keydown',e=>{
  if(e.code!=='KeyF'||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target===pixels)return
  pixels.value=pixels.value==='off'?lastFilter:'off'
  pixels.onchange()
})

let hideVolume
window.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return
  const direction=['Equal','NumpadAdd'].includes(e.code)?1:['Minus','NumpadSubtract'].includes(e.code)?-1:0
  if(!direction)return
  e.preventDefault()
  const volume=$('master')
  volume.value=volume.valueAsNumber+direction*5
  volume.oninput()
  const notice=$('volumeNotice')
  notice.value='Master volume  '+volume.value+'%'
  notice.hidden=false
  clearTimeout(hideVolume)
  hideVolume=setTimeout(()=>{notice.hidden=true},1250)
})
export function panel(open){
  $('panel').hidden=!open
  $('settings').setAttribute('aria-expanded',String(open))
}
$('settings').onclick=()=>panel($('panel').hidden)
$('close').onclick=()=>panel(false)
$('fullscreen').hidden=!document.fullscreenEnabled
$('fullscreen').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
document.onfullscreenchange=()=>{$('fullscreen').textContent=document.fullscreenElement?'Exit fullscreen':'Fullscreen'}
let zoom=1
export function photo(on,camera){
  panel(false)
  $('hud').hidden=on
  $('shoot').hidden=!on
  zoom=1
  function lens(){
    camera.fov=65/zoom
    camera.updateProjectionMatrix()
    $('zoom').textContent=zoom+'×'
  }
  $('zoom').onclick=()=>{zoom=zoom===1?1.5:zoom===1.5?2:1;lens()}
  lens()
}
$('capture').onclick=()=>{
  const img=document.createElement('a')
  const filtered=pixels.value!=='off'
  img.href=$('game').toDataURL(filtered?'image/png':'image/jpeg',.98)
  img.download='Porto Lume - '+Date.now()+(filtered?'.png':'.jpg')
  img.click()
  $('shoot').animate([{backgroundColor:'#ffffffe6'},{backgroundColor:'#ffffff00'}],{duration:370})
}
