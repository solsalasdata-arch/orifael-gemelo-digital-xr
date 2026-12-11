import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import { Group, Vector3 } from 'three'
import { MEDIA, PHOTOS, PHOTO_KEYS, VIDEO, mediaIndex, photoSrc, thumbSrc } from '../src/media.ts'
import { BEV_PALLETS, D, EYE, HOTSPOTS, METRICS, SITE_DIMENSIONS, W, WAYPOINTS, XR_WAYPOINTS } from '../src/data.ts'
import { isBlocked, moveXROrigin, resolveCollisions, teleportXROrigin } from '../src/scene/collisions.ts'
import { watchKeys } from '../src/scene/keyboard.ts'
import { nextWebGLAttempt } from '../src/webglRecovery.ts'
import { readTourStop, TOUR_STOPS, tourURL } from '../src/tour.ts'

test('tour links keep the deployment path and profile and select only known stops', () => {
  const original = new URL('https://example.org/orifael/?lite')
  for (const { id, waypoint, photo } of TOUR_STOPS) {
    assert.ok(WAYPOINTS.some(({ id }) => id === waypoint))
    assert.ok(Object.hasOwn(PHOTOS, photo))
    const link = tourURL(original, id)
    assert.equal(link.pathname, original.pathname)
    assert.ok(link.searchParams.has('lite'))
    assert.equal(link.searchParams.get('view'), '3d')
    assert.equal(readTourStop(link.search), id)
  }
  assert.equal(original.search, '?lite')
  assert.equal(readTourStop('?tour=unknown'), undefined)
})

test('the photo catalog feeds the gallery and points to existing files', () => {
  assert.equal(MEDIA.filter(({ kind }) => kind === 'photo').length, PHOTO_KEYS.length)
  for (const key of PHOTO_KEYS) {
    assert.deepEqual(MEDIA[mediaIndex(key)], { kind: 'photo', k: key })
    assert.ok(existsSync(new URL(photoSrc(key), new URL('../public/', import.meta.url))), PHOTOS[key].file)
    assert.ok(existsSync(new URL(thumbSrc(key), new URL('../public/', import.meta.url))), PHOTOS[key].file)
  }
  for (const path of [VIDEO.src, VIDEO.poster]) {
    assert.ok(existsSync(new URL(path, new URL('../public/', import.meta.url))), path)
  }
})

test('WebGL failures allow one retry in lightweight mode', () => {
  assert.equal(nextWebGLAttempt('initial'), 'lite')
  assert.equal(nextWebGLAttempt('lite'), 'failed')
  assert.equal(nextWebGLAttempt('failed'), 'failed')
})

test('model depths account for the full footprint and waypoints land outside obstacles', () => {
  assert.equal(SITE_DIMENSIONS.coveredDepth + SITE_DIMENSIONS.patioDepth, D)
  assert.equal(SITE_DIMENSIONS.totalArea, W * D)
  for (const { title, pos: [x, , z] } of WAYPOINTS) {
    assert.equal(isBlocked(x, z, true), false, title)
  }
})

test('the HUD and hotspot report the 24 modeled pallet positions, not individual bases', () => {
  assert.equal(BEV_PALLETS.length, 24)
  const label = 'Pallets de bebidas'
  const expected = '24 posiciones · doble estiba'
  assert.equal(METRICS.find(({ k }) => k === label)?.v, expected)
  assert.equal(HOTSPOTS.flatMap(({ details }) => details).find(([key]) => key === label)?.[1], expected)
})

test('keyboard teardown forgets movement keys released while the scene is unmounted', () => {
  const target = new EventTarget()
  const keys = new Set()
  const key = (type) => Object.assign(new Event(type), { code: 'KeyW' })
  const stop = watchKeys(target, keys, () => false, () => {})
  target.dispatchEvent(key('keydown'))
  assert.ok(keys.has('KeyW'))
  stop()
  target.dispatchEvent(key('keyup'))
  const stopAfterRestart = watchKeys(target, keys, () => false, () => {})
  assert.equal(keys.size, 0)
  stopAfterRestart()
})

test('XR teleport rejects a closed gate and puts an offset headset over a floor-level waypoint', () => {
  const rig = new Group()
  rig.position.set(0, 0, 17)
  rig.rotation.y = Math.PI / 4
  const head = new Vector3(0.6, 1.7, -0.4)
  assert.equal(teleportXROrigin(rig, head, 0, 14.9, true), false)
  assert.deepEqual(rig.position.toArray(), [0, 0, 17])
  for (const { pos: [x, y, z] } of XR_WAYPOINTS) {
    assert.equal(y, EYE)
    assert.equal(teleportXROrigin(rig, head, x, z, true), true)
    const actual = head.clone().applyQuaternion(rig.quaternion).add(rig.position)
    assert.ok(actual.distanceTo(new Vector3(x, y, z)) < 1e-10)
  }
})

test('XR locomotion shares the pedestrian gate collision and accounts for head offset', () => {
  for (const gatesClosed of [false, true]) {
    const rig = new Group()
    rig.position.set(0, 0, 15.65)
    const head = new Vector3(0.2, 1.7, -0.2)
    const expected = head.clone().add(rig.position)
    expected.z -= 0.15
    resolveCollisions(expected, 0.05, gatesClosed)
    moveXROrigin(rig, head.clone(), 0, -0.15, 0, gatesClosed, new Vector3())
    const actual = head.clone().add(rig.position)
    assert.ok(actual.distanceTo(expected) < 1e-10)
    assert.ok(gatesClosed ? actual.z > 15.3 : actual.z <= 15.3)
  }
})

test('a snap turn does not translate an offset headset', () => {
  const rig = new Group()
  rig.position.set(0, 0, 17)
  const head = new Vector3(0.6, 1.7, -0.4)
  const expected = head.clone().add(rig.position)
  moveXROrigin(rig, head.clone(), 0, 0, Math.PI / 4, false, new Vector3())
  assert.equal(rig.rotation.y, Math.PI / 4)
  assert.ok(head.applyQuaternion(rig.quaternion).add(rig.position).distanceTo(expected) < 1e-10)
})

test('a pure snap turn beside a closed gate does not push an overlapping headset through it', () => {
  const rig = new Group()
  rig.position.z = 15.4
  const head = new Vector3(0.2, 1.7, -0.6)
  const expected = head.clone().add(rig.position)
  moveXROrigin(rig, head.clone(), 0, 0, Math.PI / 4, true, new Vector3())
  assert.equal(rig.rotation.y, Math.PI / 4)
  assert.ok(head.applyQuaternion(rig.quaternion).add(rig.position).distanceTo(expected) < 1e-10)
})
