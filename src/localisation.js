// This module must run before any per-station or per-project labels initialise.
import config from '../site.config.json' with {type:'json'}
import messages from './languages.json' with {type:'json'}
import {preferred,choices,activate,tr} from './locale.js'

const root=document.documentElement
const key='field-terminal.language'
const selector=document.querySelector('#language')
const url=new URL(location.href)
const supported=value=>choices.includes(value)||value==='auto'
let manual=url.searchParams.get('lang')
if(!supported(manual)){
  try{manual=localStorage.getItem(key)}catch{}
}
if(!supported(manual))manual='auto'
// Private authoring screens and unsaved drafts must never reload on a locale change.
const current=__VISITOR__ ? preferred(navigator.languages?.length?navigator.languages:[navigator.language],manual) : 'zh'
activate(messages,current)
root.lang=current==='zh'?'zh-CN':current

if(__VISITOR__){
  selector.value=manual
  selector.onchange=()=>{
    const target=selector.value
    if(!supported(target))return
    const next=new URL(location.href)
    try{
      if(target==='auto')localStorage.removeItem(key)
      else localStorage.setItem(key,target)
      next.searchParams.delete('lang')
    }catch{next.searchParams.set('lang',target)}
    // Retain the current route without adding a Back-button stop.
    if(next.href===location.href)location.reload()
    else location.replace(next.href)
  }
}else selector.closest('label').hidden=true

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
