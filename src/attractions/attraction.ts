import type * as T from 'three'
import type { ParkAudio } from '../audio/parkAudio.ts'
import type { Pose } from '../characters/poses.ts'
import { distance, type Point } from '../core/geometry.ts'
import type { Choice } from '../ui/choiceMenu.ts'
import { type AttractionPlace, entryRadius } from './places.ts'

export type RidePhase = 'running' | 'docking' | 'boarding' | 'riding' | 'leaving'

/** One simulation step. Steering is only used by rides that the player drives. */
export type Tick = { t: number; dt: number; camera: T.Vector3; steer: number; throttle: number }

/** The player's body while aboard. A ride moves it and says how it should pose. */
export type Rider = {
  position: T.Vector3
  /** Where the player stood when boarding began. */
  readonly start: T.Vector3
  /** World position of the ride's mount. */
  readonly seat: T.Vector3
  /** Full orientation, for rides that set `tilts`. */
  rotation: T.Quaternion
  /** Heading, for rides that keep the player upright. */
  facing: number
  readonly t: number
}

/** The camera while aboard. It starts from the walking view behind the player. */
export type RideView = {
  camera: T.PerspectiveCamera
  look: T.Vector3
  readonly seat: T.Vector3
  readonly facing: number
  /** Whether the player chose the rider's own view. */
  readonly first: boolean
  readonly yaw: number
  readonly pitch: number
  readonly zoom: number
}

/** Where a completed ride leaves the player. */
export type Landing = Point & { y?: number; splash?: { yaw: number; pitch: number; facing: number } }

/**
 * Everything the game needs from a ride. The game never checks which ride it is
 * talking to: anything special about one belongs behind these members.
 */
export interface Attraction {
  readonly place: AttractionPlace
  /** Where the player boards, and returns to after leaving early. */
  readonly entry: Point
  /** The object that carries the player. */
  readonly mount: T.Object3D
  /** 'running' means that the player is not aboard. */
  readonly phase: RidePhase
  /** From 0 on the ground to 1 in the seat. */
  readonly boarding: number

  /** Whether the player is close enough to board. */
  near(p: Point): boolean
  arrive(p: T.Vector3, choice?: string): void
  /** Return to the state before boarding. */
  reset(): void
  update(tick: Tick): void
  carry(rider: Rider): Pose
  view(view: RideView): void

  /** What boarding is called at the entrance, and the prompt while aboard. */
  invitation(p: Point): string
  hint(rider: boolean): string

  /** A choice to make before boarding. The answer is passed to `arrive`. */
  readonly menu?: Choice
  readonly landing?: Landing
  /** The player takes the mount's full orientation once seated. */
  readonly tilts?: boolean
  /** Keep story text alongside the controls even on narrow phones. */
  readonly narrated?: boolean
  /** This ride directs both the seated view and external photo shots. */
  readonly scriptedView?: boolean
  /** A keepsake printed on the ticket stub on return. */
  readonly souvenir?: string
  /** The movement controls steer this ride. */
  readonly drivable?: boolean
  /** The ride plays the rolling track sound at the seat's speed. */
  readonly rumbles?: boolean
  /** The rider is inside a tunnel, which switches the view and muffles the park. */
  readonly enclosed?: boolean
  /** Large text across the screen, such as a countdown. */
  readonly announcement?: string
  /** Respond to the interact and wave keys while aboard. `wave` returns whether it did. */
  interact?(): void
  wave?(): boolean
  /** Bring the walking camera forward if this ride would block its view of the player. */
  clearView?(p: T.Vector3, height: number, yaw: number, pitch: number, distance: number): number
  /** Extra state for the development test hooks. */
  inspect?(): Record<string, unknown>
}

export type AttractionContext = { scene: T.Scene; audio: ParkAudio }

/** What the park needs in order to add an attraction. See catalog.ts. */
export type AttractionEntry = {
  place: AttractionPlace
  create: (context: AttractionContext) => Attraction
  map: {
    /** Draw the icon in meters around the ride's center. */
    icon: (c: CanvasRenderingContext2D) => void
    label: Point & { name?: string }
    /** Boarding spots besides the main entrance. */
    entrances?: Point[]
  }
}

/** The parts that most rides share. Spread these and override what differs. */
export function standardPrompts(ride: { place: AttractionPlace; entry: Point; phase: () => RidePhase }) {
  const { name } = ride.place
  return {
    near: (p: Point) => distance(ride.entry, p) < entryRadius,
    invitation: () => `Ride ${name}`,
    hint(rider: boolean) {
      const phase = ride.phase()
      if (phase === 'boarding' || phase === 'docking') return `Boarding ${name}…`
      if (phase === 'riding') return `${name} <kbd>C</kbd> ${rider ? 'Outside' : 'Rider view'} <kbd>Esc</kbd> Exit`
      return `Arriving at ${name}`
    },
  }
}
