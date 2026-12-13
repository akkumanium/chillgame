import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({viewport:{width:960,height:560}})
  let errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
  // Run the gameplay loop at controlled intervals, rasterizing only the inspected frames.
  await page.addInitScript(()=>{
    let tick,now,drop=false
    window.requestAnimationFrame=cb=>{tick=cb;window.gameFrameReady=true}
    for(const name of ['drawArrays','drawElements','clear','blitFramebuffer']){
      const original=WebGL2RenderingContext.prototype[name]
      WebGL2RenderingContext.prototype[name]=function(...args){
        if(!drop)return original.apply(this,args)
      }
    }
    window.step=(frames=1,visible=true)=>{
      now??=performance.now()
      for(let j=0;j<frames;j++){
        drop=!visible||j<frames-1
        tick(now+=101)
      }
      drop=false
    }
  })
  await page.goto(pathToFileURL('dist/index.html').href)
  await page.waitForFunction(()=>window.gameFrameReady,null,{polling:50})
  const step=(count=1,visible=true)=>page.evaluate(([n,v])=>window.step(n,v),[count,visible])
  const walk=async(key,n)=>{
    await page.keyboard.down(key)
    await step(n,false)
    await page.keyboard.up(key)
  }
  const shot=async name=>{
    await page.screenshot({path:name+'.test.jpg',quality:91})
    console.log(name,await page.evaluate(()=>document.querySelector('#interact').hidden?'':document.querySelector('#interact span').textContent))
  }
  const look=async(dx,dy=0)=>page.evaluate(([movementX,movementY])=>{
    document.querySelector('#game').dispatchEvent(new MouseEvent('mousemove',{bubbles:true,movementX,movementY}))
  },[dx,dy])
  const start=async()=>{
    await page.evaluate(()=>document.querySelector('#home').click())
    await page.waitForFunction(()=>!document.pointerLockElement,null,{polling:40})
    await page.mouse.click(480,290)
    await page.waitForFunction(()=>document.querySelector('#lookHint').textContent.includes('Esc'),null,{polling:40,timeout:3000})
    console.log('pointer captured',await page.evaluate(()=>!!document.pointerLockElement))
    await look(-79)
  }

  await step(2)
  await page.keyboard.press('r')
  await step(29)
  await shot('overcast')
  await page.keyboard.press('r')
  await step(29)
  await shot('rain')
  await start()
  await walk('w',25)
  await step()
  assert.equal(await page.locator('#interact span').textContent(),'Pet Miso')
  await page.keyboard.press('e')
  await step(12)
  await shot('walkingPet')
  for(const [name,dir,n] of [['kitchen','w',29],['reading','w',1],['north','w',55],['south','s',29]]){
    await start()
    await walk(dir,n)
    await walk('a',10)
    await look(-374)
    await step(3)
    const prompt=()=>page.locator('#interact span').textContent()
    assert.equal(await prompt(),'Open door')
    await walk('w',10)
    assert.equal(await page.locator('#game').getAttribute('data-room'),'')
    await page.keyboard.press('e')
    await step(6)
    if(name==='south')await shot('beachKitchenEntrance')
    await walk('w',16)
    if(name==='south'){
      await step(3)
      await shot('beachKitchenBack')
    }
    await look(748)
    await step(8)
    await shot(name)
    assert(await page.locator('#game').getAttribute('data-room'))
    if(name==='kitchen'){
      await page.keyboard.press('r')
      await step(30)
      await shot('dayroom')
      await walk('d',3)
      await walk('w',1)
      await step(2)
      assert.equal(await page.locator('#interact span').textContent(),'Sit by the window')
      await page.keyboard.press('e')
      await step(13)
      await shot('window')
      await page.keyboard.press('e')
      await look(114)
      await walk('a',3)
      await step(8)
      await look(748)
      await step()
      await shot('kitchenBack')
      await look(-748)
      await page.keyboard.press('r');await page.keyboard.press('r');await step(24,false)
    }
    for(let j=0;j<20&&await prompt()!=='Close door';j++)await walk('w',1)
    assert.equal(await prompt(),'Close door')
    await page.keyboard.press('e')
    await step(6)
    await shot('closed'+name)
    assert.equal(await prompt(),'Open door')
    await walk('w',10)
    assert(await page.locator('#game').getAttribute('data-room'))
    await page.keyboard.press('e')
    await step(6)
    await walk('w',5)
    assert.equal(await page.locator('#game').getAttribute('data-room'),'')
  }
  await start()
  await walk('w',81)
  await walk('d',124)
  await walk('w',112)
  await step(4)
  await shot('keeperDoor')
  assert.equal(await page.locator('#interact span').textContent(),'Open door')
  await page.keyboard.press('e')
  await step(6)
  await look(112)
  await walk('d',3)
  await walk('w',11)
  await look(748)
  await step(8)
  await shot('keeper')
  assert(await page.locator('#game').getAttribute('data-room'))
  for(const [dir,num,steps] of [['a',31,149],['a',58,149],['d',27,177],['d',54,179]]){
    await start()
    await walk('s',145)
    await walk(dir,num===27?31:num)
    if(steps>145)await walk('s',steps-145)
    await step(3)
    if(num===27)await walk('a',4)
    await step(2)
    await look(748)
    await step(3)
    await shot('islandDoor'+num)
    assert.equal(await page.locator('#interact span').textContent(),'Open door')
    await page.keyboard.press('e')
    await step(6)
    await walk('w',19)
    await look(-748)
    await step(9)
    await shot('island'+num)
    assert(await page.locator('#game').getAttribute('data-room'))
  }
  // Also walk through the opening in both directions without using E.
  await start()
  await walk('w',29)
  await walk('a',18)
  assert.equal(await page.locator('#game').getAttribute('data-room'),'Seaside kitchen')
  await walk('d',18)
  assert.equal(await page.locator('#game').getAttribute('data-room'),'')
  await page.reload()
  assert.equal(await page.locator('#weather').inputValue(),'rain')
  assert.deepEqual(errors,[])
  console.log('Weather, all nine interiors, walking through the door and petting a moving cat passed')
}finally{await browser.close()}
