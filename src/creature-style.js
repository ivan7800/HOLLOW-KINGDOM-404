// Authored identity accents keyed by canonical creature ID; cosmetic only.
// motif, material, width, height, gait multiplier
const common = [
 ['mask','bone',.92,1.08,.88], // Hollow pilgrim
 ['spines','bone',1.05,.86,1.12], // Salt hound
 ['bell','bronze',.83,1.10,.86],
 ['shield','steel',1.18,.98,.91],
 ['antennae','pale',1.02,.92,1.17],
 ['mane','cloth',.96,1.12,.96],
 ['crown','bone',.78,1.16,.83],
 ['sails','cloth',.90,1.04,1.09],
 ['spines','light',.88,1.15,.93],
 ['roots','wood',1.09,1.02,.99],
 ['scroll','bronze',.92,1.04,.91],
 ['veil','flag',.87,1.14,.80],
 ['claws','steel',1.24,.79,1.05],
 ['sails','pale',1.12,.98,.96],
 ['mask','gold',.89,1.02,1.08],
 ['mane','wood',1.08,.94,1.18],
 ['drill','rust',1.20,.95,.94],
 ['mask','slate',.82,1.20,.84],
 ['antennae','gold',.87,.91,1.21],
 ['pods','blood',1.04,1.03,.82],
 ['roots','leaf',1.18,1.10,.93],
 ['scroll','hide',.94,1.07,.89],
 ['scroll','pale',.81,1.14,1.02],
 ['sails','pale',.72,1.15,1.13],
 ['mask','steel',1.00,.97,1.15],
 ['crown','rust',1.13,1.13,.87],
 ['veil','pale',.85,1.21,.82],
 ['claws','bone',1.18,.82,.92],
 ['sails','flag',1.08,1.09,.94],
 ['sails','steel',1.22,.87,1.18],
 ['bell','gold',.79,1.18,.78],
 ['mask','black',.96,1.02,1.13],
 ['bell','blood',1.21,1.02,.85],
 ['pods','light',.78,.93,1.24],
 ['spines','bone',1.16,.96,.93],
 ['claws','bronze',.94,1.11,.86],
 ['roots','blood',.86,1.17,.92],
 ['antennae','light',1.08,1.04,1.19],
 ['shield','bronze',1.12,.90,1.06],
 ['drill','pale',1.23,1.01,1.00],
]
const major = [
 ['mask','bone',1.24,1.10,.82], // Aran
 ['crown','gold',.97,1.21,.77],
 ['roots','wood',1.30,1.05,.89],
 ['shield','bronze',1.25,1.15,.79],
 ['bell','gold',1.06,1.22,.78],
 ['pods','light',1.09,1.03,.96],
 ['roots','blood',1.13,1.22,.86],
 ['veil','pale',.85,1.25,.84],
 ['pods','bone',1.19,1.18,.80],
 ['sails','wood',1.16,1.07,.91],
 ['crown','steel',1.05,1.16,.93],
 ['mask','black',1.32,1.24,.76],
 ['veil','cloth',.96,1.10,.88],
 ['antennae','violet',1.02,1.21,1.02],
 ['claws','blood',1.28,1.15,.85],
 ['spines','rust',1.33,.98,.92],
 ['scroll','flag',.83,.96,.87],
 ['roots','hide',1.14,1.13,.90],
 ['drill','bronze',1.27,1.08,.83],
 ['scroll','pale',1.09,1.24,.95],
]
for (const table of [common,major]) { for (const row of table) Object.freeze(row); Object.freeze(table) }
export const creatureProfile = (id,boss=false) => (boss?major:common)[id] || null
export const creatureCount = boss => (boss?major:common).length
// Smooth bounded motion: extra signature geometry never controls collisions or attack timing.
export function signaturePose(profile,t,phase,dying) {
  const gait=profile?.[4]??1
  const strength=phase===2?1.12:1
  return {scale:strength, tilt:dying?0:Math.sin(t*1.7*gait)*.055}
}
