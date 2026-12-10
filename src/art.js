// Original material direction for the existing Vaelthar regions.
const profiles = {
  ruins:   { seed:101, grout:'#252827', stain:'#514a3c', accent:'#b7aa80', banner:'#6a2721', pattern:'soot',    rows:64, sigil:12 },
  crypts:  { seed:202, grout:'#23262b', stain:'#343a45', accent:'#a2acb0', banner:'#353642', pattern:'dust',    rows:64, sigil:8 },
  forest:  { seed:303, grout:'#252d24', stain:'#45603a', accent:'#9aaf73', banner:'#38482d', pattern:'roots',   rows:64, sigil:10 },
  water:   { seed:404, grout:'#253035', stain:'#365b5e', accent:'#8db7b3', banner:'#31565b', pattern:'damp',    rows:128,sigil:6 },
  abbey:   { seed:505, grout:'#302b29', stain:'#503f32', accent:'#c5af82', banner:'#542a32', pattern:'soot',    rows:128,sigil:16 },
  mine:    { seed:606, grout:'#302927', stain:'#5d4933', accent:'#bd9560', banner:'#5d3828', pattern:'mineral', rows:64, sigil:7 },
  garden:  { seed:707, grout:'#2d252a', stain:'#5a3444', accent:'#b18899', banner:'#592d46', pattern:'veins',   rows:64, sigil:9 },
  library: { seed:808, grout:'#292529', stain:'#46404f', accent:'#b1a3c0', banner:'#3c304f', pattern:'script',  rows:128,sigil:14 },
  palace:  { seed:909, grout:'#302a23', stain:'#5f5237', accent:'#c6b67d', banner:'#623526', pattern:'mineral', rows:128,sigil:18 },
  sea:     { seed:110, grout:'#293235', stain:'#41636a', accent:'#a7c7c0', banner:'#2d4356', pattern:'salt',    rows:64, sigil:11 },
  spire:   { seed:211, grout:'#2b2c37', stain:'#424b65', accent:'#b4bbd1', banner:'#353d61', pattern:'frost',   rows:128,sigil:13 },
  heart:   { seed:312, grout:'#30252a', stain:'#62313d', accent:'#c88d86', banner:'#611f32', pattern:'veins',   rows:64, sigil:5 },
}
for (const p of Object.values(profiles)) Object.freeze(p)
export const ART_PROFILES = Object.freeze(profiles)
export function artProfile(theme) {
  return Object.hasOwn(ART_PROFILES, theme) ? ART_PROFILES[theme] : ART_PROFILES.ruins
}
