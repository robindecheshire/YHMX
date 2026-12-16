// This suite also runs in GitHub Actions. No browser or credentials required.
import assert from 'node:assert/strict'
import {readFile,readdir,mkdtemp,writeFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {resolve,join,relative} from 'node:path'
import {publicPaths} from '../src/public-assets.js'
import {render,validate} from '../tools/site.mjs'
import {lettering,mark,monogram} from '../src/lettering.js'
import {verifyPublic,publish,versionPage,englishMetadata} from '../tools/pages.mjs'
import messages from '../src/languages.json' with {type:'json'}

const config=JSON.parse(await readFile('site.config.json','utf8'))
validate(config)
for(const fixture of [{name:'<svg>'},{tagline:'<script>'},{gallery:[]},{notes:[]},{name:'N'},{preferences:{sound:true}}])
  assert.throws(()=>validate({...config,...fixture}),/site.config.json/)
for(const link of ['javascript:alert(1)','https://id:pw@host/','/test','http://example.org','data:text/plain,private']){
  const bad=structuredClone(config)
  bad.projects.tape.link=link
  assert.throws(()=>validate(bad),/tape.link/)
}
const copy={...config,name:'ORBIT',bio:'"ORBIT" & sky'}
const template=await readFile('src/page.html','utf8')
assert.match(render(template,copy),/&quot;ORBIT&quot; &amp; sky/)
assert(!lettering('ABCDEFGHIJKLMNOPQRSTUVWXYZ').includes('undefined'))
const files={}
for(const path of (await readdir('public',{recursive:true,withFileTypes:true})).filter(p=>p.isFile())){
  const name=relative('public',resolve(path.parentPath,path.name)).replaceAll('\\','/')
  files[name]=await readFile(join('public',name))
}
verifyPublic(files)
const index=files['index.html'].toString()
assert(!index.includes('{{'))
assert.equal(monogram('ROBIN'),'RB')
assert.equal(monogram('ORBIT'),'OR')
assert.ok(index.includes('<b>'+monogram(config.name))&&index.includes('<span class="pass-id">01</span>'))
const hero=index.match(/<h1 id="home-h"[^>]*>(.+?)<\/h1>/)[1]
assert.ok(hero.includes(config.name+' '+config.tagline))
assert.equal((hero.match(/<path /g)||[]).length,config.name.length)
assert.equal(files['media/icons/wordmark.svg'].toString(),lettering(config.name))
assert.equal(files['media/icons/mark.svg'].toString(),mark(config.name))
assert.equal([...index.matchAll(/(?:src|href)="\.\/media\/icons\/mark\.svg\?v=[a-f0-9]{16}"/g)].length,5)
assert.equal([...index.matchAll(/src="\.\/media\/icons\/wordmark\.svg\?v=[a-f0-9]{16}"/g)].length,2)
const original=englishMetadata(render(template,config),config.name,messages[config.description][0])
assert.equal(index,versionPage(original,files))
assert.match(index,/src="\.\/dist\/app\.js\?v=[a-f0-9]{16}"/)
assert.match(index,/href="\.\/src\/localisation\.css\?v=[a-f0-9]{16}"/)
assert.match(index,/href="\.\/media\/icons\/mark\.svg\?v=[a-f0-9]{16}"/)
const newer=versionPage(original,{...files,'dist/app.js':Buffer.from('other-build')})
assert.notEqual(newer,index)
assert.equal(newer.replace(/app\.js\?v=\w+/,'app.js'),index.replace(/app\.js\?v=\w+/,'app.js'))
const versions=JSON.parse(index.match(/id="asset-revisions">([^<]+)</)[1])
for(const name of ['dist/studio.js','media/models/recorder-01.webp','media/icons/mark.svg'])
  assert.match(versions['./'+name],/^[a-f0-9]{16}$/)
assert(!index.includes('data-open="edition"'))
assert(!files['dist/app.js'].equals(await readFile('dist/app.js')))
assert.equal(files['dist/app.js'].toString(),JSON.parse(await readFile('dist/visitor.txt','utf8')).code)
const origin=new URL('https://example.org/nested/portfolio/')
const used=new Set()
function visit(link,base){
  if(link.startsWith('#')||link.startsWith('data:'))return
  const u=new URL(link,new URL(base,origin))
  assert(u.href.startsWith(origin.href),'Outside Pages subpath: '+link)
  if(u.search){
    assert.match(u.search,/^\?v=[a-f0-9]{16}$/)
    if(versions[link.split('?')[0]])assert.equal(u.search,'?v='+versions[link.split('?')[0]])
  }
  const path=u.pathname.slice(origin.pathname.length)
  assert(files[path]?.length,'Missing asset '+path)
  used.add(path)
}
for(const match of index.matchAll(/(?:src|href|content)="(\.\/[^"]+)"/g))visit(match[1],'index.html')
for(const path of publicPaths)visit(path,'index.html')
for(const [key,data] of Object.entries(files)){
  if(key.endsWith('.css')){
    for(const m of data.toString().matchAll(/url\(\s*["']?([^)'"]+)["']?\s*\)/g))visit(m[1],key)
  }
  if(key!=='dist/app.js'&&key!=='index.html')assert.deepEqual(data,await readFile(key))
}
for(const key of Object.keys(files)){
  if(!/LICENSE|NOTICE|^index\.html$/.test(key))assert(used.has(key),'Unused published asset '+key)
}
for(const key of ['notes.json','dist/visitor.txt','YHMX.html','../file','media/fonts/.secret','journal/author.html'])
  assert.throws(()=>verifyPublic({...files,[key]:Buffer.from('')}))
assert.throws(()=>verifyPublic({...files,'dist/app.js':Buffer.from('indexedDB')}))
assert.throws(()=>verifyPublic({...files,'index.html':Buffer.from(index.replace('>[]</script>','>[{}]</script>'))}))
const test=await mkdtemp(join(tmpdir(),'yhmx-test-'))
try{
  await writeFile(join(test,'private.json'),'[]')
  await assert.rejects(publish(files,test),/private.json/)
  assert.equal(await readFile(join(test,'private.json'),'utf8'),'[]')
}finally{await rm(test,{recursive:true,force:true})}
console.log('PASS',Object.keys(files).length,'published files, nested paths, customization, notices, empty records and private file rejection')
