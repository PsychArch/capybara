import { frozen, toppings } from './dining.ts'
import { menuArt } from './menuArt.ts'
import { type MenuPage, press, repaint } from './menuPage.ts'

const plain = toppings[0]
/** Ice pops have no room for a topping. */
const canTop = (treat: string) => treat !== 'Ice pop'

export function openCreameryMenu(page: MenuPage, serve: (treat: string) => void) {
  page.open('Capy Creamery', {
    eyebrow: 'Frozen treats',
    subtitle: 'Choose a chilled treat and customize your topping',
    theme: 'creamery',
    size: 'menu',
  })
  let treat = frozen[0],
    topping = plain
  const order = () => (canTop(treat) && topping !== plain ? `${treat} · ${topping}` : treat)

  const treats = page.section('Frozen treat')
  treats.grid.classList.add('grid-three')
  const treatCards = treats.cards(
    frozen,
    (name) => {
      treat = name
      update()
    },
    () => ({ topping }),
  )
  const extras = page.section('Topping')
  extras.wrap.classList.add('is-subpanel')
  extras.grid.classList.add('grid-three')
  const extraCards = extras.cards(
    toppings,
    (name) => {
      topping = name
      update()
    },
    () => ({}),
  )
  page.action('Take treat', () => serve(order()))

  function update() {
    press(treatCards, treat)
    press(extraCards, topping)
    for (const { name, card } of treatCards) if (canTop(name)) repaint(card, name, { topping })
    extras.wrap.hidden = !canTop(treat)
    treats.say(treat)
    extras.say(topping)
    page.summary([{ label: order(), art: menuArt(treat, canTop(treat) ? { topping } : {}) }])
  }
  update()
  treatCards[0]?.card.focus({ preventScroll: true })
}
