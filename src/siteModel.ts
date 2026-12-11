export type V3 = [number, number, number]

/** Nave real: frente 13,0 m sobre Gdor. Tello (x) × 30 m de fondo (z). Frente en z = +HALF_D. */
export const W = 13
export const D = 30
export const HALF_W = W / 2
export const HALF_D = D / 2
export const WALL_T = 0.25
export const IN_X = HALF_W - WALL_T
export const IN_Z = HALF_D - WALL_T
export const SLAB_Y = 4.6
export const SLAB_T = 0.2
export const BEAM_H = 0.5
export const FASCIA = { y0: 4.45, y1: 5.25, overhang: 1.0, side: 0.8 }
export const SIDEWALK = { z0: HALF_D, z1: HALF_D + 5, curb: 0.14 }
export const STREET = { z0: HALF_D + 5, z1: HALF_D + 13 }

/** Frente de izquierda a derecha (mirando desde la calle). */
export const FRONT = {
  door: { x: -5.75, w: 0.9, h: 2.05 },
  vent: { x: -5.75, y: 3.75, s: 0.55 },
  colWide: { x0: -3.0, x1: -2.4 },
  gate1: { x0: -2.4, x1: 1.8, h: 4.0 },
  colMid: { x0: 1.8, x1: 2.3 },
  gate2: { x0: 2.3, x1: 6.1, h: 4.0, grill: 1.25, door: { w: 0.8, h: 1.7 } },
  colRight: { x0: 6.1, x1: HALF_W },
}
export const GATE1_X = (FRONT.gate1.x0 + FRONT.gate1.x1) / 2
export const GATE2_X = (FRONT.gate2.x0 + FRONT.gate2.x1) / 2
export const REBAR_X = [-6.25, -4.55, -2.7, 2.05, 4.2, 6.3]

export const COL_ROW_X = -4.85
export const ROOF_Z0 = -8.9
export const PATIO_WALL_H = 3.0
export const COL_Z = [10, 5, 0, -4.5, ROOF_Z0]

export const OFFICE = { x0: -IN_X, x1: -3.0, z0: 7.2, z1: 11.6, h: 2.8, doorZ: [7.9, 8.9] as [number, number] }
export const KITCHEN = { x0: -IN_X, x1: -3.6, z0: 5.45, z1: 7.15, h: 2.6, doorZ: [5.95, 6.75] as [number, number] }
export const BATH = { x0: -IN_X, x1: -3.6, z0: 3.75, z1: 5.45, h: 2.6, doorZ: [4.2, 5.0] as [number, number] }
export const SALON = { x0: 2.05, x1: IN_X, z0: 8.4, z1: IN_Z, h: 3.0, openX: [2.4, 3.6] as [number, number] }
export const SHELF_RUN = { x0: -IN_X, x1: -5.35, z0: -4.9, z1: 3.55, h: 2.6 }
export const PICKUP = { x: 3.6, z: -11.2, rotY: Math.PI / 2 }
export const STACKER = { x: -0.6, z: -2.2, rotY: 0 }

export const BEV_PALLETS: [number, number][] = (() => {
  const out: [number, number][] = []
  for (let z = 4.96; z > -7.6; z -= 1.12) for (const x of [3.25, 4.55]) out.push([x, Math.round(z * 100) / 100])
  return out
})()
export const CRATE_WALL = { x0: 5.3, x1: IN_X, z0: -7.6, z1: 5.5 }

export const SITE_DIMENSIONS = {
  totalArea: W * D,
  coveredDepth: HALF_D - ROOF_Z0,
  patioDepth: ROOF_Z0 + HALF_D,
  clearHeight: SLAB_Y,
}
