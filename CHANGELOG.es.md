# Cambios

## 0.23.1

### Corregido

- En la app de Android, tocar un enlace podía contarse dos veces en las estadísticas: el WebView cancela la petición al navegar y el evento se reenviaba desde la cola sin conexión. Ahora un envío fallido solo se encola si la página sigue viva 1,5 s después.

## 0.23.0

### Añadido

- **Estadísticas anónimas de uso**, iguales en la web, la PWA instalada y la app de Android, con un `source` en cada evento para distinguirlas. Páginas, toques en herramientas, opciones elegidas en listas, casillas y deslizadores, tipo y tamaño aproximado de los archivos (nunca el nombre ni el contenido), éxito o error y cuánto tardó, descargas, flujos, búsquedas sin resultado y errores con el mensaje depurado más datos del dispositivo para poder reproducirlos. Se envían a un Umami propio en `stats.rossmel.com`. La app guarda los eventos sin conexión y los envía después.
- **Página de privacidad** (`/privacidad`, `/en/privacy`, enlazada en el pie) que dice exactamente qué se mide y qué no, con un interruptor para apagarlo en cada dispositivo. Se respetan «No rastrear» y el control global de privacidad.
- `docs/ANALITICA.md` con el catálogo de eventos, cómo añadir uno y qué preguntas responden.

## 0.22.0

### Añadido

- **Sección de guías** (`/guias/` y `/en/guides/`) con ocho artículos que responden búsquedas concretas: unir PDF sin subirlos, qué pierdes al comprimir un PDF, firmar un PDF gratis (y qué valor tiene esa firma), Word a PDF sin subirlo, imagen o PDF escaneado a texto (OCR), quitar el fondo sin subir la foto, ponerle contraseña a un PDF y cómo comprobar si una web sube tus archivos (pestaña Red y prueba sin conexión).
- Cada guía tiene datos estructurados Article y BreadcrumbList, enlaza a las herramientas que recomienda y a otras guías. Las páginas de herramientas listan sus guías relacionadas y el pie de página enlaza al índice.

## 0.21.0

### Añadido

- **Siete herramientas rápidas**, todas en tu navegador: **PDF a texto** (pdf.js), **Ordenar y limpiar líneas** (A-Z, orden natural, repetidas, mezclar, numerar, deshacer), **Generador de lorem ipsum**, **Vista previa de Markdown** (marked; el HTML crudo y los enlaces `javascript:` se neutralizan), **Convertidor de timestamp Unix** (segundos, ms, µs; zonas horarias), **Convertidor de colores y contraste WCAG** y **Probador de regex** (resaltado, grupos, reemplazo en vivo).
- Guías, preguntas frecuentes, datos estructurados, imágenes OG, README y fichas de marketing de cada una. 41 herramientas en total.

### Corregido

- PDF a texto: «1 página» ya no se escribe «1 páginas».

## 0.20.1

### Corregido

- **App de Android: OCR.** Se quedaba en «Preparando el motor» porque Android descomprime los `.gz` de los assets de la app, así que los idiomas se llaman `eng.traineddata` ahí, sin `.gz`. Ahora la app pide los nombres correctos. La versión web no estaba afectada.

## 0.20.0

### Nuevo

- **Firmar PDF:** dibuja tu firma con el mouse o el dedo, escribe tu nombre con una letra manuscrita o sube una imagen; arrástrala a su lugar, cambia su tamaño, añade varias (y texto, como la fecha) y descarga. Es una firma como imagen, no una firma digital con certificado, y la página lo dice. Funciona también en páginas giradas.
- **OCR, imagen o PDF escaneado a texto** con Tesseract compilado a WebAssembly (español e inglés). Copia el texto, descarga un `.txt` o un PDF buscable que conserva la imagen original con el texto encima.
- **Quitar el fondo de una imagen** con IA que corre en el navegador: MODNet para personas y U²-Net para objetos y productos. PNG transparente o con un color de fondo nuevo.
- **Lector de QR y códigos de barras** desde una imagen, pegando o con la cámara (solo en la web), con zxing-cpp compilado a WebAssembly.
- **Generador de códigos de barras:** EAN-13, EAN-8, UPC, Code 128, Code 39, ITF-14, Codabar, MSI y Pharmacode, en PNG o SVG.
- **Calculadoras** en la portada: una tarjeta que lleva a calc.rossmel.com, que sigue siendo un sitio aparte.

### Cambiado

- Los motores y modelos (unos 46 MB: Tesseract, ONNX Runtime, dos modelos chicos y el lector zxing) están alojados en `public/` en vez de una CDN de terceros, así que también funcionan sin conexión en la app de Android. El APK crece en consecuencia. Ver `docs/MOTORES.md`.
- El service worker sirve esos archivos pesados desde su caché sin volver a descargarlos.
- La cámara queda permitida para el propio sitio (`Permissions-Policy: camera=(self)`); solo la usa el lector, cuando pulsas el botón.

## 0.19.0

### Cambiado

- **Nuevo nombre: Ross Tools** (antes «Rossmel's Tools»). Actualizado en la cabecera, los títulos de página, la PWA, los datos estructurados y el nombre de la app de Android. La dirección, `tools.rossmel.com`, sigue igual.

## 0.18.0

### Nuevo

- **Compartir archivos con la app.** En Android, Rossmel's Tools aparece en la hoja «Compartir» de otras apps (Archivos, galería, WhatsApp…) para PDF, imágenes, Word, Excel, PowerPoint, OpenDocument y ZIP. El archivo se abre en la portada con sus herramientas sugeridas, como si lo hubieras soltado ahí.
- **Logo nuevo:** una llave de boca abierta, lima sobre negro, para la web, la PWA y el lanzador de Android (que aún tenía el ícono por defecto de Capacitor).

## 0.17.1

### Corregido

- **App de Android: navegación.** Los enlaces a las herramientas y el cambio de idioma abrían la portada, porque el servidor local de la app no resuelve carpetas; ahora abren la página correcta.
- Word a PDF ya no carga la verificación de humano dentro de la app.
- Compartir dos veces seguidas ya no da error.

## 0.17.0

### Nuevo

- **App de Android.** Rossmel's Tools como app (`com.rossmel.tools`, Android 8+), con todo el sitio dentro del APK, así que funciona sin conexión. Los resultados se guardan con la hoja «Compartir» de Android, porque el WebView no puede descargar archivos.
- **Aviso de actualización en la app:** al abrirla consulta `tools.rossmel.com/version.json` y, si hay una versión más nueva, muestra un enlace al APK. Con F-Droid, las actualizaciones llegan solas.
- **Proteger y desbloquear PDF**, con AES-256 usando QPDF compilado a WebAssembly. No se sube nada.
- **Comprimir PDF, marca de agua, numerar páginas, girar y eliminar páginas** como herramientas propias.
- **Generador de UUID, generador de contraseñas, decodificador de JWT y CSV ⇄ JSON.**
- **Flujos:** encadena varios pasos (convertir, unir, extraer, girar…) y guárdalos en tu navegador.
- **Word, Excel y PowerPoint a PDF en tu navegador** (LibreOffice compilado a WebAssembly); el servidor queda de respaldo para Safari.
- Instalable como app web (PWA), con herramientas fijadas y recientes en la portada.

### No está en la app

- Word, Excel y PowerPoint a PDF: necesita una página aislada entre orígenes, que el WebView de Android no puede dar. Usa el sitio en Chrome.
