import puppeteer from 'puppeteer-core'
const url=process.argv[2]
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const sizes=[[390,844],[360,640],[412,915]]
const stops=(process.argv[3]||'0,4.2,5.3,6.2').split(',').map(Number)
for (const [w,h] of sizes){
  const page=await browser.newPage(); await page.setViewport({width:w,height:h,deviceScaleFactor:1.5,isMobile:true,hasTouch:true})
  await page.goto(url,{waitUntil:'networkidle0'})
  await page.evaluate(()=>{[...document.querySelectorAll('button')].find(x=>/entendi/i.test(x.textContent))?.click()})
  await new Promise(r=>setTimeout(r,2500))
  for(const t of stops){await page.evaluate(t=>window.scrollTo(0,Math.round(t*innerHeight)),t);await new Promise(r=>setTimeout(r,1800));await page.screenshot({path:`/downloads/mm-${w}-${String(t).replace('.','_')}.png`})}
  console.log(w, await page.evaluate(()=>document.documentElement.scrollWidth+'/'+innerWidth))
}
await browser.close()
