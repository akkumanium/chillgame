import { chromium } from '@playwright/test'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'

const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({viewport:{width:1200,height:720}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  // Advance one frame after each change to inspect exactly what gets saved.
  await page.addInitScript(()=>{window.requestAnimationFrame=fn=>{window.frame=fn}})
  const ready=()=>page.waitForFunction(()=>!!window.frame,null,{polling:50})
  const render=()=>page.evaluate(()=>window.frame(performance.now()))
  const click=id=>page.evaluate(id=>document.getElementById(id).click(),id)
  const check=async(mode,size)=>{
    await render()
    assert.equal(await page.locator('#pixels').inputValue(),mode)
    const mismatch=await page.evaluate(size=>{
      const src=document.querySelector('#game')
      const canvas=document.createElement('canvas')
      canvas.width=src.width;canvas.height=src.height
      const ctx=canvas.getContext('2d')
      ctx.drawImage(src,0,0)
      const w=src.width,h=src.height
      const data=new Uint32Array(ctx.getImageData(0,0,w,h).data.buffer)
      if(new Set(data).size<500)throw Error('Empty game frame')
      let n=0
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        let base=(y+(h-y-1)%size)*w+x-x%size
        if(data[y*w+x]!==data[base])n++
      }
      return n
    },size)
    assert.equal(mismatch,0)
    console.log(mode,size,'verified')
  }
  await page.goto(pathToFileURL('dist/index.html').href)
  await ready()
  await check('off',1)
  await page.keyboard.press('f')
  await check('classic',3)
  await page.screenshot({path:'classic.test.jpg',quality:96})
  await click('settings')
  for(const [mode,size] of [['fine',2],['chunky',5]]){
    await page.selectOption('#pixels',mode,{force:true})
    await check(mode,size)
  }
  await page.screenshot({path:'settings.test.jpg',quality:95})
  await click('close')
  await page.keyboard.press('f')
  await check('off',1)
  await page.keyboard.press('f')
  await check('chunky',5)
  await page.reload()
  await ready()
  await check('chunky',5)
  await click('photo')
  const download=page.waitForEvent('download')
  await click('capture')
  assert((await download).suggestedFilename().endsWith('.png'))
  assert.deepEqual(errors,[])
  console.log('Reload and PNG capture passed')
}finally{await browser.close()}
