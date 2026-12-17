import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {preferred,activate,tr} from '../src/locale.js'
import messages from '../src/languages.json' with {type:'json'}
import site from '../site.config.json' with {type:'json'}

for(const [languages,manual,want] of [
  [['ja-JP','zh-CN'],'auto','ja'], [['fr-FR','en-GB','ja'],'auto','en'],
  [['zh-Hant-TW'],'auto','zh'], [['JA_jp'],'xx','ja'], [['de-DE'],null,'en'],
  [[],undefined,'en'], [['ja-JP'],'en','en'], [['en-GB'],'zh','zh']
])assert.equal(preferred(languages,manual),want)

const tokens=value=>[...value.matchAll(/\{(\w+)\}/g)].map(m=>m[1]).sort()
for(const [source,pair] of Object.entries(messages)){
  assert.equal(pair.length,2,source)
  for(const value of pair){
    assert.equal(typeof value,'string',source)
    assert.deepEqual(tokens(value),tokens(source),source)
    assert.doesNotMatch(value,/[<>]/,source)
  }
  assert.doesNotMatch(pair[0],/\p{Script=Han}/u,source)
}
for(const value of [site.bio,site.description,site.tagline,...site.interests,...site.gallery,...Object.values(site.projects).flatMap(p=>[p.title,p.summary])])
  if(/\p{Script=Han}/u.test(value))assert.ok(messages[value],value)
for(const [lang,title] of [['ja','ホーム'],['en','Home'],['zh','首页']]){
  activate(messages,lang)
  assert.equal(tr('首页'),title)
  assert.equal(tr('ROBIN'),'ROBIN')
  assert.equal(tr('{station}',{station:'ROBIN'}),'ROBIN')
}
const html=await readFile('public/index.html','utf8')
const launch=html.match(/<a class="btn launch"[^>]*>[\s\S]*?<\/a>/)?.[0]??''
assert.ok(launch.includes('href="#projects" data-item="4" aria-keyshortcuts="E"'))
assert.ok(launch.includes('class="launch-label"'))
assert.ok(launch.includes('class="launch-short" lang="en" aria-hidden="true">START</span>'))
const nav=html.match(/<header class="nav">([\s\S]*?)<\/header>/)?.[1]??''
const settings=html.match(/<dialog[^>]* id="settings"[\s\S]*?<\/dialog>/)?.[0]??''
assert.ok(nav.includes('id="language"'))
assert.ok(nav.includes('class="locale-switch" hidden'))
assert.ok(nav.includes('aria-controls="language-options" aria-expanded="false"'))
assert.ok(nav.includes('role="group" aria-labelledby="language-heading" hidden'))
assert.deepEqual([...nav.matchAll(/data-locale="(\w+)"/g)].map(m=>m[1]),['auto','zh','en','ja'])
assert.match(nav,/<span lang="ja" data-local-skip>\u65e5\u672c\u8a9e<\/span>/)
assert.ok(settings.length&&!settings.includes('id="language"')&&!settings.includes('locale-control'))
assert.ok(html.includes('href="https://github.com/Yhmx6"'))
assert.ok(html.includes('href="https://github.com/Yhmx6/YHMX"'))
assert.ok(html.includes('href="https://creativecommons.org/licenses/by-nc/4.0/"'))
assert.ok(html.includes('content="'+site.name+'"'))
assert.ok(html.includes('<title>'+site.name+' \u00b7 Yuzuki Tsubame · Voice Journey</title>'))
assert.ok(html.includes('property="og:locale" content="en_US"'))
assert.ok(html.includes(messages[site.description][0].replaceAll('&','&amp;')))
assert.ok(html.includes('data-letters="'+site.name.length+'"'))
for(const font of ['field-jp','field-sc','field-sc-extra','biz-udpgothic']){
  const file=await readFile('public/media/fonts/'+font+'.woff2')
  assert.equal(file.toString('ascii',0,4),'wOF2')
}
console.log('PASS language preferences, '+Object.keys(messages).length+' two-language entries, content, identity, credits and local fonts')
