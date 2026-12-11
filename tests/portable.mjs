import { browser } from './launch.mjs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
let b = await browser(),
  page = await b.newPage({ viewport: { width: 1280, height: 800 } })
let errors = [],
  calls = [],
  verified = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('request', (r) => {
  if (!r.isNavigationRequest() && !r.url().startsWith('data:')) calls.push(r.url().slice(0, 100))
})
page.setDefaultTimeout(25000)
const click = (l) => page.getByText(l, { exact: true }).first().click()
const key = (k) => page.keyboard.press(k)
const playing = async () => {
  await page.waitForFunction(
    () =>
      document.querySelector('#numbers')?.textContent.includes('HP') ||
      document.querySelector('#numbers')?.textContent.includes('MP'),
  )
  await page.waitForSelector('#hud', { state: 'visible' })
}
try {
  await page.context().setOffline(true)
  await page.goto(pathToFileURL(resolve('release/HOLLOW-KINGDOM-404-v0.9.0.html')).href)
  await page.evaluate(() => document.fonts.ready)
  await click('Nueva partida')
  await playing()
  verified.push('boot offline')
  await key('KeyJ')
  await click('Los ausentes · Vestigios')
  await click('La puerta de atrás')
  await page.waitForSelector('.panel')
  verified.push('memories')
  for (let i = 0; i < 3; i++) await key('Escape')
  await playing()
  await key('KeyP')
  await click('Guardar partida')
  await page.getByText('Ranura 1', { exact: false }).first().click()
  await playing()
  await key('KeyP')
  await click('Cargar partida')
  let [file] = await Promise.all([page.waitForEvent('download'), click('Exportar JSON')])
  let tmp = await file.path()
  assert(tmp)
  await page.locator('#file').setInputFiles(tmp)
  await click('Confirmar')
  await playing()
  verified.push('slot 1, export, import')
  await key('KeyP')
  await click('Guardar y salir')
  await click('Continuar')
  await playing()
  verified.push('Continue')
  await key('KeyI')
  await page.getByRole('button',{name:/Tejo de Iri/}).click()
  await click('Equipar')
  await playing()
  await key('KeyV')
  await page.waitForFunction(() => document.getElementById('quick').textContent.includes('Sutura'))
  verified.push('bow and spell change')
  await page.waitForTimeout(480)
  await key('KeyP')
  await click('Guardar partida')
  const [again] = await Promise.all([page.waitForEvent('download'), click('Exportar JSON')])
  const exported = JSON.parse((await import('node:fs')).readFileSync(await again.path(), 'utf8'))
  const verify = JSON.parse(exported.data)
  console.log('Camera after recapture', verify.yaw, verify.pitch)
  assert(Math.abs(verify.pitch) < 0.25 && Math.abs(verify.yaw) < 0.25)
  verified.push('stable camera through mouse recapture')
  await key('Escape')
  await key('Escape')
  await playing()
  await page.waitForTimeout(900)
  await page.screenshot({ path: 'qa/screens/06-portable.jpg', quality: 91 })
  assert.deepEqual(errors, [])
  assert.deepEqual(calls, [])
  console.log('Portable OK', verified)
} finally {
  writeFileSync('qa/portable.json', JSON.stringify({ errors, calls, verified }, null, 2))
  await b.close()
}
