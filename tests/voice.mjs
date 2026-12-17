import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {start} from '../tools/serve.mjs'
import sharp from 'sharp'

const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',args:['--enable-unsafe-swiftshader']})
const {server,url}=await start(0,true)
const errors=[]
try{
  const page=await browser.newPage({locale:'en-US',reducedMotion:'reduce'})
  page.setDefaultTimeout(12500)
  page.on('pageerror',e=>errors.push(e.message))
  const get=s=>page.locator(s)
  const shot=async name=>{
    if(process.env.SNAPSHOTS)await sharp(await page.screenshot()).resize({width:680}).png().toFile('dist/'+name+'.png')
  }
  await page.goto(url)
  await page.waitForSelector('.launch')
  assert.equal(await get('html').getAttribute('lang'),'ja')
  for(const [width,height] of [[1920,1080],[1440,900],[390,844],[430,932],[1280,720]]){
    await page.setViewportSize({width,height})
    await page.waitForTimeout(320)
    for(const sel of ['.launch','.voice-links a:last-child','[data-link=log]']){
      const box=await get(sel).boundingBox()
      assert.ok(box&&box.x>=0&&box.x+box.width<=width+1&&box.y>=0&&box.y+box.height<=height,sel+' '+width)
    }
  }
  for(const i of [1,2]){
    await get('.stop-names [data-locations="'+i+'"]').click()
    await page.waitForSelector('#home[data-climate="0'+(i+1)+'"]')
    await page.waitForTimeout(1900)
    await shot('stop'+i)
  }
  await get('.launch').click()
  await get('#listen button').click()
  assert.equal(await get('#model-title').textContent(),'3Dio')
  assert.equal(await get('#listen button').getAttribute('aria-pressed'),'true')
  await get('#listen input').press('ArrowRight')
  await get('#listen button').click()
  await get('[data-model="parts"]').click()
  await page.waitForTimeout(800)
  await shot('parts')
  await page.goto(url+'#ideas/dawn')
  await get('#idea-name').getByText('FIRST FLIGHT').waitFor()
  await shot('flight')
  await page.goto(url+'#gallery/coast')
  await page.waitForSelector('.feature-work[href*="wo6ZFCBZC7c"]')
  await page.goto(url+'#gallery/snow')
  await get('.plate.depth-ready').waitFor()
  await get('.shutter:enabled').click()
  await get('[data-save="plain"]:enabled').waitFor()
  await page.keyboard.press('Escape')
  await page.goto(url+'#projects')
  await get('.screen-turn').waitFor()
  await page.goto(url+'#log')
  await get('#souvenir button').click()
  assert.match(await get('#souvenir canvas').getAttribute('aria-label'),/STATIONS   3\/3/)
  const download=page.waitForEvent('download')
  await get('#souvenir a').click()
  const file=await download
  assert.equal(file.suggestedFilename(),'TSUBAME-ticket.png')
  assert.equal((await sharp(await file.path()).metadata()).width,880)
  for(const lang of ['zh','en']){
    await page.goto(url+'?lang='+lang+'#projects/orbit')
    await get('#listen button').waitFor()
    assert.ok((await get('html').getAttribute('lang')).startsWith(lang))
  }
  assert.deepEqual(errors,[])
  console.log('PASS stations, layout, model, sound, history, works, ticket and locales')
}finally{
  await browser.close()
  server.close()
}
