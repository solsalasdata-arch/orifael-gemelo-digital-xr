import { BATH, BEV_PALLETS, COL_ROW_X, COL_Z, CRATE_WALL, D, FRONT, HALF_D, HALF_W, IN_X, IN_Z, KITCHEN, OFFICE, PICKUP, ROOF_Z0, SALON, SHELF_RUN, SIDEWALK, SITE_DIMENSIONS, STACKER, W, type V3 } from './siteModel.ts'
import type { PhotoKey } from './media.ts'

export * from './siteModel.ts'

export const SUN_DIR: V3 = (() => {
  const v = [-0.55, 0.74, 0.38]
  const l = Math.hypot(v[0], v[1], v[2])
  return [v[0] / l, v[1] / l, v[2] / l] as V3
})()

export const EYE = 1.7
export const EYE_MIN = 0.9
export const EYE_MAX = 4.2

export type Waypoint = { id: number; title: string; subtitle: string; pos: V3; look: V3 }

export const WAYPOINTS: Waypoint[] = [
  { id: 1, title: 'Acceso Gdor. Tello 437', subtitle: 'Frente de 13 m · portón principal y portón con puerta de escape', pos: [0.2, EYE, 23.2], look: [0.2, 2.7, 14] },
  { id: 2, title: 'Pasillo Central de Stock', subtitle: 'Nave única · apilador WIEBEL · estanterías izq. · bebidas der.', pos: [-1.6, EYE, 9.2], look: [-0.8, 1.5, -10] },
  { id: 3, title: 'Estructura de Cubierta (Losa y Vigas)', subtitle: 'Vista elevada a 3,6 m bajo la losa de H°A°', pos: [-1.4, 3.6, 6.5], look: [0.4, 4.6, -6] },
  { id: 4, title: 'Zona de Despacho', subtitle: 'Despacho · patio trasero no techado', pos: [-0.4, EYE, -4], look: [1.4, 1.2, -14] },
]

export const XR_WAYPOINTS = WAYPOINTS.filter(({ pos }) => pos[1] === EYE)

export const ORBIT_VIEW = { pos: [-26, 58, 58] as V3, target: [0, 0, 5] as V3 }
export const ORBIT_FOV = 30
export const WALK_FOV = 70


export type Hotspot = {
  photo: PhotoKey
  twin: string
  id: string
  label: string
  zone: string
  title: string
  body: string
  pos: V3
  details: [string, string][]
  view: { pos: V3; look: V3 }
}

export const HOTSPOTS: Hotspot[] = [
  {
    photo: 'gal_2',
    twin: 'Cubierta real: losa plana de hormigón armado con vigas y columnas a la vista; el gemelo la reproduce a 4,60 m con vigas transversales cada 5 m.',
    id: 'A',
    label: 'Techo',
    zone: 'Cubierta',
    title: 'Estructura de cubierta',
    body: 'Losa plana de H°A° con vigas a la vista · luz libre 12,5 m',
    pos: [0.4, 4.05, 0],
    details: [['Cubierta', 'Losa plana H°A° · 24 m de fondo'], ['Altura libre', '4,60 m'], ['Patio trasero', '6 m sin cubierta'], ['Columnas', 'H°A° con zócalo negro']],
    view: { pos: [-1.4, 2.4, 5.2], look: [0.4, 4.2, 0] },
  },
  {
    photo: 'gal_1',
    twin: 'Estanterías de madera y racks contra la pared izquierda; pilas de pallets con cajones Quilmes y Coca-Cola a la derecha del pasillo central.',
    id: 'B',
    label: 'Stock',
    zone: 'Stock',
    title: 'Capacidad volumétrica',
    body: 'Capacidad volumétrica: 420 m³ de almacenamiento optimizado',
    pos: [-5.6, 2.9, 1.5],
    details: [['Estanterías', '18 m lineales · a pared izq.'], ['Pallets de bebidas', `${BEV_PALLETS.length} posiciones · doble estiba`], ['Nave', 'Única · 13 × 30 m']],
    view: { pos: [0.9, 2.1, 6.8], look: [-5.6, 1.6, 0.0] },
  },
  {
    photo: 'gal_3',
    twin: 'Piso de cemento alisado continuo en toda la nave, con juntas aserradas y tránsito del apilador eléctrico.',
    id: 'C',
    label: 'Piso',
    zone: 'Solado',
    title: 'Losa industrial',
    body: 'Losa de Hormigón Armado H25 de alta resistencia industrial',
    pos: [0.6, 0.35, 3.0],
    details: [['Superficie', '390 m²'], ['Terminación', 'Cemento alisado'], ['Juntas', 'Aserradas c/ 5 m']],
    view: { pos: [-1.6, EYE, 6.6], look: [0.6, 0.3, 3.0] },
  },
  {
    photo: 'ext_4',
    twin: 'Frente de 13 m: puerta peatonal, portón principal 4,20 × 4,00 m y segundo portón 3,80 m con reja superior y puerta de escape, bajo losa con alero.',
    id: 'D',
    label: 'Entrada',
    zone: 'Acceso',
    title: 'Acceso Logístico',
    body: 'Acceso Logístico - Gdor. Tello 437, S.S. de Jujuy',
    pos: [-0.3, 4.75, 16.2],
    details: [['Portón principal', '4,20 × 4,00 m'], ['Portón 2', '3,80 m · reja + escape'], ['Playón / vereda', '5,0 m'], ['Ciudad', 'S. S. de Jujuy']],
    view: { pos: [-0.3, EYE, 22.4], look: [-0.3, 3.4, 15] },
  },
]

export type Box2 = { x0: number; x1: number; z0: number; z1: number; h: number }

const box = (x0: number, x1: number, z0: number, z1: number, h = 8): Box2 => ({ x0, x1, z0, z1, h })
const FZ0 = IN_Z
const FZ1 = HALF_D + 0.05

export const GATE_BLOCKS: Box2[] = [box(FRONT.gate1.x0, FRONT.gate1.x1, FZ0, FZ1), box(FRONT.gate2.x0, FRONT.gate2.x1, FZ0, FZ1)]

export const COLLIDERS: Box2[] = [
  box(-HALF_W - 0.1, FRONT.colWide.x1, FZ0, FZ1),
  box(FRONT.colMid.x0, FRONT.colMid.x1, FZ0, FZ1),
  box(FRONT.colRight.x0, HALF_W + 0.1, FZ0, FZ1),
  box(-HALF_W - 0.1, -IN_X, -HALF_D, HALF_D),
  box(IN_X, HALF_W + 0.1, -HALF_D, HALF_D),
  box(-HALF_W, HALF_W, -HALF_D - 0.1, -IN_Z),
  box(-17.5, -HALF_W - 0.1, 2, HALF_D),
  box(HALF_W + 0.1, 17.5, 2, HALF_D),
  box(OFFICE.x0, OFFICE.x1 + 0.1, OFFICE.z0 - 0.1, OFFICE.z0 + 0.1, OFFICE.h),
  box(OFFICE.x1 - 0.1, OFFICE.x1 + 0.1, OFFICE.z0, OFFICE.doorZ[0], OFFICE.h),
  box(OFFICE.x1 - 0.1, OFFICE.x1 + 0.1, OFFICE.doorZ[1], OFFICE.z1, OFFICE.h),
  box(-IN_X, -5.3, 9.6, 11.2, 1.0),
  box(OFFICE.x0, OFFICE.x1 + 0.1, OFFICE.z1 - 0.1, OFFICE.z1 + 0.1, OFFICE.h),
  ...[KITCHEN, BATH].flatMap((k) => [box(k.x1 - 0.08, k.x1 + 0.08, k.z0, k.doorZ[0], k.h), box(k.x1 - 0.08, k.x1 + 0.08, k.doorZ[1], k.z1, k.h), box(k.x0, k.x1, k.z0 - 0.08, k.z0 + 0.08, k.h), box(k.x0, k.x1, k.z1 - 0.08, k.z1 + 0.08, k.h)]),
  box(SALON.x0 - 0.1, SALON.x0 + 0.1, SALON.z0, SALON.z1, SALON.h),
  box(SALON.x0, SALON.openX[0], SALON.z0 - 0.1, SALON.z0 + 0.1, SALON.h),
  box(SALON.openX[1], SALON.x1, SALON.z0 - 0.1, SALON.z0 + 0.1, SALON.h),
  box(5.45, IN_X, 9.0, 14.0, 2.0),
  box(SALON.x0, 2.85, 9.0, 14.2, 2.0),
  box(3.6, SALON.x1, 8.5, 9.5, 1.2),
  box(SHELF_RUN.x0, SHELF_RUN.x1, SHELF_RUN.z0, SHELF_RUN.z1, SHELF_RUN.h),
  ...COL_Z.map((z) => box(COL_ROW_X - 0.2, COL_ROW_X + 0.2, z - 0.2, z + 0.2)),
  ...BEV_PALLETS.map(([x, z]) => box(x - 0.62, x + 0.62, z - 0.52, z + 0.52, 2.6)),
  box(CRATE_WALL.x0, CRATE_WALL.x1, CRATE_WALL.z0, CRATE_WALL.z1, 2.2),
  box(PICKUP.x - 1.0, PICKUP.x + 1.0, PICKUP.z - 3.35, PICKUP.z + 2.95, 2.4),
  box(STACKER.x - 0.45, STACKER.x + 0.45, STACKER.z - 1.3, STACKER.z + 0.75, 2.4),
  box(FRONT.gate2.x1 + 0.2, FRONT.gate2.x1 + 0.9, 15.3, 16.2, 1.4),
]

export function zoneAt(x: number, z: number): string {
  if (z > HALF_D) return z < SIDEWALK.z1 ? 'Playón / vereda · Gdor. Tello 437' : 'Calle Gdor. Tello'
  if (Math.abs(x) > HALF_W || z < -HALF_D) return 'Exterior · linderos'
  if (x < OFFICE.x1 && z > OFFICE.z0) return 'Box de madera · Oficina'
  if (x < KITCHEN.x1 && z > KITCHEN.z0 && z < KITCHEN.z1) return 'Cocina (office)'
  if (x < BATH.x1 && z > BATH.z0 && z < BATH.z1) return 'Baño'
  if (x > SALON.x0 && z > SALON.z0) return 'Salón de ventas · Mostrador'
  if (z < ROOF_Z0) return 'Patio trasero no techado · Vehículos'
  if (z < -6.8) return 'Despacho'
  if (x < -4.4) return 'Estanterías de madera'
  if (x > 2.5) return 'Pallets de bebidas'
  return 'Nave central'
}

const metric = (n: number, digits = 0) => n.toLocaleString('es-AR', { minimumFractionDigits: digits, maximumFractionDigits: digits })

export const METRICS = [
  { k: 'Superficie cubierta (modelo)', v: `${metric(W * SITE_DIMENSIONS.coveredDepth, 1)} m²` },
  { k: 'Patio no techado (modelo)', v: `${metric(W * SITE_DIMENSIONS.patioDepth, 1)} m²` },
  { k: 'Volumen aproximado (modelo)', v: `${metric(W * SITE_DIMENSIONS.coveredDepth * SITE_DIMENSIONS.clearHeight)} m³` },
  { k: 'Frente / fondo', v: `${metric(W, 1)} × ${metric(D, 1)} m` },
  { k: 'Altura libre bajo losa', v: `${metric(SITE_DIMENSIONS.clearHeight, 2)} m` },
  { k: 'Cocina + baño', v: '2 módulos cerrados' },
  { k: 'Volumen de stock', v: '420 m³' },
  { k: 'Pallets de bebidas', v: `${BEV_PALLETS.length} posiciones · doble estiba` },
  { k: 'Portones de frente', v: `${metric(FRONT.gate1.x1 - FRONT.gate1.x0, 2)} + ${metric(FRONT.gate2.x1 - FRONT.gate2.x0, 2)} m` },
  { k: 'Playón / vereda', v: `${metric(SIDEWALK.z1 - SIDEWALK.z0, 1)} m` },
]
