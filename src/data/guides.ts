// Guía "cómo se usa" y preguntas frecuentes de cada herramienta. Se muestra bajo la herramienta y alimenta los datos
// estructurados HowTo y FAQPage (texto indexable para buscadores). Escribir solo lo que la herramienta hace de verdad.
export interface Guide { steps: string[]; faq: [string, string][] }
type G = { es: Guide; en: Guide };

const local: Record<'es' | 'en', [string, string]> = { es: ['¿Se suben mis archivos a algún servidor?', 'No. Todo se procesa en tu navegador, en tu equipo. Puedes comprobarlo: funciona incluso sin conexión una vez cargada la página.'], en: ['Are my files uploaded to a server?', 'No. Everything is processed in your browser, on your device. You can check it: it even works offline once the page has loaded.'] };
const free: Record<'es' | 'en', [string, string]> = { es: ['¿Cuesta algo o necesito una cuenta?', 'Es gratis, sin registro y sin anuncios.'], en: ['Does it cost anything or need an account?', 'It is free, with no sign-up and no ads.'] };

export const guides: Record<string, G> = {
  qr: {
    es: { steps: ['Escribe el enlace, texto o datos de WiFi que quieres convertir en QR.', 'Elige colores, el tamaño y, si quieres, sube tu logo para ponerlo al centro.', 'Descarga el código en PNG o SVG y pruébalo con tu celular antes de imprimirlo.'],
      faq: [['¿Puedo poner mi logo en el QR?', 'Sí: sube una imagen y se coloca al centro. Usa colores con buen contraste para que siga leyéndose.'], ['¿PNG o SVG?', 'PNG sirve para pantallas y redes; SVG es vectorial y no se pixela al imprimir en grande.'], free.es] },
    en: { steps: ['Type the link, text or WiFi details you want as a QR code.', 'Pick colors, size and, if you like, upload your logo to place in the center.', 'Download it as PNG or SVG and scan it with your phone before printing.'],
      faq: [['Can I put my logo in the QR code?', 'Yes: upload an image and it goes in the center. Keep good color contrast so it still scans.'], ['PNG or SVG?', 'PNG is good for screens and social media; SVG is vector and stays sharp when printed large.'], free.en] } },
  images: {
    es: { steps: ['Elige una o varias imágenes (también HEIC del iPhone).', 'Escoge el formato (JPG, PNG, WebP o AVIF), la calidad y, si quieres, un ancho máximo o un peso objetivo en KB.', 'Convierte y descarga cada imagen o todas en un ZIP.'],
      faq: [['¿Convierte fotos HEIC del iPhone a JPG?', 'Sí. Elige JPG como formato de salida y se convierte en tu navegador.'], ['¿Quita la ubicación GPS de las fotos?', 'Sí: al volver a codificar la imagen se eliminan los metadatos, incluida la ubicación.'], local.es] },
    en: { steps: ['Choose one or more images (iPhone HEIC works too).', 'Pick the format (JPG, PNG, WebP or AVIF), the quality and, optionally, a maximum width or a target size in KB.', 'Convert and download each image or all of them in a ZIP.'],
      faq: [['Does it convert iPhone HEIC photos to JPG?', 'Yes. Pick JPG as the output format and it converts in your browser.'], ['Does it remove the GPS location from photos?', 'Yes: re-encoding the image drops its metadata, including the location.'], local.en] } },
  editor: {
    es: { steps: ['Abre una foto desde tu equipo.', 'Recorta con proporciones fijas, gira, cambia el tamaño o ajusta brillo, contraste y filtros.', 'Elige el formato y el peso, y descarga el resultado.'],
      faq: [['¿Puedo recortar con una proporción exacta?', 'Sí, hay proporciones predefinidas (como 1:1 o 16:9) y también recorte libre.'], ['¿La foto editada conserva la ubicación GPS?', 'No: al exportar se quitan los metadatos, incluida la ubicación.'], local.es] },
    en: { steps: ['Open a photo from your device.', 'Crop with fixed ratios, rotate, resize, or adjust brightness, contrast and filters.', 'Choose the format and size, then download the result.'],
      faq: [['Can I crop to an exact ratio?', 'Yes, there are presets (such as 1:1 or 16:9) and free-form cropping.'], ['Does the edited photo keep its GPS location?', 'No: exporting strips the metadata, including the location.'], local.en] } },
  office: {
    es: { steps: ['Elige tu documento de Word, Excel, PowerPoint, LibreOffice o RTF.', 'Pulsa «Convertir a PDF». La primera vez baja el motor (unos 35 MB) y tarda unos 20 segundos.', 'Se descarga el PDF; las siguientes conversiones tardan menos de un segundo.'],
      faq: [['¿Mi documento sale de mi equipo?', 'No en Chrome, Edge y Firefox: LibreOffice corre dentro del navegador. En Safari se usa un servidor como respaldo y la página lo avisa.'], ['¿El PDF queda igual que en Word?', 'Usa el motor de LibreOffice, que respeta saltos de página, encabezados y tablas en la mayoría de documentos; los muy complejos pueden variar un poco.'], ['¿Qué formatos acepta?', 'DOC, DOCX, ODT, RTF, XLS, XLSX, ODS, PPT, PPTX y ODP.']] },
    en: { steps: ['Choose your Word, Excel, PowerPoint, LibreOffice or RTF document.', 'Press “Convert to PDF”. The first time it downloads the engine (about 35 MB) and takes about 20 seconds.', 'The PDF downloads; later conversions take under a second.'],
      faq: [['Does my document leave my device?', 'Not in Chrome, Edge and Firefox: LibreOffice runs inside the browser. Safari uses a server as a fallback and the page says so.'], ['Will the PDF look like it does in Word?', 'It uses the LibreOffice engine, which keeps page breaks, headers and tables in most documents; very complex ones may differ slightly.'], ['Which formats are supported?', 'DOC, DOCX, ODT, RTF, XLS, XLSX, ODS, PPT, PPTX and ODP.']] } },
  'pdf-merge': {
    es: { steps: ['Elige dos o más PDF (puedes soltarlos todos juntos).', 'Arrástralos para ordenarlos o quita los que sobren.', 'Pulsa «Unir» y descarga un solo PDF.'],
      faq: [['¿Hay límite de archivos o de páginas?', 'No hay un límite fijo: depende de la memoria de tu equipo, porque se procesa localmente.'], ['¿Puedo cambiar el orden?', 'Sí, arrastrando cada archivo en la lista antes de unir.'], local.es] },
    en: { steps: ['Choose two or more PDFs (you can drop them all together).', 'Drag them to reorder, or remove the ones you do not need.', 'Press “Merge” and download a single PDF.'],
      faq: [['Is there a limit on files or pages?', 'There is no fixed limit: it depends on your device memory, since everything runs locally.'], ['Can I change the order?', 'Yes, by dragging each file in the list before merging.'], local.en] } },
  'pdf-organize': {
    es: { steps: ['Abre un PDF y verás sus páginas en miniatura.', 'Gira, borra o reordena páginas arrastrándolas, o márcalas para extraerlas.', 'Descarga el PDF resultante o divídelo en varios archivos.'],
      faq: [['¿Puedo borrar o reordenar páginas?', 'Sí, ambas cosas, además de girarlas y extraer solo algunas.'], ['¿Cómo divido un PDF en partes?', 'Marca las páginas o rangos y elige dividir: se descarga un archivo por parte.'], local.es] },
    en: { steps: ['Open a PDF and see its pages as thumbnails.', 'Rotate, delete or reorder pages by dragging, or select them to extract.', 'Download the resulting PDF or split it into several files.'],
      faq: [['Can I delete or reorder pages?', 'Yes, both, plus rotate them and extract only some.'], ['How do I split a PDF into parts?', 'Select pages or ranges and choose split: one file is downloaded per part.'], local.en] } },
  'pdf-chapters': {
    es: { steps: ['Abre el libro o PDF largo.', 'Elige cómo marcar los capítulos: usando sus marcadores, buscando «Capítulo N» en el texto, a mano o escribiendo rangos.', 'Revisa la lista, ajusta nombres y descarga un archivo por capítulo (o todos en un ZIP).'],
      faq: [['¿Funciona con PDF escaneados?', 'La búsqueda por texto necesita que el PDF tenga texto seleccionable; en un escaneo sin texto usa los marcadores, marcado manual o rangos.'], ['¿Cómo nombra los archivos?', 'Con el número y el título del capítulo, que puedes editar antes de descargar.'], local.es] },
    en: { steps: ['Open the book or long PDF.', 'Pick how to mark chapters: using its bookmarks, searching for “Chapter N” in the text, by hand, or by typing ranges.', 'Review the list, adjust names and download one file per chapter (or all in a ZIP).'],
      faq: [['Does it work with scanned PDFs?', 'Text search needs a PDF with selectable text; for a scan without text, use bookmarks, manual marking or ranges.'], ['How are the files named?', 'With the chapter number and title, which you can edit before downloading.'], local.en] } },
  'images-to-pdf': {
    es: { steps: ['Elige las fotos o escaneos (puedes soltar varios).', 'Ordénalos arrastrando y elige el tamaño de página (A4 o Carta) y el margen.', 'Pulsa «Crear PDF» y descárgalo.'],
      faq: [['¿Puedo hacer un PDF con varias fotos del celular?', 'Sí, una imagen por página, en el orden que elijas.'], ['¿Acepta fotos HEIC del iPhone?', 'Sí, se convierten en tu navegador antes de armar el PDF.'], local.es] },
    en: { steps: ['Choose the photos or scans (you can drop several).', 'Drag to order them and pick the page size (A4 or Letter) and margin.', 'Press “Create PDF” and download it.'],
      faq: [['Can I make one PDF from several phone photos?', 'Yes, one image per page, in the order you choose.'], ['Does it accept iPhone HEIC photos?', 'Yes, they are converted in your browser before building the PDF.'], local.en] } },
  'pdf-to-images': {
    es: { steps: ['Elige el PDF.', 'Escoge JPG o PNG y la resolución (pantalla o impresión).', 'Convierte y descarga las imágenes de cada página, sueltas o en un ZIP.'],
      faq: [['¿Qué resolución elijo?', 'Pantalla para compartir rápido; 150 ppp es un buen equilibrio; 300 ppp para imprimir.'], ['¿JPG o PNG?', 'JPG pesa menos y sirve para fotos; PNG conserva texto y líneas más nítidos.'], local.es] },
    en: { steps: ['Choose the PDF.', 'Pick JPG or PNG and the resolution (screen or print).', 'Convert and download each page as an image, one by one or in a ZIP.'],
      faq: [['Which resolution should I pick?', 'Screen for quick sharing; 150 dpi is a good balance; 300 dpi for printing.'], ['JPG or PNG?', 'JPG is smaller and good for photos; PNG keeps text and lines sharper.'], local.en] } },
  sign: {
    es: { steps: ['Escribe el texto del cartel.', 'Elige colores y tamaño de letra.', 'Ponlo en pantalla completa para mostrarlo a distancia.'],
      faq: [['¿Para qué sirve un cartel de texto gigante?', 'Para avisos en aulas, eventos, aeropuertos, negocios o para mostrar un mensaje a distancia desde el celular.'], ['¿Funciona sin internet?', 'Sí, una vez cargada la página no necesita conexión.'], free.es] },
    en: { steps: ['Type the text for the sign.', 'Pick colors and font size.', 'Go full screen to show it from a distance.'],
      faq: [['What is a giant text sign for?', 'Notices in classrooms, events, airports, shops, or showing a message from a distance on your phone.'], ['Does it work offline?', 'Yes, once the page has loaded it needs no connection.'], free.en] } },
  counter: {
    es: { steps: ['Pega o escribe tu texto.', 'Mira al instante palabras, caracteres, oraciones, párrafos y tiempo de lectura.', 'Revisa las palabras más repetidas para mejorar el texto.'],
      faq: [['¿Cuenta caracteres con y sin espacios?', 'Sí, muestra ambos.'], ['¿Cuánto es el tiempo de lectura?', 'Se estima con una velocidad media de lectura de adultos.'], local.es] },
    en: { steps: ['Paste or type your text.', 'See words, characters, sentences, paragraphs and reading time instantly.', 'Check the most repeated words to improve the text.'],
      faq: [['Does it count characters with and without spaces?', 'Yes, it shows both.'], ['How is reading time estimated?', 'Using an average adult reading speed.'], local.en] } },
  convert: {
    es: { steps: ['Pega tu texto.', 'Elige la transformación: mayúsculas, minúsculas, título, quitar espacios o saltos, duplicados…', 'Copia el resultado.'],
      faq: [['¿Puedo limpiar texto copiado de Word o una web?', 'Sí: hay opciones para quitar espacios extra, saltos de línea y líneas repetidas.'], ['¿Cambia mi texto original?', 'No, el resultado aparece aparte y tú decides copiarlo.'], local.es] },
    en: { steps: ['Paste your text.', 'Pick the transformation: upper, lower or title case, trim spaces or line breaks, remove duplicates…', 'Copy the result.'],
      faq: [['Can I clean text copied from Word or a website?', 'Yes: there are options to remove extra spaces, line breaks and repeated lines.'], ['Does it change my original text?', 'No, the result appears separately and you decide whether to copy it.'], local.en] } },
  diff: {
    es: { steps: ['Pega el texto original a la izquierda y el modificado a la derecha.', 'Mira resaltado lo que se agregó, quitó o cambió.', 'Revisa por línea o por palabra para encontrar cambios pequeños.'],
      faq: [['¿Sirve para comparar código?', 'Sí, funciona con cualquier texto, incluido código o contratos.'], ['¿Se guardan mis textos?', 'No, la comparación ocurre en tu navegador.'], free.es] },
    en: { steps: ['Paste the original text on the left and the modified one on the right.', 'See what was added, removed or changed highlighted.', 'Review by line or by word to spot small changes.'],
      faq: [['Can I compare code with it?', 'Yes, it works with any text, including code or contracts.'], ['Are my texts stored?', 'No, the comparison happens in your browser.'], free.en] } },
  json: {
    es: { steps: ['Pega tu JSON.', 'Pulsa «Formatear» (con la indentación que prefieras), «Minimizar» u ordena las claves.', 'Si hay un error, la herramienta muestra dónde está.'],
      faq: [['¿Valida el JSON?', 'Sí, avisa si es inválido y señala el punto del error.'], ['¿Qué es minimizar JSON?', 'Quitar espacios y saltos para que pese menos, sin cambiar los datos.'], local.es] },
    en: { steps: ['Paste your JSON.', 'Press “Format” (with the indentation you prefer), “Minify” or sort the keys.', 'If there is an error, the tool shows where it is.'],
      faq: [['Does it validate JSON?', 'Yes, it warns when it is invalid and points to the error.'], ['What is minifying JSON?', 'Removing spaces and line breaks so it weighs less, without changing the data.'], local.en] } },
  base64: {
    es: { steps: ['Escribe o pega texto en un lado.', 'El otro lado muestra el resultado en Base64 (o al revés).', 'Activa la variante segura para URL si la necesitas y copia.'],
      faq: [['¿Funciona con acentos y emojis?', 'Sí, usa UTF-8.'], ['¿Qué es Base64 seguro para URL?', 'Una variante que cambia + y / por - y _ para poder usarla dentro de enlaces.'], local.es] },
    en: { steps: ['Type or paste text on one side.', 'The other side shows the Base64 result (or the reverse).', 'Turn on the URL-safe variant if you need it and copy.'],
      faq: [['Does it work with accents and emoji?', 'Yes, it uses UTF-8.'], ['What is URL-safe Base64?', 'A variant that swaps + and / for - and _ so it can be used inside links.'], local.en] } },
  url: {
    es: { steps: ['Escribe o pega la URL o el texto.', 'Elige codificar o decodificar.', 'Copia el resultado o mira la URL descompuesta en sus partes.'],
      faq: [['¿Qué significa %20?', 'Es un espacio codificado; las URLs no admiten espacios ni algunos símbolos tal cual.'], ['¿Puedo ver los parámetros de una URL?', 'Sí, la herramienta separa dominio, ruta y parámetros.'], local.es] },
    en: { steps: ['Type or paste the URL or text.', 'Choose encode or decode.', 'Copy the result or view the URL split into its parts.'],
      faq: [['What does %20 mean?', 'It is an encoded space; URLs cannot carry spaces or some symbols as they are.'], ['Can I see a URL’s parameters?', 'Yes, the tool separates domain, path and parameters.'], local.en] } },
  hash: {
    es: { steps: ['Escribe un texto o elige un archivo.', 'Mira los hashes MD5, SHA-1, SHA-256, SHA-384 y SHA-512.', 'Pega otro hash para comprobar si coinciden.'],
      faq: [['¿Para qué sirve comparar hashes?', 'Para verificar que un archivo descargado no se corrompió ni fue alterado.'], ['¿Mi archivo se sube?', 'No, el hash se calcula en tu navegador.'], free.es] },
    en: { steps: ['Type some text or choose a file.', 'See the MD5, SHA-1, SHA-256, SHA-384 and SHA-512 hashes.', 'Paste another hash to check whether they match.'],
      faq: [['What is comparing hashes for?', 'To verify a downloaded file was not corrupted or tampered with.'], ['Is my file uploaded?', 'No, the hash is computed in your browser.'], free.en] } },
  'pdf-compress': {
    es: { steps: ['Elige el PDF que pesa demasiado.', 'Escoge la calidad y la resolución: más compresión, menos peso.', 'Pulsa «Aplicar y descargar» y compara el antes y después.'],
      faq: [['¿Cuánto puede reducir el peso?', 'Depende del PDF: los de fotos o escaneos suelen bajar mucho; los de solo texto pueden incluso pesar más.'], ['¿Qué pierdo al comprimir?', 'Cada página se vuelve a dibujar como imagen JPG, así que el texto deja de ser seleccionable y buscable. Guarda el original.'], local.es] },
    en: { steps: ['Choose the PDF that is too heavy.', 'Pick quality and resolution: more compression, less weight.', 'Press “Apply and download” and compare before and after.'],
      faq: [['How much can it shrink a PDF?', 'It depends: PDFs full of photos or scans usually shrink a lot; text-only PDFs can even get larger.'], ['What do I lose when compressing?', 'Every page is redrawn as a JPG image, so text stops being selectable and searchable. Keep the original.'], local.en] } },
  'pdf-watermark': {
    es: { steps: ['Elige el PDF.', 'Escribe el texto de la marca (BORRADOR, CONFIDENCIAL…) y la opacidad.', 'Aplica y descarga el PDF con la marca en todas las páginas.'],
      faq: [['¿Puedo quitar la marca después?', 'No: se escribe en el PDF resultante. Conserva el original sin marca.'], ['¿Acepta tildes y la ñ?', 'Sí, los caracteres latinos; los de otros alfabetos o emojis se omiten.'], local.es] },
    en: { steps: ['Choose the PDF.', 'Type the watermark text (DRAFT, CONFIDENTIAL…) and the opacity.', 'Apply and download the PDF with the mark on every page.'],
      faq: [['Can I remove the watermark later?', 'No: it is written into the resulting PDF. Keep the original without the mark.'], ['Does it accept accents?', 'Yes, Latin characters; other alphabets or emoji are skipped.'], local.en] } },
  'pdf-numbers': {
    es: { steps: ['Elige el PDF.', 'Escoge la posición (izquierda, centro o derecha) y el tamaño de letra.', 'Aplica y descarga el PDF numerado, con formato «3 / 12».'],
      faq: [['¿Numera desde la primera página?', 'Sí, todas las páginas, empezando en 1.'], ['¿Puedo numerar solo algunas páginas?', 'Todavía no: numera todas. Si necesitas otra cosa, usa Eliminar páginas antes.'], local.es] },
    en: { steps: ['Choose the PDF.', 'Pick the position (left, center or right) and font size.', 'Apply and download the numbered PDF, formatted like “3 / 12”.'],
      faq: [['Does it start from the first page?', 'Yes, every page, starting at 1.'], ['Can I number only some pages?', 'Not yet: it numbers all of them. If you need something else, use Delete pages first.'], local.en] } },
  'pdf-rotate': {
    es: { steps: ['Elige el PDF.', 'Escoge el giro: 90° a la derecha, 180° o 90° a la izquierda.', 'Aplica y descarga el PDF girado.'],
      faq: [['¿Gira todas las páginas?', 'Sí, todas. Para girar solo algunas, usa Organizar y dividir PDF.'], ['¿Pierde calidad al girar?', 'No: solo cambia la orientación de las páginas, sin volver a dibujarlas.'], local.es] },
    en: { steps: ['Choose the PDF.', 'Pick the rotation: 90° clockwise, 180° or 90° counter-clockwise.', 'Apply and download the rotated PDF.'],
      faq: [['Does it rotate all pages?', 'Yes, all of them. To rotate only some, use Organize and split PDF.'], ['Does it lose quality when rotating?', 'No: it only changes the page orientation, without redrawing them.'], local.en] } },
  'pdf-delete': {
    es: { steps: ['Elige el PDF.', 'Escribe las páginas a quitar, por ejemplo 2, 5-6.', 'Aplica y descarga el PDF sin esas páginas.'],
      faq: [['¿Cómo indico varios rangos?', 'Separa con comas: «1, 3-4, 9-» quita la 1, la 3 y 4, y de la 9 hasta el final.'], ['¿Puedo quitar todas las páginas?', 'No: la herramienta avisa, porque quedaría un PDF vacío.'], local.es] },
    en: { steps: ['Choose the PDF.', 'Type the pages to remove, for example 2, 5-6.', 'Apply and download the PDF without those pages.'],
      faq: [['How do I enter several ranges?', 'Separate with commas: “1, 3-4, 9-” removes page 1, pages 3 and 4, and from 9 to the end.'], ['Can I remove every page?', 'No: the tool warns you, because the PDF would be empty.'], local.en] } },
  uuid: {
    es: { steps: ['Elige la versión: v4 (aleatoria) o v7 (ordenada por fecha).', 'Indica cuántos necesitas, hasta 100.', 'Pulsa «Copiar todo» y pégalos donde los uses.'],
      faq: [['¿Qué diferencia hay entre UUID v4 y v7?', 'v4 es totalmente aleatorio. v7 empieza con la hora en milisegundos, por lo que los IDs quedan ordenados por creación y rinden mejor como clave en bases de datos.'], ['¿Pueden repetirse?', 'La probabilidad es tan baja que en la práctica no ocurre; se generan con aleatoriedad criptográfica del navegador.'], local.es] },
    en: { steps: ['Pick the version: v4 (random) or v7 (time-ordered).', 'Say how many you need, up to 100.', 'Press “Copy all” and paste them where you use them.'],
      faq: [['What is the difference between UUID v4 and v7?', 'v4 is fully random. v7 starts with the time in milliseconds, so IDs sort by creation and work better as a database key.'], ['Can they repeat?', 'The chance is so low that in practice it does not happen; they use the browser’s cryptographic randomness.'], local.en] } },
  password: {
    es: { steps: ['Elige la longitud con el deslizador.', 'Marca qué tipos de caracteres incluir; puedes evitar los confusos (0 O l 1 I).', 'Copia la contraseña y mira su fuerza en bits de entropía.'],
      faq: [['¿Qué tan larga debe ser una contraseña segura?', 'Desde 16 caracteres mezclando tipos ya supera los 100 bits de entropía, que es muy fuerte. Más largo siempre ayuda.'], ['¿Se guarda o se envía la contraseña?', 'No: se crea en tu navegador con aleatoriedad criptográfica y no sale de ahí.'], ['¿Cómo las recuerdo todas?', 'Con un gestor de contraseñas; no las repitas entre sitios.']] },
    en: { steps: ['Pick the length with the slider.', 'Choose which character types to include; you can avoid confusing ones (0 O l 1 I).', 'Copy the password and check its strength in bits of entropy.'],
      faq: [['How long should a secure password be?', 'From 16 characters mixing types you already pass 100 bits of entropy, which is very strong. Longer always helps.'], ['Is the password stored or sent?', 'No: it is created in your browser with cryptographic randomness and never leaves it.'], ['How do I remember them all?', 'With a password manager; do not reuse them across sites.']] } },
  jwt: {
    es: { steps: ['Pega el token JWT (también acepta «Bearer eyJ…»).', 'Lee el encabezado y el contenido ya formateados.', 'Revisa las fechas: emisión, vencimiento y si ya venció.'],
      faq: [['¿Verifica la firma del token?', 'No, solo decodifica. Para confiar en un token hay que verificar su firma en tu servidor con la clave.'], ['¿Es seguro pegar mi token aquí?', 'El token no se envía a ningún servidor, pero un JWT no está cifrado: evita pegar tokens de producción en sitios que no conoces.'], ['¿Qué significan exp, iat y nbf?', 'exp es cuándo vence, iat cuándo se emitió y nbf desde cuándo es válido.']] },
    en: { steps: ['Paste the JWT (it also accepts “Bearer eyJ…”).', 'Read the header and payload, already formatted.', 'Check the dates: issued, expiry and whether it has expired.'],
      faq: [['Does it verify the token signature?', 'No, it only decodes. To trust a token you must verify its signature on your server with the key.'], ['Is it safe to paste my token here?', 'The token is not sent to any server, but a JWT is not encrypted: avoid pasting production tokens into sites you do not know.'], ['What do exp, iat and nbf mean?', 'exp is when it expires, iat when it was issued and nbf from when it is valid.']] } },
  'csv-json': {
    es: { steps: ['Elige la dirección: CSV a JSON o JSON a CSV.', 'Pega los datos y ajusta el separador y si la primera fila son los nombres de columna.', 'Copia el resultado o descárgalo como archivo.'],
      faq: [['¿Qué separador uso para un CSV de Excel en español?', 'Muchas veces es punto y coma (;). Si ves todo en una sola columna, cambia el separador.'], ['¿Entiende comillas y saltos de línea dentro de un campo?', 'Sí, sigue el estándar RFC 4180: campos entre comillas, comillas dobles escapadas y saltos dentro del campo.'], local.es] },
    en: { steps: ['Choose the direction: CSV to JSON or JSON to CSV.', 'Paste the data and set the delimiter and whether the first row holds column names.', 'Copy the result or download it as a file.'],
      faq: [['Which delimiter do I use for an Excel CSV?', 'In some locales it is a semicolon (;). If everything lands in one column, change the delimiter.'], ['Does it understand quotes and line breaks inside a field?', 'Yes, it follows RFC 4180: quoted fields, escaped double quotes and line breaks inside a field.'], local.en] } },
  'pdf-protect': {
    es: { steps: ['Elige el PDF que quieres proteger.', 'Escribe la contraseña y, si quieres, activa bloquear copiar, editar e imprimir en alta calidad.', 'Aplica y descarga el PDF cifrado; al abrirlo pedirá la contraseña.'],
      faq: [['¿Qué cifrado usa?', 'AES-256, el mismo nivel que usan los PDF protegidos modernos.'], ['¿Se envía mi contraseña o mi archivo?', 'No: el cifrado ocurre en tu navegador y ni el archivo ni la clave salen de tu equipo.'], ['¿Qué pasa si olvido la contraseña?', 'No hay forma de recuperarla: guárdala en un gestor de contraseñas y conserva el original sin proteger.']] },
    en: { steps: ['Choose the PDF you want to protect.', 'Type the password and, optionally, turn on blocking copy, edit and high-quality print.', 'Apply and download the encrypted PDF; it will ask for the password when opened.'],
      faq: [['Which encryption does it use?', 'AES-256, the same level modern protected PDFs use.'], ['Are my password or file sent anywhere?', 'No: encryption happens in your browser and neither the file nor the password leaves your device.'], ['What if I forget the password?', 'There is no way to recover it: keep it in a password manager and keep the unprotected original.']] } },
  'pdf-unlock': {
    es: { steps: ['Elige el PDF protegido.', 'Escribe su contraseña; déjala vacía si solo tiene restricciones (por ejemplo no dejar copiar o imprimir).', 'Aplica y descarga el PDF sin protección.'],
      faq: [['¿Puede desbloquear un PDF sin saber la contraseña?', 'No adivina contraseñas. Solo quita la contraseña si la conoces, o las restricciones de un PDF que se abre sin clave.'], ['¿Se envía mi archivo a algún servidor?', 'No: todo ocurre en tu navegador.'], ['¿Es legal quitar las restricciones?', 'Úsalo solo con documentos tuyos o que tengas derecho a modificar.']] },
    en: { steps: ['Choose the protected PDF.', 'Type its password; leave it empty if it only has restrictions (for example no copying or printing).', 'Apply and download the PDF without protection.'],
      faq: [['Can it unlock a PDF without knowing the password?', 'It does not guess passwords. It only removes the password if you know it, or the restrictions of a PDF that opens without one.'], ['Is my file sent to a server?', 'No: everything happens in your browser.'], ['Is removing the restrictions legal?', 'Use it only with documents of your own or that you have the right to modify.']] } },
  flows: {
    es: { steps: ['Empieza con un ejemplo o crea un flujo nuevo.', 'Agrega pasos (convertir, unir, extraer páginas, ZIP…) y ajusta sus opciones.', 'Elige tus archivos, ejecuta y guarda el flujo para repetirlo.'],
      faq: [['¿Qué es un flujo?', 'Una receta de varios pasos que se aplica de una vez a tus archivos; la salida de cada paso entra al siguiente.'], ['¿Dónde se guardan mis flujos?', 'Solo en tu navegador. Usa «Copia de seguridad» para llevarlos a otro.'], local.es] },
    en: { steps: ['Start from an example or create a new flow.', 'Add steps (convert, merge, extract pages, ZIP…) and tweak their options.', 'Pick your files, run it and save the flow to repeat it.'],
      faq: [['What is a flow?', 'A multi-step recipe applied to your files in one go; the output of each step feeds the next.'], ['Where are my flows stored?', 'Only in your browser. Use “Backup” to take them to another one.'], local.en] } },
};
