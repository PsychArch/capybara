import { birthday, drinks, mains, shakes, snacks } from './dining.ts'
import { displayMeta, menuArt } from './menuArt.ts'
import { type Chip, type MenuPage, press, repaint, richButton } from './menuPage.ts'

const milkshake = drinks.at(-1)!

/** The table menu needs a main and a drink. The snack window sells either on its own. */
const services = {
  table: {
    title: 'Capy Restaurant',
    eyebrow: 'Table service',
    subtitle: 'Choose a main dish & a drink for your table',
    theme: 'bistro',
    foods: mains,
    heading: 'Main dishes',
    grid: 'grid-four',
    confirm: 'Order meal',
    status: 'Pick 1',
    missing: { food: 'Pick a main', drink: 'Pick a drink' },
    optional: false,
  },
  window: {
    title: 'Capy Snack Window',
    eyebrow: 'Quick takeaway',
    subtitle: 'Pick a snack, a drink, or both to carry along',
    theme: 'window',
    foods: snacks,
    heading: 'Snacks & desserts',
    grid: '',
    confirm: 'Place order',
    status: 'Optional',
    missing: { food: 'No snack', drink: 'No drink' },
    optional: true,
  },
} as const

export function openOrderMenu(
  page: MenuPage,
  kind: keyof typeof services,
  order: (food: string, drink: string) => void,
  celebrate?: () => void,
) {
  const service = services[kind]
  const { title, eyebrow, subtitle, theme, optional } = service
  page.open(title, { eyebrow, subtitle, theme, size: 'menu' })
  let food = '',
    drink = '',
    flavor = shakes[0]
  /** Tapping an optional choice again takes it back. */
  const toggle = (current: string, name: string) => (optional && current === name ? '' : name)

  const foodSection = page.section(service.heading)
  if (service.grid) foodSection.grid.classList.add(service.grid)
  const foodCards = foodSection.cards(
    service.foods,
    (name) => {
      food = toggle(food, name)
      update()
    },
    () => ({}),
  )

  const drinkSection = page.section('Drinks')
  const drinkCards = drinkSection.cards(
    drinks,
    (name) => {
      const before = drink
      drink = toggle(drink, name)
      update()
      if (before !== milkshake && drink === milkshake)
        shakeSection.wrap.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    },
    (name) => (name === milkshake ? { flavor } : {}),
  )

  const shakeSection = page.section('Milkshake flavor')
  shakeSection.wrap.classList.add('is-subpanel')
  shakeSection.grid.classList.add('grid-three')
  const shakeCards = shakeSection.cards(
    shakes,
    (name) => {
      flavor = name
      update()
    },
    (name) => ({ flavor: name }),
  )

  const confirm = page.action(service.confirm, () =>
    order(food, drink === milkshake ? flavor + ' milkshake (cold)' : drink),
  )
  if (celebrate) {
    const art = `<span class="mini-art">${menuArt(birthday, { lit: true })}</span>`
    confirm.after(richButton('btn-birthday', art + '<span>Pretend birthday</span>', celebrate))
  }

  function chips(drinkLabel: string): Chip[] {
    const { missing } = service
    const shake = drink === milkshake ? { flavor } : {}
    return [
      food ? { label: displayMeta(food).title, art: menuArt(food) } : { label: missing.food, empty: true },
      drink ? { label: drinkLabel, art: menuArt(drink, shake) } : { label: missing.drink, empty: true },
    ]
  }
  function update() {
    const shaken = drink === milkshake
    const drinkLabel = shaken ? flavor + ' milkshake' : displayMeta(drink).title
    press(foodCards, food)
    press(drinkCards, drink)
    press(shakeCards, flavor)
    repaint(drinkCards.at(-1)!.card, milkshake, { flavor: shaken ? flavor : undefined })
    shakeSection.wrap.hidden = !shaken
    foodSection.say(food ? displayMeta(food).title : service.status, !!food)
    drinkSection.say(drink ? drinkLabel : service.status, !!drink)
    shakeSection.say(flavor, false)
    page.summary(chips(drinkLabel))
    confirm.disabled = optional ? !food && !drink : !food || !drink
  }
  update()
  foodCards[0]?.card.focus({ preventScroll: true })
}
