import { chromium } from 'playwright-core'
export const browser = () =>
  chromium.launch({
    executablePath: process.env.HK_BROWSER || undefined,
    args: [
      '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist',
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--no-sandbox',
    ],
  })
