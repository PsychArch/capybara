import * as T from 'three'
import { birthday, desserts, drinks, frozen, mains, napkins, portion, shakes, snacks, SnackWindow, toppings, Tray } from './dining.ts'
import { diningAt, snackWindow } from '../world/layout.ts'
import { displayMeta, menuArt, napkinArt, type ArtOptions } from './menuArt.ts'
import { restaurant, serving } from './restaurantArt.ts'
import type { ParkAudio } from '../audio/parkAudio.ts'

type Table = Exclude<ReturnType<typeof diningAt>, 'window' | undefined>
type Service = 'window' | 'creamery' | Table
type Theme = 'bistro' | 'window' | 'creamery' | 'dessert' | 'party' | 'table'
type DialogSize = 'menu' | 'compact'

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

  function page(title: string, opts: { subtitle?: string; eyebrow?: string; close?: string; theme?: Theme; size?: DialogSize } = {}) {
    const { subtitle = '', eyebrow = '', close = 'Leave', theme = 'bistro', size = 'compact' } = opts
    dialog.dataset.theme = theme
    dialog.dataset.size = size
    dialog.innerHTML =
      '<div class="menu-shell">' +
        '<header class="menu-head">' +
          '<div class="menu-awning" aria-hidden="true"></div>' +
          '<div class="menu-title-wrap">' +
            '<span class="menu-eyebrow"></span>' +
            '<h2></h2>' +
            '<p class="menu-sub"></p>' +
          '</div>' +
        '</header>' +
        '<div class="courses"></div>' +
        '<footer class="menu-foot"><div class="foot-summary" hidden></div><div class="foot-actions"></div></footer>' +
      '</div>'
    const eyebrowEl = dialog.querySelector<HTMLElement>('.menu-eyebrow')!
    eyebrowEl.textContent = eyebrow
    eyebrowEl.hidden = !eyebrow
    dialog.querySelector('h2')!.textContent = title
    const subEl = dialog.querySelector<HTMLElement>('.menu-sub')!
    subEl.textContent = subtitle
    subEl.hidden = !subtitle
    const leaveBtn = button(close, exit, dialog.querySelector('.foot-actions')!, 'btn-ghost')
    leaveBtn.dataset.role = 'leave'
    if (!dialog.open) dialog.showModal()
    dialog.querySelector('.courses')!.scrollTop = 0
  }

  function button(text: string, click: () => void, parent: Element = dialog.querySelector('.courses')!, cls = '') {
    const b = document.createElement('button')
    b.type = 'button'
    if (cls) b.className = cls
    b.textContent = text
    b.onclick = click
    parent.append(b)
    return b
  }

  function section(heading: string, parent: Element = dialog.querySelector('.courses')!) {
    const wrap = document.createElement('section')
    wrap.className = 'menu-section'
    const top = document.createElement('div')
    top.className = 'section-head'
    const h3 = document.createElement('h3')
    h3.textContent = heading
    const status = document.createElement('span')
    status.className = 'section-pill'
    top.append(h3, status)
    const grid = document.createElement('div')
    grid.className = 'card-grid'
    wrap.append(top, grid)
    parent.append(wrap)
    return { wrap, grid, status }
  }

  function foodCard(name: string, click: () => void, opts: ArtOptions & { className?: string; subtitle?: string } = {}) {
    const meta = displayMeta(name)
    const b = document.createElement('button')
    b.type = 'button'
    b.className = 'menu-card' + (opts.className ? ' ' + opts.className : '')
    b.setAttribute('aria-pressed', 'false')
    b.onclick = click
    const badge = meta.badge ? `<span class="temp-tag is-${meta.tone}">${meta.badge}</span>` : ''
    const sub = opts.subtitle ? `<span class="card-sub">${opts.subtitle}</span>` : ''
    b.innerHTML =
      `<span class="card-check" aria-hidden="true">✓</span>` +
      badge +
      `<span class="card-art">${menuArt(name, opts)}</span>` +
      `<span class="card-name"></span>` +
      sub
    b.querySelector('.card-name')!.textContent = meta.title
    return b
  }

  function setSummary(items: Array<{ label: string; art?: string; empty?: boolean }>) {
    const summary = dialog.querySelector<HTMLElement>('.foot-summary')!
    summary.replaceChildren()
    summary.hidden = items.length === 0
    for (const item of items) {
      const chip = document.createElement('div')
      chip.className = 'tray-chip' + (item.empty ? ' is-empty' : '')
      if (item.art) {
        const icon = document.createElement('span')
        icon.className = 'chip-art'
        icon.innerHTML = item.art
        chip.append(icon)
      }
      const text = document.createElement('span')
      text.className = 'chip-text'
      text.textContent = item.label
      chip.append(text)
      summary.append(chip)
    }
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
    const bringingMenu = tray.empty
    page('Here comes your waiter…', {
      eyebrow: table ? table.name + ' table' : 'Capy Restaurant',
      subtitle: bringingMenu ? 'Bringing our illustrated menu to your table' : 'Fresh from the kitchen to your table',
      theme: candles ? 'party' : 'table',
      size: 'compact',
    })
    const body = dialog.querySelector('.courses')!
    const stage = document.createElement('div')
    stage.className = 'hero-stage is-waiting'
    stage.innerHTML =
      `<div class="hero-art">${candles ? menuArt(birthday, { lit: true }) : menuArt('waiter')}</div>` +
      `<div class="wait-dots" aria-hidden="true"><span></span><span></span><span></span></div>`
    body.append(stage)
    const item = bringingMenu ? card : serving(tray, candles)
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
    if (!table) portions(pack, true)
  }

  function portions(parent: Element, compactHud = false) {
    for (const kind of ['food', 'drink'] as const) {
      const item = tray[kind]
      if (!item) continue
      const meta = displayMeta(item.name)
      const b = document.createElement('button')
      b.type = 'button'
      b.dataset.kind = kind
      b.style.setProperty('--left', item.left * 100 / 3 + '%')
      b.onclick = () => take(kind)
      const verb = kind === 'food' ? 'Bite' : 'Sip'
      if (compactHud) {
        b.className = 'pack-pill'
        b.innerHTML =
          `<span class="pack-art">${menuArt(item.name, { lit: false })}</span>` +
          `<span class="pack-label"></span>` +
          `<span class="pack-count">${item.left}</span>`
        b.querySelector('.pack-label')!.textContent = `${verb} ${meta.title}`
      } else {
        b.className = 'portion-card'
        const pips = [0, 1, 2].map(i => `<span class="pip${i < item.left ? ' is-full' : ''}"></span>`).join('')
        b.innerHTML =
          `<span class="portion-art">${menuArt(item.name, { lit: false })}</span>` +
          `<span class="portion-info">` +
            `<span class="portion-verb">${verb}</span>` +
            `<span class="portion-name"></span>` +
          `</span>` +
          `<span class="portion-meter" aria-label="${item.left} left">${pips}</span>`
        b.querySelector('.portion-name')!.textContent = meta.title
      }
      parent.append(b)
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
        page('Happy Birthday!', {
          eyebrow: 'Celebration time',
          subtitle: 'Ready to play birthday tag & splash with friends?',
          theme: 'party',
          size: 'compact',
        })
        const body = dialog.querySelector('.courses')!
        const stage = document.createElement('div')
        stage.className = 'hero-stage'
        stage.innerHTML = `<div class="hero-art">${menuArt('party')}</div>`
        body.append(stage)
        const actions = dialog.querySelector('.foot-actions')!
        const play = button('Play tag & swim with friends', () => { exit(); party() }, actions, 'btn-primary')
        actions.prepend(play)
        play.focus()
      } else exit()
    }
    const parent = table ? dialog : pack
    const next = parent.querySelector<HTMLButtonElement>('[data-kind=' + kind + ']') ??
      parent.querySelector<HTMLButtonElement>('[data-kind]')
    next?.focus({ preventScroll: true })
  }

  let course: 'main' | 'dessert' | 'birthday' = 'main'

  function meal() {
    page(candles ? '♪ Happy Birthday to you! ♪' : table!.name + ' table', {
      eyebrow: candles ? 'Make a wish!' : 'Bon appétit',
      subtitle: candles ? 'Tap below to blow out all three candles' : 'Enjoy each bite and sip at your own pace',
      theme: candles ? 'party' : 'table',
      size: 'compact',
    })
    const body = dialog.querySelector('.courses')!
    const actions = dialog.querySelector('.foot-actions')!
    if (candles) {
      songUntil = now + 7.2
      audio.effect('birthday')
      const stage = document.createElement('div')
      stage.className = 'hero-stage is-birthday'
      stage.innerHTML = `<div class="hero-art">${menuArt(birthday, { lit: true })}</div>`
      body.append(stage)
      const blow = button('Blow out candles', () => {
        candles = false
        audio.effect('wave')
        draw()
        meal()
      }, actions, 'btn-primary')
      actions.prepend(blow)
      blow.focus()
    } else {
      const list = document.createElement('div')
      list.className = 'portion-list'
      body.append(list)
      portions(list, false)
      list.querySelector<HTMLButtonElement>('button')?.focus()
    }
    const nap = section('Table napkin', body)
    nap.grid.className = 'napkin-row'
    nap.status.textContent = tray.napkin
    const keys = Object.keys(napkins) as Array<keyof typeof napkins>
    const buttons = keys.map(name => {
      const b = document.createElement('button')
      b.type = 'button'
      b.className = 'napkin-card'
      b.style.setProperty('--swatch', napkins[name])
      b.setAttribute('aria-pressed', String(tray.napkin === name))
      b.innerHTML =
        `<span class="napkin-art">${napkinArt(name)}</span>` +
        `<span class="napkin-name">${name}</span>`
      b.onclick = () => {
        tray.napkin = name
        nap.status.textContent = name
        buttons.forEach((btn, i) => btn.setAttribute('aria-pressed', String(keys[i] === name)))
        draw()
      }
      nap.grid.append(b)
      return b
    })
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
    page('Room for dessert?', {
      eyebrow: 'Capy Bakery',
      subtitle: 'Pick a sweet treat or celebrate with birthday cake',
      close: 'No thanks',
      theme: 'dessert',
      size: 'menu',
    })
    const body = dialog.querySelector('.courses')!
    const sweetSec = section('Fresh desserts', body)
    sweetSec.status.textContent = 'Tap to order'
    sweetSec.grid.classList.add('grid-two')
    const cards = desserts.map(name => {
      const cardBtn = foodCard(name, () => {
        course = 'dessert'
        tray.food = portion(name)
        deliver(() => { draw(); meal() })
      }, { className: 'is-dessert' })
      sweetSec.grid.append(cardBtn)
      return cardBtn
    })
    const bday = document.createElement('button')
    bday.type = 'button'
    bday.className = 'birthday-banner'
    bday.innerHTML =
      `<span class="banner-art">${menuArt(birthday, { lit: true })}</span>` +
      `<span class="banner-copy"><strong>Pretend birthday</strong><small>Cake, song, candles &amp; party tag</small></span>` +
      `<span class="banner-go" aria-hidden="true">→</span>`
    bday.onclick = cake
    body.append(bday)
    cards[0]?.focus({ preventScroll: true })
  }

  function menu(windowMode: boolean) {
    page(windowMode ? 'Capy Snack Window' : 'Capy Restaurant', {
      eyebrow: windowMode ? 'Quick takeaway' : 'Table service',
      subtitle: windowMode ? 'Pick a snack, a drink, or both to carry along' : 'Choose a main dish & a drink for your table',
      theme: windowMode ? 'window' : 'bistro',
      size: 'menu',
    })
    const body = dialog.querySelector('.courses')!
    const actions = dialog.querySelector('.foot-actions')!
    const foodItems = windowMode ? snacks : mains
    let chosenFood = ''
    let chosenDrink = ''
    let chosenShake = shakes[0]

    const foodSec = section(windowMode ? 'Snacks & desserts' : 'Main dishes', body)
    if (!windowMode) foodSec.grid.classList.add('grid-four')
    const foodButtons = foodItems.map(name => {
      const b = foodCard(name, () => {
        chosenFood = windowMode && chosenFood === name ? '' : name
        update()
      })
      foodSec.grid.append(b)
      return { name, btn: b }
    })

    const drinkSec = section('Drinks', body)
    const drinkButtons = drinks.map(name => {
      const b = foodCard(name, () => {
        const wasShake = chosenDrink === drinks.at(-1)
        chosenDrink = windowMode && chosenDrink === name ? '' : name
        update()
        if (!wasShake && chosenDrink === drinks.at(-1)) {
          shakeSec.wrap.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
        }
      }, name === drinks.at(-1) ? { flavor: chosenShake } : {})
      drinkSec.grid.append(b)
      return { name, btn: b }
    })

    const shakeSec = section('Milkshake flavor', body)
    shakeSec.wrap.classList.add('is-subpanel')
    shakeSec.grid.classList.add('grid-three')
    const shakeButtons = shakes.map(flavor => {
      const b = foodCard(flavor, () => {
        chosenShake = flavor
        update()
      }, { flavor })
      shakeSec.grid.append(b)
      return { flavor, btn: b }
    })

    const confirm = button(windowMode ? 'Place order' : 'Order meal', () => {
      const beverage = chosenDrink === drinks.at(-1) ? chosenShake + ' milkshake (cold)' : chosenDrink
      if (windowMode) {
        counter.place(chosenFood, beverage, now)
        exit()
      } else {
        course = 'main'
        tray.food = portion(chosenFood)
        tray.drink = portion(beverage)
        deliver(() => {
          draw()
          meal()
        })
      }
    }, actions, 'btn-primary')
    actions.prepend(confirm)

    if (!windowMode) {
      const bday = document.createElement('button')
      bday.type = 'button'
      bday.className = 'btn-birthday'
      bday.innerHTML = `<span class="mini-art">${menuArt(birthday, { lit: true })}</span><span>Pretend birthday</span>`
      bday.onclick = cake
      confirm.after(bday)
    }

    function update() {
      const isShake = chosenDrink === drinks.at(-1)
      const beverageLabel = isShake ? chosenShake + ' milkshake' : displayMeta(chosenDrink).title
      foodButtons.forEach(({ name, btn }) => btn.setAttribute('aria-pressed', String(name === chosenFood)))
      drinkButtons.forEach(({ name, btn }) => {
        btn.setAttribute('aria-pressed', String(name === chosenDrink))
        if (name === drinks.at(-1)) {
          btn.querySelector('.card-art')!.innerHTML = menuArt(name, { flavor: isShake ? chosenShake : undefined })
        }
      })
      shakeButtons.forEach(({ flavor, btn }) => btn.setAttribute('aria-pressed', String(flavor === chosenShake)))
      shakeSec.wrap.hidden = !isShake
      foodSec.status.textContent = chosenFood ? displayMeta(chosenFood).title : windowMode ? 'Optional' : 'Pick 1'
      foodSec.status.classList.toggle('is-picked', !!chosenFood)
      drinkSec.status.textContent = chosenDrink ? beverageLabel : windowMode ? 'Optional' : 'Pick 1'
      drinkSec.status.classList.toggle('is-picked', !!chosenDrink)
      shakeSec.status.textContent = chosenShake

      const chips: Array<{ label: string; art?: string; empty?: boolean }> = []
      if (chosenFood) chips.push({ label: displayMeta(chosenFood).title, art: menuArt(chosenFood) })
      else chips.push({ label: windowMode ? 'No snack' : 'Pick a main', empty: true })
      if (chosenDrink) {
        chips.push({
          label: beverageLabel,
          art: menuArt(chosenDrink, isShake ? { flavor: chosenShake } : {}),
        })
      } else chips.push({ label: windowMode ? 'No drink' : 'Pick a drink', empty: true })
      setSummary(chips)

      confirm.disabled = windowMode ? !chosenFood && !chosenDrink : !chosenFood || !chosenDrink
    }
    update()
    foodButtons[0]?.btn.focus({ preventScroll: true })
  }

  function open(service: Service) {
    if (service === 'creamery') {
      page('Capy Creamery', {
        eyebrow: 'Frozen treats',
        subtitle: 'Choose a chilled treat and customize your topping',
        theme: 'creamery',
        size: 'menu',
      })
      const body = dialog.querySelector('.courses')!
      const actions = dialog.querySelector('.foot-actions')!
      let chosenTreat = frozen[0]
      let chosenTopping = toppings[0]

      const treatSec = section('Frozen treat', body)
      treatSec.grid.classList.add('grid-three')
      const treatButtons = frozen.map(name => {
        const b = foodCard(name, () => {
          chosenTreat = name
          update()
        }, { topping: chosenTopping })
        treatSec.grid.append(b)
        return { name, btn: b }
      })

      const topSec = section('Topping', body)
      topSec.wrap.classList.add('is-subpanel')
      topSec.grid.classList.add('grid-three')
      const topButtons = toppings.map(name => {
        const b = foodCard(name, () => {
          chosenTopping = name
          update()
        })
        topSec.grid.append(b)
        return { name, btn: b }
      })

      const takeBtn = button('Take treat', () => {
        const extra = chosenTreat !== 'Ice pop' && chosenTopping !== toppings[0] ? ' · ' + chosenTopping : ''
        tray.food = portion(chosenTreat + extra)
        draw()
        exit()
      }, actions, 'btn-primary')
      actions.prepend(takeBtn)

      function update() {
        const hasTopping = chosenTreat !== 'Ice pop'
        treatButtons.forEach(({ name, btn }) => {
          btn.setAttribute('aria-pressed', String(name === chosenTreat))
          if (name !== 'Ice pop') {
            btn.querySelector('.card-art')!.innerHTML = menuArt(name, { topping: chosenTopping })
          }
        })
        topButtons.forEach(({ name, btn }) => btn.setAttribute('aria-pressed', String(name === chosenTopping)))
        topSec.wrap.hidden = !hasTopping
        treatSec.status.textContent = chosenTreat
        treatSec.status.classList.add('is-picked')
        topSec.status.textContent = chosenTopping
        topSec.status.classList.add('is-picked')
        const fullLabel = hasTopping && chosenTopping !== toppings[0] ? `${chosenTreat} · ${chosenTopping}` : chosenTreat
        setSummary([{ label: fullLabel, art: menuArt(chosenTreat, hasTopping ? { topping: chosenTopping } : {}) }])
      }
      update()
      treatButtons[0]?.btn.focus({ preventScroll: true })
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
