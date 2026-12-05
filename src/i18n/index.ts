// Idiomas del sitio. Español en la raíz (/), inglés bajo /en/.
export type Lang = 'es' | 'en';
export const langs: Lang[] = ['es', 'en'];
export const isLang = (x: unknown): x is Lang => x === 'es' || x === 'en';

/** Textos de la interfaz común (layout, índice, botones compartidos) */
export const ui = {
  es: {
    skip: 'Saltar al contenido',
    theme: 'Cambiar tema claro/oscuro',
    footer: 'Herramientas gratis y sin registro. Corren en tu navegador y tus archivos no salen de tu equipo (Word a PDF usa un servidor solo si tu navegador no puede hacerlo localmente, y lo avisa).',
    madeBy: 'Hecho por', openSource: 'código abierto',
    pin: 'Fijar en la portada', unpin: 'Fijada',
    home: 'Inicio', others: 'Otras herramientas', breadcrumbs: 'Migas de pan',
    indexTitle: 'tools.rossmel · Herramientas online gratis: QR, texto y desarrollo',
    indexDesc: 'Herramientas web gratis y sin registro: generador de QR con logo, cartel de texto gigante, contador de palabras, comparar textos, JSON, Base64, URL y hash.',
    indexH1: 'Herramientas gratis', indexLead: 'Rápidas, gratis y sin registro. Casi todas corren en tu navegador, sin subir tus archivos a ningún lado.',
    search: 'Buscar herramienta', searchPh: 'Buscar: qr, json, mayúsculas…', noResults: 'No hay herramientas con ese nombre (todavía).',
    notFound: 'Esta herramienta no existe (o todavía no).', seeAll: 'Ver todas',
    copy: 'Copiar', switchLang: 'English', switchLabel: 'Read this page in English',
    suggestCta: '¿Falta alguna herramienta?', suggestCtaText: 'Cuéntame cuál te serviría y la considero para las próximas.', suggestBtn: 'Sugerir una herramienta',
    suggestTitle: 'Sugerir una herramienta · tools.rossmel', suggestH1: 'Sugerir una herramienta',
    suggestDesc: '¿Qué herramienta gratis te gustaría tener en tools.rossmel.com? Cuéntamela.',
    suggestLead: 'Cuéntame qué herramienta te gustaría tener aquí y para qué la usarías. Leo todas las sugerencias.',
    suggestText: 'Tu idea', suggestPh: 'Ej.: un conversor de imágenes HEIC a JPG para fotos del iPhone',
    suggestEmail: 'Tu correo (opcional, solo si quieres que te avise)', suggestSend: 'Enviar sugerencia', suggestSending: 'Enviando…',
    suggestOk: '¡Gracias! Tu sugerencia llegó.', suggestAnother: 'Enviar otra',
    suggestPrivacy: 'Solo se guarda lo que escribes (y el correo, si lo pones). No se publica en ningún lado ni se comparte. Protegido con Cloudflare Turnstile.',
    suggestErrors: { invalid_text: 'Escribe entre 3 y 500 caracteres.', invalid_email: 'Ese correo no parece válido.', captcha: 'No se pudo verificar que eres una persona. Intenta de nuevo.', rate_limited: 'Enviaste varias sugerencias seguidas. Prueba en un rato.', default: 'No se pudo enviar. Intenta de nuevo en un momento.' },
  },
  en: {
    skip: 'Skip to content',
    theme: 'Toggle light/dark theme',
    footer: 'Free tools, no sign-up. They run in your browser and your files never leave your device (Word to PDF only uses a server if your browser cannot do it locally, and says so).',
    madeBy: 'Made by', openSource: 'open source',
    pin: 'Pin to home', unpin: 'Pinned',
    home: 'Home', others: 'More tools', breadcrumbs: 'Breadcrumbs',
    indexTitle: 'tools.rossmel · Free online tools: QR, text and developer',
    indexDesc: 'Free web tools, no sign-up: QR code generator with logo, giant text sign, word counter, text compare, JSON, Base64, URL and hash.',
    indexH1: 'Free tools', indexLead: 'Fast, free and no sign-up. Almost all of them run in your browser, without uploading your files anywhere.',
    search: 'Search tools', searchPh: 'Search: qr, json, uppercase…', noResults: 'No tools match that name (yet).',
    notFound: 'This tool does not exist (or not yet).', seeAll: 'See all',
    copy: 'Copy', switchLang: 'Español', switchLabel: 'Ver esta página en español',
    suggestCta: 'Missing a tool?', suggestCtaText: 'Tell me which one would help you and I will consider it for the next ones.', suggestBtn: 'Suggest a tool',
    suggestTitle: 'Suggest a tool · tools.rossmel', suggestH1: 'Suggest a tool',
    suggestDesc: 'Which free tool would you like to have on tools.rossmel.com? Tell me.',
    suggestLead: 'Tell me which tool you would like to have here and what you would use it for. I read every suggestion.',
    suggestText: 'Your idea', suggestPh: 'E.g. a HEIC to JPG converter for iPhone photos',
    suggestEmail: 'Your email (optional, only if you want a reply)', suggestSend: 'Send suggestion', suggestSending: 'Sending…',
    suggestOk: 'Thanks! Your suggestion was received.', suggestAnother: 'Send another',
    suggestPrivacy: 'Only what you write is stored (and your email, if you add it). It is never published or shared. Protected by Cloudflare Turnstile.',
    suggestErrors: { invalid_text: 'Write between 3 and 500 characters.', invalid_email: 'That email does not look valid.', captcha: 'Could not verify you are human. Please try again.', rate_limited: 'You sent several suggestions in a row. Try again later.', default: 'Could not send. Please try again in a moment.' },
  },
} as const;

export const prefix = (lang: Lang) => (lang === 'en' ? '/en' : '');
/** Ruta de la página de sugerencias en cada idioma */
export const suggestPath = { es: '/sugerir', en: '/en/suggest' } as const;
