const {sin,cos,atan2,PI}=Math
const turn=2*PI
function smooth(t){
  t=Math.max(0,Math.min(1,t))
  return t*t*(3-2*t)
}

// Each post has a water-facing normal. Choose the direction along the
// railing at takeoff so the bird flies away from the approaching player.
export function perchFlight(bird,wings,folded,[nx,nz]){
  const {x,y,z}=bird.position
  let airborne=false,elapsed=0,side=1,lift=0,heading=.84
  return (t,dt,player)=>{
    const dx=x-player.x,dz=z-player.z
    const distance=Math.hypot(dx,dz)
    if(!airborne&&distance<2.7){
      airborne=true
      elapsed=0
      side=dx*nz-dz*nx>=0?1:-1
    }

    let yaw=.84+.34*sin(t*.86+x),bank=0,pitch=0,spread=0,flap=0
    if(airborne){
      elapsed+=dt
      const a=Math.max(0,elapsed-.16)*.76
      const phase=a%turn
      const lapEnd=a>=turn&&phase<dt*.76
      const returning=distance>4.2&&(phase>turn-2||lapEnd)
      // If the player lingers or comes back, keep circling at altitude.
      const target=returning?smooth((lapEnd?0:turn-phase)/2):1
      lift=Math.max(lift-dt*.62,Math.min(lift+dt*.71,target))
      const launch=smooth((elapsed-.07)/.25)
      const along=3.55*side*sin(phase)
      const out=4.75*(1-cos(phase))
      const height=lift*(4.4+.23*sin(phase*2))+.27*launch*(1-lift)*Math.max(0,1-elapsed)
      bird.position.set(x+nx*out+nz*along,y+height,z+nz*out-nx*along)

      const forward=3.55*side*cos(phase),away=4.75*sin(phase)
      yaw=atan2(nx*forward-nz*away,nx*away+nz*forward)
      bank=-.27*side*lift
      pitch=launch*(1-lift)*.38
      spread=smooth(elapsed/.21)*(returning?smooth(lift/.075):1)
      flap=sin(elapsed*15.6)*(.75-.55*lift)+.12
      if(lapEnd&&lift<.05&&distance>4.2){
        airborne=false
        lift=spread=bank=pitch=0
        bird.position.set(x,y,z)
      }
    }
    heading+=atan2(sin(yaw-heading),cos(yaw-heading))*(1-Math.exp(-dt*(airborne?13:3)))
    bird.rotation.set(bank,heading,pitch,'YXZ')
    folded.visible=spread<.62
    wings.forEach((wing,i)=>{
      wing.visible=spread>0
      wing.scale.z=spread
      wing.rotation.x=(i?1:-1)*flap
    })
  }
}
