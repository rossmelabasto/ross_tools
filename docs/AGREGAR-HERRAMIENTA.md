# Cómo agregar una herramienta a tools.rossmel.com

Lista de pasos para que una herramienta nueva quede bien integrada, sin dejar textos viejos
en otros lados. Está escrita a partir de `pdf-chapters` (v0.9.0), la primera que se agregó
desde otra sesión. Si la haces en una sesión nueva, sigue esto en orden.

## 1. En este repo (`~/code/ross_tools`)

1. **Catálogo** `src/data/tools.ts`: agrega un objeto con `id`, `category` (`qr|image|pdf|text|dev|flow`), `accepts` (tipos de archivo que abre: `image|pdf|doc|sheet|slides|text|zip|other`; la zona de soltar de la portada lo usa para sugerirla),
   `icon` (nombre de un ícono de Lucide, p. ej. `BookOpen`) y los bloques `es` y `en`
   (`slug`, `name`, `title`, `description`, `keywords`). El orden en el archivo es el orden en
   la portada. Las rutas, el sitemap, el `hreflang`, las tarjetas, las herramientas
   relacionadas y el conteo salen solos de este archivo: no hay que tocar nada más para eso.
2. **Componente** `src/tools/<id>.astro`: la interfaz y su `<script>`. Los textos de la
   herramienta van dentro, en un objeto por idioma (`T`), no en `src/i18n`. Usa los
   componentes de `src/components/ui/` (`FileField`, `Segmented`, `ColorField`, `Icon`) y las
   clases `.btn`, `.btn-primary`, `.field`.
3. **Registro** `src/components/ToolPage.astro`: agrega `id → componente` al mapa.
4. **Lógica** en `src/lib/`: lo que se pueda, como funciones puras (fáciles de probar);
   las librerías pesadas se cargan con `import()` dinámico, solo al usarlas. Los motores y modelos
   que pesan megas (OCR, IA, lector de códigos) se alojan en `public/`: ver [`MOTORES.md`](MOTORES.md).
5. **Imagen para compartir**: `npm run build && npm run og` genera `public/og/<id>-es.jpg`
   y `<id>-en.jpg` (y regenera todas las demás). Se commitean porque Cloudflare no tiene
   Chromium. La herramienta sin imagen se ve con la general, no se rompe.
6. **README.md**: agrega la fila a la tabla (rutas ES y EN) y, si usa una librería nueva,
   a la lista de tecnologías. Si la herramienta sube archivos a un servidor, corrige también
   la frase "nothing is uploaded" del encabezado y el texto del pie en `src/i18n/index.ts`.
7. **Versión**: `package.json` sube la menor (`feat` = 0.X.0), commit con Conventional
   Commits (`feat: ...`), tag `vX.Y.0` y `git push origin main --tags`. Cloudflare Pages
   despliega solo desde `main` (1–3 minutos).

8. **Ficha de marketing** (obligatoria): copia `~/Content/herramientas/_PLANTILLA.md` a
   `~/Content/herramientas/<id>.md`, llénala (qué hace, para quién, beneficios, demo, límites
   honestos, ganchos EN/ES, hashtags ≤ 5) y agrégala al índice de
   `~/Content/herramientas/README.md`. Solo cuenta lo que la herramienta hace de verdad:
   verifícalo en el código o probándola. Es lo que se lee para hacer guiones y carruseles.

9. **Flujos** (si la herramienta procesa archivos): agrega una operación "sin pantalla" a
   `src/lib/flow/ops.ts` (`accepts`, `produces`, `mode`, `params`, `run`). Aparece sola en el
   editor de Flujos. Pendiente: que las pantallas existentes llamen a esas mismas funciones.

## 2. Comprobar antes de dar por buena la integración

- `npm run build` sin errores y `npx astro check` / `tsc` sin errores.
- Prueba funcional con un archivo real (puppeteer-core + `/usr/bin/chromium`; hay ejemplos
  de pruebas en la sesión de v0.7.0–v0.9.0). Cuidado: algunas herramientas muestran el
  panel antes de terminar de procesar; espera a que el texto de estado cambie.
- Sin scroll horizontal a 320, 375, 768 y 1280 px, en tema claro y oscuro.
- En producción: las dos URLs (ES y EN) responden 200, `/og/<id>-es.jpg` responde 200 y la
  ruta aparece en `/sitemap-0.xml`.
- Si usa el servidor (como Word a PDF): ver la sección 4.

## 3. Textos que cambian en otros lugares (los que se olvidan)

El número de herramientas (ahora 34) está escrito a mano aquí:

| Dónde | Qué cambiar |
|---|---|
| `~/code/ross_portfolio/src/data/profile.ts` (proyecto `tools`) | descripción ES/EN y las viñetas "N herramientas" |
| `~/code/ross_portfolio/src/content/blog/herramientas-que-no-suben-tus-archivos.md` y `en/tools-that-dont-upload-your-files.md` | título y primer párrafo; mencionar la nueva en la lista |
| `~/Content/herramientas/README.md` | el título «Índice (N herramientas)» y la fila de la nueva |
| `~/Content/ideas.md`, sección "Plan listo: tools.rossmel.com" | el número y, si aplica, una idea de post para la herramienta |
| `~/code/claude-memoria/memory/tools-rossmel-com-plan.md` y la línea de `MEMORY.md` | versión, número y qué se agregó |

Los cambios en el portafolio van en una rama y un PR que Rossmel aprueba (regla del
portafolio), con `npm run verify` pasando. Si el título del artículo cambia, revisa que el
slug y las imágenes `og` del blog no dependan del número.

## 4. Si la herramienta necesita el servidor (lilarch / Cloudflare)

- Función en `functions/api/<nombre>.ts` con Turnstile, comprobación de origen, límite por
  hora (tabla `rate_limit` de D1) y filtro de tipo de archivo (magic bytes).
- Los secretos van en Cloudflare Pages → `ross-tools` → Settings → Variables and secrets
  (entorno Production, tipo Secret) y **solo valen en un deployment nuevo**: después de
  crearlos hay que hacer "Retry deployment". Nunca en el repo ni en el chat.
- Variables ya existentes: `TURNSTILE_SECRET_KEY`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`,
  `OFFICE_API_URL`, `OFFICE_API_KEY`. Dónde está cada valor: `secrets-locations.md` en la
  memoria.
- Antes de tocar lilarch, leer `lilarch-server.md` (puertos, túnel, vigilante de Office).

## 5. Después de publicar

- Search Console: el sitemap ya está enviado, así que la URL nueva se descubre sola. Si se
  quiere acelerar: "Inspección de URL" → "Solicitar indexación" para las dos rutas.
- La difusión (carruseles, reels, hashtags) se planea en `~/Content/ideas.md`; no se crean
  IDs `RoP_` hasta que Rossmel publique.
