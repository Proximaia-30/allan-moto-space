import puppeteer from 'puppeteer-core'
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader'],headless:'new'})
const p=await b.newPage(); await p.setViewport({width:1440,height:900})
await p.goto('http://localhost:4173/',{waitUntil:'networkidle0'})
await p.evaluate(()=>{[...document.querySelectorAll('button')].find(x=>/entendi/i.test(x.textContent))?.click()})
await new Promise(r=>setTimeout(r,2500))
for (const t of [0,7.6]){await p.evaluate(t=>window.scrollTo(0,Math.round(t*innerHeight)),t);await new Promise(r=>setTimeout(r,3000));await p.screenshot({path:`/downloads/one-${t}.png`})}
console.log(await p.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--bg')+' '+getComputedStyle(document.body).backgroundColor))
await b.close()
