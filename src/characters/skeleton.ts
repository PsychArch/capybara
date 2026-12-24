import * as T from 'three'

// Joint numbers, shared by the sculpted meshes and the animation. Paired
// joints use the base number for the left side and the next one for the right.
export const Body = 0,
  Head = 1,
  Lids = 2,
  Jaw = 3,
  Ear = 4,
  Arm = 6,
  Elbow = 8,
  Leg = 10,
  Knee = 12,
  Ankle = 14
const jointCount = 16

export const hipHeight = 0.366,
  thighLength = 0.127,
  shinLength = 0.104

export function createSkeleton() {
  const bones = Array.from({ length: jointCount }, () => new T.Bone())
  const body = bones[Body],
    head = bones[Head],
    eyes = bones[Lids],
    mouth = bones[Jaw]
  body.add(head)
  head.add(eyes, mouth)
  head.position.y = 0.977
  eyes.position.y = 1.294 - head.position.y
  mouth.position.y = 1.115 - head.position.y
  for (let i = 0; i < 2; ++i) {
    const f = i * 2 - 1
    head.add(bones[Ear + i])
    bones[Ear + i].position.set(f * 0.242, 0.461, 0.025)
    body.add(bones[Arm + i], bones[Leg + i])
    bones[Arm + i].position.set(f * 0.301, 0.857, 0)
    bones[Arm + i].add(bones[Elbow + i])
    bones[Elbow + i].position.set(f * 0.05, -0.175, 0)
    bones[Leg + i].position.set(f * 0.148, hipHeight, 0)
    bones[Leg + i].add(bones[Knee + i])
    bones[Knee + i].position.y = -thighLength
    bones[Knee + i].add(bones[Ankle + i])
    bones[Ankle + i].position.y = -shinLength
  }
  return bones
}
