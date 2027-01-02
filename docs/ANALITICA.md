# Analítica y privacidad

Ross Tools mide su uso de forma anónima para arreglar errores y decidir qué herramientas mejorar y promocionar. Tres capas, todas sin cookies:

| Capa | Qué mide | Dónde se ve |
|---|---|---|
| Cloudflare Web Analytics (modo «lite», zona `rossmel.com`) | Visitas por país, página y origen, contadas en el borde de Cloudflare. Solo web: la app Android no pasa por Cloudflare. | Panel de Cloudflare → Analytics & Logs → Web analytics |
| Umami propio (`stats.rossmel.com`, en lilarch) | Páginas, eventos y propiedades de la web, la PWA y la app Android, con el mismo código | `https://stats.rossmel.com` (usuario `admin`; la contraseña está en `lilarch:~/umami/admin.pass`) |
| Textos de `/privacidad` y `/en/privacy` | Le dicen al usuario qué se mide, con el interruptor para apagarlo | Sitio |

El código que mide es **un solo archivo**: `src/lib/stats.ts`. Lo inicia `Base.astro` (`initStats()`), así que vale igual en la web, la PWA y el APK.

## Qué NO se manda nunca

- Contenido ni **nombre** de archivos (solo extensión y tamaño aproximado).
- Nada de lo que se escribe en campos de texto, `textarea`, contraseñas, JSON, enlaces…
- Texto de botones o de avisos (pueden incluir nombres de archivo): las etiquetas salen de `data-track`, el `id` o la clase `btn*`.
- Parámetros ni ancla de la URL.
- Cookies, cuentas ni identificadores persistentes. Umami calcula una sesión con IP + agente de usuario + sal rotativa y no guarda la IP.

Se respeta `navigator.doNotTrack`, `navigator.globalPrivacyControl` y el interruptor de `/privacidad` (`localStorage['rt-stats'] = 'off'`).

## Quién manda a qué sitio

`site()` en `stats.ts` decide el sitio de Umami:

- `tools.rossmel.com` o la app → **Ross Tools** (producción).
- `localStorage['rt-stats-debug'] = '1'` → **Ross Tools (pruebas)**, para desarrollo y tests.
- Cualquier otro host (localhost, previews `*.pages.dev`) → **no se mide nada**.

En la app el `hostname` es `apk.tools.rossmel.com` y en la web `tools.rossmel.com`; además todo evento lleva `source` = `web` | `pwa` | `apk`.

## Catálogo de eventos

Todos llevan automáticamente: `source`, `version` (de la app), `lang`, `tool` (id de la herramienta, vacío fuera de ellas). La página viene en la URL del evento (`/unir-pdf`, sin barra final ni `index.html`).

| Evento | Cuándo | Propiedades |
|---|---|---|
| *(pageview)* | Al cargar la página | — (Umami guarda país, navegador, sistema, dispositivo y pantalla del agente de usuario) |
| `env` | Una vez por sesión | `vw vh dpr cores mem touch dark net saver ua_platform ua_mobile ua_brands langs` |
| `tap` | Toque o clic en botón, enlace o resumen | `el` (`data-track`, `id` o `tag.btn…`), `to` (ruta interna del enlace) |
| `option` | Cambio en lista, casilla, radio, deslizador, número o color | `name` (`id`/`name`), `value` |
| `file_add` | Se añaden archivos (selector, arrastre o «Compartir» de Android) | `count exts size via` (`picker` \| `drop` \| `share`) |
| `result` | Un aviso `role=status` pasa a éxito (`text-success`) o error (`text-danger`) | `outcome` (`done`\|`error`), `ms` (desde el último botón principal), `area` |
| `download` | Descarga de un archivo | `ext`, `via` (`link` \| `blob` \| `share-sheet`) |
| `copy` | Botón «copiar» | `what` (id del elemento) |
| `flow_run` | Se ejecuta un flujo | `ok steps ops files outputs` (`ops` = ids de operaciones, p. ej. `pdf.merge>pdf.compress`) |
| `search_empty` | Búsqueda de la portada sin resultados, tras 1,5 s sin teclear | `q` (texto corto, depurado) |
| `outbound` | Enlace a otro sitio | `host` |
| `error` | `window.onerror`, promesa rechazada o `console.error` atrapado | `kind` (`error`\|`promise`\|`caught`), `msg` (depurado), `where`, `line`, `online` + las propiedades de `env` |
| `leave` | La pestaña pasa a segundo plano tras más de 2 s visible | `secs` |

`scrub()` (en `stats.ts`) depura los textos: quita nombres de archivo (también con espacios), rutas del equipo, correos, números de 6+ cifras y parámetros de URL. Tiene pruebas a mano en el commit que lo introdujo; si se cambia, repítelas con casos como `C:\Users\Ana\tesis final.PDF`.

### Añadir un evento propio

```ts
import { track } from '../lib/stats';
track('nombre_corto', { clave: 'valor', n: 3, ok: true }); // valores planos; nunca nombres de archivo ni texto escrito
```

Los nombres de evento de Umami admiten hasta 50 caracteres. Para que un botón salga con una etiqueta estable en `tap`, ponle `data-track="mi-boton"`.

## Preguntas que se pueden responder

- **¿Qué herramientas se usan de verdad?** Eventos `result` con `outcome=done`, agrupados por `tool`. Las visitas solas engañan: mira la diferencia entre `pageview` y `result`.
- **¿Web o app?** Filtrar por `source`, o por el hostname `apk.tools.rossmel.com`.
- **¿Qué opciones se eligen?** `option` por `name` y `value` (p. ej. `p-quality`).
- **¿Qué falta?** `search_empty`.
- **¿Qué falla y dónde?** `error` agrupado por `msg`, con `ua_platform`, `ua_brands` y `vw`/`vh` para reproducirlo en un equipo parecido.

## Servicio en lilarch

- `~/umami/docker-compose.yml`: `umami` (`ghcr.io/umami-software/umami`) y `umami-db` (Postgres 17), puerto `127.0.0.1:8130`, túnel `openclaw` → `stats.rossmel.com`.
- Secretos (`DB_PASS`, `APP_SECRET`) en `~/umami/.env` y contraseña del panel en `~/umami/admin.pass`, ambos con permisos 600.
- Los datos están en `~/umami/pgdata`. Copia diaria de la base: ver la nota de memoria `tools-analitica-umami`.
- Sitios de Umami: «Ross Tools» (producción) y «Ross Tools (pruebas)». Sus ids son públicos (van en el cliente).
