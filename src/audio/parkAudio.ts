import { river, landing } from '../lagoon/lagoon.ts'
import { films, type FilmId } from '../cinema/screenings.ts'
import { counter, fountain, type Point, random, rides } from '../world/layout.ts'

type Effect = 'birthday' | 'bump' | 'tick' | 'pop' | 'splash' | 'bell' | 'jump' | 'land' | 'sit' | 'wave' | 'eat' | 'treat' | 'board' | 'leave'
type Voice = { point: Point; radius: number; volume: number; gain: GainNode; pan: StereoPannerNode }
type Clip = ReturnType<AudioBuffer['getChannelData']>
const sr = 16000
const wave = Float32Array.from({ length: 8192 }, (_, i) => Math.sin((i * 2 * Math.PI) / 8192))
const frequency = (key: number) => 440 * Math.pow(2, (key - 69) / 12)

// Render phrases to mono buffers once. The audio thread can then keep playing
// the waltz in time even while the main thread uploads a large mesh.
function note(
  track: Clip,
  t: number,
  hz: number,
  end: number,
  duration: number,
  amp: number,
  attack = 0.015,
  decay = 3,
) {
  const start = Math.round(t * sr),
    count = Math.round(duration * sr),
    onset = attack * sr
  const envelope = Math.exp(-decay / count)
  let a = amp,
    phase = 0
  for (let i = 0; i < count && i + start < track.length; ++i) {
    const k = i / count
    phase += (wave.length / sr) * (hz + (end - hz) * k)
    track[i + start] += wave[phase & 8191] * a * Math.min(1, i / onset, (1 - k) * 8)
    a *= envelope
  }
}

function bell(track: Clip, t: number, key: number, amp: number) {
  const hz = frequency(key)
  note(track, t, hz, hz, 1.25, amp, 0.004, 5)
  note(track, t, hz * 2.012, hz * 2.012, 0.66, amp * 0.33, 0.004, 6)
  note(track, t, hz * 3.82, hz * 3.82, 0.32, amp * 0.09, 0.002, 5)
}

const beat = 60 / 118
function waltz(track: Clip) {
  // One row per bar. Bass, inner voices, then six eighth-note slots.
  const music = [
    [48, 64, 67, 76, 0, 79, 0, 81, 79],
    [43, 62, 65, 74, 0, 0, 0, 76, 77],
    [45, 60, 64, 76, 0, 72, 0, 69, 72],
    [40, 59, 62, 71, 0, 0, 0, 0, 0],
    [41, 60, 64, 69, 0, 72, 0, 76, 72],
    [48, 64, 67, 67, 0, 0, 0, 67, 69],
    [38, 60, 65, 72, 0, 74, 0, 76, 77],
    [43, 59, 62, 74, 0, 0, 0, 0, 0],
    [48, 64, 67, 76, 0, 79, 0, 81, 79],
    [43, 62, 65, 74, 0, 77, 0, 79, 77],
    [45, 60, 64, 76, 0, 72, 0, 69, 72],
    [40, 59, 62, 71, 0, 0, 0, 0, 0],
    [41, 60, 64, 69, 0, 72, 0, 76, 72],
    [43, 59, 65, 74, 0, 71, 0, 67, 71],
    [48, 64, 67, 72, 0, 0, 0, 0, 0],
    [48, 64, 67, 0, 0, 0, 0, 0, 0],
  ]
  music.forEach(([bass, chord1, chord2, ...melody], bar) => {
    const t = bar * beat * 3
    note(track, t, frequency(bass), frequency(bass), 0.64, 0.28, 0.02)
    for (const pitch of [chord1, chord2])
      for (const offset of [1, 2]) {
        const f = frequency(pitch)
        note(track, t + beat * offset, f, f, 0.4, 0.106, 0.027)
        note(track, t + beat * offset, f * 2.003, f * 2.003, 0.3, 0.026)
      }
    melody.forEach((key, j) => {
      if (!key) return
      const at = t + (j * beat) / 2,
        f = frequency(key)
      const length = melody[j + 1] ? 0.31 : 0.58
      note(track, at, f, f, length, 0.22, 0.025, 2.3)
      note(track, at, f * 0.995, f * 1.002, length, 0.072, 0.017)
      note(track, at, f * 2, f * 2, length * 0.86, 0.042, 0.017)
      note(track, at + 0.17, f, f, length, 0.031, 0.02)
      if (j === 0) bell(track, at, key + 12, 0.078)
    })
  })
}

function noise(track: Clip, seed: number, speed: number, level = 1) {
  const rnd = random(seed)
  let n = 0,
    low = 0
  for (let i = 0; i < track.length; i++) {
    n += speed * (rnd() * 2 - 1 - n)
    low += (n - low) * 0.024
    track[i] +=
      (n - low) * (0.75 + 0.21 * wave[(i * 0.25) & 8191]) * level * Math.min(1, i / 1800, (track.length - i) / 1800)
  }
}
function birds(track: Clip) {
  const rnd = random(12)
  for (const t of [0.05, 4.1, 11.5]) {
    const pitch = 1540 + rnd() * 910
    for (let i = 0; i < 3; i++) {
      const at = t + i * 0.202
      note(track, at, pitch * 0.85, pitch * 1.2, 0.077, 0.24, 0.029, 0.65)
      note(track, at + 0.062, pitch * 1.2, pitch * (0.66 + rnd() * 0.4), 0.105, 0.14, 0.02, 1.5)
    }
  }
}
function chatter(track: Clip, seed: number) {
  const rnd = random(seed)
  for (let i = 0; i < 57; i++) {
    const t = rnd() * 8,
      pitch = 151 + rnd() * 209
    for (let j = 0; j < 3; j++) {
      const at = t + j * 0.163,
        hz = pitch * (0.87 + rnd() * 0.27),
        end = hz * (0.82 + rnd() * 0.35)
      note(track, at, hz, end, 0.19, 0.1, 0.047, 1.43)
      note(track, at, hz * 2, end * 2, 0.183, 0.057, 0.037, 1.66)
      note(track, at, hz * 3, end * 3, 0.14, 0.03, 0.034, 1.66)
    }
  }
  noise(track, seed, 0.185, 0.12)
}

// Music and room effects share the film clock, including after pauses.
function score(b: Clip, id: FilmId) {
  const duration = films[id].duration
  const transpose = { air: 0, sea: -5, dino: -2, candy: 5 }[id]
  if (id === 'air') {
    noise(b, 339, 0.105, 0.42)
    note(b, 4, 57, 140, 5, 0.14, 1, 0.6)
  } else if (id === 'sea') {
    const rnd = random(928)
    for (let i = 0; i < 165; i++) {
      const hz = 260 + rnd() * 640
      note(b, 3 + rnd() * 32, hz, hz * 1.97, 0.113, 0.079, 0.038, 2.53)
    }
    for (const [i, hz] of [196, 294, 247, 392].entries()) {
      const t = 17 + i * 1.12
      note(b, t, hz * 0.68, hz, 1.24, 0.34, 0.29, 0.91)
      note(b, t, hz * 1.36, hz * 2, 1.24, 0.13, 0.28, 1.1)
    }
  } else if (id === 'dino') {
    note(b, 4, 120, 1130, 3.6, 0.19, 0.54)
    for (let t = 13; t < 17; t += 0.42) note(b, t, 139, 32, 0.54, 0.39, 0.039, 4)
  } else {
    for (const t of [8, 26, 36]) for (let j = 0; j < 9; j++) bell(b, t + j * 0.14, 72 + j * 2, 0.11)
  }
  for (const t of [0.14, 3.75, duration - 2.5])
    for (const [j, n] of [0, 7, 12, 16, 19].entries()) bell(b, t + j * 0.105, 62 + transpose + n, 0.145)
  const chords = [
    [50, 57, 62, 66, 69],
    [47, 54, 59, 62, 66],
    [43, 50, 55, 59, 62],
    [45, 52, 57, 61, 64],
  ]
  for (let i = 0; i < (duration - 6) / 2; i++) {
    const t = 3.68 + i * 2
    const chord = chords[t >= duration - 5 ? 0 : i % 4].map((n) => n + transpose)
    for (const [j, n] of chord.entries()) {
      const f = frequency(n)
      note(b, t, f, f * 1.001, 2.4, 0.077, 0.26, 1.48)
      note(b, t, f * 0.997, f, 2.1, 0.036, 0.35, 1.72)
      if (j > 0) bell(b, t + j * 0.31, n + 12, 0.061)
    }
    for (let n = 0; n < 4; n++) {
      const f = frequency(chord[[2, 3, 4, 3][n]] + (id === 'sea' ? 0 : 12))
      note(b, t + n * 0.5, f * 0.987, f, 0.54, 0.092, 0.067, 1.92)
    }
  }
  for (let i = 0; i < b.length; i++) b[i] = Math.tanh(b[i])
}

export class ParkAudio {
  private scores = new Map<FilmId, AudioBuffer>()
  private playing?: AudioBufferSourceNode
  private scoreStart = 0
  private trapezeTune?: AudioBuffer
  private trapezePlayer?: AudioBufferSourceNode
  private rolling?: AudioBufferSourceNode
  private track?: AudioBuffer
  private ctx?: AudioContext
  private master?: GainNode
  private filter?: BiquadFilterNode
  private muted = false
  private paused = false
  private voices: Voice[] = []
  private effects = new Map<Effect | 'step', AudioBuffer>()
  private nextStep = 0
  private lastSpatial = -1
  private foot = 0

  unlock() {
    if (!this.ctx) {
      if (typeof AudioContext === 'undefined') return
      const context = (this.ctx = new AudioContext())
      this.master = context.createGain()
      this.master.gain.value = 0
      this.filter = context.createBiquadFilter()
      this.filter.type = 'lowpass'
      this.filter.frequency.value = 20000
      this.master.connect(this.filter).connect(context.destination)
      this.build()
      this.fade()
    }
    if (this.ctx.state !== 'running') void this.ctx.resume().catch(() => {})
  }
  private fade() {
    if (this.ctx && this.master)
      this.master.gain.setTargetAtTime(this.muted || this.paused ? 0 : 0.68, this.ctx.currentTime, 0.048)
  }
  setMuted(muted: boolean) {
    this.muted = muted
    this.fade()
  }
  setPaused(paused: boolean) {
    if (paused) {
      this.playing?.stop()
      this.playing = undefined
    }
    this.paused = paused
    this.fade()
  }

  private build() {
    const c = this.ctx!
    function render(seconds: number, fn: (track: Clip) => void) {
      const buffer = c.createBuffer(1, Math.round(sr * seconds), sr)
      fn(buffer.getChannelData(0))
      return buffer
    }
    const loop = (point: Point, radius: number, volume: number, buffer: AudioBuffer) => {
      const source = c.createBufferSource(),
        pan = c.createStereoPanner(),
        gain = c.createGain()
      gain.gain.value = 0
      source.buffer = buffer
      source.loop = true
      source.connect(pan).connect(gain).connect(this.master!)
      source.start()
      this.voices.push({ point, radius, volume, gain, pan })
    }
    // Queue the soundscape one layer at a time. A first click can play an
    // effect immediately and doesn't wait on the full park mix.
    const layers: (() => void)[] = []
    const enqueue = (fn: () => void) => layers.push(fn)
    // A quick march for the flying trapeze. Alternating bass and offbeat
    // chords sit underneath a climbing glockenspiel melody.
    this.trapezeTune = render(6.4, (b) => {
      const melody = [72, 76, 79, 84, 81, 79, 76, 79, 74, 77, 81, 86, 84, 81, 77, 74,
        76, 79, 83, 88, 86, 83, 79, 76, 77, 81, 79, 74, 72, 79, 76, 67]
      melody.forEach((key, i) => {
        const t = i * 0.2
        const bass = frequency(i >= 26 ? 43 : [48, 50, 52, 53][Math.floor(i / 8)])
        bell(b, t, key, i % 4 ? 0.13 : 0.2)
        if (i % 2) {
          for (const ratio of [3, 4]) note(b, t, bass * ratio, bass * ratio, 0.17, 0.095)
        } else {
          note(b, t, bass, bass, 0.35, 0.25)
          note(b, t, 145, 46, 0.13, 0.15, 0.003)
        }
      })
    })
    const [wheel, carousel, cups] = rides
    enqueue(() => loop(carousel, 13, 0.36, render(48 * beat, waltz)))
    enqueue(() =>
      loop(
        fountain,
        9,
        0.142,
        render(6.2, (buf) => {
          noise(buf, 2, 0.42)
          const rnd = random(9)
          for (let i = 0; i < 97; i++) {
            const hz = 450 + rnd() * 1260
            note(buf, rnd() * 6, hz, hz * 1.42, 0.071, 0.08, 0.006)
          }
        }),
      ),
    )
    enqueue(() =>
      loop(
        { x: 1, z: -16 },
        21,
        0.12,
        render(9.8, (buf) => noise(buf, 5, 0.14)),
      ),
    )
    enqueue(() => loop({ x: -9, z: 18 }, 23, 0.12, render(17, birds)))
    enqueue(() =>
      loop(
        counter,
        17,
        0.089,
        render(9.08, (buf) => chatter(buf, 81)),
      ),
    )
    enqueue(() =>
      loop(
        { x: -10, z: 8 },
        18,
        0.085,
        render(9.79, (buf) => chatter(buf, 46)),
      ),
    )
    enqueue(() =>
      loop(
        wheel,
        17,
        0.115,
        render(16.5, (buf) => {
          noise(buf, 24, 0.072)
          bell(buf, 2, 79, 0.46)
          bell(buf, 2.48, 76, 0.56)
          for (let i = 0; i < 21; i++) note(buf, i * 0.75, 115, 55, 0.13, 0.26, 0.006)
        }),
      ),
    )
    enqueue(() =>
      loop(
        cups,
        10,
        0.13,
        render(8.3, (buf) => {
          noise(buf, 38, 0.11)
          for (let i = 0; i < 6; i++) {
            note(buf, i * 1.24, 93, 82, 1.12, 0.181, 0.36)
            note(buf, 0.3 + i * 1.24, 156, 76, 0.18, 0.12, 0.01)
          }
        }),
      ),
    )

    enqueue(() =>
      loop(
        landing,
        9,
        0.18,
        render(5, (b) => noise(b, 152, 0.5)),
      ),
    )
    enqueue(() =>
      loop(
        river,
        19,
        0.25,
        render(16, (b) => {
          const melody = [76, 79, 81, 84, 83, 79, 76, 72, 74, 76, 79, 81, 79, 76, 74, 67]
          for (let i = 0; i < 32; i++) {
            const t = i * 0.5
            const base = frequency([48, 45, 50, 43][Math.floor(i / 4) % 4])
            note(b, t, base, base, 0.42, 0.28)
            if (i % 4 !== 3) bell(b, t + (i % 2 ? 0.16 : 0), melody[i % 16], 0.28)
            note(b, t + 0.25, base * 3, base * 3, 0.16, 0.136)
          }
        }),
      ),
    )
    this.effects.set(
      'bell',
      render(1.8, (b) => {
        bell(b, 0, 88, 0.48)
        bell(b, 0.34, 91, 0.39)
      }),
    )
    // Sing through the same master gain as the park. Approximate the vowels
    // of "Happy birthday to you" with two resonances per syllable.
    this.effects.set('birthday', render(7.3, b => {
      const vowels = [[760, 1680], [310, 2320], [490, 1360], [520, 1980], [350, 910], [320, 860]]
      let at = 0
      for (const line of [[60, 60, 62, 60, 65, 64], [60, 60, 62, 60, 67, 65],
        [60, 60, 72, 69, 65, 64, 62], [70, 70, 69, 65, 67, 65]]) {
        line.forEach((key, i) => {
          const length = i < 2 ? 0.15 : i === 5 && line.length === 6 ? 0.6 : 0.3
          const [low, high] = line.length === 7 && i >= 4
            ? [[410, 2120], vowels[0], vowels[1]][i - 4] : vowels[i]
          for (let h = 1; h <= 10; h++) {
            const f = frequency(key) * h
            const resonance = (center: number) => Math.exp(-(((f - center) / 210) ** 2))
            const amp = 0.15 / h + 0.16 * resonance(low) + 0.066 * resonance(high)
            note(b, at, f * 0.98, f, length, amp, 0.027, 0.68)
          }
          at += length
        })
      }
    }))
    this.effects.set('tick', render(0.18, (b) => note(b, 0, 610, 610, 0.17, 0.22)))
    this.effects.set(
      'bump',
      render(0.36, (b) => {
        note(b, 0, 172, 51, 0.17, 0.36, 0.004)
        note(b, 0.043, 246, 650, 0.29, 0.18, 0.01)
      }),
    )
    this.effects.set(
      'pop',
      render(0.076, (b) => {
        note(b, 0, 360, 1060, 0.062, 0.24, 0.001, 5)
        note(b, 0, 1760, 580, 0.024, 0.11, 0.001, 6)
      }),
    )
    this.effects.set(
      'splash',
      render(0.69, (b) => {
        noise(b, 913, 0.62, 0.48)
        for (let i = 0; i < 9; i++) note(b, i * 0.051, 180 + 40 * i, 620 + 40 * i, 0.112, 0.105)
      }),
    )
    this.track = render(2, (buf) => {
      noise(buf, 789, 0.17, 0.47)
      for (let i = 0; i < 18; i++) {
        note(buf, i / 9, 112, 51, 0.078, 0.18, 0.003, 4)
        note(buf, i / 9 + 0.031, 180, 62, 0.051, 0.096, 0.003, 4)
      }
    })
    this.effects.set(
      'jump',
      render(0.39, (b) => {
        note(b, 0.01, 220, 586, 0.26, 0.162, 0.04, 1.97)
        note(b, 0.03, 440, 1172, 0.28, 0.061, 0.03, 3.7)
      }),
    )
    this.effects.set(
      'land',
      render(0.23, (b) => {
        noise(b, 63, 0.3, 0.34)
        note(b, 0, 114, 30, 0.2, 0.24, 0.005, 4)
      }),
    )
    this.effects.set(
      'sit',
      render(0.32, (b) => note(b, 0, 211, 96, 0.245, 0.116, 0.026, 4)),
    )
    const next = () => {
      const renderLayer = layers.shift()
      if (!renderLayer) return
      const run = () => {
        renderLayer()
        next()
      }
      if (typeof requestIdleCallback === 'function') requestIdleCallback(run, { timeout: 200 })
      else setTimeout(run, 10)
    }
    next()
    this.effects.set(
      'step',
      render(0.15, (b) => {
        note(b, 0, 140, 51, 0.12, 0.23, 0.003, 5)
        noise(b, 61, 0.32, 0.31)
      }),
    )
    this.effects.set(
      'eat',
      render(0.61, (b) => {
        for (let i = 0; i < 3; i++) note(b, 0.13 * i, 520 + i * 61, 160, 0.09, 0.21, 0.004)
        noise(b, 88, 0.67, 0.063)
      }),
    )
    this.effects.set(
      'wave',
      render(0.61, (b) => {
        note(b, 0.01, 431, 689, 0.18, 0.168, 0.035, 1.52)
        note(b, 0.183, 668, 542, 0.24, 0.174, 0.028, 2)
      }),
    )
    this.effects.set(
      'treat',
      render(1.6, (b) => [76, 79, 84].forEach((key, i) => bell(b, 0.118 * i, key, 0.225))),
    )
    this.effects.set(
      'board',
      render(1.51, (b) => {
        note(b, 0, 143, 77, 0.13, 0.28, 0.005)
        bell(b, 0.14, 79, 0.229)
      }),
    )
    this.effects.set(
      'leave',
      render(1.44, (b) => bell(b, 0, 72, 0.217)),
    )
  }
  trapeze(on: boolean) {
    if (!on) {
      this.trapezePlayer?.stop()
      this.trapezePlayer = undefined
    } else if (!this.trapezePlayer && this.ctx && this.trapezeTune && this.master) {
      const source = (this.trapezePlayer = this.ctx.createBufferSource())
      source.buffer = this.trapezeTune
      source.loop = true
      source.connect(this.master)
      source.start()
    }
  }
  train(speed: number) {
    const c = this.ctx
    if (!c || !this.track || !this.master) return
    if (speed < 0) {
      this.rolling?.stop()
      this.rolling = undefined
      return
    }
    if (!this.rolling) {
      const player = (this.rolling = c.createBufferSource())
      player.buffer = this.track
      player.loop = true
      player.connect(this.master)
      player.start()
    }
    this.rolling.playbackRate.setTargetAtTime(Math.min(2, 0.42 + speed * 0.082), c.currentTime, 0.08)
  }
  film(seconds: number, id?: FilmId) {
    const c = this.ctx
    if (!c || !this.master) return
    if (!id) {
      this.playing?.stop()
      this.playing = undefined
      this.lastSpatial = -1
      return
    }
    if (this.playing && Math.abs(c.currentTime - this.scoreStart - seconds) < 0.43) return
    this.playing?.stop()
    for (const v of this.voices) v.gain.gain.setTargetAtTime(0, c.currentTime, 0.06)
    if (!this.scores.has(id)) {
      const track = c.createBuffer(1, sr * films[id].duration, sr)
      score(track.getChannelData(0), id)
      this.scores.set(id, track)
    }
    const player = (this.playing = c.createBufferSource())
    player.buffer = this.scores.get(id)!
    player.connect(this.master)
    this.scoreStart = c.currentTime - seconds
    player.start(0, seconds)
  }
  private play(name: Effect | 'step', speed = 1) {
    if (!this.ctx || !this.master || this.muted || this.paused) return
    const buffer = this.effects.get(name)
    if (!buffer) return
    const source = this.ctx.createBufferSource()
    source.buffer = buffer
    source.playbackRate.value = speed
    source.connect(this.master)
    source.start()
  }
  effect(name: Effect) {
    this.play(name, name === 'pop' ? 0.7 + Math.random() * 0.65 : 1)
  }
  update(
    timeSeconds: number,
    x: number,
    z: number,
    yaw: number,
    locomotion: 'idle' | 'walk' | 'run' | 'ride' | 'tunnel',
  ) {
    const c = this.ctx
    if (!c || this.muted || this.paused) return
    if (c.currentTime - this.lastSpatial > 0.04) {
      this.lastSpatial = c.currentTime
      this.filter?.frequency.setTargetAtTime(locomotion === 'tunnel' ? 680 : 20000, c.currentTime, 0.1)
      const rightX = Math.cos(yaw),
        rightZ = -Math.sin(yaw)
      for (const v of this.voices) {
        const dx = v.point.x - x,
          dz = v.point.z - z,
          dist = Math.hypot(dx, dz)
        const pan = (0.82 * (dx * rightX + dz * rightZ)) / Math.max(dist, 3)
        v.pan.pan.setTargetAtTime(pan, c.currentTime, 0.09)
        v.gain.gain.setTargetAtTime(v.volume / (1 + (dist / v.radius) ** 2), c.currentTime, 0.12)
      }
    }
    if (locomotion !== 'walk' && locomotion !== 'run') this.nextStep = timeSeconds
    else if (timeSeconds >= this.nextStep) {
      this.play('step', this.foot++ % 2 ? 0.937 : 1.061)
      this.nextStep = timeSeconds + (locomotion === 'run' ? 0.217 : 0.321)
    }
  }
}
