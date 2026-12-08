import puppeteer from 'puppeteer-core'
import { spawn } from 'child_process'
const url = process.argv[2] || 'http://localhost:4173/'
const tag = process.argv[3] || 'local'
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const sets = [
  { name: 'desk', w: 1440, h: 900, dpr: 1, mobile: false },
  { name: 'mob', w: 390, h: 844, dpr: 2, mobile: true },
]
const stops = [0, 1, 2, 2.6, 3.5, 4.2, 5.3, 6.4, 7.6]
for (const s of sets) {
  const page = await browser.newPage()
  await page.setViewport({ width: s.w, height: s.h, deviceScaleFactor: s.dpr, isMobile: s.mobile, hasTouch: s.mobile })
  page.on('console', (m) => { if (m.type() === 'error') console.log('console error:', m.text()) })
  page.on('pageerror', (e) => console.log('pageerror', e.message))
  await page.goto(url, { waitUntil: 'networkidle0' })
  if (process.env.DIS) { await page.evaluate(() => { const b=[...document.querySelectorAll('button')].find(x=>/entendi/i.test(x.textContent)); b && b.click() }); await new Promise(r=>setTimeout(r,600)) }
  await new Promise((r) => setTimeout(r, 2500))
  for (const t of stops) {
    await page.evaluate((t) => window.scrollTo(0, Math.round(t * window.innerHeight)), t)
    await new Promise((r) => setTimeout(r, 1800))
    await page.screenshot({ path: `/downloads/allan-${tag}-${s.name}-${String(t).replace('.', '_')}.png` })
  }
  const dims = await page.evaluate(() => ({ h: document.documentElement.scrollHeight, w: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }))
  console.log(s.name, JSON.stringify(dims))
  await page.close()
}
await browser.close()
