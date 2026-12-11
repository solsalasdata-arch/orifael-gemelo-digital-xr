export type Zone = 'ext' | 'sal' | 'gal' | 'ofi'
export const ZONES: Record<Zone, string> = { ext: 'Exterior · Gdor. Tello', sal: 'Salón de ventas', gal: 'Galpón / depósito', ofi: 'Oficina' }
export const ZONE_HOTSPOT: Record<Zone, string> = { ext: 'D', sal: 'C', gal: 'B', ofi: 'B' }

export const PHOTOS = {
  ext_1: { file: 'ext_1.jpg', zone: 'ext', short: 'Calle Gdor. Tello', caption: 'Calle Gdor. Tello: vereda, cantero central y alumbrado' },
  ext_2: { file: 'ext_2.jpg', zone: 'ext', short: 'Cantero frente al local', caption: 'Cantero y luminarias frente a la distribuidora' },
  ext_3: { file: 'ext_3.jpg', zone: 'ext', short: 'Fachada en perspectiva', caption: 'Fachada con alero iluminado, cartel ORIFAEL y medianera' },
  ext_4: { file: 'ext_4.jpg', zone: 'ext', short: 'Frente del local', caption: 'Frente: portón vehicular cerrado y local con cartel ORIFAEL' },
  ext_5: { file: 'ext_5.jpg', zone: 'ext', short: 'Ingreso al salón', caption: 'Ingreso al salón con pizarras de precios y freezers' },
  ext_6: { file: 'ext_6.jpg', zone: 'ext', short: 'Portón vehicular', caption: 'Portón metálico enrollable, pizarra de ofertas y vereda' },
  ext_7: { file: 'ext_7.jpg', zone: 'ext', short: 'Vista de la cuadra', caption: 'Vista de la cuadra sobre Gdor. Tello' },
  ext_8: { file: 'ext_8.jpg', zone: 'ext', short: 'Cartel y afiches', caption: 'Cartel ORIFAEL, afiches de bebidas, pizarras y cajones Quilmes' },
  sal_1: { file: 'sal_1.jpg', zone: 'sal', short: 'Heladeras del salón', caption: 'Heladeras exhibidoras, góndolas y cielorraso de machimbre' },
  sal_2: { file: 'sal_2.jpg', zone: 'sal', short: 'Pasillo del salón', caption: 'Pasillo del salón: góndolas, freezers y línea de heladeras' },
  sal_3: { file: 'sal_3.jpg', zone: 'sal', short: 'Heladeras Coca-Cola', caption: 'Heladeras de bebidas y cielorraso de madera con paneles LED' },
  sal_4: { file: 'sal_4.jpg', zone: 'sal', short: 'Mostrador y atención', caption: 'Mostrador con mamparas y carteles "Atención: revise su mercadería" y "Lo estamos filmando"' },
  sal_5: { file: 'sal_5.jpg', zone: 'sal', short: 'Pasillo de atención', caption: 'Pasillo de atención con freezer de helados y heladeras' },
  sal_6: { file: 'sal_6.jpg', zone: 'sal', short: 'Góndolas y vitrinas', caption: 'Góndolas con bebidas y artículos de limpieza, vitrinas y luminarias LED' },
  gal_1: { file: 'gal_1.jpg', zone: 'gal', short: 'Depósito y utilitario', caption: 'Depósito: racks naranjas, cajones Quilmes y utilitario blanco' },
  gal_2: { file: 'gal_2.jpg', zone: 'gal', short: 'Losa y columnas', caption: 'Losa y vigas de H°A°, columna con zócalo negro y utilitario estacionado' },
  gal_3: { file: 'gal_3.jpg', zone: 'gal', short: 'Nave del depósito', caption: 'Nave del depósito con pasillo central de cemento alisado' },
  gal_4: { file: 'gal_4.jpg', zone: 'gal', short: 'Revestimiento de madera', caption: 'Revestimiento de madera de pallet, tableros eléctricos y estanterías' },
  gal_5: { file: 'gal_5.jpg', zone: 'gal', short: 'Racks de stock', caption: 'Racks metálicos con pallets y packs de bebidas' },
  gal_6: { file: 'gal_6.jpg', zone: 'gal', short: 'Cajones y oficina', caption: 'Estiba de cajones Quilmes y puerta de madera de la oficina' },
  gal_7: { file: 'gal_7.jpg', zone: 'gal', short: 'Ladrillo visto', caption: 'Ladrillo visto con estiba de cajones de bebidas' },
  gal_8: { file: 'gal_8.jpg', zone: 'gal', short: 'Portón trasero', caption: 'Portón trasero enrollable y cajones apilados' },
  gal_9: { file: 'gal_9.jpg', zone: 'gal', short: 'Box de madera', caption: 'Estiba de cajones frente al box de oficina revestido en madera' },
  ofi_1: { file: 'ofi_1.jpg', zone: 'ofi', short: 'Oficina', caption: 'Oficina revestida en madera de pallet con ventana' },
  ofi_2: { file: 'ofi_2.jpg', zone: 'ofi', short: 'Oficina · muro', caption: 'Muro de la oficina en tablas de pallet' },
  ofi_3: { file: 'ofi_3.jpg', zone: 'ofi', short: 'Oficina · escritorio', caption: 'Escritorio de administración en la oficina' },
  ofi_4: { file: 'ofi_4.jpg', zone: 'ofi', short: 'Oficina · administración', caption: 'Puesto de administración y facturación' },
  gal_10: { file: 'gal_10.jpg', zone: 'gal', short: 'Nave vacía', caption: 'Nave del depósito: ladrillo hueco, columnas de H°A° y pallets al fondo' },
  gal_11: { file: 'gal_11.jpg', zone: 'gal', short: 'Fondo del depósito', caption: 'Fondo del depósito con pallets y cajones' },
  gal_12: { file: 'gal_12.jpg', zone: 'gal', short: 'Patio trasero', caption: 'Fin de la losa y patio trasero no techado con utilitario y pallets' },
  gal_13: { file: 'gal_13.jpg', zone: 'gal', short: 'Apilador WIEBEL', caption: 'Apilador eléctrico WIEBEL junto a los racks naranjas' },
  gal_14: { file: 'gal_14.jpg', zone: 'gal', short: 'Estantería de madera', caption: 'Estantería de madera inclinada contra revestimiento de pallet' },
  gal_15: { file: 'gal_15.jpg', zone: 'gal', short: 'Utilitario en depósito', caption: 'Utilitario rotulado y estibas junto al muro de ladrillo' },
  sal_7: { file: 'sal_7.jpg', zone: 'sal', short: 'Salón · panorámica', caption: 'Salón de ventas: mostrador vitrina, estanterías de madera y heladeras' },
  sal_8: { file: 'sal_8.jpg', zone: 'sal', short: 'Salón · góndolas', caption: 'Góndolas de madera con snacks, almacén y bebidas sobre el mostrador' },
  rel_3: { file: 'rel_3.jpg', zone: 'ext', short: 'Acceso con cartel ORIFAEL', caption: 'Carpeta "si" · Acceso al salón bajo el cartel ORIFAEL Mayorista y Minorista' },
  rel_1: { file: 'rel_1.jpg', zone: 'sal', short: 'Mostrador (relevamiento previo)', caption: 'Carpeta "si" · Mostrador con balanza, carteles de ofertas y cielorraso de madera' },
  rel_2: { file: 'rel_2.jpg', zone: 'sal', short: 'Atención y estanterías', caption: 'Carpeta "si" · Puesto de atención con mampara y estanterías de limpieza' },
  rel_4: { file: 'rel_4.jpg', zone: 'gal', short: 'Depósito · losa y escalera', caption: 'Carpeta "si" · Depósito con losa y vigas de H°A°, ladrillo hueco y escalera al entrepiso' },
} satisfies Record<string, { file: string; zone: Zone; short: string; caption: string }>
export type PhotoKey = keyof typeof PHOTOS
const BASE_URL = import.meta.env?.BASE_URL ?? './'
export const photoSrc = (k: PhotoKey) => `${BASE_URL}textures/${PHOTOS[k].file}`
export const thumbSrc = (k: PhotoKey) => `${BASE_URL}textures/thumbs/${PHOTOS[k].file}`
export const PHOTO_KEYS = Object.keys(PHOTOS) as PhotoKey[]

export const VIDEO = {
  src: `${BASE_URL}media/pasillo_operativo.mp4`,
  poster: `${BASE_URL}media/pasillo_operativo.jpg`,
  title: 'Video real · Pasillo operativo con apilador WIEBEL',
  caption: 'Recorrido real del pasillo central: apilador eléctrico WIEBEL con cajones de bebidas hacia el despacho. Rostro de menor difuminado · sin audio.',
}

export type Media = { kind: 'video' } | { kind: 'photo'; k: PhotoKey }
export const MEDIA: Media[] = [{ kind: 'video' }, ...PHOTO_KEYS.map((k) => ({ kind: 'photo' as const, k }))]
export const mediaIndex = (k: PhotoKey) => 1 + PHOTO_KEYS.indexOf(k)
