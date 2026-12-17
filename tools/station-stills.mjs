import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import sharp from 'sharp'
const bundle=await build({stdin:{resolveDir:process.cwd(),contents:`
import {createDiorama} from './src/architecture/diorama.js'
import {still,sliceStill,spread} from './src/architecture/camera.js'
const canvas=document.createElement('canvas')
let finish
const stage=createDiorama(canvas,msg=>{if(msg.frame)finish(canvas.toDataURL('image/webp',.96).split(',')[1])})
window.plate=(id,cut,trace)=>new Promise(resolve=>{
  finish=resolve
  const view=cut?sliceStill:still
  stage.resize(view.width,view.lines,1,{...view,cut,proof:true,split:spread,height:cut?0:still.height})
  stage.setState({reduced:true,trace})
  stage.show(id,1,true)
  stage.activate(true)
})
`},bundle:true,write:false})
const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',args:['--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage()
  page.on('pageerror',error=>console.error(error))
  await page.addScriptTag({content:bundle.outputFiles[0].text})
  for(const id of [2,0,1]){
    for(const [i,plate] of ['site','ink','slice','scan'].entries()){
      const data=await page.evaluate(args=>window.plate(...args),[id,i>=2,i%2===1])
      const frame=sharp(Buffer.from(data,'base64'))
      const stats=await frame.stats()
      if(!stats.channels[3]?.max)throw Error('No terrain')
      await frame.webp({quality:90}).toFile('media/models/'+plate+'-0'+(id+1)+'.webp')
      console.log('Rendered',plate,id+1)
    }
  }
}finally{await browser.close()}
