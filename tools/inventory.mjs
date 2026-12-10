import { items, slots, attributes, elements } from '../data/items.js'
import { regions } from '../data/regions.js'
import { foes, bosses } from '../data/foes.js'
import { people, endings } from '../data/people.js'
import { merchandise } from '../src/economy.js'
import { world } from '../src/world.js'
import { bi } from '../src/math.js'
import { writeFileSync } from 'node:fs'
const es = (t) => bi(t, false)
const english = (t) => bi(t, true)
const groups = regions.map((_, i) => world(i))
let md =
  '# Inventario de producción · 0.9.0\n\nExportación de las tablas utilizadas por el cliente. Los números de región comienzan en 1. Las tablas revelan los jefes y encargos.\n\n'
function table(headers, rows) {
  md += '| ' + headers.join(' | ') + ' |\n|' + headers.map(() => '---').join('|') + '|\n'
  for (let row of rows) md += '| ' + row.join(' | ') + ' |\n'
  md += '\n'
}
table(
  ['Región', 'Celdas', 'Secuencia', 'Vestigios', 'Espejo hacia'],
  groups.map((w, i) => [
    es(w.name),
    w.tiles.size,
    w.solution,
    w.objects.filter((o) => o.kind === 'cache').length,
    es(groups[(i + 6) % 12].name),
  ]),
)
for (let i = 0; i < 6; i++) {
  md += '## ' + es(slots[i]) + '\n\n'
  let list = Object.values(items)
    .filter((it) => it.slot === i)
    .map((it) => {
      let detail = [
        () =>
          es(elements[it.el]) +
          ' · ' +
          it.dmg +
          ' daño · ' +
          it.range.toFixed(2) +
          ' m · ' +
          it.speed +
          ' s · ' +
          it.cost +
          ' SP',
        () => Math.round(it.block * 100) + ' % · ' + it.parry + ' s',
        () => it.armor + ' defensa · ' + es(elements[it.res]),
        () => es(attributes[it.attr]) + ' +' + it.bonus,
        () => es(elements[it.el]) + ' · ' + it.power + ' potencia · ' + it.mp + ' MP',
        () => it.effect + ' · ' + it.power,
      ][i]()
      return [
        it.id,
        es(it.name),
        english(it.name),
        detail,
        it.price,
        groups
          .map((w) => (merchandise(w.id).includes(it.id) ? w.id + 1 : null))
          .filter(Boolean)
          .join(', '),
      ]
    })
  table(['ID', 'Nombre', 'English', 'Valores base', 'Precio', 'Mercado'], list)
}
for (let set of [foes, bosses]) {
  md += set === foes ? '## Especies\n\n' : '## Custodios y criptas\n\n'
  table(
    ['Nombre', 'Conducta', 'Ataque', 'Fase 2', 'Anticipación', 'Aparición por región'],
    set.map((v, i) => [
      es(v[0]),
      v[2],
      v[3],
      v[7] || '—',
      v[6] + ' s',
      groups
        .filter((w) => w.spawns.some((e) => e.n === i && !!e.boss === (set === bosses)))
        .map((w) => w.id + 1)
        .join(', '),
    ]),
  )
}
md += '## Encargos\n\n'
table(
  ['Personaje', 'Misión', 'Petición'],
  people.map((v) => [es(v[0]), es(v[2]), es(v[1])]),
)
md += '## Desenlaces\n\n' + endings.map((v) => '- ' + es(v[0])).join('\n') + '\n'
writeFileSync('docs/INVENTARIO.md', md)
