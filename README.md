# Gemelo Digital XR — Distribuidora Orifael (Jujuy)

**Spatial Digital Twin & VR Walkthrough** de Distribuidora Orifael, Gdor. Tello 437, San Salvador de Jujuy.

Autora: **Lic. Sol Brenda Salas** — Especialista en IA, Visión por Computadora & XR.

## Qué muestra

- **Edificio real** relevado con fotos, videos y Street View: nave de 13,0 × 30,0 m con losa plana de H°A° a 4,60 m, alero y 6 grupos de hierros en espera para planta alta.
- **Fachada:** puerta peatonal con ventiluz y medidores, portón enrollable principal de 4,20 × 4,00 m, columna central y segundo portón de 3,80 m con reja superior y puerta de escape. Adelante, playón de 5 m y linderos reales.
- **Planta:**
  - Salón comercial con mostrador de madera, mamparas, balanza, heladeras, góndolas y cartelería real.
  - Box de oficina separado del acceso.
  - Pasillo central con apilador WIEBEL, estanterías y racks a la izquierda y 24 posiciones de pallets Quilmes y Coca-Cola en doble estiba a la derecha.
  - Módulos de cocina y baño.
  - Patio trasero no techado.
- **Navegación:** primera persona (WASD + PointerLock o controles táctiles), vista orbital tipo maqueta, 4 waypoints y **Enter VR / WebXR** para Meta Quest.
- **Inspección:**
  - Rayos X (vista estructural) y Clay Render.
  - Corte de cubierta y portones abiertos o cerrados.
  - Etiquetas CAD, que se pueden ocultar.
  - 4 hotspots técnicos, minimapa, métricas espaciales, FPS y polígonos.
- **Visor de Relevamiento Real 1:1:** fotos y video del pasillo operativo a tamaño real o, si hay espacio, lado a lado con el modelo 3D.
- **Render:** PBR con HDRI diurno, niebla a 80 m, N8AO, ACES Filmic, sombras de contacto y piso reflectante.

## Stack

Vite · React · TypeScript · Three.js · @react-three/fiber · drei · @react-three/xr · @react-three/postprocessing · Tailwind CSS · Zustand.

## Uso

Usá Node.js 22.12+ (la CI usa Node 22) y npm.

```bash
npm ci
npm run dev      # desarrollo
npm run lint
npm test
npm run build    # genera dist/ (base relativa './', apto GitHub Pages)
npm run preview
```

La URL canónica declarada es [Vercel](https://orifael-xr.vercel.app/). El workflow **Deploy to GitHub Pages** publica un [espejo en Pages](https://solsalasdata-arch.github.io/orifael-gemelo-digital-xr/); Pages debe estar habilitado con GitHub Actions como fuente en la configuración del repositorio. Para preview local usá `localhost`; para un host remoto propio, configurá únicamente ese nombre con `__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS`.

La portada abre la presentación y el comparador de fachada. Elegí **Abrir Gemelo 3D** o agregá `?view=3d` para entrar directamente; **Volver a presentación** cierra el visor.

**Hacer visita guiada** recorre el acceso, el stock, la cubierta y el despacho a tu ritmo. Cada parada ofrece una foto del relevamiento y un enlace directo para compartirla, por ejemplo `?view=3d&tour=cubierta`.

En escritorio, usá teclado y mouse (activá **Mirar con mouse** para capturar el puntero). En móvil, arrastrá para mirar, usá los botones táctiles para moverte o elegí **Ir a** para saltar a un destino sin abrir el panel. Si preferís movimiento reducido, los cambios de vista no animan el desplazamiento de la cámara. El perfil liviano se selecciona en pantallas pequeñas o con puntero táctil: podés forzarlo con `?view=3d&lite` o forzar el perfil completo con `?view=3d&hq`. Si se pierde el contexto WebGL, el visor reintenta una vez en modo liviano sin recargar la página. Si vuelve a fallar, podés abrir las fotos y el video sin 3D o regresar a la presentación.

Para VR, abrí la URL HTTPS en el navegador de Meta Quest y elegí **Enter VR / WebXR**. Usá el joystick de movimiento y el giro por pasos, o apuntá a un cartel de destino y accioná el gatillo para teletransportarte. El desplazamiento virtual respeta los obstáculos y los portones cerrados. El recorrido 3D sin visor no requiere WebXR.

### Alcance de la vista BIM

El modo **Vista estructural / Rayos X** cambia la visualización del modelo 3D del relevamiento: resalta muros, columnas, vigas y losa y muestra cotas de referencia. No importa ni exporta IFC, no sustituye documentación de obra o un modelo BIM interoperable y no realiza cálculos estructurales ni simulaciones operativas.

Los portones cerrados se representan como planos en Rayos X y conservan sus colisiones; abrirlos habilita el paso también en esa vista. Las superficies y el volumen del HUD son estimaciones del modelo, no mediciones certificadas.

## Validación

`npx playwright install chromium` y `npm run test:browser` después de compilar reproducen la prueba de Chromium; la CI también ejecuta lint, build, pruebas unitarias y auditoría npm.

| Plataforma | Qué revisar |
| --- | --- |
| Chromium escritorio | Abrir `?view=3d`, volver a la portada, forzar WebGL no disponible, recorrer fotos con flechas, cerrar con Escape y comprobar retorno del foco. |
| Móvil físico | Gestos, ancho de galería y controles táctiles; comparar `?lite` con `?hq`. |
| Meta Quest físico | HTTPS, entrada/salida, mandos y giros, teletransporte desde reposo, límites con portones abiertos/cerrados y acceso a hotspots. Las fichas HTML de escritorio no se muestran en inmersión. |

Para perfilar, cargá `?view=3d` con caché fría y registrá en DevTools los bytes transferidos y la marca `orifael:viewer-to-scene` (primer cuadro de la escena lista, no tiempo de pintado de GPU). Tras estabilizar la misma vista, registrá draw calls y p50/p95 del tiempo entre cuadros del HUD. En Quest usá inspección remota y medí también en sesión; anotá equipo, navegador, resolución, red y perfil. No fijes presupuestos de hardware con resultados de emulación.

## Privacidad de medios

Antes de incorporar o republicar un lote, revisá a resolución completa las fotos, las miniaturas, las imágenes de comparación, la portada social, el póster y todos los cuadros de la exportación de video. Buscá rostros, patentes, datos legibles y metadatos sensibles; regenerá derivados públicos y repetí la revisión tras cualquier cambio. No agregues originales internos a `public/` ni al historial Git.

El repositorio atribuye el relevamiento a Distribuidora Orifael y menciona referencias de Street View, pero no contiene un registro verificable de autorización por pieza. Mantené ese registro fuera del repositorio público (origen, titular, licencia/permiso, alcance, fecha, versión saneada y revisión); no publiques material nuevo con autorización pendiente. Una revisión preliminar del material existente no certifica el lote.

## Atajos

| Tecla | Acción |
| --- | --- |
| W A S D / Flechas | Caminar (Shift corre) |
| E / Q | Subir / bajar la vista |
| 1 – 4 | Waypoints |
| O | Vista orbital |
| B · R · H | Vista estructural (Rayos X) · Corte de cubierta · Panel |
| L · G | Etiquetas CAD · Portones |

## Estructura

- `src/siteModel.ts`: dimensiones, fachada y planta compartidas con el minimapa.
- `src/data.ts`: waypoints, hotspots, colisiones y métricas del sitio.
- `src/media.ts` y `src/scene/PhotoCrop.tsx`: catálogo y recortes fotográficos de la escena.
- `src/scene/Shell.tsx`: losa, muros, estructura, fachada, portones, playón y linderos.
- `src/scene/RealSite.tsx`: interior (salón, oficina, cocina, baño, estanterías, pallets, WIEBEL, patio).
- `src/ui/`: HUD, minimapa y visor 1:1.

© Lic. Sol Brenda Salas. Fotos y videos: relevamiento propio de Distribuidora Orifael.
