// Regional lighting and material response; pure functions for QA.
// ambient, key, lamp, ground bounce, moisture
const profiles = {
  ruins:   [1.04,1.02,1.04,0x92755f,.22],
  crypts:  [1.08,.94,1.02,0x73788a,.28],
  forest:  [1.02,.96,1.06,0x62734d,.46],
  water:   [1.06,1.03,1.08,0x507d86,.90],
  abbey:   [1.03,1.02,1.05,0xaa8760,.19],
  mine:    [1.09,.95,1.08,0x805b43,.37],
  garden:  [1.04,.97,1.04,0x805261,.62],
  library: [1.03,1.00,1.02,0x75647b,.15],
  palace:  [1.01,1.04,1.03,0xa18a63,.30],
  sea:     [1.05,1.03,1.07,0x547784,.86],
  spire:   [1.03,1.04,1.04,0x7384a9,.52],
  heart:   [1.08,.96,1.05,0x854651,.73],
}
for (const p of Object.values(profiles)) Object.freeze(p)
Object.freeze(profiles)
export const ascensionProfile = theme => Object.hasOwn(profiles,theme) ? profiles[theme] : profiles.ruins
export const reliefEnabled = quality => quality === 2 || quality === 3
export function surfaceResponse(theme, kind) {
  const wet = ascensionProfile(theme)[4]
  if (kind === 'metal') return {bump:.025,shine:24+wet*26,specular:0x45413c}
  if (kind === 'wood') return {bump:.035,shine:7+wet*10,specular:0x181818}
  return {bump:.055+wet*.025,shine:5+wet*28,specular:wet>.7?0x343b3e:0x202020}
}
export function lampPower(theme, time, index) {
  // A slow, shallow, continuous modulation rather than a strobe.
  return 20*ascensionProfile(theme)[2]*(1+.045*Math.sin(time*2.7+index*2.1)+.025*Math.sin(time*4.3+index*.8))
}
