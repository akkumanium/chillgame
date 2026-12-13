import { chromium } from '@playwright/test'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader','--allow-file-access-from-files']})
try {
const page=await browser.newPage({viewport:{width:1280,height:760}})
page.on('pageerror',e=>console.log(e))
page.on('console',e=>console.log(e.text().slice(0,1000)))
await page.goto(pathToFileURL('dist/index.html').href)
await page.waitForTimeout(1600)
await page.screenshot({path:'view.test.jpg',quality:94})
}finally{await browser.close()}
