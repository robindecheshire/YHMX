// Rebuild the visitor thumbnails and six-view sheets with the actual exhibits.
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import sharp from 'sharp'

const bundle=await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three'
import {monitor,reelDeck,stereo} from './src/archive-models.js'
const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
renderer.setSize(768,768)
const scene=new T.Scene(),cam=new T.OrthographicCamera(-2.72,2.72,2.72,-2.72,.1,50)
cam.position.z=10
scene.add(new T.HemisphereLight(0xffffff,0xaabbcc,2.2))
const key=new T.DirectionalLight(0xfff6e8,2.4)
key.position.set(3,6,5);scene.add(key)
let model
window.renderModel=(id,view)=>{
  if(view===0){
    if(model)scene.remove(model)
    model=[monitor,reelDeck,stereo][id]()
    scene.add(model)
  }
  const half=Math.PI/2
  const [x,y]=[[.32,-.55],[0,0],[0,-half],[0,Math.PI],[0,half],[half,0],[-half,0]][view]
  model.rotation.set(x,y,0)
  renderer.render(scene,cam)
  return renderer.domElement.toDataURL().split(',')[1]
}
`},bundle:true,write:false})
const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',args:['--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage()
  await page.addScriptTag({content:bundle.outputFiles[0].text})
  for(const [id,name] of ['node','rover','orbit'].entries()){
    const parts=[]
    for(let v=0;v<7;v++){
      const data=Buffer.from(await page.evaluate(([i,n])=>window.renderModel(i,n),[id,v]),'base64')
      if(!v){
        await sharp(data).webp({quality:94}).toFile('media/models/'+name+'.webp')
        continue
      }
      const size=384
      const pixels=await sharp(data).resize(size,size).ensureAlpha().raw().toBuffer()
      const edge=Buffer.alloc(pixels.length)
      for(let j=size+1;j<size*size-size-1;j++){
        const value=i=>pixels[i*4]*pixels[i*4+3]/255
        const diff=Math.abs(value(j-1)-value(j+1))+Math.abs(value(j-size)-value(j+size))
        edge.set([30,37,41,Math.min(255,diff*4)],j*4)
      }
      parts.push({input:edge,raw:{width:size,height:size,channels:4},left:(v-1)%3*size,top:Math.floor((v-1)/3)*size})
    }
    await sharp({create:{width:1152,height:768,channels:4,background:'#0000'}}).composite(parts).webp({lossless:true}).toFile('media/models/proof-0'+(id+3)+'.webp')
  }
}finally{await browser.close()}
