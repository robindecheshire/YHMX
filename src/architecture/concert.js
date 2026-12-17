import * as T from 'three'
import {C,Drawing,stencil,slats,fence} from './drawing.js'
import {flats} from './landmarks.js'

// An open-air venue on the existing terrace. Keep the original camera and relief.
export function concert(height,cut){
  const group=new T.Group()
  const [origin,...outposts]=flats(cut)
  const {x,z,k}=origin,y=height(x,z)
  const d=new Drawing()
  const stage=new T.Group()
  stage.position.set(x,y,z)
  stage.scale.setScalar(k*(cut?1:1.43))
  stage.rotation.y=-.23
  group.add(stage)
  d.box(0,-.22,0,5.8,1.44,3.56,C.steel)
  d.box(0,.52,0,5.98,.15,3.75,C.white)
  d.box(0,1.92,-1.13,4.94,2.79,.68,C.graphite)
  d.box(0,1.97,-.75,4.32,2.24,.1,C.window)
  for(let i=-28;i<=28;i++){
    const h=.14+Math.abs(Math.sin(i*.32)*Math.cos(i*.115))*1.28
    d.box(i*.073,1.91,-.68,.038,h,.044,i%4?C.blue:C.lemon)
  }
  for(const side of [-1,1]){
    const a=side*2.54
    for(const b of [-1.38,1.18]){
      for(const t of [-.12,.12])d.box(a+t,2.14,b,.075,3.24,.1,C.white)
      for(let j=0;j<13;j++){
        const offset=j%2?.12:-.12
        d.beam([a+offset,.59+j*.24,b],[a-offset,.83+j*.24,b],.038,C.silver)
      }
    }
    for(let j=0;j<6;j++){
      d.box(side*2.13,3.19-j*.214,1.1,.39,.196,.33,C.coal)
      slats(d,side*2.13,3.19-j*.214,1.27,.36,.15,7,C.steel)
    }
    fence(d,[side*2.8,.6,-1.6],[side*2.8,.6,1.74])
    for(let j=0;j<5;j++)d.box(side*1.88,.49-j*.105,1.94+.16*j,1.23,.11,.175,C.silver)
  }
  for(let i=-18;i<=18;i++){
    const a=i*.162,b=3.72+.56*(1-(i/18)**2)
    d.box(a,b,0,.166,.102,3.65,i%3?C.chalk:C.silver)
    d.beam([a,b,1.75],[a,3.51,1.75],.042,C.steel)
    d.beam([a,b,-1.75],[a,3.51,-1.75],.042,C.steel)
    if(i%2===0)d.box(a,3.42,1.68,.109,.131,.18,C.lemon)
  }
  d.box(0,3.53,1.76,6.12,.092,.15,C.ink)
  d.box(0,.312,1.807,2.26,.383,.075,C.yellow)
  stencil(d,'20261024',0,.314,1.854,.246)
  d.beam([0,.6,.71],[0,1.61,.71],.028,C.ink)
  d.beam([0,1.61,.71],[.19,1.69,.71],.067,C.ink)
  // Two swept trusses and rows of footlights frame the performance space.
  for(const side of [-1,1]){
    const wing=(i,lower=0)=>[side*(2.68+i*.157),3.58+i*i*.0062-lower,1.66-i*.135]
    d.box(side*4,-.48,-.15,2.1,1.93,2.16,C.steel)
    d.box(side*4,.52,-.15,2.15,.12,2.22,C.panel)
    for(let i=0;i<16;i++){
      const a=wing(i),b=wing(i+1),c=wing(i,.32),e=wing(i+1,.32)
      d.beam(a,b,.079,C.snow)
      d.beam(c,e,.065,C.ink)
      d.beam(i%2?a:c,i%2?e:b,.041,C.zinc)
      d.beam(a,[a[0],a[1]-.42,a[2]-1.43],.078,C.silver)
      d.box(c[0],c[1]-.07,c[2],.088,.091,.09,C.yellow)
    }
    for(const n of [6,13]){
      const a=wing(n)
      d.beam([a[0],.57,a[2]],a,.077,C.steel)
      d.beam([a[0],.57,a[2]-1.38],a,.071,C.chalk)
    }
    d.box(4*side,1.98,.88,1.49,2.33,.1,C.coal)
    for(let i=0;i<14;i++){
      const x=(3.35+i*.1)*side,h=.24+1.44*Math.abs(Math.sin(i*.39))
      d.box(x,1.97,.95,.065,h,.039,i%4?C.yellow:C.coral)
    }
  }
  if(!cut){
    for(let row=0;row<6;row++)for(let j=-21;j<=21;j++){
      if(Math.abs(j)<2||Math.abs(j)===14)continue
      const a=j*.043,r=3.55+row*.33
      const px=r*Math.sin(a),pz=1.24+r*Math.cos(a)
      d.box(px,-.39+row*.055,pz,.173,1.07,.27,C.steel,0,a)
      d.box(px,.174+row*.055,pz,.157,.058,.244,row%2?C.silver:C.chalk,0,a)
      d.box(px,.231+row*.055,pz,.046,.054,.046,(row+j)%3?C.lemon:C.coral)
    }
  }
  stage.add(d.finish())
  const lights=[]
  for(const side of [-1,1]){
    const beam=new T.Mesh(new T.ConeGeometry(.79,3.3,24,1,true),new T.MeshBasicMaterial({color:0xffdf81,transparent:true,opacity:.32,depthWrite:false}))
    beam.position.y=-1.65
    const head=new T.Group()
    head.add(beam);head.position.set(side*1.48,3.56,.61)
    stage.add(head);lights.push(head)
  }
  for(const point of outposts){
    const tower=new Drawing()
    tower.box(0,1.8,0,.32,3.8,.32,C.steel)
    tower.box(0,3.81,0,1.58,.88,.21,C.ink)
    for(let j=0;j<15;j++)tower.box((j%5-2)*.285,3.55+Math.floor(j/5)*.268,.135,.222,.22,.07,C.lemon)
    const mesh=tower.finish()
    mesh.position.set(point.x,height(point.x,point.z),point.z)
    mesh.scale.setScalar(point.k);group.add(mesh)
  }
  return {group,lights,anchors:[[x-2*k,y+3*k,z],[x,y+4*k,z],[x,y+.62*k,z+k]],update(t){
    lights.forEach((head,i)=>{head.rotation.z=(i?1:-1)*(.39+.21*Math.sin(.58*t))})
  }}
}
