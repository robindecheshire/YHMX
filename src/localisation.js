// This module must run before any per-station or per-project labels initialise.
import config from '../site.config.json' with {type:'json'}
import messages from './languages.json' with {type:'json'}
import {preferred,choices,activate,tr} from './locale.js'

const root=document.documentElement
const key='field-terminal.language'
const picker=document.querySelector('.locale-switch')
const url=new URL(location.href)
const supported=value=>choices.includes(value)||value==='auto'
let manual=url.searchParams.get('lang')
if(!supported(manual)){
  try{manual=localStorage.getItem(key)}catch{}
}
if(!supported(manual))manual='auto'
// Private authoring screens and unsaved drafts must never reload on a locale change.
const locales=navigator.languages?.length?navigator.languages:[navigator.language]
const browserLanguage=preferred(locales,'auto')
const current=__VISITOR__ ? preferred(locales,manual) : 'zh'
activate(messages,current)
const socialLocale=document.querySelector('meta[property="og:locale"]')
if(socialLocale)socialLocale.content={en:"en_US",ja:"ja_JP",zh:"zh_CN"}[current]
root.lang=current==='zh'?'zh-CN':current

if(__VISITOR__&&picker){
  const trigger=picker.querySelector('#language')
  const panel=picker.querySelector('#language-options')
  const options=[...panel.querySelectorAll('[data-locale]')]
  const active=options.find(option=>option.dataset.locale===current).querySelector('span')
  const state=picker.querySelector('[data-locale-current]')
  state.textContent=active.textContent
  state.lang=active.lang
  if(manual==='auto')picker.querySelector('[data-locale-mode]').textContent=' ('+tr('跟随浏览器')+')'
  picker.querySelector('[data-locale-code]').textContent=current.toUpperCase()
  panel.querySelector('[data-locale-browser]').textContent=browserLanguage.toUpperCase()
  for(const option of options)option.setAttribute('aria-pressed',String(option.dataset.locale===manual))
  const show=open=>{
    panel.hidden=!open
    trigger.setAttribute('aria-expanded',String(open))
  }
  trigger.addEventListener('click',()=>show(panel.hidden))
  panel.addEventListener('click',event=>{
    const target=event.target.closest('[data-locale]')?.dataset.locale
    if(!supported(target))return
    const next=new URL(location.href)
    if(target===manual&&!next.searchParams.has('lang')){show(false);trigger.focus();return}
    // Preserve the current route, without adding a Back-button stop.
    try{
      if(target==='auto')localStorage.removeItem(key)
      else localStorage.setItem(key,target)
      next.searchParams.delete('lang')
    }catch{next.searchParams.set('lang',target)}
    if(next.href===location.href)location.reload()
    else location.replace(next.href)
  })
  picker.addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||event.isComposing)return
    const {key}=event
    if(key==='Escape'&&!panel.hidden){
      event.preventDefault();event.stopPropagation();show(false);trigger.focus();return
    }
    if(!['ArrowUp','ArrowDown','Home','End'].includes(key)||panel.hidden&&!key.startsWith('Arrow'))return
    event.preventDefault();event.stopPropagation()
    const at=options.indexOf(document.activeElement)
    if(panel.hidden){show(true);options[key==='ArrowUp'?options.length-1:0].focus();return}
    const next=key==='Home'?0:key==='End'?options.length-1:at<0?(key==='ArrowUp'?options.length-1:0):
      (at+(key==='ArrowUp'?-1:1)+options.length)%options.length
    options[next].focus()
  })
  document.addEventListener('pointerdown',event=>{
    if(!panel.hidden&&!picker.contains(event.target))show(false)
  },{capture:true,passive:true})
  picker.addEventListener('focusout',event=>{
    if(event.relatedTarget&&!picker.contains(event.relatedTarget))show(false)
  })
  window.addEventListener('fieldstate',()=>{
    if(document.body.dataset.page!=='home'||document.body.classList.contains('clean')||document.querySelector('dialog[open]'))show(false)
  })
  picker.hidden=false
}

// One pass over the static shell. Never rewrite journal entries, user input,
// scripts or URLs. Dynamic views call tr() at their own rendering boundaries.
if(current!=='zh'){
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT)
  for(let node=walker.nextNode();node;node=walker.nextNode()){
    if(node.parentElement.closest('script,style,noscript,[data-local-skip]'))continue
    const value=node.data.trim()
    if(!value)continue
    if(value===config.bio+' 按住证件拖动，点击翻面，用方向键切换图样。')
      node.data=tr(config.bio)+' '+tr('按住证件拖动，点击翻面，用方向键切换图样。')
    else if(Object.prototype.hasOwnProperty.call(messages,value))node.data=node.data.replace(value,()=>tr(value))
  }
  const attributes=['title','alt','aria-label','aria-valuetext','aria-description','placeholder']
  for(const element of document.querySelectorAll(attributes.map(key=>'['+key+']').join(','))){
    for(const name of attributes){
      const value=element.getAttribute(name)
      if(value&&Object.prototype.hasOwnProperty.call(messages,value))element.setAttribute(name,tr(value))
    }
  }
  document.querySelector('.id-badge')?.setAttribute('aria-label',config.name+' · '+tr('个人档案')+tr('，点击翻面'))
}
document.title=config.name+' · '+tr('个人终端')
document.querySelector('meta[property="og:title"]').content=document.title
document.querySelector('meta[name="description"]').content=config.name+' · '+tr(config.description)
document.querySelector('meta[property="og:description"]').content=tr(config.description)
root.removeAttribute('data-localizing')
