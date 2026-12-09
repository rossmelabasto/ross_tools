// Catálogo único de herramientas: lo usan el índice, la navegación, las rutas y el SEO.
// Para agregar una herramienta: una entrada aquí + su componente en src/tools/<id>.astro
// + sus dos páginas (src/pages/<slug es>.astro y src/pages/en/<slug en>.astro).
import { prefix, type Lang } from '../i18n';
import type * as lucide from 'lucide-static';
import type { Kind } from '../lib/kinds';

export type IconName = keyof typeof lucide;

export type Category = 'qr' | 'image' | 'pdf' | 'text' | 'dev' | 'flow';

interface Locale {
  slug: string; // ruta (sin /en)
  name: string; // nombre corto (tarjeta y <h1>)
  title: string; // <title> pensado para buscador
  description: string; // meta description y texto de la tarjeta
  keywords: string[]; // para el buscador del índice
}
/** accepts: tipos de archivo que la herramienta sabe abrir (la zona de soltar de la portada los usa para sugerirla) */
export interface Tool { id: string; category: Category; icon: IconName; accepts?: Kind[]; es: Locale; en: Locale }

export const categories: Record<Category, { icon: IconName } & Record<Lang, string>> = {
  qr: { icon: 'QrCode', es: 'QR', en: 'QR' },
  image: { icon: 'Image', es: 'Imágenes', en: 'Images' },
  pdf: { icon: 'FileText', es: 'PDF y documentos', en: 'PDF and documents' },
  text: { icon: 'Type', es: 'Texto', en: 'Text' },
  dev: { icon: 'CodeXml', es: 'Desarrollo', en: 'Developer' },
  flow: { icon: 'Workflow', es: 'Flujos', en: 'Flows' },
};

export const tools: Tool[] = [
  {
    id: 'qr', category: 'qr', icon: 'QrCode',
    es: { slug: 'generador-qr', name: 'Generador de QR', title: 'Generador de códigos QR gratis con logo y colores',
      description: 'Crea códigos QR personalizados con tus colores y tu logo al centro, para enlaces, WiFi o texto. Descarga en PNG o SVG, gratis y sin registro.',
      keywords: ['qr', 'código', 'logo', 'wifi', 'enlace', 'png', 'svg'] },
    en: { slug: 'qr-code-generator', name: 'QR code generator', title: 'Free QR code generator with logo and colors',
      description: 'Create custom QR codes with your colors and logo in the center, for links, WiFi or text. Download as PNG or SVG, free and with no sign-up.',
      keywords: ['qr', 'code', 'logo', 'wifi', 'link', 'png', 'svg'] },
  },
  {
    id: 'images', category: 'image', icon: 'ImageUp', accepts: ['image'],
    es: { slug: 'convertir-imagenes', name: 'Convertir imágenes', title: 'Convertir imágenes a JPG, PNG, WebP y AVIF (también HEIC de iPhone)',
      description: 'Convierte, comprime y redimensiona fotos a JPG, PNG, WebP o AVIF, incluidas las HEIC del iPhone. Varias a la vez y sin subirlas.',
      keywords: ['imagen', 'foto', 'convertir', 'comprimir', 'redimensionar', 'heic', 'iphone', 'webp', 'avif', 'jpg', 'png'] },
    en: { slug: 'image-converter', name: 'Image converter', title: 'Convert images to JPG, PNG, WebP and AVIF (iPhone HEIC too)',
      description: 'Convert, compress and resize photos to JPG, PNG, WebP or AVIF, including iPhone HEIC. Many at once, never uploaded.',
      keywords: ['image', 'photo', 'convert', 'compress', 'resize', 'heic', 'iphone', 'webp', 'avif', 'jpg', 'png'] },
  },
  {
    id: 'editor', category: 'image', icon: 'Crop', accepts: ['image'],
    es: { slug: 'editor-imagenes', name: 'Editor rápido de imágenes', title: 'Editor de imágenes online: recortar, girar, redimensionar y reducir el peso',
      description: 'Recorta, gira, cambia el tamaño, ajusta el brillo y baja el peso de una foto a los KB que necesites. También le quita la ubicación GPS.',
      keywords: ['editar', 'recortar', 'girar', 'rotar', 'redimensionar', 'resolución', 'peso', 'kb', 'brillo', 'contraste', 'gps', 'metadatos', 'exif'] },
    en: { slug: 'image-editor', name: 'Quick image editor', title: 'Online image editor: crop, rotate, resize and reduce file size',
      description: 'Crop, rotate, resize, adjust brightness and shrink a photo to the KB you need. It also strips the GPS location.',
      keywords: ['edit', 'crop', 'rotate', 'flip', 'resize', 'resolution', 'file size', 'kb', 'brightness', 'contrast', 'gps', 'metadata', 'exif'] },
  },
  {
    id: 'office', category: 'pdf', icon: 'FileType2', accepts: ['doc', 'sheet', 'slides'],
    es: { slug: 'word-a-pdf', name: 'Word, Excel y PowerPoint a PDF', title: 'Convertir Word, Excel y PowerPoint a PDF gratis (DOCX, XLSX, PPTX)',
      description: 'Convierte Word, Excel, PowerPoint y LibreOffice a PDF con el mismo diseño, gratis, sin registro y directo en tu navegador: el documento no sale de tu equipo.',
      keywords: ['word', 'docx', 'doc', 'excel', 'xlsx', 'powerpoint', 'pptx', 'odt', 'libreoffice', 'pdf', 'convertir', 'documento'] },
    en: { slug: 'word-to-pdf', name: 'Word, Excel and PowerPoint to PDF', title: 'Convert Word, Excel and PowerPoint to PDF for free (DOCX, XLSX, PPTX)',
      description: 'Convert Word, Excel, PowerPoint and LibreOffice documents to PDF with the same layout, free, no sign-up, in your browser: nothing leaves your device.',
      keywords: ['word', 'docx', 'doc', 'excel', 'xlsx', 'powerpoint', 'pptx', 'odt', 'libreoffice', 'pdf', 'convert', 'document'] },
  },
  {
    id: 'pdf-merge', category: 'pdf', icon: 'Merge', accepts: ['pdf'],
    es: { slug: 'unir-pdf', name: 'Unir PDF', title: 'Unir PDF gratis: juntar varios PDF en uno',
      description: 'Une varios PDF en un solo archivo y elige el orden con arrastrar y soltar. Gratis, sin registro y sin subir tus archivos: todo se hace en tu navegador.',
      keywords: ['unir', 'juntar', 'combinar', 'pdf', 'merge', 'fusionar'] },
    en: { slug: 'merge-pdf', name: 'Merge PDF', title: 'Merge PDF for free: combine several PDFs into one',
      description: 'Combine several PDFs into one file and choose the order by dragging. Free, no sign-up and no uploads: everything happens in your browser.',
      keywords: ['merge', 'combine', 'join', 'pdf'] },
  },
  {
    id: 'pdf-organize', category: 'pdf', icon: 'LayoutGrid', accepts: ['pdf'],
    es: { slug: 'organizar-pdf', name: 'Organizar y dividir PDF', title: 'Dividir PDF, extraer, rotar, ordenar y borrar páginas',
      description: 'Ve las páginas de un PDF en miniatura para girarlas, borrarlas, reordenarlas, extraer algunas o dividirlo en varios archivos.',
      keywords: ['dividir', 'separar', 'extraer', 'rotar', 'girar', 'ordenar', 'borrar', 'páginas', 'pdf', 'split'] },
    en: { slug: 'organize-pdf', name: 'Organize and split PDF', title: 'Split PDF, extract, rotate, reorder and delete pages',
      description: 'See PDF pages as thumbnails to rotate, delete, reorder, extract some or split into several files. Free, no sign-up, in your browser.',
      keywords: ['split', 'extract', 'rotate', 'reorder', 'delete', 'pages', 'pdf', 'organize'] },
  },
  {
    id: 'pdf-chapters', category: 'pdf', icon: 'BookOpen', accepts: ['pdf'],
    es: { slug: 'partir-pdf-por-capitulos', name: 'Partir PDF por capítulos', title: 'Partir un PDF por capítulos y descargarlos en un ZIP',
      description: 'Divide un libro o PDF largo en un archivo por capítulo: usa sus marcadores, busca «Capítulo N» en el texto, marca las páginas a mano o escribe los rangos.',
      keywords: ['partir', 'dividir', 'separar', 'capítulos', 'libro', 'pdf', 'marcadores', 'rangos', 'zip', 'split'] },
    en: { slug: 'split-pdf-by-chapters', name: 'Split PDF by chapters', title: 'Split a PDF by chapters and download them as a ZIP',
      description: 'Split a book or long PDF into one file per chapter: use its bookmarks, look for “Chapter N” in the text, mark pages by hand or type the ranges.',
      keywords: ['split', 'divide', 'chapters', 'book', 'pdf', 'bookmarks', 'ranges', 'zip', 'separate'] },
  },
  {
    id: 'images-to-pdf', category: 'pdf', icon: 'FileImage', accepts: ['image'],
    es: { slug: 'imagenes-a-pdf', name: 'Imágenes a PDF', title: 'Convertir imágenes o fotos a PDF (JPG, PNG, HEIC)',
      description: 'Convierte fotos y escaneos del celular en un solo PDF, en A4 o Carta y con el orden que quieras. Gratis, sin registro y sin subir nada a un servidor.',
      keywords: ['imagen', 'foto', 'jpg', 'png', 'heic', 'pdf', 'escaneo', 'convertir'] },
    en: { slug: 'images-to-pdf', name: 'Images to PDF', title: 'Convert images or photos to PDF (JPG, PNG, HEIC)',
      description: 'Turn phone photos and scans into a single PDF, in A4 or Letter and in the order you want. Free, no sign-up and nothing uploaded to any server.',
      keywords: ['image', 'photo', 'jpg', 'png', 'heic', 'pdf', 'scan', 'convert'] },
  },
  {
    id: 'pdf-to-images', category: 'pdf', icon: 'Images', accepts: ['pdf'],
    es: { slug: 'pdf-a-imagenes', name: 'PDF a imágenes', title: 'Convertir PDF a JPG o PNG (cada página una imagen)',
      description: 'Convierte cada página de un PDF en una imagen JPG o PNG, en resolución de pantalla o de impresión. Gratis, sin registro y directo en tu navegador.',
      keywords: ['pdf', 'jpg', 'png', 'imagen', 'convertir', 'páginas'] },
    en: { slug: 'pdf-to-images', name: 'PDF to images', title: 'Convert PDF to JPG or PNG (one image per page)',
      description: 'Turn every page of a PDF into a JPG or PNG image, at screen or print resolution. Free, no sign-up and right in your browser, nothing uploaded.',
      keywords: ['pdf', 'jpg', 'png', 'image', 'convert', 'pages'] },
  },
  {
    id: 'pdf-compress', category: 'pdf', icon: 'Minimize2', accepts: ['pdf'],
    es: { slug: 'comprimir-pdf', name: 'Comprimir PDF', title: 'Comprimir PDF online gratis',
      description: 'Reduce el peso de un PDF eligiendo calidad y resolución, directo en tu navegador. Gratis, sin registro y sin subir tu archivo a ningún servidor.',
      keywords: ['comprimir pdf', 'reducir pdf', 'achicar pdf', 'pdf pesado', 'peso pdf', 'optimizar pdf'] },
    en: { slug: 'compress-pdf', name: 'Compress PDF', title: 'Compress PDF online for free',
      description: 'Shrink a PDF by choosing quality and resolution, right in your browser. Free, no sign-up, and your file is never uploaded to any server.',
      keywords: ['compress pdf', 'reduce pdf size', 'shrink pdf', 'smaller pdf', 'optimize pdf'] },
  },
  {
    id: 'pdf-watermark', category: 'pdf', icon: 'Stamp', accepts: ['pdf'],
    es: { slug: 'marca-de-agua-pdf', name: 'Marca de agua en PDF', title: 'Poner marca de agua a un PDF',
      description: 'Escribe un texto en diagonal sobre cada página de tu PDF, como BORRADOR o CONFIDENCIAL, con la opacidad que elijas. Gratis y en tu navegador.',
      keywords: ['marca de agua pdf', 'sello pdf', 'borrador', 'confidencial', 'texto diagonal pdf'] },
    en: { slug: 'pdf-watermark', name: 'PDF watermark', title: 'Add a watermark to a PDF',
      description: 'Stamp a diagonal text over every page of your PDF, like DRAFT or CONFIDENTIAL, with the opacity you choose. Free and right in your browser.',
      keywords: ['pdf watermark', 'stamp pdf', 'draft', 'confidential', 'diagonal text pdf'] },
  },
  {
    id: 'pdf-numbers', category: 'pdf', icon: 'ListOrdered', accepts: ['pdf'],
    es: { slug: 'numerar-paginas-pdf', name: 'Numerar páginas de PDF', title: 'Numerar las páginas de un PDF',
      description: 'Agrega el número de página (como 3 / 12) abajo de cada hoja de tu PDF, a la izquierda, al centro o a la derecha. Gratis, sin registro y en tu navegador.',
      keywords: ['numerar paginas', 'numeracion pdf', 'numero de pagina', 'paginar pdf'] },
    en: { slug: 'add-page-numbers-pdf', name: 'Add page numbers to PDF', title: 'Add page numbers to a PDF',
      description: 'Add the page number (like 3 / 12) at the bottom of every sheet of your PDF, on the left, center or right. Free, no sign-up and right in your browser.',
      keywords: ['page numbers pdf', 'number pages', 'paginate pdf', 'add page numbers'] },
  },
  {
    id: 'pdf-rotate', category: 'pdf', icon: 'RotateCw', accepts: ['pdf'],
    es: { slug: 'girar-pdf', name: 'Girar PDF', title: 'Girar todas las páginas de un PDF',
      description: 'Gira todas las páginas de un PDF 90°, 180° o 270° y descarga el archivo corregido. Gratis, sin registro y sin subir nada: todo en tu navegador.',
      keywords: ['girar pdf', 'rotar pdf', 'pdf de lado', 'pdf al revés'] },
    en: { slug: 'rotate-pdf', name: 'Rotate PDF', title: 'Rotate all pages of a PDF',
      description: 'Rotate every page of a PDF by 90°, 180° or 270° and download the fixed file. Free, no sign-up and nothing is uploaded: all in your browser.',
      keywords: ['rotate pdf', 'turn pdf', 'sideways pdf', 'upside down pdf'] },
  },
  {
    id: 'pdf-delete', category: 'pdf', icon: 'FileMinus', accepts: ['pdf'],
    es: { slug: 'eliminar-paginas-pdf', name: 'Eliminar páginas de PDF', title: 'Eliminar páginas de un PDF',
      description: 'Quita las páginas que no quieres de un PDF indicando números o rangos, como 2, 5-6. Gratis, sin registro y sin subir tu archivo: todo en tu navegador.',
      keywords: ['eliminar paginas pdf', 'borrar paginas pdf', 'quitar paginas', 'recortar pdf'] },
    en: { slug: 'delete-pdf-pages', name: 'Delete PDF pages', title: 'Delete pages from a PDF',
      description: 'Remove the pages you do not want from a PDF by typing numbers or ranges, like 2, 5-6. Free, no sign-up and your file never leaves your browser.',
      keywords: ['delete pdf pages', 'remove pages pdf', 'cut pdf', 'drop pages'] },
  },
  {
    id: 'pdf-protect', category: 'pdf', icon: 'Lock', accepts: ['pdf'],
    es: { slug: 'proteger-pdf', name: 'Proteger PDF con contraseña', title: 'Poner contraseña a un PDF',
      description: 'Protege un PDF con contraseña y cifrado AES-256, y si quieres bloquea copiar y editar. Todo en tu navegador: ni el archivo ni la clave se envían a ningún lado.',
      keywords: ['proteger pdf', 'contraseña pdf', 'poner clave pdf', 'cifrar pdf', 'encriptar pdf', 'aes-256'] },
    en: { slug: 'protect-pdf', name: 'Protect PDF with a password', title: 'Add a password to a PDF',
      description: 'Protect a PDF with a password and AES-256 encryption, and optionally block copying and editing. All in your browser: neither the file nor the password is ever sent.',
      keywords: ['protect pdf', 'pdf password', 'lock pdf', 'encrypt pdf', 'password protect pdf', 'aes-256'] },
  },
  {
    id: 'pdf-unlock', category: 'pdf', icon: 'LockOpen', accepts: ['pdf'],
    es: { slug: 'desbloquear-pdf', name: 'Desbloquear PDF', title: 'Quitar contraseña o restricciones a un PDF',
      description: 'Quita la contraseña de un PDF si la conoces, o sus restricciones de copiar e imprimir. Funciona en tu navegador y no se envía nada. No adivina contraseñas.',
      keywords: ['desbloquear pdf', 'quitar contraseña pdf', 'quitar restricciones', 'pdf protegido', 'descifrar pdf'] },
    en: { slug: 'unlock-pdf', name: 'Unlock PDF', title: 'Remove a password or restrictions from a PDF',
      description: 'Remove a PDF password if you know it, or its copy and print restrictions. It works in your browser and nothing is sent. It does not guess passwords.',
      keywords: ['unlock pdf', 'remove pdf password', 'remove restrictions', 'protected pdf', 'decrypt pdf'] },
  },
  {
    id: 'sign', category: 'text', icon: 'Megaphone',
    es: { slug: 'cartel', name: 'Cartel de texto gigante', title: 'Cartel de texto gigante a pantalla completa',
      description: 'Convierte cualquier texto en un cartel gigante a pantalla completa, ideal para avisos, aulas y eventos. Elige colores y tamaño. Gratis y sin registro.',
      keywords: ['cartel', 'letrero', 'pantalla completa', 'banner', 'mensaje', 'grande'] },
    en: { slug: 'giant-text-sign', name: 'Giant text sign', title: 'Giant full-screen text sign',
      description: 'Turn any text into a giant full-screen sign, great for notices, classrooms and events. Pick colors and size. Free, with no sign-up and no uploads.',
      keywords: ['sign', 'banner', 'full screen', 'message', 'big text', 'led'] },
  },
  {
    id: 'counter', category: 'text', icon: 'ScanText', accepts: ['text'],
    es: { slug: 'contador-palabras', name: 'Contador de palabras', title: 'Contador de palabras y caracteres online',
      description: 'Cuenta palabras, caracteres, oraciones y párrafos al instante, con tiempo de lectura y las palabras más repetidas. Gratis y sin registro.',
      keywords: ['contar', 'palabras', 'caracteres', 'letras', 'lectura'] },
    en: { slug: 'word-counter', name: 'Word counter', title: 'Online word and character counter',
      description: 'Count words, characters, sentences and paragraphs instantly, with reading time and your most repeated words. Free, with no sign-up and no uploads.',
      keywords: ['count', 'words', 'characters', 'letters', 'reading time'] },
  },
  {
    id: 'convert', category: 'text', icon: 'CaseSensitive', accepts: ['text'],
    es: { slug: 'convertir-texto', name: 'Convertir y limpiar texto', title: 'Convertir mayúsculas, minúsculas, camelCase y limpiar texto',
      description: 'Cambia mayúsculas y minúsculas, quita espacios, saltos de línea y duplicados, y limpia texto pegado de Word o web. Gratis y sin registro.',
      keywords: ['mayúsculas', 'minúsculas', 'camelcase', 'snake_case', 'tildes', 'espacios', 'limpiar'] },
    en: { slug: 'text-case-converter', name: 'Convert and clean text', title: 'Convert to uppercase, lowercase, Title Case, camelCase and clean text',
      description: 'Turn text into UPPERCASE, lowercase, Title Case, camelCase or snake_case, and remove double spaces or accents.',
      keywords: ['uppercase', 'lowercase', 'title case', 'camelcase', 'snake_case', 'accents', 'clean'] },
  },
  {
    id: 'diff', category: 'text', icon: 'GitCompareArrows', accepts: ['text'],
    es: { slug: 'comparar-textos', name: 'Comparar textos', title: 'Comparar dos textos y ver las diferencias (diff)',
      description: 'Compara dos textos y mira al instante qué se agregó, qué se quitó y qué cambió, línea por línea y palabra por palabra. Gratis y sin registro.',
      keywords: ['diff', 'diferencias', 'comparar', 'versiones', 'cambios'] },
    en: { slug: 'text-compare', name: 'Compare texts', title: 'Compare two texts and see the differences (diff)',
      description: 'Compare two texts and see at once what was added, removed or changed, line by line and word by word. Free, no sign-up and nothing is uploaded.',
      keywords: ['diff', 'differences', 'compare', 'versions', 'changes'] },
  },
  {
    id: 'json', category: 'dev', icon: 'Braces', accepts: ['text'],
    es: { slug: 'json', name: 'Formatear JSON', title: 'Formatear y validar JSON online',
      description: 'Formatea, valida y minimiza JSON con indentación a tu gusto, y ordena las claves. Muestra dónde está el error. Gratis, sin registro y en tu navegador.',
      keywords: ['json', 'formatear', 'validar', 'minificar', 'pretty'] },
    en: { slug: 'json-formatter', name: 'JSON formatter', title: 'Online JSON formatter and validator',
      description: 'Format, validate and minify JSON with the indentation you like, and sort keys. Shows exactly where the error is. Free, no sign-up, in your browser.',
      keywords: ['json', 'format', 'validate', 'minify', 'pretty', 'beautify'] },
  },
  {
    id: 'base64', category: 'dev', icon: 'Binary', accepts: ['text'],
    es: { slug: 'base64', name: 'Base64', title: 'Codificar y decodificar Base64 online',
      description: 'Codifica y decodifica texto en Base64 al instante, con soporte de UTF-8, emojis y variante segura para URL. Gratis, sin registro y sin subir nada.',
      keywords: ['base64', 'codificar', 'decodificar', 'encode', 'decode'] },
    en: { slug: 'base64', name: 'Base64', title: 'Base64 encode and decode online',
      description: 'Encode and decode text to Base64 instantly, with UTF-8, emoji and URL-safe variant support. Free, no sign-up and nothing leaves your browser.',
      keywords: ['base64', 'encode', 'decode', 'utf-8'] },
  },
  {
    id: 'url', category: 'dev', icon: 'Link', accepts: ['text'],
    es: { slug: 'url', name: 'Codificar URL', title: 'Codificar y decodificar URL (percent-encoding)',
      description: 'Codifica y decodifica URLs y parámetros con porcentaje (%20) y descompón una dirección en sus partes. Gratis, sin registro y en tu navegador.',
      keywords: ['url', 'encode', 'decode', 'percent', 'parámetros', 'query'] },
    en: { slug: 'url-encoder', name: 'URL encoder', title: 'URL encode and decode (percent-encoding)',
      description: 'Encode and decode URLs and query parameters with percent-encoding (%20) and split an address into its parts. Free, no sign-up, in your browser.',
      keywords: ['url', 'encode', 'decode', 'percent', 'parameters', 'query string'] },
  },
  {
    id: 'hash', category: 'dev', icon: 'Fingerprint', accepts: ['image', 'pdf', 'doc', 'sheet', 'slides', 'text', 'zip', 'other'],
    es: { slug: 'hash', name: 'Generador de hash', title: 'Generador de hash MD5, SHA-1, SHA-256 y SHA-512',
      description: 'Calcula SHA-1, SHA-256, SHA-384 y SHA-512 de un texto o de un archivo y compáralo con otro hash. Gratis, sin registro y sin subir tu archivo.',
      keywords: ['hash', 'md5', 'sha1', 'sha256', 'sha512', 'checksum', 'archivo'] },
    en: { slug: 'hash-generator', name: 'Hash generator', title: 'MD5, SHA-1, SHA-256 and SHA-512 hash generator',
      description: 'Compute SHA-1, SHA-256, SHA-384 and SHA-512 of a text or a file and compare it with another hash. Free, no sign-up and your file never leaves.',
      keywords: ['hash', 'md5', 'sha1', 'sha256', 'sha512', 'checksum', 'file'] },
  },
  {
    id: 'uuid', category: 'dev', icon: 'Fingerprint',
    es: { slug: 'generador-uuid', name: 'Generador de UUID', title: 'Generador de UUID v4 y v7 online',
      description: 'Genera UUID v4 (aleatorios) o v7 (ordenados por fecha), uno o hasta 100 a la vez, y cópialos con un clic. Gratis y en tu navegador.',
      keywords: ['uuid', 'guid', 'generar uuid', 'uuid v4', 'uuid v7', 'identificador único'] },
    en: { slug: 'uuid-generator', name: 'UUID generator', title: 'UUID v4 and v7 generator online',
      description: 'Generate UUID v4 (random) or v7 (time-ordered), one or up to 100 at once, and copy them in one click. Free and right in your browser.',
      keywords: ['uuid', 'guid', 'generate uuid', 'uuid v4', 'uuid v7', 'unique id'] },
  },
  {
    id: 'password', category: 'dev', icon: 'KeyRound',
    es: { slug: 'generador-contrasenas', name: 'Generador de contraseñas', title: 'Generador de contraseñas seguras',
      description: 'Crea contraseñas aleatorias y seguras con la longitud y los caracteres que elijas, y mira su fuerza. Se generan en tu navegador y no se guardan.',
      keywords: ['contraseña', 'generador de contraseñas', 'password', 'clave segura', 'contraseña aleatoria'] },
    en: { slug: 'password-generator', name: 'Password generator', title: 'Secure password generator',
      description: 'Create random, secure passwords with the length and characters you choose, and see how strong they are. Made in your browser and never stored.',
      keywords: ['password', 'password generator', 'secure password', 'random password', 'strong password'] },
  },
  {
    id: 'jwt', category: 'dev', icon: 'BadgeCheck',
    es: { slug: 'decodificar-jwt', name: 'Decodificar JWT', title: 'Decodificar JWT online (header y payload)',
      description: 'Pega un token JWT y lee su encabezado, su contenido y sus fechas de emisión y vencimiento. Solo decodifica, sin enviar nada. Gratis y en tu navegador.',
      keywords: ['jwt', 'decodificar jwt', 'json web token', 'token', 'payload', 'bearer'] },
    en: { slug: 'jwt-decoder', name: 'JWT decoder', title: 'Decode JWT online (header and payload)',
      description: 'Paste a JWT and read its header, its payload and its issue and expiry dates. It only decodes, and nothing is sent anywhere. Free, in your browser.',
      keywords: ['jwt', 'jwt decoder', 'json web token', 'token', 'payload', 'bearer'] },
  },
  {
    id: 'csv-json', category: 'dev', icon: 'Table2',
    es: { slug: 'csv-a-json', name: 'CSV a JSON y JSON a CSV', title: 'Convertir CSV a JSON y JSON a CSV',
      description: 'Convierte CSV a JSON y JSON a CSV con el separador que uses (coma, punto y coma, tab), con comillas y saltos de línea. Gratis y en tu navegador.',
      keywords: ['csv a json', 'json a csv', 'convertir csv', 'csv', 'excel a json', 'separador'] },
    en: { slug: 'csv-to-json', name: 'CSV to JSON and JSON to CSV', title: 'Convert CSV to JSON and JSON to CSV',
      description: 'Convert CSV to JSON and JSON to CSV with the delimiter you use (comma, semicolon, tab), handling quotes and line breaks. Free, right in your browser.',
      keywords: ['csv to json', 'json to csv', 'convert csv', 'csv', 'excel to json', 'delimiter'] },
  },
  {
    id: 'flows', category: 'flow', icon: 'Workflow', accepts: ['image', 'pdf'],
    es: { slug: 'flujos', name: 'Flujos', title: 'Flujos: encadena herramientas de imágenes y PDF y guárdalos',
      description: 'Arma una receta con varios pasos (convertir, achicar, unir, extraer páginas, ZIP), guárdala y úsala cuando quieras. Todo en tu navegador.',
      keywords: ['flujo', 'automatizar', 'lote', 'receta', 'pasos', 'encadenar', 'workflow', 'imágenes', 'pdf'] },
    en: { slug: 'flows', name: 'Flows', title: 'Flows: chain image and PDF tools together and save them',
      description: 'Build a recipe with several steps (convert, shrink, merge, extract pages, ZIP), save it and run it whenever you want. All in your browser.',
      keywords: ['flow', 'automate', 'batch', 'recipe', 'steps', 'chain', 'workflow', 'images', 'pdf'] },
  },
];

export const toolById = (id: string) => {
  const t = tools.find((x) => x.id === id);
  if (!t) throw new Error(`Herramienta desconocida: ${id}`);
  return t;
};
export const toolUrl = (t: Tool, lang: Lang) => `${prefix(lang)}/${t[lang].slug}`;
