import { useEffect, useRef, type ReactNode } from 'react'

const INK = '#090D16'
const STONE = '#F4F4F2'
const MINT = '#6EE7B7'
const BORDO = '#881337'
const SERIF = { fontFamily: '"Fraunces", Georgia, "Times New Roman", serif' }
const img = (f: string) => `${import.meta.env.BASE_URL}textures/${f}`

const NAV = [
  ['proyecto', 'Proyecto'],
  ['arquitectura', 'Arquitectura 1:1'],
  ['capacidades', 'Capacidades XR'],
  ['autoria', 'Autoría'],
] as const

const KPIS = [
  ['390 m²', 'Superficie total relevada', '13 m frente × 30 m fondo'],
  ['24 m + 6 m', 'Nave cubierta en losa plana de H°A° + patio operativo descubierto', 'altura libre 4,60 m'],
  ['31 + 1', 'Registros fotográficos reales y video operativo integrados en el visor 1:1', 'rostros y patentes difuminados'],
  ['WebXR', 'Compatible con navegador de escritorio, móvil y visores Meta Quest', 'sin instalación'],
]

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
    d: 'Estanterías de mercadería, bloque de 28 pallets de bebidas en doble estiba y apilador eléctrico WIEBEL en pasillo central.',
    tag: 'pasillo central · 28 pallets',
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

function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.style.opacity = '1'
          el.style.transform = 'none'
          io.disconnect()
        }
      },
      { threshold: 0.15 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div
      ref={ref}
      className={className}
      style={{ opacity: 0, transform: 'translateY(24px)', transition: `opacity .8s ease ${delay}ms, transform .8s ease ${delay}ms` }}
    >
      {children}
    </div>
  )
}

const Eyebrow = ({ children, dark = true }: { children: ReactNode; dark?: boolean }) => (
  <p className="font-mono text-[11px] tracking-[0.22em] uppercase" style={{ color: dark ? MINT : BORDO }}>
    {children}
  </p>
)

export function LandingPage({ onEnter }: { onEnter: () => void }) {
  const scroller = useRef<HTMLDivElement>(null)
  const goTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  return (
    <div ref={scroller} className="h-full w-full overflow-y-auto scroll-smooth" style={{ background: INK, color: STONE }}>
      <nav
        className="sticky top-0 z-50 border-b border-white/10 backdrop-blur-md"
        style={{ background: 'rgba(9,13,22,0.82)' }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3.5 md:px-8">
          <button onClick={() => scroller.current?.scrollTo({ top: 0, behavior: 'smooth' })} className="font-mono text-[10px] font-medium tracking-[0.14em] whitespace-nowrap text-white sm:text-[12px] sm:tracking-[0.18em]">
            ORIFAEL <span style={{ color: MINT }}>·</span> DIGITAL TWIN XR
          </button>
          <div className="hidden items-center gap-7 text-[13px] text-slate-300 md:flex">
            {NAV.map(([id, l]) => (
              <button key={id} onClick={() => goTo(id)} className="transition hover:text-white">
                {l}
              </button>
            ))}
          </div>
          <button
            onClick={onEnter}
            className="shrink-0 rounded-full px-3 py-2 text-[12px] font-semibold whitespace-nowrap transition hover:brightness-110 sm:px-4 sm:text-[13px]"
            style={{ background: MINT, color: INK }}
          >
            Abrir Gemelo 3D →
          </button>
        </div>
      </nav>

      <header className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '56px 56px' }}
        />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pt-16 pb-20 md:px-8 lg:grid-cols-[1.25fr_1fr] lg:pt-24 lg:pb-28">
          <Reveal>
            <Eyebrow>Caso de estudio · Relevamiento espacial &amp; WebXR · San Salvador de Jujuy</Eyebrow>
            <h1 className="mt-6 text-[44px] leading-[1.02] font-semibold tracking-tight text-white md:text-[68px] lg:text-[80px]" style={SERIF}>
              Del Espacio Físico al Gemelo Digital <span style={{ color: MINT }}>1:1.</span>
            </h1>
            <p className="mt-7 max-w-2xl text-[17px] leading-relaxed text-slate-300 italic md:text-[19px]">
              Digitalización arquitectónica y simulación operativa de Distribuidora Orifael (Gdor. Tello 437). Un recorrido inmersivo desarrollado para
              inspección estructural BIM, planificación logística y visualización en Realidad Virtual.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <button
                onClick={onEnter}
                className="rounded-full px-6 py-3.5 text-[15px] font-semibold transition hover:brightness-110"
                style={{ background: MINT, color: INK }}
              >
                Iniciar Recorrido Virtual 3D
              </button>
              <button
                onClick={() => goTo('proyecto')}
                className="rounded-full border border-white/25 px-6 py-3.5 text-[15px] font-semibold text-white transition hover:border-white/60"
              >
                Ver Ficha Técnica ↓
              </button>
            </div>
          </Reveal>

          <Reveal delay={150}>
            <figure className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] shadow-2xl">
              <div className="relative aspect-[4/3] overflow-hidden">
                <img src={img('gal_10.jpg')} alt="Nave del depósito de Distribuidora Orifael" className="h-full w-full object-cover" loading="eager" />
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
          </Reveal>
        </div>
      </header>

      <section id="proyecto" className="scroll-mt-16" style={{ background: STONE, color: INK }}>
        <div className="mx-auto max-w-7xl px-5 py-20 md:px-8 lg:py-28">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr]">
            <Reveal>
              <Eyebrow dark={false}>El relevamiento &amp; métricas reales</Eyebrow>
              <h2 className="mt-5 text-[36px] leading-[1.08] font-semibold tracking-tight md:text-[48px]" style={SERIF}>
                Un edificio real, reconstruido metro a metro.
              </h2>
            </Reveal>
            <Reveal delay={120}>
              <p className="text-[17px] leading-relaxed text-slate-700">
                La nave de <strong>13 × 30 metros</strong> se reconstruyó a partir de un relevamiento fotográfico del frente y del interior, el video
                operativo del pasillo logístico y la planimetría urbana de la cuadra. Cada portón, columna, losa y estiba se ubicó sobre una grilla
                métrica, para que el recorrido virtual conserve las distancias y alturas del edificio real.
              </p>
            </Reveal>
          </div>
          <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-black/10 bg-black/10 sm:grid-cols-2 lg:grid-cols-4">
            {KPIS.map(([v, l, s], i) => (
              <Reveal key={v} delay={i * 90} className="bg-white p-7">
                <div className="text-[38px] leading-none font-semibold tracking-tight" style={{ ...SERIF, color: BORDO }}>
                  {v}
                </div>
                <p className="mt-4 text-[14px] leading-snug text-slate-800">{l}</p>
                <p className="mt-3 font-mono text-[11px] tracking-wide text-slate-500">{s}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="arquitectura" className="scroll-mt-16">
        <div className="mx-auto max-w-7xl px-5 py-20 md:px-8 lg:py-28">
          <Reveal>
            <Eyebrow>Arquitectura 1:1 · zonificación espacial</Eyebrow>
            <h2 className="mt-5 max-w-3xl text-[36px] leading-[1.08] font-semibold tracking-tight text-white md:text-[48px]" style={SERIF}>
              Zonificación espacial &amp; capacidades del sistema.
            </h2>
          </Reveal>
          <div className="mt-14 grid gap-6 md:grid-cols-2">
            {ZONES.map((z, i) => (
              <Reveal key={z.n} delay={(i % 2) * 120}>
                <article className="group h-full overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] transition hover:border-white/25">
                  <div className="aspect-[16/9] overflow-hidden">
                    <img src={img(z.img)} alt={z.t} loading="lazy" className="h-full w-full object-cover opacity-85 transition duration-700 group-hover:scale-[1.03] group-hover:opacity-100" />
                  </div>
                  <div className="p-7">
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="font-mono text-[12px]" style={{ color: MINT }}>
                        {z.n}
                      </span>
                      <span className="font-mono text-[10px] tracking-wider text-slate-500 uppercase">{z.tag}</span>
                    </div>
                    <h3 className="mt-3 text-[24px] leading-tight font-semibold text-white" style={SERIF}>
                      {z.t}
                    </h3>
                    <p className="mt-3 text-[15px] leading-relaxed text-slate-300">{z.d}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="capacidades" className="scroll-mt-16" style={{ background: STONE, color: INK }}>
        <div className="mx-auto max-w-7xl px-5 py-20 md:px-8 lg:py-24">
          <Reveal>
            <Eyebrow dark={false}>Capacidades XR</Eyebrow>
            <h2 className="mt-5 text-[36px] leading-[1.08] font-semibold tracking-tight md:text-[48px]" style={SERIF}>
              Un mismo modelo, cuatro formas de recorrerlo.
            </h2>
          </Reveal>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CAPS.map(([t, d], i) => (
              <Reveal key={t} delay={i * 90} className="rounded-2xl border border-black/10 bg-white p-6">
                <div className="h-1 w-10 rounded" style={{ background: i % 2 ? BORDO : MINT }} />
                <h3 className="mt-5 text-[18px] font-semibold">{t}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-slate-600">{d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="autoria" className="scroll-mt-16">
        <div className="mx-auto max-w-7xl px-5 py-20 md:px-8 lg:py-28">
          <Reveal className="rounded-3xl border border-white/10 p-8 text-center md:p-14" >
            <div style={{ background: `radial-gradient(ellipse at top, ${BORDO}55, transparent 70%)` }} className="-m-8 rounded-3xl p-8 md:-m-14 md:p-14">
              <Eyebrow>Recorrido interactivo</Eyebrow>
              <h2 className="mx-auto mt-5 max-w-3xl text-[36px] leading-[1.08] font-semibold tracking-tight text-white md:text-[52px]" style={SERIF}>
                Caminá la distribuidora antes de pisarla.
              </h2>
              <button
                onClick={onEnter}
                className="mt-10 rounded-full px-8 py-4 text-[16px] font-semibold transition hover:brightness-110"
                style={{ background: MINT, color: INK }}
              >
                Entrar al Gemelo Digital 3D / VR
              </button>
            </div>
          </Reveal>

          <Reveal delay={100} className="mt-10">
            <div className="flex flex-col gap-6 rounded-2xl border border-white/10 bg-white/[0.03] p-7 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="font-mono text-[10px] tracking-[0.22em] text-slate-500">AUTORÍA</p>
                <h3 className="mt-2 text-[26px] font-semibold text-white" style={SERIF}>
                  Lic. Sol Brenda Salas
                </h3>
                <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-slate-300 italic">
                  Licenciada en Ciencia de Datos (UCASAL) · Especialista en Inteligencia Artificial, Visión por Computadora &amp; Tecnologías Inmersivas XR
                </p>
              </div>
              <div className="flex shrink-0 gap-3">
                <a href="https://github.com/solsalasdata-arch" target="_blank" rel="noreferrer" className="rounded-full border border-white/25 px-5 py-2.5 text-[13px] font-semibold text-white hover:border-white/60">
                  GitHub
                </a>
                <a href="https://www.linkedin.com/in/sol-salas-ds" target="_blank" rel="noreferrer" className="rounded-full px-5 py-2.5 text-[13px] font-semibold text-white hover:brightness-110" style={{ background: BORDO }}>
                  LinkedIn
                </a>
              </div>
            </div>
          </Reveal>
        </div>
        <footer className="border-t border-white/10 px-5 py-6 text-center font-mono text-[11px] tracking-wide text-slate-500">
          ORIFAEL · DIGITAL TWIN XR — Gdor. Tello 437, San Salvador de Jujuy
        </footer>
      </section>
    </div>
  )
}
