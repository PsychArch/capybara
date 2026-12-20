import * as T from 'three'
import { birthday, desserts, drinks, frozen, mains, napkins, portion, shakes, snacks, SnackWindow, toppings, Tray } from './dining.ts'
import { diningAt, snackWindow } from './layout.ts'
import { restaurant, serving } from './restaurantArt.ts'
import type { ParkAudio } from './audio.ts'

type Table = Exclude<ReturnType<typeof diningAt>, 'window' | undefined>
type Service = 'window' | 'creamery' | Table
export function createRestaurant(scene: T.Scene, audio: ParkAudio, carry: (item?: T.Group) => void,
  leave: () => void, party: () => void) {
  const waiter = restaurant(scene)
  const card = new T.Group()
  const menuCard = new T.Mesh(new T.BoxGeometry(0.42, 0.54, 0.04), new T.MeshStandardMaterial({ color: 0xffda73 }))
  menuCard.position.y = 0.25
  card.add(menuCard)
  const counter = new SnackWindow()
  const dialog = document.querySelector<HTMLDialogElement>('#dining')!
  const pack = document.querySelector<HTMLElement>('#pack')!
  const receipt = document.querySelector<HTMLElement>('#receipt')!
  let table: Table | undefined
  let tray = new Tray()
  let platter: T.Group | undefined
  let biteUntil = 0, songUntil = 0
  let candles = false, now = 0, ready = false
  let delivery: { start: number; arrive: () => void } | undefined

  function page(title: string, close = 'Leave') {
    dialog.innerHTML = '<h2></h2><div class="courses"></div><footer></footer>'
    dialog.querySelector('h2')!.textContent = title
    button(close, exit, dialog.querySelector('footer')!)
    if (!dialog.open) dialog.showModal()
    dialog.scrollTop = 0
  }
  function button(text: string, click: () => void, parent: Element = dialog.querySelector('.courses')!) {
    const b = document.createElement('button')
    b.textContent = text
    b.onclick = click
    parent.append(b)
    return b
  }
  function select(label: string, items: string[], placeholder?: string) {
    const row = document.createElement('label')
    row.textContent = label
    const input = document.createElement('select')
    if (placeholder) input.add(new Option(placeholder, ''))
    for (const name of items) input.add(new Option(name))
    row.append(input)
    dialog.querySelector('.courses')!.append(row)
    return input
  }
  function exit() {
    delivery = undefined
    waiter.setTreat()
    dialog.close()
    if (table) {
      table = undefined
      platter?.removeFromParent()
      tray = new Tray()
      candles = false
      leave()
    }
  }
  dialog.oncancel = e => { e.preventDefault(); exit() }
  function deliver(arrive: () => void) {
    page('Here comes your waiter…')
    const item = tray.empty ? card : serving(tray, candles)
    item.scale.setScalar(0.75)
    waiter.setTreat(item)
    delivery = { start: now, arrive }
  }
  function draw() {
    platter?.removeFromParent()
    platter = tray.empty ? undefined : serving(tray, candles)
    if (table && platter) {
      platter.position.set(table.x, 0.94, table.z)
      scene.add(platter)
    } else if (!table) {
      platter?.scale.setScalar(tray.food && frozen.some(f => tray.food!.name.startsWith(f)) ? 1 : 0.56)
      carry(platter)
    }
    pack.hidden = !!table || tray.empty
    pack.replaceChildren()
    if (!table) portions(pack)
  }
  function portions(parent: Element) {
    for (const kind of ['food', 'drink'] as const) {
      const item = tray[kind]
      if (!item) continue
      const b = button((kind === 'food' ? 'Bite ' : 'Sip ') + item.name + ' · ' + item.left, () => take(kind), parent)
      b.dataset.kind = kind
      b.style.setProperty('--left', item.left * 100 / 3 + '%')
    }
  }
  function take(kind: 'food' | 'drink') {
    if (candles || !tray.take(kind)) return
    biteUntil = now + 0.72
    audio.effect('eat')
    draw()
    if (table) {
      if (!tray.empty) meal()
      else if (course === 'main') dessert()
      else if (course === 'birthday') {
        page('Happy Birthday!')
        button('Play tag & swim with friends', () => { exit(); party() }).focus()
      } else exit()
    }
    const parent = table ? dialog : pack
    const next = parent.querySelector<HTMLButtonElement>('[data-kind=' + kind + ']') ??
      parent.querySelector<HTMLButtonElement>('[data-kind]')
    next?.focus({ preventScroll: true })
  }
  let course: 'main' | 'dessert' | 'birthday' = 'main'
  function meal() {
    page(candles ? '♪ Happy Birthday to you! ♪' : table!.name + ' table')
    const body = dialog.querySelector('.courses')!
    if (candles) {
      songUntil = now + 7.2
      audio.effect('birthday')
      button('Blow out candles', () => {
        candles = false
        audio.effect('wave')
        draw()
        meal()
      }).focus()
    } else {
      portions(body)
      body.querySelector('button')!.focus()
    }
    const color = select('Napkin', Object.keys(napkins))
    color.value = tray.napkin
    color.onchange = () => { tray.napkin = color.value as keyof typeof napkins; draw() }
  }
  function cake() {
    course = 'birthday'
    tray.food = portion(birthday)
    candles = true
    deliver(() => {
      draw()
      meal()
    })
  }
  function dessert() {
    page('Room for dessert?', 'No thanks')
    for (const name of desserts) button(name, () => {
      course = 'dessert'
      tray.food = portion(name)
      deliver(() => { draw(); meal() })
    })
    button('Pretend birthday', cake)
    dialog.querySelector('button')!.focus()
  }
  function menu(window: boolean) {
    page(window ? 'Capy Snack Window' : 'Capy Restaurant')
    const food = select(window ? 'One snack or dessert' : 'Food', window ? snacks : mains, window ? 'No snack' : 'Choose food')
    const drink = select('Drink', drinks, window ? 'No drink' : 'Choose drink')
    const flavor = select('Milkshake flavor', shakes)
    const confirm = button(window ? 'Place order' : 'Order meal', () => {
      const beverage = drink.value === drinks.at(-1) ? flavor.value + ' milkshake (cold)' : drink.value
      if (window) {
        counter.place(food.value, beverage, now)
        exit()
      } else {
        course = 'main'
        tray.food = portion(food.value)
        tray.drink = portion(beverage)
        deliver(() => {
          draw()
          meal()
        })
      }
    })
    if (!window) button('Pretend birthday', cake)
    function update() {
      flavor.parentElement!.hidden = drink.value !== drinks.at(-1)
      confirm.disabled = window ? !food.value && !drink.value : !food.value || !drink.value
    }
    food.onchange = drink.onchange = update
    update()
    food.focus()
  }
  function open(service: Service) {
    if (service === 'creamery') {
      page('Capy Creamery')
      const base = select('Treat', frozen)
      const topping = select('Topping', toppings)
      base.onchange = () => { topping.parentElement!.hidden = base.value === 'Ice pop' }
      button('Take treat', () => {
        const extra = base.value !== 'Ice pop' && topping.selectedIndex ? ' · ' + topping.value : ''
        tray.food = portion(base.value + extra)
        draw()
        exit()
      })
      base.focus()
    } else if (service === 'window') {
      if (!counter.order) menu(true)
      else {
        const pickup = counter.pickup(now)
        if (pickup) {
          tray = pickup
          audio.effect('treat')
          draw()
        }
      }
    } else {
      table = service
      deliver(() => menu(false))
    }
  }
  function tick(t: number, dt: number, cam: T.Vector3) {
    now = t
    const order = counter.order
    if (order && !ready && now >= order.ready) audio.effect('bell')
    ready = !!order && now >= order.ready
    const status = order ? '#' + order.number + (ready ? ' ready · Pick up at Capy Snack Window' : ' · Preparing…') : ''
    if (receipt.textContent !== status) receipt.textContent = status
    const pos = waiter.root.position
    const progress = delivery ? Math.min(1, (now - delivery.start) / 1.15) : 1
    const spot = table ?? snackWindow
    const side = spot.x < 36 ? 1.32 : -1.32
    pos.set(table ? spot.x + side : 38.25, 0, table ? spot.z + 1.65 * (1 - progress) : -11.12)
    waiter.root.rotation.y = table ? Math.atan2(-side, spot.z - pos.z) : 0
    if (delivery && progress === 1) {
      const { arrive } = delivery
      delivery = undefined
      waiter.setTreat()
      audio.effect('treat')
      arrive()
    }
    waiter.update(t, dt, delivery ? 'walk' : table && t < songUntil ? 'talk' : 'idle', pos.distanceTo(cam))
  }
  return { open, tick, dialog, pack, take,
    get seated() { return table },
    get biting() { return now < biteUntil },
    get first() { return tray.food ? 'food' as const : 'drink' as const },
    get pickup() { return counter.order ? '#' + counter.order.number + (ready ? ' · Pick up' : ' · Preparing…') : 'Capy Snack Window' },
  }
}
