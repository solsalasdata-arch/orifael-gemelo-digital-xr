import { lazy, Suspense, useCallback, useLayoutEffect, useRef, useState, type MouseEvent } from 'react'
import { LandingPage } from './components/LandingPage'
import { readTourStop, tourURL, type TourStop } from './tour'

const Viewer3D = lazy(() => {
  performance.mark('orifael:viewer-requested')
  return import('./Viewer3D')
})

type View = 'landing' | 'viewer'

const initialView = (): View =>
  new URLSearchParams(window.location.search).get('view') === '3d' ? 'viewer' : 'landing'

function setViewParam(view: View, stop?: TourStop) {
  const current = new URL(window.location.href)
  const url = stop ? tourURL(current, stop) : current
  if (!stop) url.searchParams.delete('tour')
  if (view === 'viewer') url.searchParams.set('view', '3d')
  else url.searchParams.delete('view')
  window.history.replaceState(null, '', url)
}

export default function App() {
  const [view, setView] = useState<View>(initialView)
  const [tourStop, setTourStop] = useState(() => readTourStop(window.location.search))
  const opener = useRef<string | null>(null)
  const go = useCallback((v: View, stop?: TourStop) => {
    if (v === 'viewer') performance.mark('orifael:viewer-requested')
    setViewParam(v, stop)
    setTourStop(stop)
    setView(v)
  }, [])

  useLayoutEffect(() => {
    if (view !== 'landing' || !opener.current) return
    document.getElementById(opener.current)?.focus()
    opener.current = null
  }, [view])

  const enter = (event: MouseEvent<HTMLButtonElement>, stop?: TourStop) => {
    opener.current = event.currentTarget.id
    go('viewer', stop)
  }

  if (view === 'landing') return <LandingPage onEnter={enter} onTour={(event) => enter(event, 'acceso')} />

  return (
    <main aria-label="Gemelo digital 3D" className="relative h-full w-full">
      <Suspense
        fallback={
          <div role="status" className="flex h-full items-center justify-center bg-[#090D16] font-mono text-sm tracking-widest text-[#6EE7B7]">
            CARGANDO GEMELO DIGITAL…
          </div>
        }
      >
        <Viewer3D onBack={() => go('landing')} tourStop={tourStop} />
      </Suspense>
    </main>
  )
}
