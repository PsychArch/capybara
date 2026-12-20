export const mains = ['Hamburger', 'Chips', 'Pizza', 'Pasta', 'Steak', 'Salad', 'Soft potatoes']
export const desserts = ['Cake', 'Cookies', 'Caramel apple', 'Cupcake']
export const snacks = ['Chips', ...desserts]
export const drinks = ['Coca-Cola', 'Lemon soda', 'Orange juice', 'Drinkable yogurt', 'Hot chocolate (hot)', 'Milkshake (cold)']
export const shakes = ['Chocolate', 'Strawberry', 'Vanilla']
export const frozen = ['Ice cream cone', 'Ice cream cup', 'Ice pop']
export const toppings = ['Plain', 'Sprinkles', 'Chocolate chips']
export const napkins = { Coral: '#ff7868', Mint: '#62dbbe', Sunshine: '#ffce47' }
export const birthday = 'Birthday cake'
export type Portion = { name: string; left: number }
export function portion(name: string): Portion | undefined {
  return name ? { name, left: 3 } : undefined
}
export class Tray {
  food?: Portion
  drink?: Portion
  napkin: keyof typeof napkins = 'Mint'
  get empty() { return !this.food && !this.drink }
  take(kind: 'food' | 'drink') {
    const item = this[kind]
    if (!item) return false
    if (!--item.left) this[kind] = undefined
    return true
  }
}

export class SnackWindow {
  private serial = 0
  order?: { number: number; tray: Tray; ready: number }
  place(food: string, drink: string, now: number) {
    if (this.order || (!food && !drink) || (food && !snacks.includes(food))) return
    if (drink && !drinks.slice(0, -1).includes(drink) && !shakes.some(f => drink === f + ' milkshake (cold)')) return
    const tray = new Tray()
    tray.food = portion(food)
    tray.drink = portion(drink)
    this.order = { number: ++this.serial, ready: now + 2, tray }
  }
  pickup(now: number) {
    if (!this.order || now < this.order.ready) return
    const tray = this.order.tray
    this.order = undefined
    return tray
  }
}

// The chase stays on the dry promenade between the restaurant and the lagoon.
export class BirthdayTag {
  active = false
  score = 0
  next = 0
  start() {
    this.active = true
    this.score = this.next = 0
  }
  friend(i: number, t: number) {
    const angle = t * 0.81 + i * Math.PI
    return { x: 37.2 + Math.sin(angle) * 4.1, z: -4 + Math.cos(angle) * 0.85 }
  }
  touch(t: number, i: number, p: { x: number; z: number }) {
    const f = this.friend(i, t)
    if (!this.active || t < this.next || Math.hypot(f.x - p.x, f.z - p.z) > 1.15) return false
    this.next = t + 1.6
    this.score++
    return true
  }
}
