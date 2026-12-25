import * as T from 'three'
import { Art } from '../art/art.ts'
import { typeLabel } from '../art/lettering.ts'
import { brass, coral, cream, gold, lamp, leaf, pine, porcelain, strip, teal } from '../art/palette.ts'
import { createVendor } from '../characters/capybara.ts'
import { createCone } from '../characters/treats.ts'
import { cos, sin, tau } from '../core/math.ts'
import { birthday, frozen, napkins, type Tray } from './dining.ts'
import { tables } from './places.ts'

export function restaurant(scene: T.Scene) {
  const b = new Art()
  b.block(brass, 36, -0.46, -8, 8, 0.86, 12)
  b.made('wood', 0, () => {
    for (let i = 0; i < 40; i++) b.block(i % 3 ? 0xe6a667 : 0xf8bd79, 36, -0.04, -2.15 - i * 0.3, 8, 0.08, 0.294)
  })
  b.made('wood', 0, () => b.block(teal, 36, 1.8, -13.8, 8, 3.6, 0.2))
  b.made('wood', 2, () => {
    for (const x of [32.1, 39.9]) {
      b.block(pine, x, 1.8, -11.9, 0.18, 3.6, 3.8)
      b.block(cream, x, 0.45, -8, 0.14, 0.9, 4)
    }
  })
  for (let i = 0; i < 16; i++) {
    const x = 32.25 + i / 2
    b.block(i % 2 ? coral : cream, x, 3.73, -11.86, 0.5, 0.28, 4.5)
    b.ell(i % 2 ? coral : cream, x, 3.56, -9.64, 0.25, 0.22, 0.14)
    b.ell(lamp, x, 3.33, -9.78, 0.055, 0.055, 0.055)
  }
  // Strips of light under the awning, along the low walls and at the foot of the counter.
  b.block(strip, 36, 3.56, -9.7, 7.9, 0.035, 0.05)
  b.block(strip, 36, 3.5, -13.66, 7.7, 0.035, 0.05)
  for (const x of [32.1, 39.9]) b.block(strip, x, 0.91, -8, 0.05, 0.025, 4)
  b.block(strip, 38.35, 0.09, -10.17, 3.08, 0.03, 0.03)
  b.block(pine, 38.35, 0.55, -10.38, 3.12, 1.1, 0.4)
  b.block(gold, 38.35, 1.12, -10.38, 3.24, 0.1, 0.68)
  function sign(text: string, x: number, y: number, z: number, w: number) {
    b.block(gold, x, y, z, w + 0.18, w / 6 + 0.18, 0.14)
    b.block(pine, x, y, z + 0.06, w, w / 6, 0.12)
    const letters = new T.Mesh(new T.PlaneGeometry(w, w / 6), typeLabel(text))
    letters.position.set(x, y, z + 0.13)
    scene.add(letters)
  }
  sign('Capy Restaurant', 36, 4.28, -9.72, 6.4)
  sign('Capy Snack Window', 38.28, 2.86, -10.21, 3.32)
  for (const table of tables)
    b.frame(table.x, 0, table.z, 0, () => {
      b.disc(pine, 0.4, 0.16, 0.8)
      b.disc(teal, 0.83, 0.84, 0.13)
      b.disc(cream, 0.91, 0.81, 0.04)
      b.block(coral, 0, 0.46, -1.12, 0.85, 0.16, 0.77)
      b.block(coral, 0, 0.95, -1.47, 0.85, 1, 0.12)
      for (const x of [-0.3, 0.3]) b.block(brass, x, 0.2, -1.12, 0.1, 0.4, 0.55)
      if (table.name === 'Indoor') return
      // Keep the pole clear of the tray and the seated camera.
      const pole = table.x < 36 ? -0.66 : 0.66
      b.frame(pole, 0, -0.25, 0, () => {
        b.rod(brass, [0, 0.93, 0.59], [0, 3.75, 0.59], 0.047)
        b.ell(gold, 0, 3.78, 0.59, 0.13, 0.14, 0.13)
        for (let i = 0; i < 12; i++) {
          const stripe = new T.CylinderGeometry(0.04, 1.64, 0.72, 5, 1, false, (i * tau) / 12, tau / 12)
          b.add(stripe, i % 2 ? coral : porcelain, 0, 3.4, 0.59)
        }
      })
    })
  b.build(scene)
  const waiter = createVendor(81)
  scene.add(waiter.root)
  return waiter
}

// Each tray part has a finite set of models. Reuse the geometry between orders.
const models = new Map<string, T.Group>()
function model(name: string, draw: (b: Art, group: T.Group) => void) {
  if (!models.has(name)) {
    const group = new T.Group(),
      b = new Art()
    draw(b, group)
    b.build(group)
    models.set(name, group)
  }
  return models.get(name)!.clone()
}

export function serving(tray: Tray, lit: boolean) {
  const group = new T.Group()
  const food = tray.food,
    drink = tray.drink
  const ice = food && frozen.find((item) => food.name.startsWith(item))
  if (ice && food) {
    const item = model(food.name, (b, g) => {
      if (ice === frozen[0]) g.add(createCone())
      else if (ice === frozen[1]) {
        b.disc(teal, 0.14, 0.14, 0.28, 0.19)
        b.rim(cream, 0.28, 0.19, 0.018)
        b.ell(0xffa5a1, 0, 0.34, 0, 0.18, 0.18, 0.18)
      } else {
        b.block(brass, 0, 0.13, 0, 0.055, 0.26, 0.038)
        for (const [i, color] of [coral, cream, teal].entries())
          b.block(color, 0, 0.25 + i * 0.12, 0, 0.23, 0.125, 0.12)
      }
      if (food.name.includes(' · '))
        for (let i = 0; i < 18; i++) {
          const r = 0.04 + (i % 3) * 0.04
          b.ell(
            food.name.includes('chips') ? 0x612d1b : [gold, coral, teal][i % 3],
            r * sin(i * 4),
            0.55 - 5 * r * r,
            r * cos(i * 4),
            0.018,
            0.015,
            0.015,
          )
        }
    })
    item.scale.setScalar(0.55 + food.left * 0.15)
    group.add(item)
    return group
  }
  group.add(
    model(tray.napkin, (b) => {
      b.block(pine, 0, 0.02, 0, 1.18, 0.04, 0.72)
      b.block(parseInt(napkins[tray.napkin].slice(1), 16), 0, 0.05, 0, 1.12, 0.02, 0.66)
    }),
  )
  if (food) {
    const name = food.name
    const bowl = ['Soft potatoes', 'Pasta', 'Salad'].includes(name)
    const dish = model(bowl ? 'bowl' : 'plate', (b) => {
      b.disc(porcelain, bowl ? 0.1 : 0.03, 0.18, bowl ? 0.2 : 0.06, 0.3)
      b.rim(teal, bowl ? 0.2 : 0.06, 0.29, 0.012)
    })
    dish.position.set(-0.14, 0.06, 0)
    const meal = model(name, (b) => {
      if (name === 'Hamburger') {
        for (const [i, color] of [gold, brass, leaf, gold].entries()) b.disc(color, 0.036 + i * 0.07, 0.2, 0.072)
        b.ell(gold, 0, 0.27, 0, 0.2, 0.08, 0.2)
      } else if (name === 'Caramel apple') {
        b.ell(0xcb6525, 0, 0.17, 0, 0.18, 0.18, 0.18)
        b.block(cream, 0, 0.43, 0, 0.03, 0.23, 0.03)
      } else if (name === 'Steak') b.ell(0x933b26, 0, 0.06, 0, 0.23, 0.09, 0.16)
      else if (name === 'Chips') {
        for (let i = 0; i < 9; i++) b.block(gold, sin(i) * 0.14, 0.07, cos(i) * 0.1, 0.045, 0.14, 0.16)
      } else if (bowl) {
        const color = name === 'Salad' ? leaf : name === 'Pasta' ? gold : cream
        for (let i = 0; i < 8; i++) b.ell(color, sin(i) * 0.14, 0.04, cos(i) * 0.14, 0.105, 0.09, 0.105)
      } else {
        const cake = name.includes('cake') || name === 'Cake'
        b.disc(gold, cake ? 0.13 : 0.04, 0.23, cake ? 0.26 : 0.08)
        if (cake) b.disc(0xff9caa, 0.28, 0.25, 0.06)
        for (let i = 0; i < 7; i++)
          b.ell(name === 'Cookies' ? brass : coral, sin(i) * 0.15, cake ? 0.32 : 0.09, cos(i) * 0.15, 0.04, 0.022, 0.04)
        if (name === birthday) for (const x of [-0.1, 0, 0.1]) b.block(teal, x, 0.41, 0, 0.025, 0.21, 0.025)
      }
    })
    if (lit)
      meal.add(
        model('flames', (b) => {
          for (const x of [-0.1, 0, 0.1]) b.ell(lamp, x, 0.56, 0, 0.032, 0.063, 0.032)
        }),
      )
    meal.position.y = bowl ? 0.2 : 0.06
    meal.scale.setScalar(food.left / 3)
    dish.add(meal)
    group.add(dish)
  }
  if (drink) {
    const cup = model(drink.name, (b) => {
      const hot = drink.name.startsWith('Hot')
      b.disc(hot ? coral : teal, 0.2, 0.112, 0.4, 0.14)
      b.rim(cream, 0.4, 0.14, 0.014)
      b.disc(
        drink.name.startsWith('Orange')
          ? gold
          : /yogurt|Vanilla/.test(drink.name)
            ? cream
            : drink.name.startsWith('Strawberry')
              ? 0xff91ae
              : brass,
        0.4,
        0.13,
        0.01,
      )
      if (!hot) b.block(coral, 0.04, 0.49, 0, 0.024, 0.2, 0.024)
    })
    cup.position.set(0.37, 0.06, 0)
    cup.scale.y = drink.left / 3
    group.add(cup)
  }
  return group
}
