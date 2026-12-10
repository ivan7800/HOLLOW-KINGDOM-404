import { regions } from '../data/regions.js'
import { readdirSync, writeFileSync } from 'node:fs'
const labels = {
  '00-menu': 'Menú principal · ilustración de portada',
  '01-umbral': 'Inicio de la partida',
  '02-inventario': 'Equipo y provisiones',
  '03-mapa': 'Mapa y orientación',
  '04-custodio': 'Encuentro con un custodio',
  '05-muerte': 'Pantalla de muerte',
  '06-portable': 'Portátil sin conexión · arco y Sutura',
  '07-desenlace': 'Epílogo · contiene la resolución de un final',
  webkit: 'Prueba de arranque · WebKit',
}
let files = readdirSync('qa/screens')
  .filter((f) => f.endsWith('.jpg'))
  .sort()
const figure = (file) => {
  let id = file.slice(0, -4)
  let label = id.startsWith('region-')
    ? regions[Number(id.slice(-2)) - 1][0].split('|')[0]
    : labels[id] || id
  return `<figure><a href="screens/${file}"><img src="screens/${file}" alt="${label}" loading="lazy"></a><figcaption>${label}</figcaption></figure>`
}
writeFileSync(
  'qa/index.html',
  `<!doctype html><html lang="es"><meta charset="utf-8"><title>Hollow Kingdom-404 · Galería</title><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{background:#091113;color:#e6d8bd;margin:5vw auto;padding:0 4vw;max-width:1360px;font:18px/1.5 Georgia,serif}header{border-bottom:1px solid #94704b}small{font:12px system-ui;letter-spacing:.2em;color:#dec18d}h1,h2{font-weight:normal;line-height:1.15}h1{font-size:clamp(36px,5vw,72px);margin:.3em 0}p{max-width:760px;color:#bed0ca}section{display:grid;gap:1.8rem;grid-template-columns:repeat(auto-fit,minmax(min(450px,100%),1fr));margin-bottom:4rem}figure{margin:0}img{width:100%;display:block;outline:1px solid #877054}a:hover img{outline:2px solid #f4d594}figcaption{margin:.7em 0}summary{cursor:pointer;margin:1em 0}</style><header><small>VAELTHAR &nbsp; / &nbsp; 0.9.0</small><h1>Hollow Kingdom-404</h1><p>Capturas de navegador. Pulsa para ver a tamaño original. En las vistas regionales se ha situado la cámara mediante la compilación de pruebas. El arte del menú es una ilustración.</p></header><h2>Las doce regiones</h2><section>${files
    .filter((f) => f.startsWith('region'))
    .map(figure)
    .join('')}</section><h2>Interfaz y pruebas</h2><section>${files
    .filter((f) => !f.startsWith('region') && !f.startsWith('07-'))
    .map(figure)
    .join('')}</section><details><summary>Mostrar el epílogo de prueba</summary>${files
    .filter((f) => f.startsWith('07-'))
    .map(figure)
    .join('')}</details></html>`,
)
