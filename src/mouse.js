import {$} from './ui'

// Pointer lock provides continuous motion even at the edges of the screen.
// Embedded browsers may deny capture. In that case track the free cursor
// over the scene until Escape, while leaving the on-screen buttons usable.
export function mouseLook(canvas,aim){
  let free=false
  const locked=()=>document.pointerLockElement===canvas
  function hint(){
    $('lookHint').textContent=locked()||free?'Esc to release':'Click to look'
    canvas.style.cursor=locked()?'none':free?'crosshair':'pointer'
  }
  function release(){
    free=false
    if(locked())document.exitPointerLock()
    hint()
  }
  function fallback(){
    free=!locked()&&$('panel').hidden&&$('shoot').hidden
    hint()
  }
  function capture(){
    if(locked()||free)return
    if(!canvas.requestPointerLock)return fallback()
    try{
      canvas.requestPointerLock()?.catch(fallback)
    }catch{fallback()}
  }
  document.addEventListener('pointerlockchange',()=>{free=false;hint()})
  document.addEventListener('pointerlockerror',fallback)
  document.addEventListener('mousemove',e=>{
    if(locked()||(free&&e.target===canvas))aim(e.movementX,e.movementY)
  })
  window.addEventListener('blur',release)
  hint()
  return {capture,release,active:()=>locked()||free}
}
