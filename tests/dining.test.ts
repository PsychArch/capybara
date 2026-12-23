import {
  birthday,
  BirthdayTag,
  desserts,
  drinks,
  frozen,
  mains,
  napkins,
  portion,
  shakes,
  snacks,
  SnackWindow,
  toppings,
  Tray,
} from '../src/dining/dining.ts'
import { displayMeta, menuArt, napkinArt } from '../src/dining/menuArt.ts'
import { diningAt, snackWindow, tables } from '../src/dining/places.ts'
import { waterAt } from '../src/lagoon/geography.ts'
import { constrain } from '../src/world/boundaries.ts'

import test from 'node:test'
import assert from 'node:assert/strict'

test('one action takes one bite or sip, and both must finish', () => {
  const tray = new Tray()
  tray.food = portion('Soft potatoes')
  tray.drink = portion('Chocolate milkshake (cold)')
  for (let i = 3; i; i--) {
    assert.equal(tray.food?.left, i)
    assert.equal(tray.take('food'), true)
    assert.equal(tray.drink?.left, 3)
  }
  assert.equal(tray.take('food'), false)
  assert.equal(tray.empty, false)
  for (let i = 3; i; i--) {
    assert.equal(tray.drink?.left, i)
    tray.take('drink')
  }
  assert.equal(tray.empty, true)
})

test('the window accepts a single snack, drink or pair and holds one numbered order until pickup', () => {
  const counter = new SnackWindow()
  for (const invalid of ['', ...frozen, 'Hamburger', 'Chips,Cookies']) {
    counter.place(invalid, '', 0)
    assert.equal(counter.order, undefined)
  }
  assert.deepEqual(snacks, ['Chips', ...desserts])
  let n = 0
  for (const [food, drink] of [
    ...snacks.map((item) => [item, '']),
    ...drinks.slice(0, -1).map((item) => ['', item]),
    ...shakes.map((item) => ['Cake', item + ' milkshake (cold)']),
  ]) {
    counter.place(food, drink, 5)
    counter.place('Chips', 'Coca-Cola', 6)
    assert.equal(counter.order?.number, ++n)
    assert.equal(counter.pickup(6.9), undefined)
    const result = counter.pickup(100)!
    assert.equal(result.food?.name ?? '', food)
    assert.equal(result.drink?.name ?? '', drink)
    assert.equal(counter.pickup(101), undefined)
  }
})

test('walk across the deck from either bank and reach the seats and snack window from the aisle', () => {
  for (const dir of [1, -1]) {
    const p = { x: dir > 0 ? 30 : 41, z: -4 }
    for (let i = 0; i < 110; i++) {
      p.x += dir * 0.1
      constrain(p)
      assert.equal(waterAt(p).depth, 0)
    }
    assert.ok(Math.abs(p.x - (dir > 0 ? 41 : 30)) < 0.01)
  }
  for (const target of [...tables, snackWindow]) {
    const p = { x: 36, z: -4 }
    while (p.z > target.z + 0.1) {
      const before = p.z
      p.z -= 0.1
      constrain(p)
      assert.ok(p.z < before)
    }
    for (let i = 0; i < 11; i++) {
      p.x += Math.sign(target.x - 36) * 0.1
      constrain(p)
    }
    assert.equal(diningAt(p), target === snackWindow ? 'window' : target)
  }
})

test('birthday tag is optional, stays dry and cannot score repeatedly on the same contact', () => {
  const tag = new BirthdayTag()
  assert.equal(tag.touch(0, 0, tag.friend(0, 0)), false)
  tag.start()
  assert.ok(tag.touch(0, 0, tag.friend(0, 0)))
  assert.equal(tag.touch(0.1, 0, tag.friend(0, 0.1)), false)
  assert.ok(tag.touch(2, 1, tag.friend(1, 2)))
  assert.equal(tag.score, 2)
  for (let i = 0; i < 200; i++) {
    const point = tag.friend(i % 2, i / 10)
    const check = { ...point }
    constrain(check)
    assert.deepEqual(check, point)
    assert.equal(waterAt(point).depth, 0)
  }
})

test('every menu item, topping, shake flavor and napkin has bespoke inline SVG artwork', () => {
  const fallback = menuArt('__unknown_item__')
  const items = [
    ...mains,
    ...desserts,
    ...snacks,
    ...drinks,
    ...shakes,
    ...frozen,
    ...toppings,
    birthday,
    'waiter',
    'party',
  ]
  for (const name of items) {
    const svg = menuArt(name)
    assert.match(svg, /^<svg class="food-art[^"]*" viewBox="0 0 96 96"/)
    assert.match(svg, /<\/svg>$/)
    assert.notEqual(svg, fallback, `Missing bespoke artwork for ${name}`)
  }
  assert.notEqual(menuArt('Ice cream cone', { topping: 'Plain' }), menuArt('Ice cream cone', { topping: 'Sprinkles' }))
  assert.notEqual(
    menuArt('Ice cream cup', { topping: 'Plain' }),
    menuArt('Ice cream cup', { topping: 'Chocolate chips' }),
  )
  assert.notEqual(
    menuArt('Milkshake (cold)', { flavor: 'Chocolate' }),
    menuArt('Milkshake (cold)', { flavor: 'Strawberry' }),
  )
  assert.notEqual(
    menuArt('Milkshake (cold)', { flavor: 'Vanilla' }),
    menuArt('Milkshake (cold)', { flavor: 'Chocolate' }),
  )
  assert.notEqual(menuArt(birthday, { lit: true }), menuArt(birthday, { lit: false }))
  for (const color of Object.keys(napkins) as Array<keyof typeof napkins>) {
    const svg = napkinArt(color)
    assert.ok(svg.includes(napkins[color]), `Napkin ${color} should use its swatch color`)
  }
  assert.deepEqual(displayMeta('Hot chocolate (hot)'), { title: 'Hot chocolate', badge: 'HOT', tone: 'hot' })
  assert.deepEqual(displayMeta('Milkshake (cold)'), { title: 'Milkshake', badge: 'COLD', tone: 'cold' })
  assert.deepEqual(displayMeta('Hamburger'), { title: 'Hamburger' })
})
