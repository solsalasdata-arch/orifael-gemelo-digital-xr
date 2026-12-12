import { Billboard, OrbitControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { XROrigin, useXR, useXRControllerLocomotion, useXRStore } from '@react-three/xr'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { PointerLockControls } from 'three/examples/jsm/controls/PointerLockControls.js'
import { EYE, EYE_MAX, EYE_MIN, HALF_D, HALF_W, ORBIT_VIEW, WAYPOINTS, XR_WAYPOINTS } from '../data'
import { useStore } from '../store'
import { MEDIA_SPLIT_QUERY, useMediaQuery } from '../useMediaQuery'
import { isBlocked, moveXROrigin, resolveCollisions, teleportXROrigin } from './collisions'
import { watchKeys } from './keyboard'
import { LightPanel } from './Panel'

function isTyping(e: KeyboardEvent) {
  const t = e.target as HTMLElement | null
  if (t?.closest('[data-lock]') && useStore.getState().locked) return false
  return !!t?.closest('input, textarea, select, button, a[href], [contenteditable="true"]')
}

function useKeyboard(modal: boolean) {
  const keys = useMemo(() => new Set<string>(), [])
  useEffect(() => {
    if (modal) return
    const down = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault()
      const s = useStore.getState()
      if (e.repeat) return
      if (['Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(e.code)) s.goWaypoint(Number(e.code.slice(5)))
      if (e.code === 'KeyB') s.set({ bim: !s.bim })
      if (e.code === 'KeyO') s.goMode(s.mode === 'orbit' ? 'walk' : 'orbit')
      if (e.code === 'KeyH') s.toggleHud()
      if (e.code === 'KeyR') s.set({ cutRoof: !s.cutRoof })
      if (e.code === 'KeyL') s.set({ cadLabels: !s.cadLabels })
      if (e.code === 'KeyG') s.set({ gatesClosed: !s.gatesClosed })
      if (e.code === 'Escape' && s.viewer) s.set({ viewer: null })
    }
    return watchKeys(window, keys, isTyping, down)
  }, [keys, modal])
  return keys
}

function WalkControls({ keys, modal }: { keys: ReadonlySet<string>; modal: boolean }) {
  const { camera, gl, scene, raycaster } = useThree()
  const setEvents = useThree((s) => s.setEvents)
  const active = useStore((s) => s.mode === 'walk' && !s.flight && !s.inXR) && !modal
  const vel = useRef(new THREE.Vector3())
  const euler = useMemo(() => new THREE.Euler(0, 0, 0, 'YXZ'), [])
  const bob = useRef(0)
  const controls = useRef<PointerLockControls | null>(null)
  const aimT = useRef(0)

  useEffect(() => {
    const plc = new PointerLockControls(camera, gl.domElement)
    controls.current = plc
    const onLock = () => useStore.getState().set({ locked: true })
    const onUnlock = () => useStore.getState().set({ locked: false, aimHotspot: null })
    plc.addEventListener('lock', onLock)
    plc.addEventListener('unlock', onUnlock)
    const btn = () => plc.lock()
    const handler = (e: Event) => {
      if ((e.target as HTMLElement)?.closest?.('[data-lock]')) btn()
    }
    document.addEventListener('click', handler)
    return () => {
      plc.removeEventListener('lock', onLock)
      plc.removeEventListener('unlock', onUnlock)
      document.removeEventListener('click', handler)
      plc.disconnect()
      if (document.pointerLockElement === gl.domElement) plc.unlock()
      if (plc.isLocked) onUnlock()
      controls.current = null
    }
  }, [camera, gl])

  useEffect(() => {
    const plc = controls.current
    if (!plc) return
    plc.enabled = active
    if (modal) vel.current.set(0, 0, 0)
    if (!active && plc.isLocked) plc.unlock()
  }, [active, modal, camera, gl])

  useEffect(() => {
    setEvents({
      compute(event, state) {
        if (document.pointerLockElement) state.pointer.set(0, 0)
        else state.pointer.set((event.offsetX / state.size.width) * 2 - 1, -(event.offsetY / state.size.height) * 2 + 1)
        state.raycaster.setFromCamera(state.pointer, state.camera)
      },
    })
  }, [setEvents])

  useEffect(() => {
    if (!active) return
    const el = gl.domElement
    let id: number | null = null
    let lx = 0
    let ly = 0
    const down = (e: PointerEvent) => {
      if (document.pointerLockElement || id !== null) return
      id = e.pointerId
      lx = e.clientX
      ly = e.clientY
    }
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      const k = e.pointerType === 'touch' ? 0.005 : 0.0032
      euler.setFromQuaternion(camera.quaternion)
      euler.y -= (e.clientX - lx) * k
      euler.x -= (e.clientY - ly) * k
      euler.x = Math.max(-1.45, Math.min(1.45, euler.x))
      euler.z = 0
      camera.quaternion.setFromEuler(euler)
      lx = e.clientX
      ly = e.clientY
    }
    const up = (e: PointerEvent) => {
      if (e.pointerId === id) id = null
    }
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
  }, [active, camera, gl, euler])

  const hotspotMeshes = useRef<THREE.Object3D[]>([])
  useFrame((_, rawDt) => {
    if (!active) return
    const dt = Math.min(rawDt, 0.05)
    const s = useStore.getState()
    const fwd = new THREE.Vector3()
    camera.getWorldDirection(fwd)
    fwd.y = 0
    fwd.normalize()
    const right = new THREE.Vector3(-fwd.z, 0, fwd.x)
    let mx = s.touch.x
    let mz = s.touch.z
    let my = s.touch.y
    if (keys.has('KeyW') || keys.has('ArrowUp')) mz += 1
    if (keys.has('KeyS') || keys.has('ArrowDown')) mz -= 1
    if (keys.has('KeyD') || keys.has('ArrowRight')) mx += 1
    if (keys.has('KeyA') || keys.has('ArrowLeft')) mx -= 1
    if (keys.has('KeyE') || keys.has('PageUp')) my += 1
    if (keys.has('KeyQ') || keys.has('PageDown')) my -= 1
    const sprint = keys.has('ShiftLeft') || keys.has('ShiftRight')
    const speed = sprint ? 6.5 : 3.2
    const wish = fwd.multiplyScalar(mz).add(right.multiplyScalar(mx))
    if (wish.lengthSq() > 1) wish.normalize()
    wish.multiplyScalar(speed)
    vel.current.lerp(wish, 1 - Math.exp(-dt * 9))
    const p = camera.position
    const next = new THREE.Vector3(p.x + vel.current.x * dt, 0, p.z + vel.current.z * dt)
    let eye = s.eye
    if (my !== 0) {
      eye = Math.max(EYE_MIN, Math.min(EYE_MAX, eye + my * dt * 1.8))
      useStore.setState({ eye })
    }
    resolveCollisions(next, eye - EYE + 0.05, s.gatesClosed)
    const moving = vel.current.length()
    bob.current += dt * moving * 2.2
    const bobY = eye <= EYE + 0.01 ? Math.sin(bob.current) * 0.025 * Math.min(1, moving / 3) : 0
    p.x = next.x
    p.z = next.z
    p.y = THREE.MathUtils.damp(p.y, eye + bobY, 10, dt)

    aimT.current += dt
    if (s.locked && aimT.current > 0.12) {
      aimT.current = 0
      if (hotspotMeshes.current.length === 0) scene.traverse((o) => o.userData.hotspot && hotspotMeshes.current.push(o))
      raycaster.setFromCamera(new THREE.Vector2(0, 0), camera)
      const hit = raycaster.intersectObjects(hotspotMeshes.current, false)[0]
      const id = hit && hit.distance < 25 ? (hit.object.userData.hotspot as string) : null
      if (id !== s.aimHotspot) useStore.setState({ aimHotspot: id })
    }
  })
  return null
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

function CameraRig() {
  const { camera } = useThree()
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const st = useRef<{ id: number; from: THREE.Vector3; to: THREE.Vector3; qa: THREE.Quaternion; qb: THREE.Quaternion; t: number; dur: number; arc: number } | null>(null)
  useFrame((_, dt) => {
    const f = useStore.getState().flight
    if (!f) {
      st.current = null
      return
    }
    if (!st.current || st.current.id !== f.id) {
      const from = camera.position.clone()
      const to = new THREE.Vector3(...f.pos)
      const m = new THREE.Matrix4().lookAt(to, new THREE.Vector3(...f.look), new THREE.Vector3(0, 1, 0))
      const dist = from.distanceTo(to)
      const inside = Math.abs(from.x) < HALF_W && Math.abs(from.z) < HALF_D && Math.abs(to.x) < HALF_W && Math.abs(to.z) < HALF_D
      st.current = {
        id: f.id,
        from,
        to,
        qa: camera.quaternion.clone(),
        qb: new THREE.Quaternion().setFromRotationMatrix(m),
        t: 0,
        dur: THREE.MathUtils.clamp(dist / 9, 1.3, 2.8),
        arc: inside ? Math.min(1.2, dist * 0.06) : Math.min(6, dist * 0.18),
      }
    }
    const r = st.current
    r.t = reduceMotion ? 1 : Math.min(1, r.t + Math.min(dt, 0.12) / r.dur)
    const e = ease(r.t)
    camera.position.lerpVectors(r.from, r.to, e)
    camera.position.y += Math.sin(Math.PI * e) * r.arc
    camera.quaternion.slerpQuaternions(r.qa, r.qb, e)
    if (r.t >= 1) {
      useStore.setState({ flight: null, mode: f.toMode, eye: f.toMode === 'walk' ? f.eye : useStore.getState().eye })
    }
  })
  return null
}

function Orbit() {
  const active = useStore((s) => s.mode === 'orbit' && !s.flight && !s.inXR)
  if (!active) return null
  return (
    <OrbitControls
      makeDefault
      target={ORBIT_VIEW.target}
      enableDamping
      dampingFactor={0.08}
      minDistance={6}
      maxDistance={220}
      maxPolarAngle={Math.PI / 2 - 0.04}
    />
  )
}

function XRRig() {
  const origin = useRef<THREE.Group>(null)
  const { camera } = useThree()
  const xr = useXRStore()
  const head = useMemo(() => new THREE.Vector3(), [])
  const target = useMemo(() => new THREE.Vector3(), [])
  const destination = useRef<[number, number] | null>(null)
  const start = useMemo(() => {
    const p = useStore.getState().player
    const yaw = Math.atan2(-p.dx, -p.dz)
    const inside = Math.abs(p.x) < 20 && Math.abs(p.z) < 30 && !isBlocked(p.x, p.z, useStore.getState().gatesClosed)
    const [x, , z] = XR_WAYPOINTS[0].pos
    return { pos: (inside ? [p.x, 0, p.z] : [x, 0, z]) as [number, number, number], yaw: inside ? yaw : 0 }
  }, [])
  useFrame(({ gl }, _, frame) => {
    const pending = destination.current
    const rig = origin.current
    const space = gl.xr.getReferenceSpace()
    const pose = pending && space && frame?.getViewerPose(space)
    if (!pending || !rig || !pose) return
    destination.current = null
    const { x, y, z } = pose.transform.position
    teleportXROrigin(rig, head.set(x, y, z), pending[0], pending[1], useStore.getState().gatesClosed)
  })
  useXRControllerLocomotion((velocity, turn, delta, { gl }, frame) => {
    const rig = origin.current
    const referenceSpace = gl.xr.getReferenceSpace()
    const pose = referenceSpace && frame?.getViewerPose(referenceSpace)
    if (!rig || !pose) return
    const left = xr.getState().inputSourceStates.find((s) => s.type === 'controller' && s.inputSource.handedness === 'left')
    const stick = left?.type === 'controller' ? left.gamepad['xr-standard-thumbstick'] : undefined
    const dt = stick?.xAxis || stick?.yAxis ? Math.min(delta, 0.05) : 0
    const { x, y, z } = pose.transform.position
    head.set(x, y, z)
    moveXROrigin(rig, head, velocity.x * dt, velocity.z * dt, turn, useStore.getState().gatesClosed, target)
  }, { speed: 2.2 }, { type: 'snap', degrees: 45 })
  useEffect(() => {
    camera.near = 0.05
  }, [camera])
  return (
    <>
      <XROrigin ref={origin} position={start.pos} rotation-y={start.yaw} />
      {XR_WAYPOINTS.map(({ id, pos: [x, , z], title }) => (
        <Billboard key={id} position={[x, 1.3, z]}>
          <group onClick={(event) => {
            event.stopPropagation()
            destination.current = [x, z]
          }}>
            <LightPanel id={`xr-waypoint-${id}`} lines={[title, 'Gatillo · teletransporte']} style="zone" position={[0, 0, 0]} size={[1.25, 0.33]} frame={false} res={[768, 200]} />
          </group>
        </Billboard>
      ))}
    </>
  )
}

function XRStateSync() {
  const session = useXR((s) => s.session)
  useEffect(() => {
    useStore.getState().set({ inXR: !!session })
  }, [session])
  return session ? <XRRig /> : null
}

function PerfTracker() {
  const { gl, camera } = useThree()
  const acc = useRef({ frames: 0, t: 0, pt: 0, tris: 0, calls: 0 })
  const samples = useRef<number[]>([])
  useEffect(() => {
    gl.info.autoReset = false
  }, [gl])
  useFrame((_, dt) => {
    const a = acc.current
    a.frames++
    samples.current.push(dt * 1000)
    a.t += dt
    a.pt += dt
    a.tris = gl.info.render.triangles
    a.calls = gl.info.render.calls
    gl.info.reset()
    if (a.pt > 0.1) {
      a.pt = 0
      const d = new THREE.Vector3()
      camera.getWorldDirection(d)
      useStore.setState({ player: { x: camera.position.x, y: camera.position.y, z: camera.position.z, dx: d.x, dz: d.z } })
    }
    if (a.t > 0.5) {
      const sorted = samples.current.sort((a, b) => a - b)
      const percentile = (p: number) => sorted[Math.ceil(p * sorted.length) - 1]
      useStore.setState({
        stats: { fps: Math.round(a.frames / a.t), p50: percentile(0.5), p95: percentile(0.95), tris: a.tris, calls: a.calls, geometries: gl.info.memory.geometries, textures: gl.info.memory.textures },
      })
      samples.current.length = 0
      a.frames = 0
      a.t = 0
    }
  })
  return null
}

export function Navigation() {
  const wide = useMediaQuery(MEDIA_SPLIT_QUERY)
  const modal = useStore((s) => s.viewer !== null && (!s.viewer.split || !wide))
  const keys = useKeyboard(modal)
  return (
    <>
      <WalkControls keys={keys} modal={modal} />
      <CameraRig />
      <Orbit />
      <XRStateSync />
      <PerfTracker />
    </>
  )
}

export const INITIAL_CAMERA = { pos: [-10, 9, 46] as [number, number, number], look: WAYPOINTS[0].look }
