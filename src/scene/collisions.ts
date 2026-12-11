import { Vector3, type Group } from 'three'
import { COLLIDERS, GATE_BLOCKS } from '../data.ts'

const RADIUS = 0.32
const WITH_GATES = [...COLLIDERS, ...GATE_BLOCKS]
const colliders = (gatesClosed: boolean) => gatesClosed ? WITH_GATES : COLLIDERS

export function resolveCollisions(p: Vector3, feetY: number, gatesClosed: boolean) {
  for (let iter = 0; iter < 3; iter++) {
    for (const b of colliders(gatesClosed)) {
      if (feetY > b.h) continue
      const cx = Math.max(b.x0, Math.min(p.x, b.x1))
      const cz = Math.max(b.z0, Math.min(p.z, b.z1))
      const dx = p.x - cx
      const dz = p.z - cz
      const d2 = dx * dx + dz * dz
      if (d2 >= RADIUS * RADIUS) continue
      if (d2 > 1e-8) {
        const d = Math.sqrt(d2)
        p.x = cx + (dx / d) * RADIUS
        p.z = cz + (dz / d) * RADIUS
      } else {
        const opts = [
          [p.x - b.x0 + RADIUS, -1, 0],
          [b.x1 - p.x + RADIUS, 1, 0],
          [p.z - b.z0 + RADIUS, 0, -1],
          [b.z1 - p.z + RADIUS, 0, 1],
        ].sort((a, c) => a[0] - c[0])[0]
        p.x += opts[1] * opts[0]
        p.z += opts[2] * opts[0]
      }
    }
  }
  p.x = Math.max(-60, Math.min(60, p.x))
  p.z = Math.max(-60, Math.min(60, p.z))
}

export function isBlocked(x: number, z: number, gatesClosed: boolean) {
  return colliders(gatesClosed).some((b) => b.h > 1 && x > b.x0 - RADIUS && x < b.x1 + RADIUS && z > b.z0 - RADIUS && z < b.z1 + RADIUS)
}

export function teleportXROrigin(origin: Group, head: Vector3, x: number, z: number, gatesClosed: boolean) {
  const target = new Vector3(x, 0, z)
  resolveCollisions(target, origin.position.y + 0.05, gatesClosed)
  if (Math.abs(target.x - x) > 1e-8 || Math.abs(target.z - z) > 1e-8) return false
  const offset = head.clone().applyQuaternion(origin.quaternion)
  origin.position.x = x - offset.x
  origin.position.z = z - offset.z
  return true
}

export function moveXROrigin(origin: Group, head: Vector3, dx: number, dz: number, turn: number, gatesClosed: boolean, target: Vector3) {
  target.copy(head).applyQuaternion(origin.quaternion).add(origin.position)
  target.x += dx
  target.z += dz
  if (dx !== 0 || dz !== 0) resolveCollisions(target, origin.position.y + 0.05, gatesClosed)
  origin.rotation.y += turn
  head.applyQuaternion(origin.quaternion)
  origin.position.x = target.x - head.x
  origin.position.z = target.z - head.z
}
