export const attributes = [
  'Vitalidad|Vitality',
  'Resistencia|Endurance',
  'Fuerza|Strength',
  'Destreza|Dexterity',
  'Inteligencia|Intelligence',
  'Voluntad|Will',
  'Percepción|Perception',
]
export const slots = [
  'Arma|Weapon',
  'Escudo|Shield',
  'Vestidura|Garb',
  'Talismán|Charm',
  'Conjuro|Spell',
  'Provisión|Supply',
]
export const elements = ['Hierro|Iron', 'Fuego|Flame', 'Hielo|Frost', 'Eco|Echo', 'Tósigo|Venom']
export const items = {}
export function item(id, slot, name, lore, stats, price = 10) {
  items[id] = { id, slot, name, lore, ...stats, price }
}
item(
  'w0',
  0,
  'Vigilia|Vigil',
  'El filo lleva una cuenta de las noches sin dormir.|Its blade counts the sleepless nights.',
  { dmg: 22, range: 3, speed: 0.62, cost: 15, el: 0, style: 0 },
)
item(
  'w1',
  0,
  'El tañedor|Bell ringer',
  'Cada campana de la frontera tenía un dueño.|Each boundary bell once had a keeper.',
  { dmg: 34, range: 2.65, speed: 0.89, cost: 23, el: 1, style: 1 },
  24,
)
item(
  'w2',
  0,
  'Tejo de Iri|Iri’s yew',
  'Las ramas crecieron hacia abajo.|The branches grew down.',
  { dmg: 17, range: 18, speed: 0.85, cost: 18, el: 0, style: 2 },
  28,
)
item(
  'd0',
  1,
  'Rodela del peaje|Toll buckler',
  'Cobre de las primeras tasas.|Copper from the first taxes.',
  { block: 0.8, parry: 0.23 },
)
item('a0', 2, 'Sayo de ceniza|Ash coat', 'Cosido en el exilio.|Sewn in exile.', { armor: 1, res: 1 })
item('t0', 3, 'Aro del alfarero|Potter’s band', 'Aún huele a lluvia.|It still smells of rain.', {
  attr: 0,
  bonus: 1,
})
item(
  'm0',
  4,
  'Ascua|Ember',
  'El fuego descubre la letra del censo.|Fire reveals the script of the census.',
  { power: 32, el: 1, mp: 12, mode: 0 },
)
item(
  'm1',
  4,
  'Sutura|Suture',
  'Una mano recuerda cómo cerrar la herida.|A hand remembers how to close the wound.',
  { power: 33, el: 3, mp: 16, mode: 1 },
)
item(
  'i0',
  5,
  'Lágrima de cal|Lime tear',
  'Recupera vida.|Restores health.',
  { effect: 'heal', power: 55 },
  8,
)
item('i1', 5, 'Agua azul|Blue water', 'Recupera maná.|Restores mana.', { effect: 'mana', power: 45 }, 6)
item(
  'i2',
  5,
  'Escoria|Dross',
  'Material para la forja y el alambique.|Forge and still material.',
  { effect: 'ore', power: 1 },
  4,
)
item(
  'i3',
  5,
  'Té de azogue|Mercury tea',
  'La tinta se separa de la sangre. Reduce la corrupción.|Ink separates from blood. Lowers corruption.',
  { effect: 'pure', power: 12 },
  18,
)
item(
  'i4',
  5,
  'Salvia de foso|Ditch sage',
  'Cura veneno y frío. Breve inmunidad.|Cures poison and frost. Brief immunity.',
  { effect: 'antidote', power: 2 },
  16,
)
// Each relic bears the memory of its maker. Progress along the trade route changes the material, not just the price.
const origins = [
  'La guardia fundió los goznes del primer portón para pagar su último sueldo.|The watch melted the first gate hinges to fund its last wages.',
  'El rey encargó que se pesara todo a oscuras. Nadie vio la mano en la balanza.|The king ordered everything weighed in darkness. No one saw the hand on the scales.',
  'En el corte de un haya se cuentan los inviernos que le quedaban al leñador.|A beech stump shows how many winters the woodcutter had left.',
  'En el puerto marcaban las pertenencias con la altura que alcanzó el agua en la cocina.|Dock workers marked belongings with the height of the water in the kitchen.',
  'A cada novicio le dieron una pieza de bronce por la primera palabra que entregó.|Novices were paid a bronze piece for the first word they surrendered.',
  'Se extrajo en el día de la primera inspiración. Aún tira en dirección al pozo.|Mined on the day of the first breath. It still pulls towards the pit.',
  'Las abejas dejaron una celda libre donde cabía el nombre del difunto.|The bees left one cell empty, just large enough for the dead person’s name.',
  'La encuadernadora recordaba al tacto todos los libros quemados.|The bookbinder knew every burnt book by touch.',
  'La partera escondió aquí la única medida verdadera de la heredera.|The midwife hid the heir’s only true measurement here.',
  'En cubierta nadie se atrevió a averiguar qué golpeaba desde dentro.|On deck nobody dared ask what was knocking from inside.',
  'Tiene el sello de los que prefirieron atarse a la bóveda.|It bears the sign of those who chose to tie themselves to the vault.',
  'Si se acerca a la oreja se oye llamar desde la casa de al lado.|Held to the ear, it carries a call from the house next door.',
]
const classes = [
  ['Espada de umbral|Threshold sword', 'Ataque equilibrado|Balanced strike', 23, 3.12, 0.61, 15],
  ['Maza votiva|Votive mace', 'Impacto que aturde|Staggering impact', 33, 2.68, 0.89, 23],
  ['Arco de nervio|Sinew bow', 'Proyectil de largo alcance|Long-range projectile', 18, 19, 0.86, 17],
  ['Báculo|Crozier', 'Devuelve maná al golpear|Restores mana on hit', 19, 3.84, 0.76, 16],
  ['Hoces gemelas|Twin sickles', 'Barrido contra grupos|Sweeps groups', 16, 2.28, 0.39, 12],
]
const runes = [
  'del luto|of mourning',
  'de los goznes|of hinges',
  'del haya|of the beech',
  'de sal|of salt',
  'del refectorio|of the refectory',
  'del derrumbe|of collapse',
  'del polen|of pollen',
  'del margen|of margins',
  'del espejo|of mirrors',
  'del estuario|of the estuary',
  'de la bóveda|of the vault',
  'del latido|of the pulse',
]
const tag = (a, b) => [0, 1].map((i) => a.split('|')[i] + ' ' + b.split('|')[i]).join('|')
function fill(slot, prefix, total, from, fn) {
  for (let j = from; j < total; j++) {
    let z = Math.floor((j * 12) / total),
      [name, props, add = ''] = fn(j, z)
    item(
      prefix + j,
      slot,
      name,
      add ? tag(origins[z], add) : origins[z],
      props,
      8 + z * 6 + (j % 5) * 3,
    )
  }
}
fill(0, 'w', 40, 3, (j, z) => {
  let style = j % 5,
    [title, pass, dmg, range, speed, cost] = classes[style],
    rank = Math.floor(j / 5)
  return [
    j === 39 ? 'Las dos bocas de Vaelthar|The two mouths of Vaelthar' : tag(title, runes[z]),
    {
      style,
      dmg: dmg + rank * 4,
      range: range + (rank % 3) * 0.14,
      speed: +(speed + 0.022 * (rank % 3)).toFixed(2),
      cost: cost + rank,
      el: (rank + style) % 5,
    },
    pass,
  ]
})
fill(1, 'd', 20, 1, (j, z) => [
  tag(['Brocala|Buckler', 'Pavés|Pavise', 'Espejo|Mirror', 'Targe|Targe'][j % 4], runes[z]),
  {
    block: [0.65, 0.92, 0.77, 0.83][j % 4] + z * 0.005,
    parry: +([0.33, 0.12, 0.26, 0.2][j % 4] + z * 0.005).toFixed(3),
  },
])
fill(2, 'a', 25, 1, (j, z) => [
  tag(['Hábito|Habit', 'Malla|Mail', 'Placas|Plate', 'Sudario|Shroud'][j % 4], runes[z]),
  { armor: 1 + z + [0, 1, 4, 0][j % 4], res: (j + 2) % 5, weight: [0, 1, 3, 0][j % 4] },
])
fill(3, 't', 30, 1, (j, z) => [
  tag(
    ['Medalla|Medal', 'Sello|Signet', 'Anillo|Ring', 'Broche|Brooch', 'Gargantilla|Choker'][j % 5],
    runes[z],
  ),
  { attr: (j + 2) % 7, bonus: 2 + Math.floor(z / 3) },
])
const spells = [
  'Aguja|Needle',
  'Remiendo|Mending',
  'Corona|Crown',
  'Manto|Cloak',
  'Lucerna|Lamp',
  'Abanico|Fan',
]
const desc = [
  'Lanza un proyectil.|Fires a projectile.',
  'Restaura vida.|Restores life.',
  'Onda de seis metros.|A six-metre blast.',
  'Reduce el daño recibido.|Reduces damage.',
  'Descubre vestigios.|Reveals vestiges.',
  'Tres proyectiles divergentes.|Three diverging shots.',
]
fill(4, 'm', 30, 2, (j, z) => [
  tag(spells[j % 6], runes[z]),
  {
    mode: j % 6,
    el: 1 + ((j + z) % 4),
    power: 29 + z * 4 + (j % 6) * 2,
    mp: [12, 16, 24, 21, 9, 22][j % 6] + Math.floor(z * 0.52),
  },
  desc[j % 6],
])
const supply = [
  ['Vino|Wine', 'heal', 32, 'Recupera vida.|Restores health.'],
  ['Agua|Water', 'mana', 34, 'Recupera maná.|Restores mana.'],
  ['Sales|Salts', 'stamina', 45, 'Recupera resistencia.|Restores stamina.'],
  ['Óleo|Oil', 'buff', 12, 'Aumenta el daño durante unos segundos.|Temporarily increases damage.'],
  ['Pasta|Paste', 'ward', 9, 'Absorbe parte del daño temporalmente.|Temporarily absorbs damage.'],
  [
    'Incienso|Incense',
    'echo',
    17,
    'Revela vestigios y mapa temporalmente.|Temporarily reveals vestiges and map.',
  ],
  [
    'Raíz|Root',
    'antidote',
    2,
    'Cura frío y veneno. Breve inmunidad.|Cures frost and poison. Brief immunity.',
  ],
  ['Leche|Milk', 'pure', 9, 'Reduce la corrupción.|Reduces corruption.'],
  ['Bálsamo|Balm', 'heal', 26, 'Recupera vida y maná.|Restores health and mana.'],
]
fill(5, 'i', 50, 5, (j, z) => {
  let [n, effect, power, description] = supply[(j - 5) % 9],
    rank = Math.floor((j - 5) / 9)
  return [
    tag(n, runes[z]),
    {
      effect,
      power: power + rank * (power > 24 ? 13 : 2),
      bonus: (j - 5) % 9 === 8 ? 15 + rank * 3 : 0,
    },
    description,
  ]
})
