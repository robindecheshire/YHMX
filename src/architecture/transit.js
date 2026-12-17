import {runner,smooth,limit} from '../kinetics.js'
import {passAngle} from '../ephemeris.js'

const NS='http://www.w3.org/2000/svg'
const {PI,sin,cos}=Math
const f=x=>+x.toFixed(3)
const axis=(a,b,c,d,x,y)=>'matrix('+[a,b,c,d,x,y].map(f).join(' ')+')'

// Two wing planes rotate around the keel. The original orbit still controls
// the route and keeps the silhouette clear of navigation and text.
const feather='M-5 0Q-1 -25 -31 -47C-8 -40 11 -21 10 0Z'
const probe='<g data-wing="" fill="#14283c"><path d="'+feather+'"/></g>'+
  '<g fill="#2c465b"><path d="'+feather+'"/></g>'+
  '<path fill="#14283c" d="M-33 -14L-9 -4Q7 -10 15 -6Q20 -5 22 -2L30 0L22 2Q15 10 -9 4L-34 15L-17 0Z"/>'+
  '<path fill="#ffdb0a" d="M7 -5L15 -4 20 0 15 4 7 5 12 0Z"/>'
const sweep='<g fill="none" stroke="currentColor">'+
  '<ellipse rx="208" ry="39" pathLength="1000" stroke-dasharray="2 3" stroke-width=".66" opacity=".69"/>'+
  '<ellipse rx="208" ry="39" pathLength="1000" stroke-width="1.1" stroke-dasharray="0 94 187 59 52 19 63 506" opacity=".64"/>'+
  '<ellipse rx="208" ry="39" pathLength="1000" stroke="#fff" stroke-width="2.5" stroke-dasharray="0 144 45 226 62 548"/>'+
  '<ellipse rx="208" ry="39" pathLength="1000" stroke="#f6c700" stroke-width="1.52" stroke-dasharray="0 144 45 226 62 548"/>'+
  '<path d="M-187.4 11v12m-6-6h12M131.4 -36v12m-6-6h12" opacity=".69" stroke-width=".66"/>'+
'</g>'
export function surveyProbe(root){
  const host=root.querySelector('.heliograph'),sea=root.querySelector('.sea-orbit')
  const sheet=document.createElementNS(NS,'svg')
  sheet.setAttribute('viewBox','-280 -280 560 560')
  sheet.setAttribute('class','survey-pass')
  sheet.style.cssText='opacity:1;mask-image:none;overflow:visible;pointer-events:none'
  sheet.innerHTML='<g class="relay-track">'+sweep+'</g>'
  host.append(sheet)
  const track=sheet.firstElementChild
  const ship=document.createElementNS(NS,'g')
  ship.innerHTML=probe;ship.setAttribute('class','relay')
  const [left,right]=ship.children

  const controls=[...document.querySelectorAll('.nav .utilities,.nav .mark,.nav-trigger,.rail-items,.home-info h1,.home-info .launch,.home-info .byline')]
  let live=false,moving=false,coast=false,portrait=false,t=.368,projection=null,blocked=[]
  let plate=track,last='',elapsed=0
  function fit(){
    if(!live)return
    // 只在画幅改变时读投影。光标视差和翼尖各留一个安全边距。
    projection=plate.getScreenCTM()
    blocked=document.body.classList.contains('clean')?[]:controls.map(el=>el.getBoundingClientRect()).filter(b=>b.width&&b.height)
  }
  function draw(){
    const rx=coast?477:208,ry=coast?94:39,angle=passAngle(t)
    const c=cos(angle),s=sin(angle),x=rx*c,y=ry*s
    const size=(coast?.806:.545)*(.96+.192*s)*(portrait?1.156:1)
    ship.setAttribute('transform','translate('+f(x)+' '+f(y)+') rotate('+f(Math.atan2(ry*c,-rx*s)*180/PI)+') scale('+f(size)+')')
    if(projection&&blocked.length){
      const {a,b,c,d,e,f:py}=projection,X=x*a+y*c+e,Y=x*b+y*d+py
      const margin=52*size*Math.hypot(a,b)
      let dist=Infinity
      for(const box of blocked){
        dist=Math.min(dist,Math.hypot(X-limit(X,box.left,box.right),Y-limit(Y,box.top,box.bottom)))
      }
      ship.setAttribute('opacity',f(smooth((dist-margin-2)/13)))
    }else ship.removeAttribute('opacity')
    const beat=t*41*PI*5.2
    const bank=.3*c
    const flex=(.4+.46*sin(beat))*(.58+.42*cos(beat*.23))
    left.setAttribute('transform',axis(1,0,.15*sin(flex),cos(flex+bank),0,0))
    right.setAttribute('transform',axis(1,0,.15*sin(flex),-cos(flex-bank),0,0))
  }

  const cycle=runner(dt=>{
    if(!live||!moving)return false
    t+=dt/41;elapsed+=dt
    if(elapsed>=1/30){
      elapsed%=1/30
      draw()
    }
    return true
  })
  function realign(){
    if(!live)return
    fit();draw()
  }
  // 站号移入、字体到位和转场结束后，重取一次绝对位置。
  root.addEventListener('transitionend',event=>{
    if(event.target===host)realign()
  })
  document.fonts?.ready.then(realign)
  // 图形本身会运动，不监听它的包围盒。字号、图幅变化后再读一次布局。
  let fitting=0
  const observer=new ResizeObserver(()=>{
    if(live&&!fitting)fitting=requestAnimationFrame(()=>{fitting=0;realign()})
  })
  for(const node of [host,...controls])observer.observe(node)
  return (id,w,h,vertical,on,reduced,clean)=>{
    const key=[id,w,h,vertical,on,reduced,clean].join('/')
    if(last===key)return
    last=key
    live=!!(on&&w&&h)
    moving=live&&!reduced
    coast=id===1
    portrait=vertical
    plate=coast?sea:track
    if(ship.parentElement!==plate)plate.appendChild(ship)
    sheet.style.display=coast||!live?'none':''
    ship.setAttribute('visibility',live?'visible':'hidden')
    if(!live){cycle.stop();return}
    // 竖屏把过境线抬到云上。小横屏压低轨迹，给右上角工具让位。
    const turn=portrait?-14:id===2?-21:-14
    const dx=portrait?5:id===2?-18:-28
    const dy=portrait?limit(19-h*.255,-181,-82):(id===2?-108:-124)+limit((420-h)*.28,0,50)
    track.setAttribute('transform','translate('+dx+' '+f(dy)+') rotate('+turn+')')
    realign()
    if(moving)cycle()
    else cycle.stop()
  }
}
