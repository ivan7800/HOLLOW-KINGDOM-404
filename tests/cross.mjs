import { firefox, webkit } from 'playwright-core'
import { serve } from '../tools/serve.mjs'
import { once } from 'node:events'
import { writeFileSync } from 'node:fs'
let server = serve(0)
if (!server.listening) await once(server, 'listening')
let report = []
for (const browser of [firefox, webkit]) {
  let item = { name: browser.name(), webgl: false, menu: false, play: false, errors: [] }
  report.push(item)
  let b
  try {
    b = await browser.launch({
      headless: !process.env.DISPLAY,
      timeout: 18000,
      ...(browser === firefox
        ? {
            firefoxUserPrefs: {
              'webgl.force-enabled': true,
              'webgl.disabled': false,
              'gfx.webrender.software': true,
            },
          }
        : {}),
    })
    item.version = b.version()
    let p = await b.newPage({ viewport: { width: 1024, height: 576 } })
    p.setDefaultTimeout(12000)
    p.on('pageerror', (e) => item.errors.push(e.message))
    await p.goto('http://127.0.0.1:' + server.address().port + '/HOLLOW-KINGDOM-404/')
    item.webgl = await p.evaluate(() => !!document.createElement('canvas').getContext('webgl2'))
    await p.waitForSelector('nav')
    item.menu = true
    if (item.webgl) {
      await p.getByText('Nueva partida', { exact: true }).click()
      await p.waitForFunction(
        () =>
          !document.querySelector('#hud').hidden &&
          document.querySelector('#numbers').textContent.length,
      )
      await p.keyboard.down('w')
      await p.waitForTimeout(800)
      await p.keyboard.up('w')
      await p.screenshot({ path: 'qa/screens/' + item.name + '.jpg', quality: 88, timeout: 16000 })
      await p.keyboard.press('KeyI')
      await p.waitForSelector('.panel')
      item.play = true
    }
  } catch (e) {
    item.errors.push(e.message.split('\n')[0])
    console.error(e.message.slice(0, 430))
  } finally {
    await b?.close()
    console.log(item)
  }
}
server.close()
writeFileSync('qa/compat.json', JSON.stringify(report, null, 2))
if (report.some((x) => !x.play || x.errors.length)) process.exitCode = 1
