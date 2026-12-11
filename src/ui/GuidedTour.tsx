import { useEffect, useState } from 'react'
import { mediaIndex } from '../media'
import { useStore } from '../store'
import { TOUR_STOPS, tourURL, type TourStop } from '../tour'

export function GuidedTour({ initialStop }: { initialStop: TourStop }) {
  const [index, setIndex] = useState(() => TOUR_STOPS.findIndex(({ id }) => id === initialStop))
  const [sharing, setSharing] = useState(false)
  const [copied, setCopied] = useState(false)
  const inXR = useStore((s) => s.inXR)
  const stop = TOUR_STOPS[index]

  useEffect(() => {
    if (inXR) return
    const scene = useStore.getState()
    scene.start()
    scene.set({ hotspot: null })
    scene.goWaypoint(stop.waypoint)
  }, [stop, inXR])

  const move = (next: number) => {
    setIndex(next)
    setSharing(false)
    setCopied(false)
  }
  const url = tourURL(new URL(window.location.href), stop.id).href
  const button = 'rounded border border-white/25 px-2 py-1.5 hover:border-mint disabled:opacity-40'

  if (inXR) return null

  return (
    <aside aria-label="Visita guiada" className="glass pointer-events-auto absolute right-3 bottom-[var(--tour-bottom)] z-20 max-h-[calc(100dvh-var(--tour-bottom)-3rem)] w-80 max-w-[calc(100%-1.5rem)] overflow-y-auto rounded p-3 text-[12px] [--tour-bottom:8rem] sm:[--tour-bottom:4rem] pointer-coarse:[--tour-bottom:8rem]">
      <div aria-live="polite">
        <p className="font-mono text-mint">Visita guiada · {index + 1} / {TOUR_STOPS.length}</p>
        <h2 className="mt-1 text-base font-bold text-white">{stop.title}</h2>
        <p className="mt-1 text-slate-200">{stop.text}</p>
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        <button className={button} disabled={index === 0} onClick={() => move(index - 1)}>Anterior</button>
        <button className={button} disabled={index === TOUR_STOPS.length - 1} onClick={() => move(index + 1)}>Siguiente</button>
        <button className={button} onClick={() => useStore.getState().openViewer(mediaIndex(stop.photo))}>Foto del lugar</button>
        <button className={button} aria-expanded={sharing} onClick={() => setSharing(!sharing)}>Compartir parada</button>
      </div>
      {sharing && (
        <div className="mt-2 flex gap-2">
          <input aria-label="Enlace a esta parada" className="min-w-0 flex-1 rounded bg-black/40 px-2" value={url} readOnly onFocus={(e) => e.currentTarget.select()} />
          {navigator.clipboard && <button className={button} onClick={() => {
            navigator.clipboard.writeText(url).then(() => setCopied(true), () => setCopied(false))
          }}>Copiar</button>}
          {copied && <span role="status">Copiado</span>}
        </div>
      )}
    </aside>
  )
}
