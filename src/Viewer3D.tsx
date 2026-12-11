import { Canvas, useThree } from '@react-three/fiber'
import { XR } from '@react-three/xr'
import { Component, Suspense, useCallback, useLayoutEffect, useState, type ReactNode } from 'react'
import * as THREE from 'three'
import { Experience } from './scene/Experience'
import { HUD } from './ui/HUD'
import { LOW_POWER } from './device'
import { useStore } from './store'
import { nextWebGLAttempt, type WebGLAttempt } from './webglRecovery'
import { xrStore } from './xr'

class CanvasErrorBoundary extends Component<{ onFailure: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch() {
    this.props.onFailure()
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

function WatchContext({ onFailure }: { onFailure: () => void }) {
  const canvas = useThree((s) => s.gl.domElement)
  useLayoutEffect(() => {
    canvas.addEventListener('webglcontextlost', onFailure, { once: true })
    return () => canvas.removeEventListener('webglcontextlost', onFailure)
  }, [canvas, onFailure])
  return null
}

export default function Viewer3D({ onBack }: { onBack: () => void }) {
  const [attempt, setAttempt] = useState<WebGLAttempt>('initial')
  const lowPower = LOW_POWER || attempt === 'lite'
  const onFailure = useCallback(() => {
    if (document.pointerLockElement) document.exitPointerLock()
    xrStore.getState().session?.end().catch(() => undefined)
    useStore.setState({
      ao: false, reflections: false, inXR: false, locked: false, aimHotspot: null,
      flight: null, touch: { x: 0, z: 0, y: 0 }, viewer: null,
    })
    setAttempt((current) => current === attempt ? nextWebGLAttempt(current) : current)
  }, [attempt])

  if (attempt === 'failed') {
    return (
      <div role="alert" className="flex h-full flex-col items-center justify-center gap-4 bg-[#090D16] p-6 text-center text-slate-100">
        <p>No se pudo iniciar el visor 3D en modo liviano.</p>
        <button onClick={onBack} className="rounded bg-mint px-4 py-2 font-semibold text-[#090D16]">
          Volver a presentación
        </button>
      </div>
    )
  }

  return (
    <div className="relative h-full w-full">
      <CanvasErrorBoundary key={attempt} onFailure={onFailure}>
        <Canvas
          className="no-select"
          shadows="percentage"
          dpr={lowPower ? [1, 1.25] : [1, 1.75]}
          gl={{ antialias: !lowPower, powerPreference: lowPower ? 'default' : 'high-performance' }}
          camera={{ fov: 70, near: 0.05, far: 900, position: [0, 1.7, 30] }}
          onCreated={({ gl }) => {
            gl.toneMapping = THREE.ACESFilmicToneMapping
            gl.toneMappingExposure = 1.0
          }}
        >
          <WatchContext onFailure={onFailure} />
          <XR store={xrStore}>
            <Suspense fallback={null}>
              <Experience lowPower={lowPower} />
            </Suspense>
          </XR>
        </Canvas>
      </CanvasErrorBoundary>
      <HUD onBack={onBack} />
    </div>
  )
}
