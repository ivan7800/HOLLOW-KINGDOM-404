import { start } from './ui.js'
start()
if (!window.__HK_PORTABLE__ && location.protocol !== 'file:' && 'serviceWorker' in navigator && !__QA__)
  navigator.serviceWorker.register('./sw.js').catch(console.warn)
