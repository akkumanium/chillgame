import {sin,cos,TAU,PI,rand,pick,tint,local,egg,tube,pole,face,shadow} from './mesh'
export const pink=[0xe82772,0xff4b93,0xff89a7,0xe32955], blue=[0x574ced,0x878bff,0x51b5ff,0xb387f7], ivory=[0xffe6cb,0xfff9ec,0xfff8dc]
const greens=[0x276536,0x3e8a28,0x679e29,0x246a30,0x67aa31,0x88bc31]
export function bush(x,y,z,r,h=r,palette=null,detail=1){
  egg(x,y+h*.33,z,r,h*.77,r*.91,0x296533,0,0,0,1)
  for(let i=0;i<detail*42;i++){
    let a=rand(0,TAU),d=rand(.34,1.05),s=rand(.18,.38)*r
    let u=x+d*r*sin(a),v=y+h*(.25+Math.sqrt(Math.max(0,1-d*d))*.83+rand(-.12,.19)),w=z+d*r*cos(a)
    let col=pick(greens)
    egg(u,v,w,s*.62,s*.43,s*1.31,col,a,rand(-.55,.61),rand(-1,1))
    if(palette && i%3===0){
      let k=pick(palette)
      egg(u,v+s*.56,w,s*.85,s*.78,s*.83,k,a)
      for(let j=0;j<8;j++){
        let m=j*2.4,scale=rand(.27,.49)*s
        egg(u+sin(m)*.64*s,v+s*rand(.37,1.33),w+cos(m)*.64*s,scale,scale*.88,scale,tint(k,rand(.8,1.32)),m)
      }
    }
  }
}
export function pot(x,y,z,size,palette=pink){
  let c=pick([0xe97643,0xd9582b,0xf9ae65,0x338cbc])
  pole(x,y,z,size,size*.39,c,size*.63,12,'plaster')
  pole(x,y+size*.84,z,size*.18,size*.69,c,size*.69,12)
  pole(x,y+size,z,.025,size*.57,0x572e1b)
  shadow(x,y,z,size*2,size*2)
  bush(x,y+size,z,size*.87,size*.87,palette)
}
export function vine(x,y,z,w,h){
  for(let i=0;i<18;i++){
    let t=rand(-1,1),len=h*(1-Math.abs(t)*.65)*rand(.25,1)
    let a=[x+w*t,y,z],b=[x+w*t+.1,y-len,z+.12]
    tube(a,b,.022,.012,0x49531e,4)
    for(let j=0;j<len;j+=.14){
      let u=a[0]+rand(-.13,.13),v=y-j,q=z+rand(.03,.24)
      egg(u,v,q,.18,.19,.15,pick(greens),j)
      for(let k=0;k<3;k++)egg(u+rand(-.13,.13),v+rand(-.11,.14),q+.1,rand(.045,.12),.088,.08,pick(pink),k)
    }
  }
}
export function cypress(x,y,z,h){
  pole(x,y,z,h*.61,h*.042,0x624326,h*.03)
  egg(x,y+h*.58,z,h*.145,h*.53,h*.125,pick([0x205537,0x206447,0x386233]),rand(0,PI),0,.04,1)
  egg(x+.03,y+h*.84,z,h*.098,h*.37,h*.085,0x35703b,0,.05)
}
export function palm(x,y,z,h,lean=.17,angle=0,detail=true){
  local(x,y,z,angle,()=>{
    let p=t=>[lean*h*(1-(1-t)**2),h*t,.035*h*sin(t*PI)]
    let count=detail?25:11
    for(let i=0;i<count;i++){
      let a=i/count,b=(i+1.07)/count,r=h*(.031+.025*(1-a)**6)
      tube(p(a),p(b),r*1.12,r*.94,pick([0x835531,0x976538,0xa97543,0x7c4e2b]),9,'grain')
    }
    let [cx,cy]=p(1)
    for(let j=0;j<15;j++){
      let a=j*2.4,L=rand(.42,.67)*h,drop=(j/15)*.93-.44,high=rand(.25,.42)
      const point=(t,w=0,fall=0)=>{
        let reach=L*(t-w*w*.015)
        return [cx+cos(a)*reach+sin(a)*w*L,cy+L*(high*sin(t*2.73)-t*drop-fall),sin(a)*reach-cos(a)*w*L]
      }
      let c=pick([0x398235,0x589929,0x287235,0x21783b,0x66a52a,0x428b23])
      let steps=detail?22:9
      for(let i=0;i<steps;i++){
        let t=i/steps,u=(i+1)/steps
        let width=(.015+.123*sin(t*PI)**.64)*rand(.82,1.06)
        if(i%2===0)tube(point(t),point(u+1/steps),.009*L,.006*L,0x82922e,4)
        for(let s of [-1,1]){
          let k=i%4===0?.63:.97
          face(point(t),point(u),point(u+.065,width*s,width*.67),point(t+.065+(1-k)/steps,width*s,width*.87),tint(c,rand(.67,1.25)),'leaves',.85)
        }
      }
    }
    for(let j=0;j<7;j++)egg(cx+cos(j)*.19,cy-.12-rand(0,.25),sin(j)*.19,.13,.17,.14,0x775228,j)
  })
  shadow(x,y,z,1.8,1.7)
}
