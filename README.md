# Travesía 2027

PWA de metas personales: progreso acumulativo y sin castigos. El diseño completo está en `DISENO_JUEGO.md` y las metas en `METAS.md`.

## Estado

| Etapa | Contenido | Estado |
|---|---|---|
| 1 | Instalable sin conexión, primera apertura, registro diario, cierre semanal, progreso, peldaños, si-entonces, logros, reparar, volver al sendero, respaldo y Cierre | Hecha |
| 2 | Expedición por turnos (§21): tablero con niebla, terrenos, refugios, clima y tormenta, equipo ganado con hábitos reales, 3 intentos diarios, mirador semanal, campamentos con recuerdos | Hecha |
| 2b | Claridad: pasos con título, ayuda ❔, tarjeta Esta semana, LinkedIn y módulos de cursos | Hecha |
| 3 | Aldeas con cuaderno, repaso espaciado y Atlas (hilos, constelaciones, torpedo, miradores) | Pendiente |
| 4 | Circuito O, montaña con checklist, expediente de carrera, notificación diaria opcional | Pendiente |

## Probar en este computador

```
node tools/servidor.mjs
```

Luego abre http://localhost:8080. En Chrome, F12 › "Toggle device toolbar" muestra la vista de celular.

## Pruebas

```
node --test tests/
```

## Instalarla en el celular

El celular necesita abrir la app desde una dirección **HTTPS** para instalarla y usarla sin conexión. Los archivos son estáticos (no hay servidor ni base de datos), así que sirve cualquier hosting estático, como GitHub Pages, Netlify o Cloudflare Pages. Tus datos nunca salen del teléfono: el hosting solo entrega los archivos de la app.

Después de publicar una versión nueva, sube `VERSION` en `sw.js` para que el teléfono descargue los cambios.

## Estructura

- `index.html`, `manifest.webmanifest`, `sw.js`: la PWA.
- `js/escena3d.js`: tablero 3D (Three.js en `js/vendor/`, licencia MIT en `three-LICENSE.txt`).
- `js/retos.js`: retos de campamento. Tiene pruebas.
- `js/expedicion.js`: motor de la expedición (tablero, rutas, clima, equipo). Tiene pruebas.
- `js/logic.js`: reglas puras (fechas, semanas ISO, destellos, topes, metros, sugerencias, escalera y Cierre). Tiene pruebas.
- `js/datos.js`: contenido de METAS.md (46 semanas de los planes, escaleras, foco del trimestre, logros).
- `js/db.js`: IndexedDB.
- `js/app.js`: pantallas.
- `tools/servidor.mjs`: servidor local para pruebas.
