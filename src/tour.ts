export const TOUR_STOPS = [
  { id: 'acceso', waypoint: 1, title: 'Acceso logístico', text: 'Ubicá el acceso peatonal y los dos portones sobre el frente de Gdor. Tello.', photo: 'ext_4' },
  { id: 'stock', waypoint: 2, title: 'Pasillo de stock', text: 'Recorré el eje de circulación entre las estanterías y las bebidas en doble estiba.', photo: 'gal_1' },
  { id: 'cubierta', waypoint: 3, title: 'Estructura de cubierta', text: 'Leé las vigas y la losa desde una vista elevada. Activá Rayos X desde el panel para distinguir la estructura.', photo: 'gal_2' },
  { id: 'despacho', waypoint: 4, title: 'Zona de despacho', text: 'Mirá hacia la transición entre la nave cubierta y el patio operativo.', photo: 'gal_12' },
] as const

export type TourStop = (typeof TOUR_STOPS)[number]['id']

export function readTourStop(search: string) {
  const stop = new URLSearchParams(search).get('tour')
  return TOUR_STOPS.find(({ id }) => id === stop)?.id
}

export function tourURL(url: URL, stop: TourStop) {
  const link = new URL(url)
  link.searchParams.set('view', '3d')
  link.searchParams.set('tour', stop)
  return link
}
