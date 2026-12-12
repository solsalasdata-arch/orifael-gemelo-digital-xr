import { useEffect, useRef, useState, type CSSProperties, type MouseEventHandler, type ReactNode } from 'react'
import { BeforeAfterSlider } from './BeforeAfterSlider'
import { MEDIA, PHOTO_KEYS } from '../media'
import { BEV_PALLETS, D, SITE_DIMENSIONS, W } from '../siteModel'
import { useMediaQuery } from '../useMediaQuery'

const INK = '#090D16'
const STONE = '#F4F4F2'
const MINT = '#6EE7B7'
const BORDO = '#881337'
const SERIF = { fontFamily: '"Fraunces", Georgia, "Times New Roman", serif' }
const asset = (f: string) => `${import.meta.env.BASE_URL}${f}`
const img = (f: string) => asset(`textures/${f}`)
const MOTION = { ease: 'cubic-bezier(.16,1,.3,1)', reveal: 420, image: 560, stagger: 65 } as const
const LINKEDIN = 'https://www.linkedin.com/in/sol-salas-ds'
const GITHUB = 'https://github.com/solsalasdata-arch'

const NAV = [
  ['proyecto', 'Proyecto'],
  ['arquitectura', 'Arquitectura 1:1'],
  ['capacidades', 'Capacidades XR'],
  ['autoria', 'Autoría'],
] as const

type Kpi = { value: ReactNode; label: string; note: string }

const ZONES = [
  {
    n: '01',
    t: 'Fachada & Doble Acceso Operativo',
    d: 'Portón metálico principal de 4,20 m, portón comercial de 3,80 m con puerta de escape, alero de hormigón y playón frontal de 5 m.',
    tag: 'z = +15,0 m · línea municipal',
    img: 'ext_4.jpg',
  },
  {
    n: '02',
    t: 'Distribución Interior Funcional',
    d: 'Separación real entre el salón comercial de atención al público, oficina administrativa, núcleo de cocina y baño, y el corredor logístico central.',
    tag: 'salón · oficina · cocina · baño',
    img: 'sal_7.jpg',
  },
  {
    n: '03',
    t: 'Simulación Logística & Stock',
    d: `Estanterías de mercadería, ${BEV_PALLETS.length} posiciones de pallets de bebidas en doble estiba y apilador eléctrico WIEBEL en pasillo central.`,
    tag: `pasillo central · ${BEV_PALLETS.length} posiciones`,
    img: 'gal_13.jpg',
  },
  {
    n: '04',
    t: 'Inspección BIM & Relevamiento 1:1',
    d: 'Minimapa de planta interactivo, etiquetas CAD ocultables, vista orbital tipo maqueta y comparador fotográfico real.',
    tag: 'BIM · CAD · orbital · 1:1',
    img: 'gal_12.jpg',
  },
]

const CAPS = [
  ['Recorrido peatonal', 'Primera persona con teclado, mouse o controles táctiles.'],
  ['Vista orbital', 'Maqueta aérea con lente larga, sin distorsión de perspectiva.'],
  ['Rayos X / BIM', 'Muros, columnas, vigas y losa en wireframe, con cotas.'],
  ['Meta Quest', 'Enter VR con locomoción por joystick y giro por pasos.'],
]

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

function useInView<T extends HTMLElement>(reduce: boolean, threshold = 0.15) {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || seen || reduce) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true)
          io.disconnect()
        }
      },
      { threshold, rootMargin: '0px 0px -8% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [threshold, seen, reduce])
  return [ref, seen || reduce] as const
}

type RevealKind = 'up' | 'fade' | 'image'

function Reveal({ children, delay = 0, kind = 'up', className = '' }: { children: ReactNode; delay?: number; kind?: RevealKind; className?: string }) {
  const reduce = useMediaQuery(REDUCED_MOTION)
  const [ref, seen] = useInView<HTMLDivElement>(reduce)
  const hidden: Record<RevealKind, CSSProperties> = {
    up: { opacity: 0, transform: 'translateY(40px)' },
    fade: { opacity: 0 },
    image: { opacity: 0, transform: 'scale(1.04)', clipPath: 'inset(12% 0 0 0)' },
  }
  return (
    <div
      ref={ref}
      className={className}
      style={{
        ...(seen ? { opacity: 1, transform: 'none', clipPath: 'inset(0 0 0 0)' } : hidden[kind]),
        transition: reduce ? 'none' : `opacity ${MOTION.reveal}ms ${MOTION.ease} ${delay}ms, transform ${MOTION.image}ms ${MOTION.ease} ${delay}ms, clip-path ${MOTION.image}ms ${MOTION.ease} ${delay}ms`,
      }}
    >
      {children}
    </div>
  )
}

function CountUp({ to, decimals = 0, duration = 1600 }: { to: number; decimals?: number; duration?: number }) {
  const reduce = useMediaQuery(REDUCED_MOTION)
  const [ref, seen] = useInView<HTMLSpanElement>(reduce, 0.4)
  const [v, setV] = useState(0)
  useEffect(() => {
    if (!seen || reduce) return
    let raf = 0
    const t0 = performance.now()
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / duration)
      setV(to * (1 - Math.pow(1 - k, 3)))
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [seen, to, duration, reduce])
  return (
    <span ref={ref} className="tabular-nums">
      {(reduce ? to : v).toLocaleString('es-AR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
    </span>
  )
}

const KPIS: Kpi[] = [
  { value: <><CountUp to={SITE_DIMENSIONS.totalArea} /> m²</>, label: 'Superficie total relevada', note: `${W} m frente × ${D} m fondo` },
  {
    value: (
      <span className="whitespace-normal">
        <span className="inline-block whitespace-nowrap"><CountUp to={SITE_DIMENSIONS.coveredDepth} decimals={1} /> m</span>{' '}
        <span className="inline-block whitespace-nowrap">+ <CountUp to={SITE_DIMENSIONS.patioDepth} decimals={1} /> m</span>
      </span>
    ),
    label: 'Nave cubierta en losa plana de H°A° + patio operativo descubierto',
    note: 'profundidades aproximadas según el modelo',
  },
  { value: <><CountUp to={BEV_PALLETS.length} /></>, label: 'Posiciones de pallets de bebidas en doble estiba sobre el lateral derecho de la nave', note: 'Quilmes · Coca-Cola' },
  { value: <><CountUp to={PHOTO_KEYS.length} /> + <CountUp to={MEDIA.length - PHOTO_KEYS.length} /></>, label: 'Registros fotográficos reales y video operativo integrados en el visor 1:1', note: 'catálogo del relevamiento' },
  { value: 'WebXR', label: 'Compatible con navegador de escritorio, móvil y visores Meta Quest', note: 'sin instalación' },
]

function SectionHead({ n, eyebrow, title, dark = true, className = '' }: { n: string; eyebrow: string; title: ReactNode; dark?: boolean; className?: string }) {
  return (
    <Reveal className={className}>
      <p className="flex items-center gap-3 font-mono text-[11px] tracking-[0.22em] uppercase" style={{ color: dark ? MINT : BORDO }}>
        <span className="text-[13px] tracking-normal">{n} —</span>
        {eyebrow}
      </p>
      <h2
        className={`mt-6 max-w-4xl text-[38px] leading-[1.04] font-semibold tracking-[-0.02em] md:text-[56px] lg:text-[64px] ${dark ? 'text-white' : ''}`}
        style={SERIF}
      >
        {title}
      </h2>
    </Reveal>
  )
}

export function LandingPage({ onEnter, onTour }: { onEnter: MouseEventHandler<HTMLButtonElement>; onTour: MouseEventHandler<HTMLButtonElement> }) {
  const scroller = useRef<HTMLDivElement>(null)
  const reduce = useMediaQuery(REDUCED_MOTION)
  const behavior = reduce ? 'instant' : 'smooth'
  const goTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior, block: 'start' })
  const [heroIn, setHeroIn] = useState(false)
  useEffect(() => {
    const id = requestAnimationFrame(() => setHeroIn(true))
    return () => cancelAnimationFrame(id)
  }, [])
  const heroStep = (i: number): CSSProperties => reduce ? {} : ({
    opacity: heroIn ? 1 : 0,
    transform: heroIn ? 'none' : 'translateY(12px)',
    transition: `opacity ${MOTION.reveal}ms ${MOTION.ease} ${i * MOTION.stagger}ms, transform ${MOTION.reveal}ms ${MOTION.ease} ${i * MOTION.stagger}ms`,
  })

  return (
    <div ref={scroller} className="landing h-full w-full overflow-x-hidden overflow-y-auto" style={{ background: INK, color: STONE }}>
      <nav className="sticky top-0 z-50 border-b border-white/10 backdrop-blur-md" style={{ background: 'rgba(9,13,22,0.82)' }}>
        <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-2 px-3 py-3.5 sm:px-5 lg:flex lg:justify-between lg:px-8">
          <button
            onClick={() => scroller.current?.scrollTo({ top: 0, behavior })}
            className="justify-self-start text-left font-mono text-[10px] font-medium tracking-[0.14em] text-white sm:text-[12px] sm:tracking-[0.18em] lg:whitespace-nowrap"
          >
            ORIFAEL <span style={{ color: MINT }}>·</span> DIGITAL TWIN XR
          </button>
          <div className="order-last col-span-2 hidden w-full items-center justify-between gap-3 text-[13px] text-slate-300 md:flex lg:order-none lg:w-auto lg:gap-7">
            {NAV.map(([id, l], i) => (
              <button key={id} onClick={() => goTo(id)} className="whitespace-nowrap transition hover:text-white">
                <span className="mr-1.5 font-mono text-[10px] text-slate-400">0{i + 1}</span>
                {l}
              </button>
            ))}
          </div>
          <button
            id="open-3d-nav"
            onClick={onEnter}
            className="shrink-0 rounded-full px-3 py-2 text-[12px] font-semibold whitespace-nowrap transition hover:brightness-110 sm:px-4 sm:text-[13px]"
            style={{ background: MINT, color: INK }}
          >
            Abrir Gemelo 3D →
          </button>
        </div>
      </nav>

      <main>
      <header className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '56px 56px' }}
        />
        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 pt-20 pb-24 md:px-8 lg:grid-cols-[1.25fr_1fr] lg:pt-28 lg:pb-36">
          <div>
            <p className="font-mono text-[11px] tracking-[0.22em] uppercase" style={{ color: MINT, ...heroStep(0) }}>
              Caso de estudio · Relevamiento espacial &amp; WebXR · San Salvador de Jujuy
            </p>
            <h1 className="mt-7 text-[46px] leading-[1] font-semibold tracking-[-0.025em] text-white md:text-[72px] lg:text-[84px]" style={{ ...SERIF, ...heroStep(1) }}>
              Del Espacio Físico al Gemelo Digital <span style={{ color: MINT }}>1:1.</span>
            </h1>
            <p className="mt-8 max-w-2xl text-[17px] leading-relaxed text-slate-300 italic md:text-[19px]" style={heroStep(2)}>
              Reconstrucción navegable de Distribuidora Orifael (Gdor. Tello 437), basada en el relevamiento del sitio. Un recorrido inmersivo para
              inspección visual de la estructura, exploración de la distribución y visualización en realidad virtual.
            </p>
            <div className="mt-11 flex flex-wrap gap-3" style={heroStep(3)}>
              <button id="open-3d-hero" onClick={onEnter} className="rounded-full px-6 py-3.5 text-[15px] font-semibold transition hover:brightness-110" style={{ background: MINT, color: INK }}>
                Iniciar Recorrido Virtual 3D
              </button>
              <button id="open-guided-tour" onClick={onTour} className="rounded-full border border-mint/60 px-6 py-3.5 text-[15px] font-semibold text-mint transition hover:border-mint">
                Hacer visita guiada
              </button>
              <button onClick={() => goTo('proyecto')} className="rounded-full border border-white/25 px-6 py-3.5 text-[15px] font-semibold text-white transition hover:border-white/60">
                Ver Ficha Técnica ↓
              </button>
            </div>
          </div>

          <figure className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] shadow-2xl" style={heroStep(2)}>
            <div className="relative aspect-[4/3] overflow-hidden">
              <img
                src={img('gal_10.jpg')}
                alt="Nave del depósito de Distribuidora Orifael"
                className="h-full w-full object-cover"
                style={reduce ? undefined : { transform: heroIn ? 'scale(1)' : 'scale(1.025)', transition: `transform ${MOTION.image}ms ${MOTION.ease}` }}
              />
              <span className="absolute top-3 left-3 rounded px-2 py-1 font-mono text-[10px] tracking-widest text-white" style={{ background: BORDO }}>
                RELEVAMIENTO REAL
              </span>
            </div>
            <figcaption className="grid grid-cols-3 divide-x divide-white/10 font-mono text-[11px] text-slate-300">
              {[
                ['COORD.', "24°11'S 65°18'W"],
                ['DIRECCIÓN', 'Gdor. Tello 437'],
                ['ESCALA', '1:1 WebXR'],
              ].map(([k, v]) => (
                <div key={k} className="px-4 py-3.5">
                  <div className="text-[9px] tracking-[0.2em] text-slate-500">{k}</div>
                  <div className="mt-1 text-white">{v}</div>
                </div>
              ))}
            </figcaption>
          </figure>
        </div>
      </header>

      <section id="proyecto" className="scroll-mt-16" style={{ background: STONE, color: INK }}>
        <div className="mx-auto max-w-7xl px-5 py-24 md:px-8 lg:py-36">
          <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:items-end">
            <SectionHead n="01" eyebrow="El relevamiento & métricas reales" title="Un edificio real, reconstruido metro a metro." dark={false} />
            <Reveal delay={150}>
              <p className="text-[17px] leading-relaxed text-slate-700">
                La nave de <strong>13 × 30 metros</strong> se reconstruyó a partir de un relevamiento fotográfico del frente y del interior, el video
                operativo del pasillo logístico y la planimetría urbana de la cuadra. Cada portón, columna, losa y estiba se ubicó sobre una grilla
                métrica, para que el recorrido virtual conserve las distancias y alturas del edificio real.
              </p>
            </Reveal>
          </div>
          <div className="mt-16 grid gap-px overflow-hidden rounded-2xl border border-black/10 bg-black/10 sm:grid-cols-2 lg:mt-20 lg:grid-cols-5">
            {KPIS.map((k, i) => (
              <Reveal key={k.label} delay={i * 90} className="bg-white p-7 lg:p-8">
                <div className="text-[36px] leading-none font-semibold tracking-tight whitespace-nowrap lg:text-[34px] xl:text-[38px]" style={{ ...SERIF, color: BORDO }}>
                  {k.value}
                </div>
                <p className="mt-5 text-[14px] leading-snug text-slate-800">{k.label}</p>
                <p className="mt-3 font-mono text-[11px] tracking-wide text-slate-500">{k.note}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="arquitectura" className="scroll-mt-16">
        <div className="mx-auto max-w-7xl px-5 py-24 md:px-8 lg:py-36">
          <SectionHead n="02" eyebrow="Arquitectura 1:1 · zonificación espacial" title="Zonificación espacial & capacidades del sistema." />

          <div className="mt-16 grid items-center gap-10 lg:mt-20 lg:grid-cols-[1.6fr_1fr]">
            <Reveal kind="image">
              <BeforeAfterSlider
                before={img('ext_4.jpg')}
                after={asset('compare/bim-fachada.jpg')}
                beforeLabel="RELEVAMIENTO REAL 1:1"
                afterLabel="MODELO BIM 3D"
                alt="Fachada de Distribuidora Orifael, Gdor. Tello 437"
              />
            </Reveal>
            <Reveal delay={150}>
              <p className="font-mono text-[11px] tracking-[0.22em] uppercase" style={{ color: MINT }}>
                Comparador · fachada Gdor. Tello 437
              </p>
              <h3 className="mt-4 text-[28px] leading-tight font-semibold text-white md:text-[34px]" style={SERIF}>
                Relevamiento real vs. gemelo digital BIM.
              </h3>
              <p className="mt-5 text-[15px] leading-relaxed text-slate-300">
                Deslizá la barra para contrastar la fotografía del frente con el modelo 3D en el mismo encuadre: portón principal, portón comercial con
                reja superior, columnas de hormigón y alero de la losa plana.
              </p>
              <p className="mt-6 font-mono text-[11px] text-slate-500">← arrastrá con el mouse o el dedo →</p>
            </Reveal>
          </div>

          <div className="mt-20 grid gap-8 md:grid-cols-2 lg:mt-28">
            {ZONES.map((z, i) => (
              <Reveal key={z.n} delay={(i % 2) * 140}>
                <article className="group h-full overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] transition duration-500 hover:border-white/25">
                  <Reveal kind="image" delay={(i % 2) * 140 + 100} className="aspect-[16/9] overflow-hidden">
                    <img src={img(z.img)} alt={z.t} loading="lazy" className="h-full w-full object-cover opacity-85 transition duration-700 motion-safe:group-hover:scale-[1.03] group-hover:opacity-100" />
                  </Reveal>
                  <div className="p-7 lg:p-9">
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="font-mono text-[13px]" style={{ color: MINT }}>
                        {z.n} —
                      </span>
                      <span className="font-mono text-[10px] tracking-wider text-slate-500 uppercase">{z.tag}</span>
                    </div>
                    <h3 className="mt-4 text-[24px] leading-tight font-semibold text-white lg:text-[28px]" style={SERIF}>
                      {z.t}
                    </h3>
                    <p className="mt-4 text-[15px] leading-relaxed text-slate-300">{z.d}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="capacidades" className="scroll-mt-16" style={{ background: STONE, color: INK }}>
        <div className="mx-auto max-w-7xl px-5 py-24 md:px-8 lg:py-36">
          <SectionHead n="03" eyebrow="Capacidades XR" title="Un mismo modelo, cuatro formas de recorrerlo." dark={false} />
          <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4">
            {CAPS.map(([t, d], i) => (
              <Reveal key={t} delay={i * 100} className="rounded-2xl border border-black/10 bg-white p-7">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[12px]" style={{ color: BORDO }}>
                    0{i + 1} —
                  </span>
                  <div className="h-1 w-10 rounded" style={{ background: i % 2 ? BORDO : MINT }} />
                </div>
                <h3 className="mt-6 text-[19px] font-semibold">{t}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-slate-600">{d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="autoria" className="scroll-mt-16">
        <div className="mx-auto max-w-7xl px-5 py-24 md:px-8 lg:py-36">
          <SectionHead n="04" eyebrow="Recorrido interactivo & autoría" title="Caminá la distribuidora antes de pisarla." />
          <Reveal delay={120} className="mt-12">
            <button id="open-3d-footer" onClick={onEnter} className="rounded-full px-8 py-4 text-[16px] font-semibold transition hover:brightness-110" style={{ background: MINT, color: INK }}>
              Entrar al Gemelo Digital 3D / VR
            </button>
          </Reveal>

          <div className="mt-20 grid gap-6 lg:mt-28 lg:grid-cols-[1.4fr_1fr]">
            <Reveal className="h-full">
              <div
                className="flex h-full flex-col justify-between rounded-3xl border border-white/10 p-8 md:p-12"
                style={{ background: `radial-gradient(ellipse at top left, ${BORDO}66, transparent 70%), rgba(255,255,255,0.02)` }}
              >
                <div>
                  <p className="font-mono text-[11px] tracking-[0.22em] uppercase" style={{ color: MINT }}>
                    Propuesta comercial
                  </p>
                  <h3 className="mt-5 text-[30px] leading-[1.1] font-semibold text-white md:text-[40px]" style={SERIF}>
                    Digitalización Espacial &amp; Gemelos Digitales XR para Empresas, Depósitos y Arquitectura
                  </h3>
                  <p className="mt-6 max-w-2xl text-[15px] leading-relaxed text-slate-300">
                    Relevamiento fotográfico y métrico de tu espacio, modelo 3D navegable a escala 1:1, inspección BIM y recorrido en Realidad Virtual
                    publicado en una URL, listo para mostrar a clientes, inversores o equipos de obra.
                  </p>
                </div>
                <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4 border-t border-white/10 pt-6">
                  <p className="text-[15px] text-white italic" style={SERIF}>
                    — Lic. Sol Brenda Salas
                  </p>
                  <div className="flex gap-3">
                    <a href={LINKEDIN} target="_blank" rel="noreferrer" className="rounded-full px-5 py-2.5 text-[13px] font-semibold text-white hover:brightness-110" style={{ background: BORDO }}>
                      Contactar por LinkedIn
                    </a>
                    <a href={GITHUB} target="_blank" rel="noreferrer" className="rounded-full border border-white/25 px-5 py-2.5 text-[13px] font-semibold text-white hover:border-white/60">
                      GitHub
                    </a>
                  </div>
                </div>
              </div>
            </Reveal>

            <Reveal delay={140} className="h-full">
              <div className="flex h-full flex-col justify-between rounded-3xl border border-white/10 bg-white/[0.03] p-8 md:p-10">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.22em] text-slate-500">AUTORÍA</p>
                  <h3 className="mt-3 text-[28px] font-semibold text-white" style={SERIF}>
                    Lic. Sol Brenda Salas
                  </h3>
                  <p className="mt-3 text-[14px] leading-relaxed text-slate-300 italic">
                    Licenciada en Ciencia de Datos (UCASAL) · Especialista en Inteligencia Artificial, Visión por Computadora &amp; Tecnologías Inmersivas XR
                  </p>
                </div>
                <div className="mt-8 flex flex-col gap-2 font-mono text-[12px]">
                  <a href={LINKEDIN} target="_blank" rel="noreferrer" className="text-slate-300 hover:text-white">
                    linkedin.com/in/sol-salas-ds ↗
                  </a>
                  <a href={GITHUB} target="_blank" rel="noreferrer" className="text-slate-300 hover:text-white">
                    github.com/solsalasdata-arch ↗
                  </a>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
      </main>
      <footer className="border-t border-white/10 px-5 py-6 text-center font-mono text-[11px] tracking-wide text-slate-400">
        ORIFAEL · DIGITAL TWIN XR — Gdor. Tello 437, San Salvador de Jujuy
      </footer>
    </div>
  )
}
