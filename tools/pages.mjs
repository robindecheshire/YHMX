import {mkdir,readFile,writeFile,readdir,lstat} from 'node:fs/promises'
import {dirname,resolve,sep} from 'node:path'
import {createHash} from 'node:crypto'

// Fingerprint each resource independently. A cached copy of an earlier app
// cannot take over new HTML, and unchanged scenes remain reusable.
// Only Pages has subresources; standalone exports keep embedded URLs.
export function versionPage(html,files){
  const revisions={}
  for(const path of Object.keys(files).sort()){
    if(!/^(?:src|dist|media)\/[\w/-]+\.(?:js|css|svg|webp)$/.test(path))continue
    revisions['./'+path]=createHash('sha256').update(files[path]).digest('hex').slice(0,16)
  }
  const manifest=Object.fromEntries(Object.entries(revisions).filter(([path])=>
    path.startsWith('./media/')||path==='./dist/studio.js'||path==='./dist/reflections.js'))
  return html.replace(/(?:src|href)="(\.\/[^"]+)"/g,(attr,path)=>
    revisions[path]?attr.slice(0,-1)+'?v='+revisions[path]+'"':attr)
    .replace('<script defer src=', '<script type="application/json" id="asset-revisions">'+JSON.stringify(manifest)+'</script>\n  <script defer src=')
}

// A share crawler does not run the browser-language chooser. Use the English
// public profile in the initial title and metadata without changing the editable source.
export function englishMetadata(html,siteName,description){
  const escape=value=>value.replace(/[&<>"\x27]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","\x27":"&#39;"}[c]))
  const title=escape(siteName+" \u00b7 Yuzuki Tsubame · Voice Journey"),summary=escape(description)
  return html.replace(/<title>[^<]*<\/title>/,()=>"<title>"+title+"</title>")
    .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*(">)/g,(_,start,end)=>start+summary+end)
    .replace(/(<meta property="og:title" content=")[^"]*(">)/,(_,start,end)=>start+title+end)
    .replace(/(<meta property="og:type" content="website">)/,'$1\n  <meta property="og:locale" content="en_US">')
}

// Start with the visitor file set in memory. The developer directory and the
// local journal export are never upload sources.
export function verifyPublic(files){
  for(const name of ['index.html','dist/app.js','LICENSE','NOTICE.txt','LICENSES/CC-BY-NC-4.0.txt'])
    if(!Object.hasOwn(files,name))throw Error('缺少发布文件 '+name)
  const index=files['index.html'].toString('utf8')
  if(!index.includes('<script id="public-records" type="application/json">[]</script>'))throw Error('随记清单必须为空')
  for(const [key,data] of Object.entries(files)){
    if(!/^(?:LICENSE|NOTICE\.txt|LICENSES\/CC-BY-NC-4\.0\.txt|index\.html|src\/[\w-]+\.css|dist\/(?:app\.js|studio\.js|reflections\.js|paper\.css|(?:fflate|three)-LICENSE\.txt)|media\/(?:fonts|models|icons|visual)\/[\w-]+\.(?:webp|woff2|txt|svg))$/.test(key))throw Error('不在访客清单内 '+key)
    if(/\.(js|html)$/.test(key)&&/indexedDB|yh-mx-field-journal|window\.fieldReader=|id="note-text"|id="edition"|YHMX-LOCAL-NOTES/.test(data.toString('utf8')))
      throw Error('公开版包含本机模块 '+key)
  }
}
export async function publish(files,target){
  verifyPublic(files)
  const root=resolve(target)
  await mkdir(root,{recursive:true})
  // No recursive cleanup. Refuse stale content so a later deployment cannot
  // accidentally inherit a previous build or a private export.
  const inspect=async(folder,prefix='')=>{
    const info=await lstat(folder)
    if(info.isSymbolicLink()||!info.isDirectory())throw Error('异常发布目录 '+prefix)
    for(const file of await readdir(folder,{withFileTypes:true})){
      const name=prefix+file.name
      if(file.isDirectory()&&Object.keys(files).some(path=>path.startsWith(name+'/')))await inspect(resolve(folder,file.name),name+'/')
      else if(!file.isFile()||!Object.hasOwn(files,name)||(await lstat(resolve(folder,file.name))).nlink>1)throw Error('请移走公开目录内多余的文件 '+name)
    }
  }
  await inspect(root)
  for(const [key,data] of Object.entries(files)){
    const full=resolve(root,key)
    if(!full.startsWith(root+sep))throw Error('非法发布路径')
    await mkdir(dirname(full),{recursive:true})
    await writeFile(full,data)
    if(!(await readFile(full)).equals(data))throw Error('发布文件不一致 '+key)
  }
  console.log('访客网站已写入 '+target+'，共 '+Object.keys(files).length+' 个文件')
}
