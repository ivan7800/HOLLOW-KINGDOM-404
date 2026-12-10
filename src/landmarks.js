import { TAU, random } from './math.js'
// The silhouettes over the central avenue are also signals of the region's rule.
export function district(f, root, w) {
  const a = (...args) => f.part(root, ...args),
    box = (...args) => a('box', ...args),
    rng = random(478 + w.id)
  const chain = (x, z, y, r) => {
    for (let i = 0; i < 12; i++)
      a('ring', 'bronze', x, y + 0.43 * i, z, 0.36, 0.64, 0.39, 0, (i % 2) * 1.4)
  }
  const X = w.theme
  const circle = (x, y, z, r, m, n = 16) => {
    a('ring', m, x, y, z, r * 2, r * 2, 1.4)
    for (let i = 0; i < n; i++) {
      let u = (i / n) * TAU
      a(
        'gem',
        i % 2 ? 'gold' : 'light',
        x + Math.sin(u) * r,
        y + Math.cos(u) * r,
        z - 0.06,
        0.16,
        r * 0.42,
        0.14,
        -u,
      )
    }
  }
  for (let s of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      let z = 4 - i * 5.7,
        x = s * (i === 2 ? 7.6 : 3.5),
        b = i < 1 ? 0.5 : 1.35
      if (X === 'crypts') {
        for (let j = 0; j < 4; j++) {
          box('pale', x, b + 0.7 + j * 1.33, z, 1.4, 0.97, 2.51)
          box('dark', x, b + 1.21 + j * 1.33, z, 1.58, 0.15, 2.64)
          a('rock', 'bone', x - s * 0.76, b + 0.81 + j * 1.33, z, 0.48, 0.63, 0.49)
          for (let u of [-1, 1])
            a('rock', 'black', x - s * 0.91, b + 0.86 + j * 1.33, z + u * 0.116, 0.117, 0.16, 0.16)
        }
      } else if (X === 'abbey' || X === 'spire') {
        if (i % 2 === 0) circle(0, b + 6.6, z, 1.84, 'gold', 24)
        chain(2.22 * s, z, 3.9)
        a('bowl', 'bronze', 2.22 * s, 3.6, z, 0.67, 1.08, 0.67, Math.PI)
        a('ball', 'fire', 2.22 * s, 3.02, z, 0.36, 0.36, 0.36)
        if (X === 'spire') {
          for (let j = 0; j < 4; j++) {
            let h = 4 + rng() * 6
            a('cone', 'pale', s * (j * 2 + 3.5), 12 + h * 0.51, -i * 10, 2.1, h + 9, 2.1, Math.PI)
          }
        }
      } else if (X === 'mine') {
        let q = s * 2.42
        box('wood', q, b + 2, z, 0.43, 4.8, 0.5, s * 0.11)
        box('wood', 0, b + 4.25, z, 6.4, 0.63, 0.66)
        box('wood', q * 0.76, b + 3.55, z, 0.28, 2.3, 0.35, -s * 0.81)
        for (let j = 0; j < 4; j++)
          a(
            'gem',
            'fire',
            q + s * rng(),
            b + 1.12,
            z + 1 + rng(),
            0.35,
            0.7 + rng() * 3,
            0.37,
            s * rng() * 0.69,
          )
        chain(0.95 * s, z, 2.85)
        a('box', 'hot', s * 0.95, 2.81, z, 0.26, 0.36, 0.26)
      } else if (X === 'library') {
        for (let j = 0; j < 7; j++) {
          let y = 3.7 + rng() * 2,
            z1 = z + rng() * 2
          box(
            ['gold', 'blood', 'cloth'][j % 3],
            s * (j * 0.53),
            y,
            z1,
            0.55,
            0.16,
            0.72,
            rng() * 2 - 1,
            0,
            rng() * 0.65,
          )
          box('bone', s * (j * 0.53), y + 0.064, z1, 0.49, 0.12, 0.62, rng(), 0, 0.48)
        }
      } else if (X === 'water' || X === 'sea') {
        let h = i % 2 ? 5 : 8
        a('post', 'wood', x, b + h / 2, z, 0.41, h, 0.41)
        box('wood', x, b + h * 0.85, z, 4.6, 0.17, 0.18, 0.12)
        box(
          X === 'sea' ? 'cloth' : 'flag',
          x + s * 0.96,
          b + h * 0.63,
          z,
          1.86,
          h * 0.37,
          0.09,
          0,
          s * 0.2,
          0.2,
        )
        for (let j = 0; j < 6; j++)
          a('ring', 'bronze', x, b + 0.25 * j, z, 0.44, 0.44, 0.34, 0, 0, 1.57)
      } else if (X === 'forest' || X === 'garden') {
        for (let j = 0; j < 6; j++) {
          let k = x + s * (j * 0.78 + 1.23),
            h = 5 + rng() * 7
          a(
            'cone',
            X === 'garden' ? 'wood' : 'pale',
            k,
            b + h / 2,
            z,
            1.15,
            h,
            1.22,
            rng() * 0.25 - 0.12,
          )
          for (let y of [h * 0.49, h * 0.73]) {
            a('cone', 'wood', k - s * 1.37, b + y, z, 0.35, 4, 0.42, s * 0.92)
            a('rock', X === 'garden' ? 'rust' : 'leaf', k - s * 2, b + y + 0.9, z, 4.6, 1.5, 4.32)
          }
        }
      } else if (X === 'palace') {
        box('gold', x, b + 2.44, z, 1.77, 4.9, 0.31)
        box('cloth', x, b + 2.48, z + 0.21, 1.54, 4.54, 0.18)
        circle(x, b + 3, z + 0.42, 0.68, 'bone', 9)
      } else if (X === 'heart') {
        for (let j = 0; j < 8; j++) {
          let t = (j / 8) * Math.PI * 0.47
          a(
            'post',
            'bone',
            s * (1.4 + Math.cos(t) * 3.1),
            b + Math.sin(t) * 6 + 0.55,
            z,
            0.48 - j * 0.033,
            1.63,
            0.51,
            s * t,
          )
        }
        a('rock', 'blood', 0, b + 7.7, z, 3.4, 3.5, 4.1)
        a('gem', 'red', 0, b + 6.48, z, 0.42, 2.46, 0.63)
      }
    }
  }
  if (X === 'forest') circle(0, 6, -14.9, 2.4, 'wood')
  if (X === 'palace' || X === 'abbey')
    for (let j = 0; j < 6; j++) {
      box('blood', 0, 1.363, -1.55 - j * 2.55, 2, 0.023, 2.58)
      for (let s of [-1, 1]) box('gold', s * 0.88, 1.38, -1.55 - j * 2.55, 0.06, 0.011, 2.58)
    }
  // A different effigy overlooks each nave.
  let mark = [
    'gold',
    'bone',
    'wood',
    'light',
    'gold',
    'fire',
    'blood',
    'violet',
    'bronze',
    'cloth',
    'bone',
    'red',
  ][w.id]
  circle(0, 7.9, -65.8, 3.1, mark, 8 + w.id)
  for (let j = 0; j < 12; j++) {
    let u = (j * TAU) / 12
    a('gem', mark, Math.sin(u) * 1.57, 7.9 + Math.cos(u) * 1.57, -65.78, 0.32, 2.86, 0.29, -u)
  }
}
