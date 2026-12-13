import assert from 'node:assert/strict'
import {Object3D} from 'three'
import {perchFlight} from '../src/gullFlight.js'

for(const dt of [.1,1/30,1/60,1/144]){
  for(const [nx,nz] of [[.6,.8],[0,-1],[1,0],[-1,0]]){
    const bird=new Object3D(),folded=new Object3D(),wings=[new Object3D(),new Object3D()]
    bird.position.set(4,2,7)
    const home=bird.position.clone()
    const update=perchFlight(bird,wings,folded,[nx,nz])
    let time=0
    function advance(seconds,distance){
      const player={x:home.x+nz*distance,z:home.z-nx*distance}
      for(let i=0;i<Math.round(seconds/dt);i++)update(time+=dt,dt,player)
    }
    advance(1,3)
    assert(bird.position.equals(home)&&folded.visible&&!wings[0].visible)
    advance(1,2)
    assert(bird.position.y>home.y+2&&wings[0].visible&&!folded.visible)
    assert((bird.position.x-home.x)*nz-(bird.position.z-home.z)*nx<0)
    advance(8,3)
    assert(bird.position.y>home.y+3)
    advance(10,6)
    assert(bird.position.equals(home)&&folded.visible&&!wings[0].visible)
    advance(1,-2)
    assert((bird.position.x-home.x)*nz-(bird.position.z-home.z)*nx>0)
    advance(9,-6)
    assert(bird.position.equals(home))
  }
}
console.log('Gull takeoff, circling, landing and repeat passes verified.')
