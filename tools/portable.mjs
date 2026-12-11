import { readFileSync as read, writeFileSync, mkdirSync } from 'node:fs'
const css = read('dist/style.css', 'utf8').replace(/url\(([^)]+)\)/g, (_, file) => {
  const mime = file.endsWith('woff2')
    ? 'font/woff2'
    : file.endsWith('svg')
      ? 'image/svg+xml'
      : 'image/png'
  return 'url(data:' + mime + ';base64,' + read('dist/' + file).toString('base64') + ')'
})
let html = read('dist/index.html', 'utf8')
  .replace(/<link [^>]*>/g, '')
  .replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data: blob:; font-src data:; media-src data: blob:; object-src \'none\'; base-uri \'none\'; form-action \'none\'">')
  .replace('</head>', () => '<style>' + css + '</style></head>')
let script = read('dist/hollow.js', 'utf8').replaceAll('</script', '<\\/script')
html = html.replace(
  '<script defer src="./hollow.js"></script>',
  () => '<script>window.__HK_PORTABLE__=true;' + script + '</script>',
)
const licenses = [
  'THREE-LICENSE.txt',
  'fonts/cinzel-LICENSE.txt',
  'fonts/eb-garamond-LICENSE.txt',
  'fonts/inter-LICENSE.txt',
]
  .map((f) => read('dist/' + f, 'utf8'))
  .join('\n')
html = html.replace(
  '</body>',
  () =>
    '<pre hidden id="third-party-licenses">' +
    licenses.replaceAll('&', '&amp;').replaceAll('<', '&lt;') +
    '</pre></body>',
)
mkdirSync('release', { recursive: true })
writeFileSync('release/HOLLOW-KINGDOM-404-v0.9.0.html', html)
