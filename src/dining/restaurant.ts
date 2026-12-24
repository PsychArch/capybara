import * as T from 'three'
import type { ParkAudio } from '../audio/parkAudio.ts'
import { append, get } from '../ui/dom.ts'
import { openCreameryMenu } from './creameryMenu.ts'
import { birthday, desserts, frozen, napkins, portion, SnackWindow, Tray } from './dining.ts'
import { menuArt, napkinArt } from './menuArt.ts'
import { MenuPage, richButton } from './menuPage.ts'
import { openOrderMenu } from './orderMenu.ts'
import { snackWindow, type Table } from './places.ts'
import { showPortions } from './portions.ts'
import { restaurant, serving } from './restaurantArt.ts'

export type Service = 'window' | 'creamery' | Table
type Course = 'main' | 'dessert' | 'birthday'

const deliveryTime = 1.15,
  biteTime = 0.72,
  songTime = 7.2

function createMenuCard() {
  const card = new T.Group()
  const board = new T.Mesh(new T.BoxGeometry(0.42, 0.54, 0.04), new T.MeshStandardMaterial({ color: 0xffda73 }))
  board.position.y = 0.25
  card.add(board)
  return card
}

/** Runs table service, the snack window and the creamery, from the first menu to the last bite. */
export function createRestaurant(
  scene: T.Scene,
  audio: ParkAudio,
  guest: {
    /** Hold a takeaway tray, or nothing once it is finished. */
    carry: (item?: T.Group) => void
    /** Get up from the table. */
    leave: () => void
    /** Go and play after a birthday. */
    party: () => void
  },
) {
  const waiter = restaurant(scene)
  const menuCard = createMenuCard()
  const counter = new SnackWindow()
  const page = new MenuPage(exit)
  const pack = get('pack'),
    receipt = get('receipt')
  let table: Table | undefined
  let tray = new Tray()
  let platter: T.Group | undefined
  let course: Course = 'main'
  let candles = false
  let now = 0,
    biteUntil = 0,
    songUntil = 0
  /** Whether the order at the snack window is ready. */
  let ready = false
  let delivery: { start: number; arrive: () => void } | undefined

  function exit() {
    delivery = undefined
    waiter.setTreat()
    page.dialog.close()
    if (!table) return
    table = undefined
    platter?.removeFromParent()
    tray = new Tray()
    candles = false
    guest.leave()
  }

  /** Put what is left on the table, or in the player's paw. */
  function arrange() {
    platter?.removeFromParent()
    platter = tray.empty ? undefined : serving(tray, candles)
    if (table && platter) {
      platter.position.set(table.x, 0.94, table.z)
      scene.add(platter)
    } else if (!table) {
      const isFrozen = frozen.some((name) => tray.food?.name.startsWith(name))
      platter?.scale.setScalar(isFrozen ? 1 : 0.56)
      guest.carry(platter)
    }
    pack.hidden = !!table || tray.empty
    pack.replaceChildren()
    if (!table) showPortions(pack, tray, 'pill', take)
  }

  /** Send the waiter over with the tray, or with menus while it is empty. */
  function deliver(arrive: () => void) {
    const bringingMenu = tray.empty
    page.open('Here comes your waiter…', {
      eyebrow: table ? table.name + ' table' : 'Capy Restaurant',
      subtitle: bringingMenu ? 'Bringing our illustrated menu to your table' : 'Fresh from the kitchen to your table',
      theme: candles ? 'party' : 'table',
    })
    const stage = page.hero(candles ? menuArt(birthday, { lit: true }) : menuArt('waiter'), 'is-waiting')
    append(stage, 'div', 'wait-dots').innerHTML = '<span></span><span></span><span></span>'
    stage.querySelector('.wait-dots')!.setAttribute('aria-hidden', 'true')
    const item = bringingMenu ? menuCard : serving(tray, candles)
    item.scale.setScalar(0.75)
    waiter.setTreat(item)
    delivery = { start: now, arrive }
  }
  function serveCourse(next: Course) {
    course = next
    deliver(() => {
      arrange()
      showMeal()
    })
  }
  function celebrate() {
    tray.food = portion(birthday)
    candles = true
    serveCourse('birthday')
  }

  function take(kind: 'food' | 'drink') {
    if (candles || !tray.take(kind)) return
    biteUntil = now + biteTime
    audio.effect('eat')
    arrange()
    if (table) {
      if (!tray.empty) showMeal()
      else if (course === 'main') showDesserts()
      else if (course === 'birthday') showParty()
      else exit()
    }
    const parent = table ? page.dialog : pack
    const next =
      parent.querySelector<HTMLButtonElement>(`[data-kind=${kind}]`) ??
      parent.querySelector<HTMLButtonElement>('[data-kind]')
    next?.focus({ preventScroll: true })
  }

  function showMeal() {
    page.open(candles ? '♪ Happy Birthday to you! ♪' : table!.name + ' table', {
      eyebrow: candles ? 'Make a wish!' : 'Bon appétit',
      subtitle: candles ? 'Tap below to blow out all three candles' : 'Enjoy each bite and sip at your own pace',
      theme: candles ? 'party' : 'table',
    })
    if (candles) showCandles()
    else {
      const list = append(page.body, 'div', 'portion-list')
      showPortions(list, tray, 'card', take)
      list.querySelector<HTMLButtonElement>('button')?.focus()
    }
    showNapkins()
  }
  function showCandles() {
    songUntil = now + songTime
    audio.effect('birthday')
    page.hero(menuArt(birthday, { lit: true }), 'is-birthday')
    const blow = page.action('Blow out candles', () => {
      candles = false
      audio.effect('wave')
      arrange()
      showMeal()
    })
    blow.focus()
  }
  function showNapkins() {
    const section = page.section('Table napkin')
    section.grid.className = 'napkin-row'
    section.status.textContent = tray.napkin
    const names = Object.keys(napkins) as (keyof typeof napkins)[]
    const cards = names.map((name) => {
      const card = richButton(
        'napkin-card',
        `<span class="napkin-art">${napkinArt(name)}</span><span class="napkin-name">${name}</span>`,
        () => {
          tray.napkin = name
          section.status.textContent = name
          cards.forEach((other) => other.setAttribute('aria-pressed', String(other === card)))
          arrange()
        },
      )
      card.style.setProperty('--swatch', napkins[name])
      card.setAttribute('aria-pressed', String(tray.napkin === name))
      section.grid.append(card)
      return card
    })
  }

  function showDesserts() {
    page.open('Room for dessert?', {
      eyebrow: 'Capy Bakery',
      subtitle: 'Pick a sweet treat or celebrate with birthday cake',
      close: 'No thanks',
      theme: 'dessert',
      size: 'menu',
    })
    const section = page.section('Fresh desserts')
    section.status.textContent = 'Tap to order'
    section.grid.classList.add('grid-two')
    const cards = section.cards(
      desserts,
      (name) => {
        tray.food = portion(name)
        serveCourse('dessert')
      },
      () => ({ className: 'is-dessert' }),
    )
    page.body.append(
      richButton(
        'birthday-banner',
        `<span class="banner-art">${menuArt(birthday, { lit: true })}</span>` +
          '<span class="banner-copy"><strong>Pretend birthday</strong><small>Cake, song, candles &amp; party tag</small></span>' +
          '<span class="banner-go" aria-hidden="true">→</span>',
        celebrate,
      ),
    )
    cards[0]?.card.focus({ preventScroll: true })
  }

  function showParty() {
    page.open('Happy Birthday!', {
      eyebrow: 'Celebration time',
      subtitle: 'Ready to play birthday tag & splash with friends?',
      theme: 'party',
    })
    page.hero(menuArt('party'))
    const play = page.action('Play tag & swim with friends', () => {
      exit()
      guest.party()
    })
    play.focus()
  }

  function openTableMenu() {
    const order = (food: string, drink: string) => {
      tray.food = portion(food)
      tray.drink = portion(drink)
      serveCourse('main')
    }
    openOrderMenu(page, 'table', order, celebrate)
  }
  function visitWindow() {
    if (!counter.order) {
      openOrderMenu(page, 'window', (food, drink) => {
        counter.place(food, drink, now)
        exit()
      })
      return
    }
    const pickup = counter.pickup(now)
    if (!pickup) return
    tray = pickup
    audio.effect('treat')
    arrange()
  }
  function visitCreamery() {
    openCreameryMenu(page, (treat) => {
      tray.food = portion(treat)
      arrange()
      exit()
    })
  }

  function updateReceipt() {
    const { order } = counter
    const wasReady = ready
    ready = !!order && now >= order.ready
    if (ready && !wasReady) audio.effect('bell')
    const status = !order ? '' : `#${order.number}${ready ? ' ready · Pick up at Capy Snack Window' : ' · Preparing…'}`
    if (receipt.textContent !== status) receipt.textContent = status
  }
  function moveWaiter(t: number, dt: number, camera: T.Vector3) {
    const { root } = waiter
    const progress = delivery ? Math.min(1, (now - delivery.start) / deliveryTime) : 1
    if (table) {
      const side = table.x < 36 ? 1.32 : -1.32
      root.position.set(table.x + side, 0, table.z + 1.65 * (1 - progress))
      root.rotation.y = Math.atan2(-side, table.z - root.position.z)
    } else {
      root.position.set(snackWindow.x + 0.25, 0, -11.12)
      root.rotation.y = 0
    }
    if (delivery && progress === 1) {
      const { arrive } = delivery
      delivery = undefined
      waiter.setTreat()
      audio.effect('treat')
      arrive()
    }
    const pose = delivery ? 'walk' : table && t < songUntil ? 'talk' : 'idle'
    waiter.update(t, dt, pose, root.position.distanceTo(camera))
  }

  return {
    /** The takeaway tray's buttons. */
    pack,
    take,
    open(service: Service) {
      if (service === 'creamery') visitCreamery()
      else if (service === 'window') visitWindow()
      else {
        table = service
        deliver(openTableMenu)
      }
    },
    tick(t: number, dt: number, camera: T.Vector3) {
      now = t
      updateReceipt()
      moveWaiter(t, dt, camera)
    },
    get isOpen() {
      return page.dialog.open
    },
    get seated() {
      return !!table
    },
    get biting() {
      return now < biteUntil
    },
    /** What to finish first. */
    get first() {
      return tray.food ? ('food' as const) : ('drink' as const)
    },
    /** What the snack window offers right now. */
    get windowLabel() {
      if (!counter.order) return 'Capy Snack Window'
      return `#${counter.order.number}${ready ? ' · Pick up' : ' · Preparing…'}`
    },
  }
}
export type Restaurant = ReturnType<typeof createRestaurant>
