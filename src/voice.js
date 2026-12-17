import {onStation} from './journey.js'
import {route,p} from './runtime.js'
import {stations} from './region.js'
import site from '../site.config.json' with {type:'json'}
import {tr} from './locale.js'

const local=(ja,en,zh)=>({ja,en,'zh-CN':zh})[document.documentElement.lang]||ja
const historyUrl='https://yuzukitsubame.com/history'
// Public chronicle IDs kept alongside the dates for editorial review.
const events=[
 ['2017.01.05','e001','X',local('はじまり','First post','起点'),local('初代アカウント「@yuzuki_tsubame」が開設されました。','The first account, @yuzuki_tsubame, opened.','初代账号 @yuzuki_tsubame 开设。')],
 ['2022.10.21','e082','BOOTH','Original',local('お誕生日に、1stアルバム『Original』が発売されました。','Her first album arrived on her birthday.','生日当天，首张专辑《Original》发行。')],
 ['2024.02.29','e133','X','Original MV',local('活動7周年。うるう日の夜に、オリジナルの振り付けで踊る3D MVが公開されました。','A leap-day premiere for the seventh anniversary, with original 3D choreography.','活动七周年，闰日夜晚公开了原创编舞的 3D MV。')],
 ['2025.10.12','e323','X','Exceed MV',local('フォロワーが4万人に。その夜、新曲『Exceed』のMVが公開されました。','Her new video premiered the evening she reached 40,000 followers.','关注人数突破四万，当晚公开新曲 MV。')],
 ['2025.10.15','e324','X','Exceed',local('全6曲をつなぐクロスフェードが公開されました。','A preview brought all six tracks together.','公开串联全部六首歌曲的试听短片。')],
 ['2025.10.21','e325','X','Exceed',local('ご自身への誕生日プレゼントとして制作した、2ndアルバムの発売日。','Her second album, a birthday gift to herself, was released.','送给自己的生日礼物，第二张专辑正式发行。')],
 ['2026.09.01','e435','X',local('開催発表','Announced','活动预告'),local('初めてのソロイベント『FIRST FLIGHT』の開催が発表されました。','Her first solo event, FIRST FLIGHT, was announced.','首次个人活动 FIRST FLIGHT 举办消息公开。')],
 ['2026.10.24','e458','X','FIRST FLIGHT',local('バースデーイベント『FIRST FLIGHT』。初めてのソロステージへ。','The day of her first solo birthday event.','生日活动 FIRST FLIGHT，首次登上个人活动的舞台。')]
]
export function memory(index){
  const [date,id,source,title,copy]=events[index]
  const link=document.querySelector('.memory-date')
  link.href=sourceLink(index)
  link.textContent=date+'   /   '+(link.href===historyUrl?'RECORD':'YouTube')+'   ↗'
  link.title=source+' · つばめレコード · '+id
  document.querySelector('#idea-name').textContent=title
  const note=document.querySelector('.compact-note')
  note.textContent=copy
  if(index===4||index===5){
    const exhibit=document.createElement('a')
    exhibit.className='study-link'
    exhibit.href='#projects'
    exhibit.dataset.item=index===4?'4':'3'
    exhibit.textContent=tr('演示模型')+' ↗'
    note.append(' ',exhibit)
  }
}
export const eventDate=i=>events[i][0]
export const eventLabel=i=>eventDate(i)+' · '+events[i][3]
export const year=i=>eventDate(i).slice(0,4)
function sourceLink(index){
  const video=[null,'MsXCqqq7l8M','l1ABNmhFTqg','agDsydcAXiA','wo6ZFCBZC7c','wo6ZFCBZC7c'][index]
  return video?'https://www.youtube.com/watch?v='+video:historyUrl
}
function feature(i){
  const link=document.querySelector('.feature-work')
  link.href=sourceLink([1,5,7][i])
  const [, , ,title]=events[[1,5,7][i]]
  const heading=document.createElement('strong')
  heading.textContent=title+' ↗'
  const note=document.createElement('span')
  note.textContent=tr(site.gallery[i])
  link.replaceChildren(heading,note)
}

function listening(){
  const box=document.querySelector('#listen')
  const button=document.createElement('button'),slider=document.createElement('input')
  const label=local('試聴','Listen','试听')
  button.title=local('テスト音を6秒間再生','Six-second test tone','播放六秒测试音')
  button.textContent='▶ '+label
  slider.type='range';slider.min=-100;slider.max=100;slider.value=0
  slider.setAttribute('aria-label',local('音の位置','Sound position','声源位置'))
  box.append(button,'L',slider,'R')
  let context,osc,pan,volume,timer
  function stop(){
    clearTimeout(timer)
    if(osc){
      volume.gain.setTargetAtTime(0,context.currentTime,.015)
      osc.stop(context.currentTime+.08)
      osc=null
    }
    button.textContent='▶ '+label
    button.setAttribute('aria-pressed','false')
  }
  slider.oninput=()=>pan?.pan.setTargetAtTime(slider.value/100,context.currentTime,.02)
  if(!window.AudioContext){button.disabled=true;slider.disabled=true}
  button.onclick=()=>{
    if(osc)return stop()
    context??=new AudioContext()
    context.resume().catch(stop)
    osc=context.createOscillator()
    pan=context.createStereoPanner()
    volume=context.createGain()
    volume.gain.value=0
    volume.gain.setTargetAtTime(.048,context.currentTime,.04)
    osc.frequency.value=392
    pan.pan.value=slider.value/100
    osc.connect(volume).connect(pan).connect(context.destination)
    osc.start()
    button.textContent='■ '+local('停止','Stop','停止')
    button.setAttribute('aria-pressed','true')
    timer=setTimeout(stop,6000)
  }
  document.addEventListener('visibilitychange',stop)
  window.addEventListener('pagehide',stop)
  return stop
}
export function initVoice(){
  const stop=listening()
  const key='tsubame.journey.v1'
  let saved
  try{saved=JSON.parse(localStorage.getItem(key))}catch{}
  const visited=new Set(),seen=new Set()
  for(const [set,items,n] of [[visited,saved?.stations,3],[seen,saved?.models,5]]){
    if(Array.isArray(items))for(const i of items)if(Number.isInteger(i)&&i>=0&&i<n)set.add(i)
  }
  const ticket=document.querySelector('#souvenir')
  const visitor=document.querySelector('#log').classList.contains('reader')
  document.querySelector('.log-device').addEventListener('click',issue)
  const paper=document.createElement('canvas'),print=document.createElement('button'),save=document.createElement('a')
  paper.width=880;paper.height=792
  paper.setAttribute('role','img')
  print.textContent=local('記念券を発行','Print ticket','打印纪念票')
  save.download='TSUBAME-ticket.png'
  save.textContent='PNG ↓'
  if(visitor)ticket.append(paper,print,save)
  const c=paper.getContext('2d')
  function draw(){
    c.fillStyle='#fffef8';c.fillRect(0,0,880,792)
    c.fillStyle='#ffe000';c.fillRect(0,0,19,792)
    c.fillStyle='#17191b'
    c.font='900 88px Arial';c.fillText('TSUBAME',68,116)
    c.font='bold 33px sans-serif';c.fillText('声の旅    /    柚木つばめ',72,180)
    c.font='bold 32px monospace'
    c.fillText(new Date().toLocaleDateString('sv-SE'),606,109)
    c.setLineDash([10,8]);c.lineWidth=2
    for(const y of [230,530]){c.beginPath();c.moveTo(70,y);c.lineTo(810,y);c.stroke()}
    const lines=stations.map(({name},i)=>{
      const line=(visited.has(i)?'●':'○')+'    0'+(i+1)+'      '+name
      c.font='bold 36px sans-serif';c.fillText(line,76,314+i*80)
      return line
    })
    const count='STATIONS   '+visited.size+'/3      EXHIBITS   '+seen.size+'/5'
    c.font='bold 34px monospace';c.fillText(count,76,614)
    for(let i=0;i<146;i++)if((i*i*7+i*3)%17<9)c.fillRect(74+5*i,670,4,62)
    paper.setAttribute('aria-label',['柚木つばめ',...lines,count].join(' / '))
    save.href=paper.toDataURL()
  }
  print.onclick=()=>{
    const device=document.querySelector('.log-device')
    if(device.disabled)issue()
    else device.click()
  }
  function issue(){
    if(!visitor)return
    draw()
    if(!p.reduce)paper.animate([{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:1050,easing:'steps(30)'})
  }
  function update(){
    const id=['frame','tape','node','rover','orbit'].indexOf(document.querySelector('#projects').dataset.showing)
    if(route()==='projects'&&id>=0)seen.add(id)
    if(route()!=='projects'||id!==4)stop()
    try{localStorage.setItem(key,JSON.stringify({stations:[...visited],models:[...seen]}))}catch{}
    if(visitor&&route()==='log')draw()
  }
  onStation(i=>{
    visited.add(i)
    feature(i)
    // The model title is set immediately after arrival. Count the final view.
    queueMicrotask(update)
  })
  const observer=new MutationObserver(update)
  observer.observe(document.body,{attributeFilter:['data-page']})
  observer.observe(document.querySelector('#projects'),{attributeFilter:['data-showing']})
}
