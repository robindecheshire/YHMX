import {tr} from './locale.js'
import {cycle,animate,say,clean,popup,route} from './runtime.js'
import {settle} from './kinetics.js'

// 低配模式保留实物的装配关系。各页只提示当前方向确实看得到的地方。
const labels=[tr('前'),tr('右'),tr('后'),tr('左'),tr('顶'),tr('底')]
const notes=['光影相机','录音磁带','信号监视器','开盘录音机','立体声话筒']
export const paperNote=(model,i)=>tr(notes[model])+' · '+tr('器材线稿对应六个方向，是结构示意。')
export const paperName=i=>i<0?tr('静态预览'):labels[i]+tr('视图')

// 入口与六面展开图共用选中状态。鼠标、触摸、键盘一次只翻一张，首尾相接。
export function album(view,proof,original,show){
  let start=null,skip=false,n=-1,job
  const active=()=>route()==='projects'&&!popup()&&!clean()&&view.classList.contains('fallback')
  function caption(index,title){
    n=index
    job?.cancel()
    view.setAttribute('aria-label',title+tr('，')+paperName(n)+tr('。点按或横滑翻图，也可按 A 或 D。'))
  }
  function turn(delta){
    if(!active())return
    show(cycle(n+1+delta,7)-1,true)
    say(paperName(n))
    job=animate(n<0?original:proof,[
      {opacity:0,translate:delta*22+'px 0',scale:'.96'},
      {opacity:1,translate:'0 0',scale:'1'}
    ],363,0,settle)
  }
  view.addEventListener('keydown',e=>{
    if(!active()||e.repeat||e.metaKey||e.ctrlKey||e.altKey)return
    const key=e.key.toLowerCase()
    if(!['enter',' ','a','d'].includes(key))return
    e.preventDefault()
    turn(key==='a'?-1:1)
  })
  view.addEventListener('pointerdown',e=>{
    if(!active()||e.button)return
    skip=!e.isPrimary
    if(skip){start=null;return}
    start=[e.pointerId,e.clientX,e.clientY]
    view.setPointerCapture(e.pointerId)
  })
  view.addEventListener('pointerup',e=>{
    if(start?.[0]!==e.pointerId)return
    const dx=e.clientX-start[1],dy=e.clientY-start[2]
    start=null
    skip=Math.hypot(dx,dy)>12
    if(Math.abs(dx)>Math.max(26,Math.abs(dy)*1.17))turn(dx<0?1:-1)
  })
  view.addEventListener('pointercancel',()=>{start=null;skip=true})
  view.addEventListener('click',e=>{
    if(clean()){window.dispatchEvent(new Event('showcontrols'));return}
    if(e.detail===0||!skip)turn(1)
    skip=false
  })
  return caption
}
