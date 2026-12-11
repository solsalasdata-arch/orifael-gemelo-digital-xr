import { useCallback, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'

type Props = {
  before: string
  after: string
  beforeLabel: string
  afterLabel: string
  alt: string
}

export function BeforeAfterSlider({ before, after, beforeLabel, afterLabel, alt }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState(50)
  const [drag, setDrag] = useState(false)

  const moveTo = useCallback((clientX: number) => {
    const r = box.current?.getBoundingClientRect()
    if (!r) return
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)))
  }, [])

  const down = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    setDrag(true)
    moveTo(e.clientX)
  }
  const move = (e: PointerEvent<HTMLDivElement>) => drag && moveTo(e.clientX)
  const up = () => setDrag(false)
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 10 : 2
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') setPos((p) => Math.max(0, p - step))
    else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') setPos((p) => Math.min(100, p + step))
    else if (e.key === 'Home') setPos(0)
    else if (e.key === 'End') setPos(100)
    else return
    e.preventDefault()
  }

  return (
    <div
      ref={box}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onKeyDown={key}
      tabIndex={0}
      role="slider"
      aria-label="Comparar relevamiento real con modelo BIM"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pos)}
      aria-valuetext={`${Math.round(pos)} % de la foto real visible`}
      className="relative aspect-[4/3] w-full cursor-ew-resize overflow-hidden rounded-2xl border border-white/10 select-none focus-visible:ring-2 focus-visible:ring-[#6EE7B7] focus-visible:outline-none"
      style={{ touchAction: 'pan-y' }}
    >
      <img src={after} alt={`${alt} — modelo BIM 3D`} draggable={false} className="absolute inset-0 h-full w-full object-cover" />
      <img
        src={before}
        alt={`${alt} — relevamiento real`}
        draggable={false}
        className="absolute inset-0 h-full w-full object-cover"
        style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
      />
      <span className="pointer-events-none absolute top-2.5 left-2.5 rounded bg-[#881337] px-1.5 py-0.5 font-mono text-[8px] tracking-[0.12em] sm:top-4 sm:left-4 sm:px-2.5 sm:py-1 sm:text-[10px] sm:tracking-[0.2em] text-white">
        {beforeLabel}
      </span>
      <span className="pointer-events-none absolute top-2.5 right-2.5 rounded bg-[#6EE7B7] px-1.5 py-0.5 font-mono text-[8px] tracking-[0.12em] sm:top-4 sm:right-4 sm:px-2.5 sm:py-1 sm:text-[10px] sm:tracking-[0.2em] text-[#090D16]">
        {afterLabel}
      </span>
      <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 left-2.5 z-10 rounded bg-[#090D16]/80 px-2 py-1 font-mono text-[10px] text-white">
        Foto real: {Math.round(pos)} %
      </span>
      <div className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white/90 shadow-[0_0_12px_rgba(0,0,0,0.5)]" style={{ left: `${pos}%` }}>
        <div className="absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/80 bg-[#090D16]/80 font-mono text-[13px] text-white backdrop-blur">
          ◂▸
        </div>
      </div>
    </div>
  )
}
