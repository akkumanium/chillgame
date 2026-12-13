import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({viewport:{width:1080,height:680}})
  page.on('pageerror',err=>{console.error(err.message)})
  page.on('console',m=>{if(m.type()==='warning'||m.type()==='error')console.log(m.text().slice(0,200))})
  await page.addInitScript(()=>{
    // Keep the game scene still while the browser decodes the real audio.
    window.requestAnimationFrame=()=>0
    const connect=AudioNode.prototype.connect
    AudioNode.prototype.connect=function(dest,...args){
      if(dest===this.context.destination){
        const probe=this.context.createAnalyser()
        connect.call(this,probe)
        window.mixPeak=()=>{
          const samples=new Float32Array(probe.fftSize)
          probe.getFloatTimeDomainData(samples)
          return Math.max(...samples.map(Math.abs))
        }
      }
      return connect.call(this,dest,...args)
    }
    const create=AudioContext.prototype.createMediaElementSource
    AudioContext.prototype.createMediaElementSource=function(element){
      const media=create.call(this,element)
      const probe=this.createAnalyser()
      media.connect(probe)
      window.peak=()=>{
        const samples=new Float32Array(probe.fftSize)
        probe.getFloatTimeDomainData(samples)
        return Math.max(...samples)
      }
      return media
    }
  })
  await page.goto(pathToFileURL('dist/index.html').href)
  const click=id=>page.evaluate(id=>document.getElementById(id).click(),id)
  const playback=async(title,duration)=>{
    await page.waitForFunction(title=>{
      const audio=document.querySelector('audio')
      return document.querySelector('#track').textContent===title&&audio.currentTime>.1&&!audio.paused
    },title,{polling:70,timeout:9000})
    const length=await page.evaluate(()=>document.querySelector('audio').duration)
    assert(Math.abs(length-duration)<1)
    await page.evaluate(()=>document.querySelector('audio').currentTime=14)
    await page.waitForFunction(()=>window.peak()>.003,null,{polling:120,timeout:5000})
    console.log(title,length,'seconds, non-silent audio')
  }
  await page.mouse.click(48,625)
  await playback('フィジーSunburst',301)
  await click('play')
  assert(await page.evaluate(()=>document.querySelector('audio').paused))
  await click('play')
  await click('next')
  await playback('LEASE',103.5)
  await page.evaluate(()=>{const a=document.querySelector('audio');a.currentTime=a.duration-.27})
  await playback('With memories',195.4)
  await page.evaluate(()=>{const a=document.querySelector('audio');a.currentTime=a.duration-.27})
  await playback('フィジーSunburst',301)
  await click('settings')
  const adjust=values=>page.evaluate(values=>{
    for(const [id,val] of Object.entries(values)){
      const el=document.getElementById(id)
      el.value=val
      el.dispatchEvent(new Event('input'))
    }
  },values)
  const checkMix=async audible=>{
    // Allow the Web Audio gain ramps and analyser buffer to settle.
    await page.waitForTimeout(650)
    const peak=await page.evaluate(()=>window.mixPeak())
    assert(audible?peak>.0001:peak<.00001,`Unexpected mix peak ${peak}`)
  }
  await adjust({general:0,music:0})
  await checkMix(false)
  await adjust({general:100})
  await checkMix(true)
  await adjust({general:0,music:57})
  await checkMix(true)
  await click('play')
  await checkMix(false)
  await click('play')
  console.log('Independent general sounds and music passed')
  const levels={general:67,music:25,master:41,waves:0,rain:33}
  await page.evaluate(()=>document.querySelector('.extraVolume summary').click())
  await adjust(levels)
  await page.screenshot({path:'volume.test.jpg',quality:92})
  await page.keyboard.press('Minus')
  assert.equal(await page.locator('#master').inputValue(),'36')
  await page.keyboard.press('Equal')
  await page.keyboard.press('m')
  assert(await page.evaluate(()=>document.querySelector('audio').paused))
  await page.reload()
  for(const [id,val] of Object.entries(levels)){
    assert.equal(await page.locator('#'+id).inputValue(),String(val))
  }
  console.log('Pause, mute, volume shortcuts and saved levels passed')
}finally{await browser.close()}
