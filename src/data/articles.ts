// Guías escritas para responder búsquedas concretas («unir pdf sin subirlos», «quitar fondo sin subir la foto»…).
// Cada una explica el problema con honestidad (qué hace la herramienta y qué no) y enlaza a la herramienta.
// Se publican en /guias/<slug> (ES) y /en/guides/<slug> (EN). Los datos técnicos salen del comportamiento real
// de cada herramienta (ver guides.ts): si una herramienta cambia, revisa aquí lo que dice de ella.
import type { Lang } from '../i18n';

export interface Section { h: string; p?: string[]; ul?: string[]; ol?: string[] }
export interface ArticleText {
  slug: string;
  /** Título de la pestaña y del H1: claro y con la búsqueda que responde (máx. ~60 caracteres) */
  title: string;
  /** Meta descripción: 120-160 caracteres */
  description: string;
  intro: string;
  sections: Section[];
}
export interface Article {
  id: string;
  /** Herramientas que la guía recomienda (la primera es la principal) */
  tools: string[];
  /** Fecha de publicación (ISO) para los datos estructurados */
  date: string;
  es: ArticleText;
  en: ArticleText;
}

export const articles: Article[] = [
  {
    id: 'merge-pdf', tools: ['pdf-merge', 'pdf-organize'], date: '2027-01-02',
    es: {
      slug: 'unir-pdf-sin-subirlos',
      title: 'Cómo unir PDF sin subirlos a ningún servidor',
      description: 'Une varios PDF en uno solo directamente en tu navegador: los archivos no salen de tu equipo, sin registro, sin marcas de agua y sin límite fijo.',
      intro: 'Casi todas las webs que unen PDF te piden subir los archivos a su servidor. Para una receta da igual, pero si son contratos, facturas o documentos personales, conviene que nunca salgan de tu equipo. Se puede unir PDF en el propio navegador, y aquí va cómo.',
      sections: [
        { h: 'Pasos para unir PDF en tu navegador', ol: [
          'Abre la herramienta Unir PDF y suelta dos o más archivos a la vez (o elígelos con el botón).',
          'Arrastra cada archivo en la lista hasta dejarlos en el orden que quieres; quita los que sobren.',
          'Pulsa «Unir» y descarga un solo PDF con todas las páginas en ese orden.'] },
        { h: '¿Por qué importa que no se suban?', p: [
          'Un servidor ajeno recibe una copia de tu documento aunque prometa borrarla. Si el PDF tiene datos personales, bancarios o de trabajo, lo más simple es no entregarlo. Aquí el proceso corre con JavaScript en tu navegador, así que no hay servidor que reciba nada.',
          'Una consecuencia práctica: no hay límite fijo de archivos ni de páginas. Lo que manda es la memoria de tu equipo: con decenas de páginas con imágenes pesadas, un móvil antiguo puede ir lento.'] },
        { h: 'Si solo necesitas algunas páginas', p: [
          'No hace falta unir todo. Si quieres quedarte con ciertas páginas de cada archivo, primero usa Organizar PDF para extraerlas, borrarlas o girarlas, y luego únelas. También puedes encadenar los pasos en Flujos para repetirlo con otros archivos.'] },
        { h: 'Lo que conviene revisar antes de enviarlo', ul: [
          'Que el orden es el correcto: abre el resultado y mira las primeras y últimas páginas de cada parte.',
          'Que el peso no es excesivo: si pesa demasiado para enviarlo por correo, pasa el resultado por Comprimir PDF (ten en cuenta que el texto deja de ser seleccionable).',
          'Que no llevas metadatos o páginas de más: un PDF unido conserva todas las páginas que le diste.'] },
      ],
    },
    en: {
      slug: 'merge-pdf-without-uploading',
      title: 'How to merge PDFs without uploading them anywhere',
      description: 'Combine several PDFs into one right in your browser: files never leave your device, no sign-up, no watermarks and no fixed limit.',
      intro: 'Most sites that merge PDFs ask you to upload your files to their server. For a recipe that is fine, but for contracts, invoices or personal documents it is better if they never leave your device. You can merge PDFs in the browser itself, and here is how.',
      sections: [
        { h: 'Steps to merge PDFs in your browser', ol: [
          'Open the Merge PDF tool and drop two or more files at once (or pick them with the button).',
          'Drag each file in the list into the order you want; remove the ones you do not need.',
          'Press “Merge” and download one PDF with all the pages in that order.'] },
        { h: 'Why does it matter that they are not uploaded?', p: [
          'A third-party server receives a copy of your document even if it promises to delete it. If the PDF has personal, banking or work data, the simplest thing is not to hand it over. Here the process runs as JavaScript in your browser, so there is no server receiving anything.',
          'A practical consequence: there is no fixed limit on files or pages. What counts is your device memory: with dozens of pages full of heavy images, an old phone may be slow.'] },
        { h: 'If you only need some pages', p: [
          'You do not have to merge everything. To keep only certain pages of each file, first use Organize PDF to extract, delete or rotate them, then merge. You can also chain the steps in Flows to repeat it with other files.'] },
        { h: 'What to check before sending it', ul: [
          'That the order is right: open the result and look at the first and last pages of each part.',
          'That the size is reasonable: if it is too big to email, run the result through Compress PDF (note that text stops being selectable).',
          'That there are no extra pages: a merged PDF keeps every page you gave it.'] },
      ],
    },
  },
  {
    id: 'compress-pdf', tools: ['pdf-compress', 'pdf-organize'], date: '2027-01-02',
    es: {
      slug: 'comprimir-pdf-que-pierdes',
      title: 'Comprimir un PDF: cuánto baja y qué pierdes',
      description: 'Reduce el peso de un PDF en tu navegador. Te explicamos cuándo funciona (escaneos y fotos), cuándo no, y qué pierdes al comprimir.',
      intro: 'Los PDF que pesan demasiado para el correo suelen ser escaneos o documentos con fotos. Comprimirlos es fácil, pero casi nadie cuenta el precio. Esta guía dice qué esperar, para que no te lleves sorpresas.',
      sections: [
        { h: 'Cómo comprimir un PDF', ol: [
          'Elige el PDF que pesa demasiado.',
          'Escoge la calidad y la resolución: más compresión significa menos peso y algo menos de nitidez.',
          'Pulsa «Aplicar y descargar» y compara el peso antes y después.'] },
        { h: 'Qué hace realmente la herramienta', p: [
          'Cada página se vuelve a dibujar como una imagen JPG y se rearma el PDF. Es un método que reduce mucho los documentos hechos de fotos, pero tiene consecuencias que conviene conocer.'] },
        { h: 'Lo que pierdes', ul: [
          'El texto deja de ser seleccionable y buscable: al ser imagen, no puedes copiarlo ni buscarlo con Ctrl+F. Si necesitas texto, pasa el resultado por OCR.',
          'Los enlaces, formularios y marcadores desaparecen.',
          'Un PDF de solo texto puede pesar más después: una página de texto limpio ya es muy pequeña, y como imagen puede salir más grande.'] },
        { h: 'Cuándo sí vale la pena', ul: [
          'Escaneos de documentos, cartas y recibos.',
          'PDF hechos con fotos del móvil.',
          'Presentaciones con muchas imágenes que vas a enviar por correo o subir a un formulario con límite de peso.'] },
        { h: 'Consejo', p: ['Guarda siempre el original. La compresión no se puede deshacer: el resultado es otro archivo con la calidad ya reducida.'] },
      ],
    },
    en: {
      slug: 'compress-pdf-what-you-lose',
      title: 'Compress a PDF: how much it shrinks and what you lose',
      description: 'Shrink a PDF in your browser. We explain when it works (scans and photos), when it does not, and what you give up by compressing.',
      intro: 'PDFs that are too heavy to email are usually scans or documents with photos. Compressing them is easy, but almost nobody mentions the price. This guide says what to expect, so there are no surprises.',
      sections: [
        { h: 'How to compress a PDF', ol: [
          'Choose the PDF that is too heavy.',
          'Pick quality and resolution: more compression means a smaller file and slightly less sharpness.',
          'Press “Apply and download” and compare the size before and after.'] },
        { h: 'What the tool actually does', p: [
          'Every page is redrawn as a JPG image and the PDF is rebuilt. This method shrinks documents made of photos a lot, but it has consequences worth knowing.'] },
        { h: 'What you lose', ul: [
          'Text stops being selectable and searchable: as an image, you cannot copy it or find it with Ctrl+F. If you need text, run the result through OCR.',
          'Links, forms and bookmarks disappear.',
          'A text-only PDF can get larger: a page of clean text is already tiny, and as an image it can come out bigger.'] },
        { h: 'When it is worth it', ul: [
          'Scans of documents, letters and receipts.',
          'PDFs made from phone photos.',
          'Slide decks full of images that you will email or upload to a form with a size limit.'] },
        { h: 'Tip', p: ['Always keep the original. Compression cannot be undone: the result is a different file with the quality already reduced.'] },
      ],
    },
  },
  {
    id: 'sign-pdf', tools: ['pdf-sign', 'pdf-protect'], date: '2027-01-02',
    es: {
      slug: 'firmar-pdf-gratis',
      title: 'Cómo firmar un PDF gratis, sin registro y sin subirlo',
      description: 'Firma un PDF dibujando, escribiendo o subiendo tu firma, sin cuenta ni subir el archivo. Y qué validez tiene: es una firma en imagen, no certificada.',
      intro: 'Te mandan un contrato o un formulario en PDF y tienes que devolverlo firmado. No hace falta imprimir, firmar a mano y escanear. Se puede firmar en el navegador, sin crear cuenta y sin que el documento salga de tu equipo.',
      sections: [
        { h: 'Pasos para firmar un PDF', ol: [
          'Elige el PDF que quieres firmar.',
          'Crea tu firma: dibújala con el ratón o el dedo, escribe tu nombre con una letra manuscrita, o sube una imagen de tu firma.',
          'Pulsa «Añadir firma», arrástrala a su lugar, ajusta el tamaño y descarga el PDF firmado.'] },
        { h: 'Firmar en varias páginas y añadir la fecha', p: [
          'Puedes añadir la firma cuantas veces quieras, cada vez en la página que tengas a la vista. También se puede añadir texto, por ejemplo la fecha o tu nombre completo, en cualquier lugar del documento.'] },
        { h: '¿Tiene validez legal?', p: [
          'Es importante ser claros: esta herramienta pone tu firma como imagen sobre el PDF. Sirve para los trámites y contratos del día a día en los que basta una firma visible. No es una firma digital con certificado: no lleva un sello criptográfico que pruebe quién firmó ni que el documento no se modificó después.',
          'Si el trámite exige firma electrónica avanzada o certificada (por ejemplo, ciertos trámites con el Estado o notarías), necesitas un servicio de firma certificada. Ante la duda, pregunta a quien te pide el documento qué tipo de firma acepta.'] },
        { h: 'Desde el móvil', p: ['Funciona con el dedo: dibuja la firma en la pantalla y arrástrala sobre la página. En la app de Android, el PDF firmado se guarda con la hoja «Compartir» (Drive, Archivos, WhatsApp…).'] },
        { h: 'Después de firmar', p: ['Si el documento es sensible, puedes protegerlo con contraseña antes de enviarlo con Proteger PDF.'] },
      ],
    },
    en: {
      slug: 'sign-pdf-free',
      title: 'How to sign a PDF free, with no sign-up and no upload',
      description: 'Sign a PDF by drawing, typing or uploading your signature, with no account and no file upload. And what it is worth: an image signature, not certified.',
      intro: 'They send you a contract or a form as a PDF and you have to return it signed. No need to print, sign by hand and scan. You can sign in the browser, with no account and without the document leaving your device.',
      sections: [
        { h: 'Steps to sign a PDF', ol: [
          'Choose the PDF you want to sign.',
          'Create your signature: draw it with the mouse or your finger, type your name in a handwriting font, or upload an image of your signature.',
          'Press “Add signature”, drag it into place, resize it and download the signed PDF.'] },
        { h: 'Signing several pages and adding the date', p: [
          'You can add the signature as many times as you like, each time on the page you have in view. You can also add text, such as the date or your full name, anywhere in the document.'] },
        { h: 'Is it legally valid?', p: [
          'Let us be clear: this tool places your signature as an image on the PDF. That works for everyday paperwork and contracts where a visible signature is enough. It is not a certificate-based digital signature: it carries no cryptographic seal proving who signed or that the document was not changed afterwards.',
          'If the procedure requires an advanced or certified electronic signature (for example some government procedures or notary work), you need a certified signing service. When in doubt, ask whoever requests the document what kind of signature they accept.'] },
        { h: 'From your phone', p: ['It works with your finger: draw the signature on the screen and drag it over the page. In the Android app, the signed PDF is saved with the “Share” sheet (Drive, Files, WhatsApp…).'] },
        { h: 'After signing', p: ['If the document is sensitive, you can protect it with a password before sending it, using Protect PDF.'] },
      ],
    },
  },
  {
    id: 'word-to-pdf', tools: ['office', 'pdf-compress'], date: '2027-01-02',
    es: {
      slug: 'word-a-pdf-sin-subirlo',
      title: 'Convertir Word a PDF sin subir el documento',
      description: 'Convierte Word, Excel y PowerPoint a PDF directamente en tu navegador con LibreOffice: tu documento no sale de tu equipo. Qué esperar y sus límites.',
      intro: 'Convertir un Word a PDF suele implicar subirlo a una web o tener Office instalado. Hay una tercera vía: correr el motor de conversión dentro de tu navegador. Así el documento nunca sale de tu equipo.',
      sections: [
        { h: 'Pasos', ol: [
          'Elige tu documento de Word, Excel, PowerPoint, LibreOffice o RTF.',
          'Pulsa «Convertir a PDF». La primera vez se descarga el motor (unos 35 MB) y tarda unos 20 segundos.',
          'Se descarga el PDF. Las siguientes conversiones tardan menos de un segundo, porque el motor ya quedó en tu navegador.'] },
        { h: 'Cómo es posible', p: [
          'La herramienta usa LibreOffice compilado a WebAssembly, que corre dentro de una pestaña de Chrome, Edge o Firefox. Es el mismo motor de un LibreOffice de escritorio, pero sin instalar nada y sin enviar el archivo a ningún lado.'] },
        { h: 'Qué formatos acepta', p: ['DOC, DOCX, ODT, RTF, XLS, XLSX, ODS, PPT, PPTX y ODP.'] },
        { h: 'Lo que debes saber', ul: [
          'El resultado puede no ser idéntico al de Word: se respetan saltos de página, encabezados y tablas en la mayoría de documentos, pero los muy complejos (fuentes raras, efectos avanzados) pueden variar un poco. Revisa el PDF antes de enviarlo.',
          'En Safari no se puede aislar el motor, así que la página usa un servidor como respaldo y lo avisa antes de enviar nada. Si tu documento es sensible, usa Chrome, Edge o Firefox.',
          'En la app de Android esta herramienta no funciona; abre la web en el navegador del móvil.'] },
        { h: 'Si el PDF pesa mucho', p: ['Puedes pasarlo por Comprimir PDF, sabiendo que el texto deja de ser seleccionable.'] },
      ],
    },
    en: {
      slug: 'word-to-pdf-without-uploading',
      title: 'Convert Word to PDF without uploading the document',
      description: 'Convert Word, Excel and PowerPoint to PDF right in your browser with LibreOffice: your document never leaves your device. What to expect and its limits.',
      intro: 'Converting a Word file to PDF usually means uploading it to a website or having Office installed. There is a third way: running the conversion engine inside your browser. That way the document never leaves your device.',
      sections: [
        { h: 'Steps', ol: [
          'Choose your Word, Excel, PowerPoint, LibreOffice or RTF document.',
          'Press “Convert to PDF”. The first time it downloads the engine (about 35 MB) and takes about 20 seconds.',
          'The PDF downloads. Later conversions take under a second, because the engine is already in your browser.'] },
        { h: 'How is this possible', p: [
          'The tool uses LibreOffice compiled to WebAssembly, which runs inside a Chrome, Edge or Firefox tab. It is the same engine as desktop LibreOffice, but with nothing to install and without sending the file anywhere.'] },
        { h: 'Supported formats', p: ['DOC, DOCX, ODT, RTF, XLS, XLSX, ODS, PPT, PPTX and ODP.'] },
        { h: 'What you should know', ul: [
          'The result may not be identical to Word: page breaks, headers and tables are kept in most documents, but very complex ones (unusual fonts, advanced effects) can differ a little. Check the PDF before sending it.',
          'Safari cannot isolate the engine, so the page uses a server as a fallback and says so before sending anything. If your document is sensitive, use Chrome, Edge or Firefox.',
          'This tool does not work in the Android app; open the website in your phone browser.'] },
        { h: 'If the PDF is heavy', p: ['You can run it through Compress PDF, knowing that text stops being selectable.'] },
      ],
    },
  },
  {
    id: 'ocr', tools: ['ocr', 'pdf-text'], date: '2027-01-02',
    es: {
      slug: 'imagen-a-texto-ocr-gratis',
      title: 'Pasar una imagen o un PDF escaneado a texto (OCR gratis)',
      description: 'Extrae el texto de una foto o un PDF escaneado con OCR en tu navegador, en español e inglés. Gratis, sin subir nada y con PDF buscable opcional.',
      intro: 'Tienes una foto de un documento, una captura o un PDF escaneado y necesitas el texto para copiarlo o editarlo. Eso es OCR (reconocimiento óptico de caracteres). Puedes hacerlo en el navegador, sin subir la imagen a ningún servicio.',
      sections: [
        { h: 'Pasos', ol: [
          'Elige una imagen o un PDF escaneado.',
          'Escoge el idioma del texto: español, inglés o ambos.',
          'Pulsa «Reconocer texto», revisa el resultado y cópialo o descárgalo.'] },
        { h: 'Cómo sacar mejores resultados', ul: [
          'Usa una foto recta, nítida y bien iluminada: sin sombras ni reflejos.',
          'El texto impreso se reconoce muy bien; el escrito a mano y las letras muy decoradas, mucho peor.',
          'Si la foto tiene mucho fondo alrededor, recórtala antes con el editor de imágenes.',
          'Revisa siempre el resultado: un número mal leído en una factura puede costar caro.'] },
        { h: 'Crear un PDF en el que se pueda buscar', p: [
          'Si marcas la opción de crear también un PDF con texto seleccionable, obtienes un PDF que conserva la imagen original con el texto reconocido invisible encima. Así puedes buscar y copiar palabras con Ctrl+F, y el documento se ve igual que el escaneo.'] },
        { h: 'Idiomas y privacidad', p: [
          'Reconoce español e inglés, solos o juntos; son los dos idiomas incluidos para mantener la herramienta ligera. La primera vez se descargan los datos del idioma y luego quedan guardados en tu navegador. La imagen nunca se envía: el motor (Tesseract) corre en tu equipo.'] },
        { h: 'Si tu PDF ya tiene texto', p: ['Si el PDF no es un escaneo sino un documento con texto real, no necesitas OCR: usa PDF a texto, que extrae el texto directamente y es instantáneo.'] },
      ],
    },
    en: {
      slug: 'image-to-text-ocr-free',
      title: 'Turn an image or scanned PDF into text (free OCR)',
      description: 'Extract text from a photo or scanned PDF with OCR in your browser, in Spanish and English. Free, nothing uploaded, with an optional searchable PDF.',
      intro: 'You have a photo of a document, a screenshot or a scanned PDF and you need the text to copy or edit it. That is OCR (optical character recognition). You can do it in the browser, without uploading the image to any service.',
      sections: [
        { h: 'Steps', ol: [
          'Choose an image or a scanned PDF.',
          'Pick the text language: Spanish, English or both.',
          'Press “Recognize text”, check the result and copy or download it.'] },
        { h: 'How to get better results', ul: [
          'Use a straight, sharp, well-lit photo: no shadows or glare.',
          'Printed text is recognized very well; handwriting and very decorative fonts much worse.',
          'If the photo has a lot of background around it, crop it first with the image editor.',
          'Always review the result: a misread number on an invoice can be expensive.'] },
        { h: 'Making a searchable PDF', p: [
          'If you tick the option to also create a PDF with selectable text, you get a PDF that keeps the original image with the recognized text invisible on top. You can search and copy words with Ctrl+F, and the document looks just like the scan.'] },
        { h: 'Languages and privacy', p: [
          'It recognizes Spanish and English, alone or together; they are the two languages bundled to keep the tool light. The first time the language data is downloaded and then kept in your browser. The image is never sent: the engine (Tesseract) runs on your device.'] },
        { h: 'If your PDF already has text', p: ['If the PDF is not a scan but a document with real text, you do not need OCR: use PDF to text, which extracts the text directly and is instant.'] },
      ],
    },
  },
  {
    id: 'remove-background', tools: ['bg-remove', 'editor'], date: '2027-01-02',
    es: {
      slug: 'quitar-fondo-de-imagen-sin-subirla',
      title: 'Quitar el fondo de una imagen sin subir la foto',
      description: 'Quita el fondo de una foto con IA directamente en tu navegador: gratis, sin registro y sin subir la imagen. Para personas, productos y objetos.',
      intro: 'Quitar el fondo de una foto (para una foto de perfil, un producto o un sticker) suele pasar por webs que suben tu imagen a sus servidores y te limitan la calidad o te ponen marca de agua. Hoy el modelo de IA cabe en el navegador, y la foto no sale de tu equipo.',
      sections: [
        { h: 'Pasos', ol: [
          'Elige la imagen (JPG, PNG, WebP o HEIC, el formato de las fotos de iPhone).',
          'Indica si en la foto hay una persona o un objeto o producto, y pulsa «Quitar fondo».',
          'Elige fondo transparente, blanco o de un color, y descarga en PNG (o JPG si pusiste un fondo).'] },
        { h: '¿Persona u objeto?', p: [
          'El modo «persona» recorta mejor el pelo y los contornos de una persona. El modo «objeto o producto» sirve para cosas, productos y animales. Si el resultado no te convence, prueba el otro modo.'] },
        { h: 'Por qué a veces sale imperfecto', ul: [
          'Si el fondo se parece al sujeto (mismo color o textura), el modelo duda.',
          'Las fotos muy oscuras o movidas dan peores recortes.',
          'El pelo suelto y los objetos translúcidos son los casos más difíciles.',
          'Lo mejor: una foto con buen contraste entre el sujeto y el fondo.'] },
        { h: 'Privacidad y peso', p: [
          'La IA corre en tu navegador. La primera vez se descarga un modelo pequeño (de 5 a 13 MB) y queda guardado para las siguientes. La foto nunca se envía a ningún servidor, lo que importa si la imagen es de una persona.'] },
        { h: 'Después del recorte', p: ['Con el editor de imágenes puedes recortar, cambiar el tamaño o ajustar la imagen final, y con Convertir imágenes pasarla a WebP para que pese menos en tu web.'] },
      ],
    },
    en: {
      slug: 'remove-image-background-without-uploading',
      title: 'Remove an image background without uploading the photo',
      description: 'Remove a photo background with AI right in your browser: free, no sign-up and no upload. For people, products and objects.',
      intro: 'Removing the background of a photo (for a profile picture, a product or a sticker) usually goes through sites that upload your image to their servers and limit quality or add a watermark. Today the AI model fits in the browser, and the photo stays on your device.',
      sections: [
        { h: 'Steps', ol: [
          'Choose the image (JPG, PNG, WebP or HEIC, the iPhone photo format).',
          'Say whether the photo has a person or an object or product, and press “Remove background”.',
          'Pick a transparent, white or colored background, and download as PNG (or JPG if you set a background).'] },
        { h: 'Person or object?', p: [
          '“Person” mode cuts hair and a person’s outline better. “Object or product” mode works for things, products and animals. If the result does not convince you, try the other mode.'] },
        { h: 'Why it is sometimes imperfect', ul: [
          'When the background looks like the subject (same color or texture), the model hesitates.',
          'Very dark or blurry photos give worse cutouts.',
          'Loose hair and translucent objects are the hardest cases.',
          'Best: a photo with good contrast between the subject and the background.'] },
        { h: 'Privacy and size', p: [
          'The AI runs in your browser. The first time a small model (5 to 13 MB) is downloaded and kept for next time. The photo is never sent to any server, which matters if the image shows a person.'] },
        { h: 'After the cutout', p: ['With the image editor you can crop, resize or adjust the final image, and with Convert images you can turn it into WebP so it weighs less on your website.'] },
      ],
    },
  },
  {
    id: 'protect-pdf', tools: ['pdf-protect', 'pdf-unlock'], date: '2027-01-02',
    es: {
      slug: 'poner-contrasena-a-un-pdf',
      title: 'Cómo ponerle contraseña a un PDF (cifrado AES-256)',
      description: 'Protege un PDF con contraseña y cifrado AES-256 en tu navegador, sin subirlo. Puedes bloquear copiar, editar e imprimir. Y qué hacer si la olvidas.',
      intro: 'Vas a mandar un documento con datos sensibles por correo o WhatsApp y quieres que solo lo abra quien tenga la clave. Un PDF puede cifrarse con contraseña. Se hace en el navegador, y ni el archivo ni la contraseña salen de tu equipo.',
      sections: [
        { h: 'Pasos', ol: [
          'Elige el PDF que quieres proteger.',
          'Escribe la contraseña y, si quieres, activa bloquear copiar, editar e imprimir en alta calidad.',
          'Aplica y descarga el PDF cifrado. Al abrirlo, pedirá la contraseña.'] },
        { h: 'Qué cifrado usa', p: ['AES-256, el mismo nivel que usan los PDF protegidos modernos. La seguridad real depende de la contraseña: una clave corta o predecible se adivina; una larga y aleatoria, no. Puedes generar una con el Generador de contraseñas.'] },
        { h: 'Dos tipos de protección', ul: [
          'Contraseña para abrir: sin ella no se puede ver el documento.',
          'Restricciones (no copiar, no editar, no imprimir en alta calidad): son avisos que respetan los lectores de PDF, pero no son tan fuertes como el cifrado para abrir. Si el documento es realmente secreto, no confíes solo en ellas.'] },
        { h: 'Si olvidas la contraseña', p: [
          'No hay forma de recuperarla: esa es la gracia del cifrado. Guarda la clave en un gestor de contraseñas y conserva el original sin proteger en un lugar seguro.'] },
        { h: 'Quitar la protección después', p: ['Con Desbloquear PDF puedes quitar la contraseña si la conoces, o las restricciones de un PDF que se abre sin clave. No adivina contraseñas: úsalo solo con documentos tuyos o que tengas derecho a modificar.'] },
      ],
    },
    en: {
      slug: 'password-protect-a-pdf',
      title: 'How to password-protect a PDF (AES-256 encryption)',
      description: 'Protect a PDF with a password and AES-256 encryption in your browser, with no upload. Block copy, edit and print. And what to do if you forget it.',
      intro: 'You are about to send a document with sensitive data by email or chat and you want only the person with the password to open it. A PDF can be encrypted with a password. It happens in the browser, and neither the file nor the password leaves your device.',
      sections: [
        { h: 'Steps', ol: [
          'Choose the PDF you want to protect.',
          'Type the password and, optionally, turn on blocking copy, edit and high-quality print.',
          'Apply and download the encrypted PDF. When opened, it will ask for the password.'] },
        { h: 'Which encryption it uses', p: ['AES-256, the same level modern protected PDFs use. Real security depends on the password: a short or predictable one gets guessed; a long random one does not. You can generate one with the Password generator.'] },
        { h: 'Two kinds of protection', ul: [
          'Password to open: without it the document cannot be viewed.',
          'Restrictions (no copy, no edit, no high-quality print): these are flags PDF readers respect, but they are not as strong as the open password. If the document is truly secret, do not rely on them alone.'] },
        { h: 'If you forget the password', p: [
          'There is no way to recover it: that is the point of encryption. Keep the password in a password manager and keep the unprotected original somewhere safe.'] },
        { h: 'Removing protection later', p: ['With Unlock PDF you can remove the password if you know it, or the restrictions of a PDF that opens without one. It does not guess passwords: use it only on your own documents or ones you have the right to modify.'] },
      ],
    },
  },
  {
    id: 'check-uploads', tools: ['pdf-merge', 'images', 'ocr'], date: '2027-01-02',
    es: {
      slug: 'como-saber-si-una-web-sube-tus-archivos',
      title: 'Cómo saber si una web sube tus archivos a un servidor',
      description: 'Comprueba en 2 minutos si una herramienta online sube tus documentos o los procesa en tu navegador: pestaña Red de F12 y la prueba sin conexión.',
      intro: '«Tus archivos no salen de tu equipo» es fácil de escribir y difícil de creer. La buena noticia: puedes comprobarlo tú mismo en un par de minutos, con herramientas que ya trae tu navegador, sin ser programador.',
      sections: [
        { h: 'Prueba 1: la pestaña Red', ol: [
          'Abre la herramienta y pulsa F12 (o clic derecho → Inspeccionar). Ve a la pestaña «Red» (Network).',
          'Pulsa el icono de papelera para limpiar la lista y deja la pestaña abierta.',
          'Sube o suelta tu archivo y ejecuta la operación.',
          'Mira las peticiones nuevas. Una subida aparece como una petición POST o PUT, con un tamaño enviado parecido al de tu archivo (columna «Tamaño» o «Payload»). Si no aparece nada de ese tamaño, tu archivo no salió.'] },
        { h: 'Prueba 2: sin conexión', p: [
          'Carga la página, y cuando esté lista, desactiva el wifi o activa el modo avión. Ahora usa la herramienta. Si sigue funcionando y te da el resultado, el proceso ocurre en tu equipo; si falla con un error de red, necesitaba un servidor.',
          'Ojo con las herramientas que descargan un motor la primera vez (un modelo de IA, el reconocedor de texto, la conversión de Word): necesitan esa primera carga con conexión. Después sí funcionan sin ella.'] },
        { h: 'Lo que esto prueba y lo que no', ul: [
          'Prueba lo que ocurre ahora, con esa versión de la página: una web puede cambiar mañana.',
          'Una petición pequeña (métricas, una fuente) no es tu archivo. Fíjate en el tamaño y en el destino.',
          'Lo más sólido es que el código sea público y puedas leerlo: el de Ross Tools está en GitHub (rossmelabasto/ross_tools).'] },
        { h: 'Las excepciones honestas en Ross Tools', p: [
          'Casi todo corre en tu navegador. La excepción es Convertir Word/Excel/PowerPoint a PDF en Safari, que no puede aislar el motor y usa un servidor de respaldo; la página lo avisa antes de enviar nada. En Chrome, Edge y Firefox se convierte localmente.'] },
      ],
    },
    en: {
      slug: 'how-to-know-if-a-site-uploads-your-files',
      title: 'How to tell if a website uploads your files to a server',
      description: 'Check in 2 minutes whether an online tool uploads your documents or processes them in your browser: the F12 Network tab and the offline test.',
      intro: '“Your files never leave your device” is easy to write and hard to believe. The good news: you can check it yourself in a couple of minutes, with tools your browser already has, without being a programmer.',
      sections: [
        { h: 'Test 1: the Network tab', ol: [
          'Open the tool and press F12 (or right-click → Inspect). Go to the “Network” tab.',
          'Click the trash icon to clear the list and leave the tab open.',
          'Upload or drop your file and run the operation.',
          'Look at the new requests. An upload shows up as a POST or PUT request, with a sent size close to your file’s (the “Size” or “Payload” column). If nothing of that size appears, your file did not leave.'] },
        { h: 'Test 2: offline', p: [
          'Load the page, and when it is ready, turn off wifi or switch on airplane mode. Now use the tool. If it keeps working and gives you the result, the process happens on your device; if it fails with a network error, it needed a server.',
          'Mind the tools that download an engine the first time (an AI model, the text recognizer, the Word conversion): they need that first load online. Afterwards they do work offline.'] },
        { h: 'What this proves and what it does not', ul: [
          'It proves what happens now, with that version of the page: a site can change tomorrow.',
          'A small request (analytics, a font) is not your file. Look at the size and the destination.',
          'The strongest guarantee is that the code is public and you can read it: Ross Tools is on GitHub (rossmelabasto/ross_tools).'] },
        { h: 'The honest exceptions in Ross Tools', p: [
          'Almost everything runs in your browser. The exception is converting Word/Excel/PowerPoint to PDF in Safari, which cannot isolate the engine and uses a fallback server; the page says so before sending anything. In Chrome, Edge and Firefox it converts locally.'] },
      ],
    },
  },
];

export const articleUrl = (a: Article, lang: Lang) => (lang === 'es' ? `/guias/${a.es.slug}` : `/en/guides/${a.en.slug}`);
export const articlesFor = (toolId: string) => articles.filter((a) => a.tools.includes(toolId));
