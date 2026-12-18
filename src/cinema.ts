import { fixture, print, palette as p, brass, bulb, type Point } from './fixtureKit.ts'
import { typeLabel } from './parkLettering.ts'

const indigo = '#372955',
  plum = '#762957',
  velvet = '#b82747',
  mint = '#36cbce'
const front: Point = [Math.PI / 2, 0, 0]

export const createChair = fixture('Mandarin armchair', (k) => {
  for (const side of [-1, 1]) {
    for (const z of [-0.28, 0.28])
      k.cyl([side * 0.39, 0.24, z], 0.052, 0.069, 0.49, p.dark, [0.1 * Math.sign(z), 0, -0.11 * side])
    k.box([side * 0.51, 0.624, 0.01], [0.106, 0.153, 0.868], p.teal, 0.046)
    k.cyl([side * 0.51, 0.55, 0.3], 0.05, 0.043, 0.28, brass)
    k.ellipse([side * 0.32, 1.29, -0.408], [0.11, 0.119, 0.062], p.brown)
  }
  k.box([0, 0.906, -0.42], [1.08, 0.87, 0.16], p.toast, 0.16, [-0.12, 0, 0], 'grain')
  k.box([0, 0.4, 0], [1.1, 0.15, 0.864], p.teal, 0.06)
  k.box([0, 0.486, 0.05], [0.97, 0.105, 0.782], p.coral, 0.064, undefined, 'twill')
  k.ellipse([0, 0.963, -0.325], [0.244, 0.127, 0.044], p.brown)
  for (const side of [-1, 1]) {
    k.ellipse([side * 0.27, 1.084, -0.33], [0.04, 0.05, 0.028], p.cocoa)
    k.ellipse([side * 0.058, 0.994, -0.277], [0.021, 0.014, 0.014], p.cocoa)
  }
  k.ellipse([0, 1.408, -0.425], [0.122, 0.112, 0.135], p.orange)
  k.ellipse([0.096, 1.518, -0.42], [0.09, 0.024, 0.043], p.leaf, [0, 0, 0.43])
})

function poster(color: string) {
  return print(448, 660, (c) => {
    const gradient = c.createLinearGradient(0, 0, 100, 660)
    gradient.addColorStop(0, indigo)
    gradient.addColorStop(0.65, color)
    gradient.addColorStop(1, plum)
    c.fillStyle = gradient
    c.fillRect(0, 0, 448, 660)
    c.fillStyle = p.paper
    for (let i = 0; i < 40; i++) {
      c.beginPath()
      c.arc(13 + ((i * 71) % 420), 8 + ((i * 89) % 640), 1 + (i % 3), 0, Math.PI * 2)
      c.fill()
    }
    c.font = '700 46px Fredoka'
    c.textAlign = 'center'
    c.fillText('STAR', 224, 72)
    c.font = '700 81px Fredoka'
    c.fillText('SKIPPER', 224, 144, 415)
    c.translate(224, 347)
    c.rotate(-0.27)
    c.fillStyle = p.butter
    c.beginPath()
    for (let i = 0; i < 10; i++) {
      const radius = i % 2 ? 105 : 180
      c.lineTo(Math.sin((i * Math.PI) / 5) * radius, -Math.cos((i * Math.PI) / 5) * radius)
    }
    c.closePath()
    c.fill()
    c.fillStyle = indigo
    for (const x of [-38, 38]) {
      c.beginPath()
      c.arc(x, 0, 13, 0, Math.PI * 2)
      c.fill()
    }
    c.strokeStyle = indigo
    c.lineWidth = 8
    c.beginPath()
    c.arc(0, 20, 23, 0.15, Math.PI - 0.15)
    c.stroke()
    c.rotate(0.27)
    c.fillStyle = p.cream
    c.font = '700 37px Fredoka'
    c.fillText('NOW SHOWING', 0, 252)
  })
}

export const createCinema = fixture('Star Skipper 5D Cinema', (k) => {
  k.box([0, 3.22, 0], [12.64, 6.44, 7.98], indigo, 0.27)
  k.box([0, 6.4, 0], [13, 0.36, 8.28], p.cherry, 0.15)
  k.box([0, 6.61, 0], [13.04, 0.103, 8.33], brass, 0.04)
  // The lagoon looks directly onto the cinema's lakeside facade.
  k.label([0, 3.4, -4.02], 5.25, 0.96, typeLabel('5D Cinema'), [0, Math.PI, 0])
  for (const side of [-1, 1]) {
    k.box([side * 4.27, 3.22, -4.02], [3.26, 4.76, 0.14], brass, 0.084)
    k.label([side * 4.27, 3.22, -4.1], 3.08, 4.58, poster(side === 1 ? '#0085aa' : '#7352b3'), [0, Math.PI, 0])
    for (let i = -5; i <= 5; i++) k.ellipse([i * 0.45, 3.4 + side * 0.79, -4.023], [0.059, 0.059, 0.059], bulb)
  }
  k.box([0, 2.18, 4.01], [11.951, 4.12, 0.12], plum, 0.04)
  k.box([0, 1.69, 4.13], [4.39, 3.53, 0.26], brass, 0.127)
  k.box([0, 1.66, 4.234], [4.184, 3.4, 0.21], '#211931', 0.1)
  for (let i = -7; i <= 7; i++)
    k.cyl([i * 0.247, 1.6, 4.368], 0.171, 0.129, 3.22, i % 2 ? velvet : '#d83547', undefined, 10)
  k.box([0, 0.025, 5.058], [4.29, 0.05, 2.8], velvet, 0.02, undefined, 'twill')
  for (const side of [-1, 1]) {
    for (const x of [2.48, 5.9]) {
      k.cyl([side * x, 1.906, 4.16], 0.228, 0.3, 3.81, p.coral)
      for (const y of [0.16, 0.47, 3.33, 3.61]) k.cyl([side * x, y, 4.16], 0.309, 0.32, 0.135, brass)
      for (let n = 0; n < 8; n++) k.ellipse([side * x, 0.785 + n * 0.319, 4.434], [0.049, 0.092, 0.06], bulb)
    }
    const x = side * 4.15
    k.box([x, 1.94, 4.14], [2.45, 3.174, 0.234], brass, 0.079)
    k.label([x, 1.94, 4.262], 2.202, 2.963, poster(side === 1 ? '#0085aa' : '#7352b3'))
    k.box([side * 2.027, 0.055, 5.05], [0.052, 0.043, 2.79], p.butter)
    for (let i = 0; i < 3; i++) {
      const z = 4.7 + i * 0.834
      k.cyl([side * 1.74, 0.46, z], 0.044, 0.055, 0.92, brass)
      k.cyl([side * 1.74, 0.076, z], 0.145, 0.208, 0.15, p.dark)
      k.ellipse([side * 1.74, 0.962, z], [0.095, 0.111, 0.095], brass)
      if (i < 2)
        k.pipe(
          [
            [side * 1.74, 0.866, z],
            [side * 1.74, 0.66, z + 0.418],
            [side * 1.74, 0.866, z + 0.834],
          ],
          0.043,
          p.coral,
        )
    }
    for (let i = -2; i <= 2; i++) {
      k.box([side * 6.32, 2.89, i * 1.45], [0.2, 5.78, 0.175], p.cherry, 0.05)
      k.ellipse([side * 6.412, 4.8, i * 1.45], [0.102, 0.227, 0.227], bulb)
    }
    k.cyl([side * 5.88, 6.2, 3.54], 0.07, 0.07, 2.43, brass)
    k.ellipse([side * 5.88, 7.48, 3.54], [0.251, 0.251, 0.251], bulb)
  }
  k.box([0, 4.051, 4.57], [13.51, 0.688, 2.603], p.cherry, 0.17)
  for (const y of [3.74, 4.334]) k.box([0, y, 4.57], [13.57, 0.095, 2.655], brass, 0.036)
  for (let i = -20; i <= 20; i++) k.ellipse([i * 0.316, 4.029, 5.884], [0.079, 0.094, 0.063], bulb)
  k.box([0, 5.459, 4.24], [12.28, 2.29, 0.773], p.coral, 0.18)
  k.box([0, 5.459, 4.64], [11.86, 1.94, 0.18], indigo, 0.077)
  k.label([0, 5.554, 4.744], 10.1, 1.42, typeLabel('5D CINEMA', p.butter))
  for (let i = -14; i <= 14; i++)
    for (const y of [4.42, 6.488]) k.ellipse([i * 0.415, y, 4.713], [0.061, 0.061, 0.057], bulb)
  for (const side of [-1, 1])
    for (let i = -1; i <= 1; i++) k.ellipse([side * 5.541, 5.46 + i * 0.48, 4.76], [0.112, 0.117, 0.106], bulb)
  // A bespectacled mandarin mascot peeks over the marquee with a popcorn bucket.
  k.ellipse([0, 7.4, 2.7], [2.01, 1.655, 1.68], p.biscuit, undefined, 36)
  for (const side of [-1, 1]) {
    k.ellipse([side * 1.37, 8.55, 2.89], [0.465, 0.53, 0.35], p.brown, [0, 0, -side * 0.4])
    k.box([side * 0.92, 7.796, 4.176], [1.7, 0.977, 0.282], p.paper, 0.13, [0, 0.28 * side, 0])
    k.box([side * 0.92, 7.796, 4.287], [1.515, 0.8, 0.225], side === 1 ? mint : p.coral, 0.11, [0, 0.28 * side, 0])
    k.box([side * 0.925, 7.869, 4.422], [0.09, 0.411, 0.075], p.paper, 0.037, [0, 0.28 * side, -0.46])
    k.ellipse([side * 1.82, 6.77, 4.04], [0.511, 0.288, 0.4], p.toast)
  }
  k.box([0, 7.741, 4.357], [0.37, 0.183, 0.18], p.paper, 0.04)
  k.ellipse([0, 7.017, 4.34], [1.012, 0.517, 0.47], p.toast, undefined, 26)
  k.ellipse([0, 7.16, 4.796], [0.232, 0.11, 0.08], p.brown)
  k.ellipse([0, 9.19, 2.654], [0.394, 0.35, 0.403], p.orange)
  k.ellipse([0.268, 9.51, 2.71], [0.282, 0.09, 0.185], p.leaf, [0, 0, 0.4])
  k.local([3.36, 7.68, 2.73], [0, 0, -0.21], () => {
    for (let i = 0; i < 16; i++)
      k.wedge([0, 0, 0], 1.14, 0.836, 2.094, i % 2 ? p.paper : p.coral, (i * Math.PI) / 8, Math.PI / 8)
    for (let i = 0; i < 33; i++) {
      const d = Math.sqrt(i / 33) * 1.016
      k.ellipse(
        [Math.cos(i * 2.4) * d, 1.49 - d * 0.376, Math.sin(i * 2.4) * d],
        [0.26, 0.243, 0.286],
        i % 2 ? p.butter : p.cream,
      )
    }
    k.cyl([0, 0, 1.02], 0.512, 0.51, 0.121, brass, front)
    k.ellipse([0, 0, 1.093], [0.419, 0.419, 0.054], p.orange)
  })
})
