// Shared by the terrain mesh, water shading and player movement.
// Negative heights continue below the waterline so the player can wade in.
const {min,max,abs,hypot,sin,cos}=Math
export const deck=.92
export function beachHeight(x,z){
  const edge=hypot(max(0,abs(x+.9)-10),max(0,abs(z-21.5)-4.4))-2.1
  return deck+.003-max(0,edge)*(.331+.044*sin(z*1.58+x*.39)+.032*cos(x*1.84-z*.49))
}
export function southLine(x){return 51+4.3*sin(x*.139)}
export function southHeight(x,z){
  const u=max(-15,min(31,x)),v=z-southLine(u)
  const radius=9.4+1.5*cos(u*.34)+.58*sin(x*.57+z*.46)
  const edge=hypot(x-u,v)-radius
  const dune=max(0,1-((x-24)/11)**2-((v-1)/6.8)**2)
  // Keep the cottage foundations level where the eastern dune begins.
  const rise=max(0,min(1,(x-17)/4))
  return min(deck,-edge*.34)+3.2*dune*dune*rise*rise*(3-2*rise)
}
export function beaconHeight(x,z){
  const dx=x-31,dz=z+40
  const r=hypot(dx,dz*1.08)
  const rise=min(3.54,max(0,(11.2-r)*.695))
  const sand=min(.91,(13.45-r+sin(x*.88)*.43+cos(z*.8)*.45)*.38)
  return sand+rise
}
export function cayHeight(x,z){
  const d=hypot(x-50,(z-9)*.75)
  return min(.87,(8.36-d+sin(z*.71+x*.21)*.67)*.38)
}
export function seabed(x,z){
  return max(beachHeight(x,z),southHeight(x,z),beaconHeight(x,z),cayHeight(x,z))
}

export function ground(x,z){
  if(x>=-3.3&&x<=1.74&&z>=-11.1&&z<=18)return deck
  if(x>=1.25&&x<=11.08&&abs(z+8)<=1.02)return deck
  if(abs(x)<1.2&&z>=26.5&&z<=45)return deck+.08
  return seabed(x,z)
}
export function insideBay(x,z){
  if(x>65||z>72||z< -60||x< -29)return false
  if(z< -14.25&&x<5.2)return false
  if(z<20&&x< -2.65)return false
  if(z<27.8&&x< -3.35)return false
  return true
}
