export const films = {
  air: {
    room: 'Airplane',
    title: 'Cloud Island',
    color: '#1679aa',
    duration: 30,
    cues: [
      [4, '“Tower, this is Pip. Taking off for Cloud Island!”'],
      [8, '“Clear skies ahead! Follow the golden rings.”'],
      [15, '“One more ring and… where did the sky go?”'],
      [20, '“There! A lighthouse on a cloud!”'],
      [24, '“Welcome to Cloud Island, Pip!”'],
    ],
  },
  sea: {
    room: 'Underwater',
    title: 'Submarine Adventure',
    color: '#126474',
    duration: 38,
    cues: [
      [4, 'Pip took the little yellow submarine down to the reef.'],
      [8, '“Hello, jellyfish! Where are all those fish going?”'],
      [12, 'Through the blue came the glow of a coral castle.'],
      [17, 'A whale sang, “Follow my song to the treasure…”'],
      [22, 'Inside the castle, a little chest began to wobble.'],
      [26, '“A capybara hat… with a fried egg on top!”'],
      [31, 'Pip left it in the castle for the next explorer.'],
    ],
  },
  dino: {
    room: 'Dinosaurs',
    title: 'A Trip Through Time',
    color: '#39783e',
    duration: 50,
    cues: [
      [4, 'Pip set the time machine to the age of dinosaurs.'],
      [8, '“Yikes!” cried Rex. “That visitor wants to catch me!”'],
      [13, '“Dinosaurs, come quick! Help me fight!”'],
      [17, 'Pip sat quietly inside the machine and didn’t fight back.'],
      [22, '“Oh… you’re friendly!” Rex lowered his head. “Friends?”'],
      [26, '“Friends!” said Pip. “Let’s throw a party!”'],
      [30, 'Rex brought fruit. Pip brought steak, pizza and hamburgers.'],
      [35, 'After the feast, they played follow the leader.'],
      [39, '“Tag!” called Pip. “Rex, you chase first!”'],
      [43, '“Got you! Now you’re it!”'],
    ],
  },
  candy: {
    room: 'Candy World',
    title: 'The Lost Cookie Rabbit',
    color: '#b53868',
    duration: 42,
    cues: [
      [4, 'On a walk in the woods, Pip found a peppermint.'],
      [8, 'Beyond the trees grew a whole forest of candy!'],
      [12, '“I’m lost,” whispered a little cookie rabbit.'],
      [16, '“I’ll walk you home,” said Pip. “What does it look like?”'],
      [21, '“Follow the lollipops to the tallest ice cream cone!”'],
      [25, 'There stood a castle of cookies, ice cream and sweets.'],
      [29, '“Mom! I’m home!”'],
      [32, '“Thank you for bringing her back, Pip!” said her mom.'],
      [36, 'They threw the biggest party in Candy World.'],
    ],
  },
} as const
export type FilmId = keyof typeof films
export const filmIds = Object.keys(films) as FilmId[]
export const snacks = ['Donut', 'Cookie', 'Cupcake', 'Chocolate'] as const
export type Snack = (typeof snacks)[number]

export function caption(id: FilmId, time: number) {
  const film = films[id]
  if (time >= film.duration - 3) return ''
  let text = ''
  for (const [start, line] of film.cues) {
    if (time < start) break
    text = line
  }
  return text
}
