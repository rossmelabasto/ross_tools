# Cambios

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
