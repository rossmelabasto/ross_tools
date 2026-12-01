// Idiomas del sitio. Español en la raíz (/), inglés bajo /en/.
export type Lang = 'es' | 'en';
export const langs: Lang[] = ['es', 'en'];
export const isLang = (x: unknown): x is Lang => x === 'es' || x === 'en';

/** Textos de la interfaz común (layout, índice, botones compartidos) */
export const ui = {
  es: {
    skip: 'Saltar al contenido',
    theme: 'Cambiar tema claro/oscuro',
    footer: 'Herramientas gratis que corren en tu navegador. Sin registro, tus datos no salen de tu equipo.',
    madeBy: 'Hecho por', openSource: 'código abierto',
    home: 'Inicio', others: 'Otras herramientas', breadcrumbs: 'Migas de pan',
    indexTitle: 'tools.rossmel · Herramientas online gratis: QR, texto y desarrollo',
    indexDesc: 'Herramientas web gratis y sin registro: generador de QR con logo, cartel de texto gigante, contador de palabras, comparar textos, JSON, Base64, URL y hash.',
    indexH1: 'Herramientas gratis', indexLead: 'Corren en tu navegador: rápidas, sin registro y sin subir tus datos a ningún lado.',
    search: 'Buscar herramienta', searchPh: 'Buscar: qr, json, mayúsculas…', noResults: 'No hay herramientas con ese nombre (todavía).',
    notFound: 'Esta herramienta no existe (o todavía no).', seeAll: 'Ver todas',
    copy: 'Copiar', switchLang: 'English', switchLabel: 'Read this page in English',
  },
  en: {
    skip: 'Skip to content',
    theme: 'Toggle light/dark theme',
    footer: 'Free tools that run in your browser. No sign-up, your data never leaves your device.',
    madeBy: 'Made by', openSource: 'open source',
    home: 'Home', others: 'More tools', breadcrumbs: 'Breadcrumbs',
    indexTitle: 'tools.rossmel · Free online tools: QR, text and developer',
    indexDesc: 'Free web tools, no sign-up: QR code generator with logo, giant text sign, word counter, text compare, JSON, Base64, URL and hash.',
    indexH1: 'Free tools', indexLead: 'They run in your browser: fast, no sign-up, and your data is never uploaded anywhere.',
    search: 'Search tools', searchPh: 'Search: qr, json, uppercase…', noResults: 'No tools match that name (yet).',
    notFound: 'This tool does not exist (or not yet).', seeAll: 'See all',
    copy: 'Copy', switchLang: 'Español', switchLabel: 'Ver esta página en español',
  },
} as const;

export const prefix = (lang: Lang) => (lang === 'en' ? '/en' : '');
