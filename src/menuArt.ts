import { napkins } from './dining.ts'

const INK = '#5b301d'
const SHADE = 'fill="#5b301d" fill-opacity="0.14"'
const STROKE = `stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"`

export type ArtOptions = {
  topping?: string
  flavor?: string
  lit?: boolean
}

export type DisplayMeta = {
  title: string
  badge?: string
  tone?: 'hot' | 'cold' | 'party'
}

export function displayMeta(name: string): DisplayMeta {
  if (name.endsWith(' (hot)')) return { title: name.slice(0, -6), badge: 'HOT', tone: 'hot' }
  if (name.endsWith(' (cold)')) return { title: name.slice(0, -7), badge: 'COLD', tone: 'cold' }
  return { title: name }
}

function wrap(inner: string, extraClass = '') {
  const cls = extraClass ? `food-art ${extraClass}` : 'food-art'
  return `<svg class="${cls}" viewBox="0 0 96 96" aria-hidden="true" focusable="false">${inner}</svg>`
}

function sprinklesOn(cx: number, cy: number, spreadX: number, spreadY: number) {
  const bits: Array<[number, number, number, string]> = [
    [-0.72, -0.15, -24, '#ff637d'],
    [-0.36, -0.55, 18, '#ffd23f'],
    [0.08, -0.68, -12, '#4fd1c5'],
    [0.48, -0.45, 32, '#ff8e53'],
    [0.72, -0.05, -28, '#9b7bff'],
    [-0.45, 0.25, 25, '#4fd1c5'],
    [-0.02, 0.08, -18, '#ff637d'],
    [0.42, 0.22, 14, '#ffd23f'],
    [-0.18, -0.25, 40, '#ff8e53'],
    [0.24, -0.18, -36, '#7ce06e'],
  ]
  return bits
    .map(([dx, dy, rot, color]) => {
      const x = (cx + dx * spreadX).toFixed(1)
      const y = (cy + dy * spreadY).toFixed(1)
      return `<rect x="${x}" y="${y}" width="6.2" height="2.7" rx="1.35" fill="${color}" stroke="${INK}" stroke-width="0.9" transform="rotate(${rot} ${x} ${y})"/>`
    })
    .join('')
}

function chipsOn(cx: number, cy: number, spreadX: number, spreadY: number) {
  const pts: Array<[number, number, number]> = [
    [-0.65, -0.1, 0],
    [-0.3, -0.52, 20],
    [0.14, -0.62, -15],
    [0.54, -0.34, 28],
    [0.64, 0.08, -22],
    [-0.35, 0.22, 12],
    [0.05, 0.06, -10],
    [0.36, 0.24, 18],
    [-0.1, -0.26, 35],
  ]
  return pts
    .map(([dx, dy, rot]) => {
      const x = (cx + dx * spreadX).toFixed(1)
      const y = (cy + dy * spreadY).toFixed(1)
      return `<path d="M${x} ${Number(y) - 3.6} L${Number(x) + 3.4} ${Number(y) + 2.4} Q${x} ${Number(y) + 3.8} ${Number(x) - 3.4} ${Number(y) + 2.4} Z" fill="#5b2c1a" stroke="#3a190d" stroke-width="0.9" transform="rotate(${rot} ${x} ${y})"/>`
    })
    .join('')
}

function toppingMarks(topping: string | undefined, cx: number, cy: number, rx: number, ry: number) {
  if (!topping || topping === 'Plain') return ''
  if (topping.includes('Sprinkles')) return sprinklesOn(cx, cy, rx, ry)
  if (topping.includes('chips') || topping.includes('Chocolate')) return chipsOn(cx, cy, rx, ry)
  return ''
}

function milkshakeArt(flavor?: string) {
  const f = (flavor ?? '').toLowerCase()
  const isChoc = f.includes('choc')
  const isStraw = f.includes('straw')
  const isVan = f.includes('van')
  const body = isChoc ? '#9c5a3c' : isStraw ? '#ff94b2' : isVan ? '#fff1c7' : '#ff9db8'
  const deep = isChoc ? '#784028' : isStraw ? '#ee6c93' : isVan ? '#f0d592' : '#f3749a'
  const swirl = isChoc ? '#c47d58' : isStraw ? '#ffc4d6' : isVan ? '#fff8e3' : '#ffd87e'
  const drizzle = isChoc ? '#5c2b18' : isStraw ? '#e23d69' : '#d68a2c'
  const extraLayer = !isChoc && !isStraw && !isVan
    ? `<path d="M31 53 L65 53 L62 67 L34 67 Z" fill="#fff0c6"/><path d="M34 67 L62 67 L60 76 Q48 80 36 76 Z" fill="#9a593b"/>`
    : `<path d="M33 56 Q48 64 63 56 L61 75 Q48 79 35 75 Z" fill="${deep}" fill-opacity="0.45"/>`
  return wrap(`
    <ellipse cx="48" cy="84" rx="22" ry="5.5" ${SHADE}/>
    <path d="M56 32 L67 10" stroke="#ef5b47" stroke-width="6" stroke-linecap="round"/>
    <path d="M56 32 L67 10" stroke="#fff8e3" stroke-width="6" stroke-dasharray="4 5" stroke-linecap="butt"/>
    <path d="M56 32 L67 10" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.35"/>
    <path d="M39 76 L57 76 L54 83 L42 83 Z" fill="#d9f4f2" ${STROKE}/>
    <ellipse cx="48" cy="83" rx="14" ry="3.5" fill="#bfeae6" ${STROKE}/>
    <path d="M27 38 L69 38 L62 76 Q48 81 34 76 Z" fill="${body}" ${STROKE}/>
    ${extraLayer}
    <path d="M35 42 L39 71" stroke="#ffffff" stroke-opacity="0.52" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="48" cy="40" rx="21" ry="7" fill="${swirl}" ${STROKE}/>
    <path d="M30 37 C28 28 38 24 41 25 C43 18 54 17 57 24 C65 24 68 32 65 38 C59 42 36 42 30 37 Z" fill="#fffaf0" ${STROKE}/>
    <path d="M35 33 Q41 39 46 33 Q52 40 58 33 Q61 36 63 34" fill="none" stroke="${drizzle}" stroke-width="3.2" stroke-linecap="round"/>
    <circle cx="48" cy="18" r="6.5" fill="#ea3f48" ${STROKE}/>
    <circle cx="46" cy="16" r="2" fill="#ffc2c6"/>
    <path d="M49 12 Q54 7 58 9" fill="none" stroke="#479647" stroke-width="2.6" stroke-linecap="round"/>
  `)
}

function iceCreamConeArt(topping?: string) {
  return wrap(`
    <ellipse cx="48" cy="86" rx="18" ry="4.8" ${SHADE}/>
    <path d="M32 49 L64 49 L48 85 Z" fill="#e8a454" ${STROKE}/>
    <path d="M36 55 L58 63 M39 63 L55 70 M43 72 L52 76 M58 54 L41 66 M53 66 L45 76" stroke="#b9722f" stroke-width="2" stroke-linecap="round"/>
    <path d="M29 48 C27 42 33 38 39 39 C44 37 52 37 57 39 C63 38 69 42 67 48 C64 53 32 53 29 48 Z" fill="#fff6dd" ${STROKE}/>
    <circle cx="48" cy="34" r="17.5" fill="#ff9fb0" ${STROKE}/>
    <path d="M35 28 C37 22 44 19 51 20" fill="none" stroke="#ffd8e0" stroke-width="4" stroke-linecap="round"/>
    <circle cx="48" cy="21" r="10.5" fill="#fff5cc" ${STROKE}/>
    <path d="M43 17 C45 14 49 14 52 15" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
    ${toppingMarks(topping, 48, 30, 14, 12)}
  `)
}

function iceCreamCupArt(topping?: string) {
  return wrap(`
    <ellipse cx="48" cy="83" rx="24" ry="5.5" ${SHADE}/>
    <path d="M62 31 L74 16" stroke="#ffcf5c" stroke-width="5.5" stroke-linecap="round"/>
    <path d="M62 31 L74 16" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>
    <circle cx="38" cy="40" r="14.5" fill="#ff9fb0" ${STROKE}/>
    <circle cx="58" cy="41" r="13.5" fill="#ffe999" ${STROKE}/>
    <circle cx="48" cy="30" r="15" fill="#9ce8d6" ${STROKE}/>
    <path d="M40 24 C43 19 49 18 54 20" fill="none" stroke="#d9fff5" stroke-width="3.5" stroke-linecap="round"/>
    ${toppingMarks(topping, 48, 33, 18, 12)}
    <path d="M24 49 L72 49 L65 79 Q48 84 31 79 Z" fill="#46b9ad" ${STROKE}/>
    <path d="M34 50 L38 78 M48 50 L48 80 M62 50 L58 78" stroke="#fff7df" stroke-width="5" stroke-linecap="butt"/>
    <path d="M24 49 L72 49 L65 79 Q48 84 31 79 Z" fill="none" ${STROKE}/>
    <rect x="21" y="45" width="54" height="7" rx="3.5" fill="#fff7df" ${STROKE}/>
  `)
}

function birthdayCakeArt(lit = true) {
  const flames = lit
    ? `
      <g class="flame-group">
        <path class="flame" d="M34 22 C31 16 34 11 34 11 C34 11 37 16 34 22 Z" fill="#ff8438" stroke="#b63c1b" stroke-width="1.3"/>
        <ellipse class="flame-core" cx="34" cy="18.5" rx="1.7" ry="2.8" fill="#fff48f"/>
        <path class="flame" d="M48 19 C44.5 12.5 48 7 48 7 C48 7 51.5 12.5 48 19 Z" fill="#ff8438" stroke="#b63c1b" stroke-width="1.3"/>
        <ellipse class="flame-core" cx="48" cy="15.2" rx="1.9" ry="3.1" fill="#fff48f"/>
        <path class="flame" d="M62 22 C59 16 62 11 62 11 C62 11 65 16 62 22 Z" fill="#ff8438" stroke="#b63c1b" stroke-width="1.3"/>
        <ellipse class="flame-core" cx="62" cy="18.5" rx="1.7" ry="2.8" fill="#fff48f"/>
      </g>
    `
    : `
      <path d="M34 21 Q32 16 35 13 M48 18 Q50 13 47 10 M62 21 Q64 16 61 13" fill="none" stroke="#a69a94" stroke-width="2" stroke-linecap="round" opacity="0.7"/>
    `
  return wrap(
    `
    <ellipse cx="48" cy="83" rx="33" ry="7" ${SHADE}/>
    <ellipse cx="48" cy="79" rx="32" ry="7.5" fill="#fff8e7" ${STROKE}/>
    <rect x="22" y="45" width="52" height="31" rx="7" fill="#ffe194" ${STROKE}/>
    <path d="M22 60 Q35 66 48 60 Q61 66 74 60" fill="none" stroke="#ff82a9" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M21 48 C21 41 29 38 48 38 C67 38 75 41 75 48 C75 54 69 56 66 51 C63 47 59 57 54 54 C50 51 46 58 41 53 C36 49 32 57 27 53 C23 51 21 51 21 48 Z" fill="#ff98b6" ${STROKE}/>
    <circle cx="31" cy="45" r="2.2" fill="#fff48f"/>
    <circle cx="43" cy="44" r="2.2" fill="#68e1cc"/>
    <circle cx="56" cy="45" r="2.2" fill="#fff48f"/>
    <circle cx="65" cy="44" r="2.2" fill="#8fd6ff"/>
    <rect x="31.5" y="23" width="5" height="17" rx="2.2" fill="#56d0be" ${STROKE} stroke-width="2.2"/>
    <rect x="45.5" y="20" width="5" height="19" rx="2.2" fill="#ff7664" ${STROKE} stroke-width="2.2"/>
    <rect x="59.5" y="23" width="5" height="17" rx="2.2" fill="#ffd24d" ${STROKE} stroke-width="2.2"/>
    ${flames}
  `,
    lit ? 'is-lit' : '',
  )
}

export function napkinArt(name: keyof typeof napkins) {
  const color = napkins[name]
  return wrap(`
    <ellipse cx="48" cy="80" rx="28" ry="6" ${SHADE}/>
    <path d="M20 69 L48 18 L76 69 Q48 77 20 69 Z" fill="${color}" ${STROKE}/>
    <path d="M48 18 L48 73" stroke="#ffffff" stroke-opacity="0.35" stroke-width="3" stroke-linecap="round"/>
    <path d="M48 18 L76 69 Q62 73 48 73 Z" fill="#000000" fill-opacity="0.1"/>
    <path d="M27 66 L48 28 L69 66" fill="none" stroke="#ffffff" stroke-opacity="0.55" stroke-width="2.2" stroke-dasharray="4 4"/>
    <ellipse cx="48" cy="56" rx="11" ry="4.5" fill="#ffcf5c" ${STROKE} stroke-width="2.4"/>
  `)
}

export function menuArt(name: string, opts: ArtOptions = {}): string {
  const lower = name.toLowerCase()

  // Handle combined creamery names like "Ice cream cone · Sprinkles"
  if (name.startsWith('Ice cream cone')) {
    const t = opts.topping ?? (name.includes(' · ') ? name.split(' · ')[1] : undefined)
    return iceCreamConeArt(t)
  }
  if (name.startsWith('Ice cream cup')) {
    const t = opts.topping ?? (name.includes(' · ') ? name.split(' · ')[1] : undefined)
    return iceCreamCupArt(t)
  }
  if (name === 'Ice pop') {
    return wrap(`
      <ellipse cx="48" cy="86" rx="16" ry="4.5" ${SHADE}/>
      <rect x="43" y="61" width="10" height="23" rx="5" fill="#e5b072" ${STROKE}/>
      <path d="M31 28 C31 15 65 15 65 28 L65 62 Q65 66 60 66 L36 66 Q31 66 31 62 Z" fill="#ef6b58" ${STROKE}/>
      <rect x="32.5" y="37" width="31" height="14" fill="#fff5d6"/>
      <path d="M32.5 51 L63.5 51 L63.5 61.5 Q63.5 64.5 59.5 64.5 L36.5 64.5 Q32.5 64.5 32.5 61.5 Z" fill="#4cc7b8"/>
      <path d="M31 28 C31 15 65 15 65 28 L65 62 Q65 66 60 66 L36 66 Q31 66 31 62 Z" fill="none" ${STROKE}/>
      <path d="M39 24 V56" stroke="#ffffff" stroke-opacity="0.55" stroke-width="4" stroke-linecap="round"/>
      <path d="M56 26 V54" stroke="#5b301d" stroke-opacity="0.16" stroke-width="3.5" stroke-linecap="round"/>
    `)
  }

  // Handle milkshakes & flavors
  if (lower.includes('milkshake') || name === 'Chocolate' || name === 'Strawberry' || name === 'Vanilla') {
    return milkshakeArt(opts.flavor ?? name)
  }

  // Handle napkins directly if passed
  if (name in napkins) return napkinArt(name as keyof typeof napkins)

  switch (name) {
    case 'Hamburger':
      return wrap(`
        <ellipse cx="48" cy="80" rx="33" ry="7" ${SHADE}/>
        <rect x="17" y="61" width="62" height="15" rx="7" fill="#f0ab52" ${STROKE}/>
        <rect x="15" y="51" width="66" height="13" rx="6.5" fill="#7c3e26" ${STROKE}/>
        <path d="M18 51 L78 51 L68 61 L55 54 L41 62 L27 54 Z" fill="#ffc938" ${STROKE} stroke-width="2.4"/>
        <path d="M14 48 C18 42 25 49 31 44 C37 40 43 49 50 44 C57 40 64 49 71 44 C77 41 82 47 82 49 C78 54 18 54 14 48 Z" fill="#63c258" ${STROKE} stroke-width="2.6"/>
        <rect x="21" y="40" width="54" height="7" rx="3.5" fill="#ec4c3b" ${STROKE} stroke-width="2.4"/>
        <path d="M17 42 C17 20 79 20 79 42 Z" fill="#f5b357" ${STROKE}/>
        <path d="M27 30 C34 24 45 23 54 24" fill="none" stroke="#ffdfa1" stroke-width="4" stroke-linecap="round"/>
        <ellipse cx="36" cy="29" rx="2.6" ry="1.4" fill="#fff8df" transform="rotate(-18 36 29)"/>
        <ellipse cx="49" cy="26" rx="2.6" ry="1.4" fill="#fff8df"/>
        <ellipse cx="62" cy="30" rx="2.6" ry="1.4" fill="#fff8df" transform="rotate(18 62 30)"/>
        <ellipse cx="42" cy="35" rx="2.4" ry="1.3" fill="#fff8df" transform="rotate(12 42 35)"/>
        <ellipse cx="56" cy="35" rx="2.4" ry="1.3" fill="#fff8df" transform="rotate(-12 56 35)"/>
      `)

    case 'Chips':
      return wrap(`
        <ellipse cx="48" cy="83" rx="26" ry="6" ${SHADE}/>
        <g ${STROKE} stroke-width="2.5">
          <rect x="24" y="21" width="9" height="36" rx="3" fill="#ffcf44" transform="rotate(-14 28 39)"/>
          <rect x="33" y="15" width="9" height="40" rx="3" fill="#ffdc62" transform="rotate(-6 37 35)"/>
          <rect x="43" y="13" width="9.5" height="42" rx="3" fill="#ffc933"/>
          <rect x="53" y="16" width="9" height="40" rx="3" fill="#ffdc62" transform="rotate(6 57 36)"/>
          <rect x="62" y="22" width="9" height="36" rx="3" fill="#ffcf44" transform="rotate(14 66 40)"/>
          <rect x="38" y="22" width="8.5" height="32" rx="3" fill="#f7b728" transform="rotate(-3 42 38)"/>
          <rect x="49" y="22" width="8.5" height="32" rx="3" fill="#ffe176" transform="rotate(4 53 38)"/>
        </g>
        <path d="M23 44 Q48 53 73 44 L66 80 Q48 85 30 80 Z" fill="#ef5744" ${STROKE}/>
        <path d="M35 48 L38 80 M48 49 L48 82 M61 48 L58 80" stroke="#fff6da" stroke-width="4.5"/>
        <path d="M23 44 Q48 53 73 44 L66 80 Q48 85 30 80 Z" fill="none" ${STROKE}/>
        <circle cx="48" cy="64" r="7.5" fill="#ffda73" ${STROKE} stroke-width="2.2"/>
      `)

    case 'Pizza':
      return wrap(`
        <ellipse cx="48" cy="82" rx="30" ry="6.5" ${SHADE}/>
        <path d="M48 16 L80 73 Q48 83 16 73 Z" fill="#ffd250" ${STROKE}/>
        <path d="M13 71 Q48 84 83 71 C85 65 81 61 76 63 Q48 73 20 63 C15 61 11 65 13 71 Z" fill="#e59a4a" ${STROKE}/>
        <path d="M48 24 L72 64 Q48 71 24 64 Z" fill="#ffe072"/>
        <circle cx="48" cy="39" r="5.5" fill="#e24334" ${STROKE} stroke-width="2.2"/>
        <circle cx="36" cy="54" r="6" fill="#e24334" ${STROKE} stroke-width="2.2"/>
        <circle cx="59" cy="55" r="5.8" fill="#e24334" ${STROKE} stroke-width="2.2"/>
        <ellipse cx="48" cy="53" rx="4.5" ry="2.6" fill="#57b652" stroke="${INK}" stroke-width="1.8" transform="rotate(-24 48 53)"/>
        <circle cx="45" cy="29" r="1.8" fill="#fff7d4"/>
        <circle cx="53" cy="48" r="2" fill="#fff7d4"/>
      `)

    case 'Pasta':
      return wrap(`
        <ellipse cx="48" cy="80" rx="31" ry="6.5" ${SHADE}/>
        <path d="M23 48 C23 27 73 27 73 48 Z" fill="#ffd662" ${STROKE}/>
        <path d="M29 44 Q48 31 67 44 M28 38 Q48 26 68 38 M34 48 Q48 39 62 48" fill="none" stroke="#e3a62c" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M31 44 C33 34 63 34 65 44 C59 49 37 49 31 44 Z" fill="#e64b35" ${STROKE} stroke-width="2.4"/>
        <circle cx="38" cy="38" r="6.2" fill="#8b4228" ${STROKE} stroke-width="2.3"/>
        <circle cx="56" cy="39" r="6.2" fill="#8b4228" ${STROKE} stroke-width="2.3"/>
        <circle cx="48" cy="33" r="6" fill="#9a4b2e" ${STROKE} stroke-width="2.3"/>
        <ellipse cx="48" cy="24" rx="5.5" ry="3.2" fill="#59b853" stroke="${INK}" stroke-width="2" transform="rotate(-22 48 24)"/>
        <ellipse cx="55" cy="26" rx="4.8" ry="2.8" fill="#6ac963" stroke="${INK}" stroke-width="2" transform="rotate(20 55 26)"/>
        <path d="M16 49 L80 49 C78 73 66 79 48 79 C30 79 18 73 16 49 Z" fill="#fff9ea" ${STROKE}/>
        <path d="M19 56 Q48 62 77 56" fill="none" stroke="#45b8ab" stroke-width="4"/>
      `)

    case 'Steak':
      return wrap(`
        <ellipse cx="48" cy="80" rx="35" ry="7.5" ${SHADE}/>
        <ellipse cx="48" cy="64" rx="36" ry="17" fill="#fff8e8" ${STROKE}/>
        <ellipse cx="48" cy="64" rx="28" ry="12" fill="none" stroke="#53c2b6" stroke-width="2.4"/>
        <path d="M21 56 C19 42 36 33 56 35 C74 37 79 48 75 58 C71 67 52 70 36 68 C25 67 22 62 21 56 Z" fill="#963d28" ${STROKE}/>
        <path d="M23 50 C23 39 39 32 56 34 C71 36 76 44 73 52 C68 60 49 62 35 60 C27 59 23 55 23 50 Z" fill="#b44d33" ${STROKE}/>
        <path d="M34 39 L44 55 M46 37 L56 54 M58 39 L66 51" stroke="#592216" stroke-width="3.6" stroke-linecap="round"/>
        <rect x="44" y="42" width="13" height="10" rx="2.5" fill="#ffe16d" stroke="${INK}" stroke-width="2.2" transform="rotate(-12 50 47)"/>
        <path d="M62 31 Q67 34 71 29 M65 26 L68 35" stroke="#54ad4d" stroke-width="3" stroke-linecap="round"/>
      `)

    case 'Salad':
      return wrap(`
        <ellipse cx="48" cy="80" rx="31" ry="6.5" ${SHADE}/>
        <circle cx="32" cy="44" r="14" fill="#63c458" ${STROKE}/>
        <circle cx="64" cy="44" r="14" fill="#52b14a" ${STROKE}/>
        <circle cx="48" cy="36" r="16" fill="#7ad968" ${STROKE}/>
        <circle cx="38" cy="39" r="5.5" fill="#f04a3d" ${STROKE} stroke-width="2.2"/>
        <circle cx="58" cy="37" r="5.5" fill="#f04a3d" ${STROKE} stroke-width="2.2"/>
        <circle cx="50" cy="45" r="5" fill="#c7f09a" stroke="#3c8c38" stroke-width="2.2"/>
        <rect x="42" y="29" width="8" height="7" rx="2" fill="#f3bd5e" stroke="${INK}" stroke-width="2" transform="rotate(14 46 32)"/>
        <path d="M16 50 L80 50 C78 73 66 79 48 79 C30 79 18 73 16 50 Z" fill="#fff8e8" ${STROKE}/>
        <path d="M19 57 Q48 63 77 57" fill="none" stroke="#ef6a51" stroke-width="4"/>
      `)

    case 'Soft potatoes':
      return wrap(`
        <ellipse cx="48" cy="80" rx="31" ry="6.5" ${SHADE}/>
        <path d="M23 50 C20 37 31 30 38 32 C41 21 56 20 60 31 C68 30 76 38 73 50 Z" fill="#fff6da" ${STROKE}/>
        <path d="M32 42 Q48 35 63 42" fill="none" stroke="#eddab0" stroke-width="3" stroke-linecap="round"/>
        <path d="M41 26 C44 22 52 22 55 26" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round"/>
        <rect x="42" y="25" width="12" height="9" rx="2.5" fill="#ffd244" stroke="${INK}" stroke-width="2.2" transform="rotate(-8 48 29)"/>
        <path d="M35 37 L38 35 M57 35 L60 37 M49 38 L52 37 M41 42 L44 41" stroke="#4ca84a" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M16 50 L80 50 C78 73 66 79 48 79 C30 79 18 73 16 50 Z" fill="#52bfb4" ${STROKE}/>
        <rect x="14" y="46" width="68" height="7" rx="3.5" fill="#fff8e8" ${STROKE}/>
      `)

    case 'Cake':
      return wrap(`
        <ellipse cx="48" cy="81" rx="33" ry="6.8" ${SHADE}/>
        <ellipse cx="48" cy="77" rx="32" ry="7" fill="#fff8e8" ${STROKE}/>
        <path d="M22 44 L73 44 L73 71 L22 71 Z" fill="#ffe18f" ${STROKE}/>
        <rect x="22" y="55" width="51" height="6.5" fill="#fff9f0" stroke="${INK}" stroke-width="2"/>
        <rect x="22" y="61.5" width="51" height="4.5" fill="#ff84a6"/>
        <path d="M20 44 L51 28 L75 44 C75 49 69 51 66 47 C62 43 58 52 53 48 C48 44 43 52 38 48 C33 44 27 51 23 47 C21 46 20 45 20 44 Z" fill="#ff98b6" ${STROKE}/>
        <path d="M44 29 C44 21 53 20 55 28 C56 32 45 34 44 29 Z" fill="#ee3f49" ${STROKE} stroke-width="2.3"/>
        <path d="M47 21 L50 17 L53 21" fill="none" stroke="#4ca848" stroke-width="2.5" stroke-linecap="round"/>
      `)

    case 'Cookies':
      return wrap(`
        <ellipse cx="48" cy="81" rx="31" ry="6.5" ${SHADE}/>
        <circle cx="58" cy="47" r="21" fill="#d99047" ${STROKE}/>
        <circle cx="53" cy="39" r="3.2" fill="#5c2d19"/>
        <circle cx="65" cy="43" r="3.4" fill="#5c2d19"/>
        <circle cx="63" cy="56" r="3" fill="#5c2d19"/>
        <circle cx="38" cy="57" r="22.5" fill="#eba456" ${STROKE}/>
        <path d="M25 46 C29 40 37 38 44 39" fill="none" stroke="#ffd28d" stroke-width="3.6" stroke-linecap="round"/>
        <circle cx="31" cy="51" r="3.5" fill="#5c2d19"/>
        <circle cx="44" cy="48" r="3.2" fill="#5c2d19"/>
        <circle cx="39" cy="61" r="3.8" fill="#5c2d19"/>
        <circle cx="29" cy="64" r="3" fill="#5c2d19"/>
        <circle cx="50" cy="63" r="3.2" fill="#5c2d19"/>
      `)

    case 'Caramel apple':
      return wrap(`
        <ellipse cx="48" cy="84" rx="21" ry="5.2" ${SHADE}/>
        <rect x="44" y="13" width="8" height="27" rx="4" fill="#e6b072" ${STROKE}/>
        <path d="M48 35 C31 31 21 44 23 59 C25 75 37 81 48 78 C59 81 71 75 73 59 C75 44 65 31 48 35 Z" fill="#e6463a" ${STROKE}/>
        <path d="M23 53 C23 41 34 32 48 35 C62 32 73 41 73 53 C68 58 65 65 60 58 C56 53 53 66 47 61 C42 56 38 64 33 58 C29 53 26 57 23 53 Z" fill="#d97b29" ${STROKE}/>
        <path d="M32 44 C35 39 41 37 47 38" fill="none" stroke="#ffcf78" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="34" cy="50" r="2" fill="#ffe9b0"/>
        <circle cx="44" cy="48" r="2.2" fill="#ffe9b0"/>
        <circle cx="56" cy="51" r="2" fill="#ffe9b0"/>
        <circle cx="62" cy="45" r="1.8" fill="#ffe9b0"/>
      `)

    case 'Cupcake':
      return wrap(`
        <ellipse cx="48" cy="83" rx="24" ry="5.5" ${SHADE}/>
        <path d="M26 53 L70 53 L64 79 Q48 83 32 79 Z" fill="#ff9f68" ${STROKE}/>
        <path d="M36 54 L38 79 M48 54 L48 80 M60 54 L58 79" stroke="#d96a38" stroke-width="2.5"/>
        <path d="M22 52 C20 42 30 37 35 38 C37 28 58 27 61 38 C67 37 76 42 74 52 C70 57 26 57 22 52 Z" fill="#ff9bc0" ${STROKE}/>
        <path d="M31 45 C36 39 58 39 65 45" fill="none" stroke="#ffd2e4" stroke-width="3.4" stroke-linecap="round"/>
        ${sprinklesOn(48, 43, 18, 8)}
        <circle cx="48" cy="24" r="6.8" fill="#ea3d46" ${STROKE}/>
        <circle cx="46" cy="22" r="2" fill="#ffc4c7"/>
        <path d="M49 17 Q54 12 58 14" fill="none" stroke="#489948" stroke-width="2.5" stroke-linecap="round"/>
      `)

    case 'Birthday cake':
      return birthdayCakeArt(opts.lit ?? true)

    case 'Coca-Cola':
      return wrap(`
        <ellipse cx="48" cy="84" rx="22" ry="5.5" ${SHADE}/>
        <path d="M55 29 L67 10" stroke="#ef5443" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M55 29 L67 10" stroke="#fff9e3" stroke-width="5.5" stroke-dasharray="4 5"/>
        <path d="M29 29 L67 29 L62 79 Q48 84 34 79 Z" fill="#e6f9fa" ${STROKE}/>
        <path d="M31 37 L65 37 L61 77 Q48 81 35 77 Z" fill="#5e2a1b"/>
        <rect x="37" y="42" width="9" height="9" rx="2" fill="#d2f0f2" fill-opacity="0.72" transform="rotate(-12 41 46)"/>
        <rect x="49" y="48" width="9" height="9" rx="2" fill="#d2f0f2" fill-opacity="0.72" transform="rotate(14 53 52)"/>
        <ellipse cx="48" cy="37" rx="17" ry="4.2" fill="#c78c68"/>
        <circle cx="40" cy="64" r="2" fill="#ffd9a8" opacity="0.8"/>
        <circle cx="53" cy="68" r="2.5" fill="#ffd9a8" opacity="0.8"/>
        <circle cx="47" cy="59" r="1.6" fill="#ffd9a8" opacity="0.8"/>
        <path d="M29 29 L67 29 L62 79 Q48 84 34 79 Z" fill="none" ${STROKE}/>
        <path d="M35 34 L38 72" stroke="#ffffff" stroke-opacity="0.55" stroke-width="3.6" stroke-linecap="round"/>
      `)

    case 'Lemon soda':
      return wrap(`
        <ellipse cx="48" cy="84" rx="22" ry="5.5" ${SHADE}/>
        <circle cx="64" cy="28" r="11" fill="#ffe14a" ${STROKE} stroke-width="2.5"/>
        <circle cx="64" cy="28" r="7" fill="#fff7a8"/>
        <path d="M29 29 L67 29 L62 79 Q48 84 34 79 Z" fill="#ebfcff" ${STROKE}/>
        <path d="M31 38 L65 38 L61 77 Q48 81 35 77 Z" fill="#ffe663"/>
        <rect x="37" y="45" width="9" height="9" rx="2" fill="#ffffff" fill-opacity="0.7" transform="rotate(10 41 49)"/>
        <circle cx="54" cy="54" r="2.6" fill="#ffffff"/>
        <circle cx="45" cy="65" r="2.2" fill="#ffffff"/>
        <circle cx="52" cy="69" r="1.8" fill="#ffffff"/>
        <circle cx="40" cy="58" r="1.7" fill="#ffffff"/>
        <path d="M29 29 L67 29 L62 79 Q48 84 34 79 Z" fill="none" ${STROKE}/>
        <path d="M35 34 L38 72" stroke="#ffffff" stroke-opacity="0.6" stroke-width="3.6" stroke-linecap="round"/>
      `)

    case 'Orange juice':
      return wrap(`
        <ellipse cx="48" cy="84" rx="22" ry="5.5" ${SHADE}/>
        <circle cx="65" cy="29" r="11.5" fill="#ff922b" ${STROKE} stroke-width="2.5"/>
        <circle cx="65" cy="29" r="7.5" fill="#ffd06b"/>
        <ellipse cx="56" cy="22" rx="6" ry="3.2" fill="#59b853" stroke="${INK}" stroke-width="2" transform="rotate(-32 56 22)"/>
        <path d="M29 30 L67 30 L62 79 Q48 84 34 79 Z" fill="#fff7e6" ${STROKE}/>
        <path d="M31 39 L65 39 L61 77 Q48 81 35 77 Z" fill="#ff9d2e"/>
        <ellipse cx="48" cy="39" rx="17" ry="4.2" fill="#ffbf52"/>
        <path d="M29 30 L67 30 L62 79 Q48 84 34 79 Z" fill="none" ${STROKE}/>
        <path d="M35 35 L38 72" stroke="#ffffff" stroke-opacity="0.55" stroke-width="3.6" stroke-linecap="round"/>
      `)

    case 'Drinkable yogurt':
      return wrap(`
        <ellipse cx="48" cy="84" rx="20" ry="5" ${SHADE}/>
        <path d="M51 22 L62 9" stroke="#ff7aa2" stroke-width="4.8" stroke-linecap="round"/>
        <path d="M36 22 L60 22 L57 36 C65 40 66 49 65 76 Q48 82 31 76 C30 49 31 40 39 36 Z" fill="#fff9ed" ${STROKE}/>
        <rect x="31.5" y="49" width="33" height="17" fill="#ff9bb9"/>
        <path d="M31.5 55 Q48 61 64.5 55" fill="none" stroke="#fff6e0" stroke-width="3"/>
        <path d="M36 22 L60 22 L57 36 C65 40 66 49 65 76 Q48 82 31 76 C30 49 31 40 39 36 Z" fill="none" ${STROKE}/>
        <rect x="33" y="18" width="30" height="7" rx="3.5" fill="#ef5b72" ${STROKE}/>
        <path d="M37 44 V70" stroke="#ffffff" stroke-opacity="0.6" stroke-width="3.4" stroke-linecap="round"/>
      `)

    case 'Hot chocolate (hot)':
      return wrap(`
        <ellipse cx="46" cy="83" rx="25" ry="5.5" ${SHADE}/>
        <path class="steam" d="M35 28 Q32 22 36 17 Q39 13 36 9 M47 26 Q44 20 48 15 Q51 11 48 7 M58 28 Q55 22 59 17 Q62 13 59 9" fill="none" stroke="#d9a68a" stroke-width="2.8" stroke-linecap="round"/>
        <path d="M67 45 C79 45 80 68 65 68" fill="none" stroke="#ef6043" stroke-width="8" stroke-linecap="round"/>
        <path d="M67 45 C79 45 80 68 65 68" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M22 38 L68 38 L66 74 C65 80 25 80 24 74 Z" fill="#ef6043" ${STROKE}/>
        <path d="M24 56 Q45 63 66 56" fill="none" stroke="#ffcf5c" stroke-width="4.5"/>
        <ellipse cx="45" cy="38" rx="23" ry="6.5" fill="#6f3620" ${STROKE}/>
        <rect x="31" y="31" width="10" height="8" rx="3.5" fill="#fffaf2" stroke="${INK}" stroke-width="2" transform="rotate(-8 36 35)"/>
        <rect x="42" y="33" width="10" height="8" rx="3.5" fill="#fffaf2" stroke="${INK}" stroke-width="2" transform="rotate(6 47 37)"/>
        <rect x="51" y="30" width="9.5" height="8" rx="3.5" fill="#fffaf2" stroke="${INK}" stroke-width="2" transform="rotate(14 55 34)"/>
        <path d="M29 46 V70" stroke="#ffffff" stroke-opacity="0.35" stroke-width="3.6" stroke-linecap="round"/>
      `)

    case 'Plain':
      return wrap(`
        <ellipse cx="48" cy="74" rx="26" ry="6" ${SHADE}/>
        <circle cx="48" cy="48" r="24" fill="#fff6db" ${STROKE}/>
        <path d="M35 38 C39 31 48 29 56 32" fill="none" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M69 24 L71 30 L77 32 L71 34 L69 40 L67 34 L61 32 L67 30 Z" fill="#ffd24c" stroke="${INK}" stroke-width="1.6"/>
      `)

    case 'Sprinkles':
      return wrap(`
        <ellipse cx="48" cy="74" rx="26" ry="6" ${SHADE}/>
        <circle cx="48" cy="48" r="24" fill="#fff6db" ${STROKE}/>
        ${sprinklesOn(48, 48, 22, 18)}
      `)

    case 'Chocolate chips':
      return wrap(`
        <ellipse cx="48" cy="74" rx="26" ry="6" ${SHADE}/>
        <circle cx="48" cy="48" r="24" fill="#fff6db" ${STROKE}/>
        ${chipsOn(48, 48, 20, 17)}
      `)

    case 'waiter':
      return wrap(`
        <ellipse cx="48" cy="78" rx="34" ry="7" ${SHADE}/>
        <path d="M20 62 C20 34 76 34 76 62 Z" fill="#ffdf7d" ${STROKE}/>
        <path d="M29 53 C31 43 40 39 48 39" fill="none" stroke="#fff8d9" stroke-width="4.5" stroke-linecap="round"/>
        <circle cx="48" cy="30" r="6" fill="#ffcf54" ${STROKE}/>
        <rect x="12" y="61" width="72" height="9" rx="4.5" fill="#e69a49" ${STROKE}/>
        <path d="M74 22 L76 28 L82 30 L76 32 L74 38 L72 32 L66 30 L72 28 Z" fill="#ffd24c" stroke="${INK}" stroke-width="1.5"/>
        <path d="M21 26 L22.5 30 L26.5 31.5 L22.5 33 L21 37 L19.5 33 L15.5 31.5 L19.5 30 Z" fill="#62dbbe" stroke="${INK}" stroke-width="1.4"/>
      `)

    case 'party':
      return wrap(`
        <path d="M32 60 Q28 73 36 82 M64 60 Q68 73 60 82 M48 56 V84" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
        <ellipse cx="30" cy="42" rx="15" ry="18" fill="#ff7d8d" ${STROKE}/>
        <ellipse cx="66" cy="42" rx="15" ry="18" fill="#5fd4c3" ${STROKE}/>
        <ellipse cx="48" cy="34" rx="16.5" ry="20" fill="#ffd34e" ${STROKE}/>
        <path d="M41 24 C43 20 47 19 51 20" fill="none" stroke="#ffffff" stroke-width="3.4" stroke-linecap="round"/>
        <circle cx="19" cy="20" r="3" fill="#ff7d8d"/>
        <circle cx="78" cy="22" r="3" fill="#ffd34e"/>
        <circle cx="76" cy="65" r="2.6" fill="#ff8a52"/>
        <circle cx="20" cy="67" r="2.6" fill="#5fd4c3"/>
      `)

    default:
      return wrap(`
        <ellipse cx="48" cy="78" rx="28" ry="6" ${SHADE}/>
        <circle cx="48" cy="48" r="24" fill="#ffda82" ${STROKE}/>
        <circle cx="48" cy="48" r="14" fill="#fff7df"/>
      `)
  }
}
