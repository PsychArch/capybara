import { frozen } from '../art/climate.ts'
import { type FilmId, films } from '../cinema/screenings.ts'
import { type Ambience, ambience } from './ambience.ts'
import { type Effect, effects, rolling } from './effects.ts'
import { filmScore } from './filmScore.ts'
import { march } from './music.ts'
import { type Clip, sr } from './synth.ts'

type Voice = Pick<Ambience, 'point' | 'radius' | 'volume' | 'thaws'> & { gain: GainNode; pan: StereoPannerNode }

/**
 * Plays the park. Phrases are rendered to mono buffers once. The audio thread can then
 * keep playing the waltz in time even while the main thread uploads a large mesh.
 */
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
  private effects = new Map<Effect, AudioBuffer>()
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

  private render(seconds: number, fill: (track: Clip) => void) {
    const buffer = this.ctx!.createBuffer(1, Math.round(sr * seconds), sr)
    fill(buffer.getChannelData(0))
    return buffer
  }
  private loop({ point, radius, volume, seconds, render, thaws }: Ambience) {
    const c = this.ctx!
    const source = c.createBufferSource(),
      pan = c.createStereoPanner(),
      gain = c.createGain()
    gain.gain.value = 0
    source.buffer = this.render(seconds, render)
    source.loop = true
    source.connect(pan).connect(gain).connect(this.master!)
    source.start()
    this.voices.push({ point, radius, volume, thaws, gain, pan })
  }
  private build() {
    this.trapezeTune = this.render(6.4, march)
    this.track = this.render(2, rolling)
    for (const [name, { seconds, render }] of Object.entries(effects))
      this.effects.set(name as Effect, this.render(seconds, render))
    // Queue the soundscape one layer at a time. A first click can play an
    // effect immediately and doesn't wait on the full park mix.
    const layers = [...ambience]
    const next = () => {
      const layer = layers.shift()
      if (!layer) return
      const run = () => {
        this.loop(layer)
        next()
      }
      if (typeof requestIdleCallback === 'function') requestIdleCallback(run, { timeout: 200 })
      else setTimeout(run, 10)
    }
    next()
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
      this.scores.set(
        id,
        this.render(films[id].duration, (track) => filmScore(track, id)),
      )
    }
    const player = (this.playing = c.createBufferSource())
    player.buffer = this.scores.get(id)!
    player.connect(this.master)
    this.scoreStart = c.currentTime - seconds
    player.start(0, seconds)
  }
  private play(name: Effect, speed = 1) {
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
        v.gain.gain.setTargetAtTime((v.thaws && frozen() ? 0 : v.volume) / (1 + (dist / v.radius) ** 2), c.currentTime, 0.12)
      }
    }
    if (locomotion !== 'walk' && locomotion !== 'run') this.nextStep = timeSeconds
    else if (timeSeconds >= this.nextStep) {
      this.play('step', this.foot++ % 2 ? 0.937 : 1.061)
      this.nextStep = timeSeconds + (locomotion === 'run' ? 0.217 : 0.321)
    }
  }
}
