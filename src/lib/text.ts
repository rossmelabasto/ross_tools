// Funciones puras de texto (sin DOM): las usan las páginas y se pueden probar en Node.

/** Separa en palabras de verdad con Intl.Segmenter: entiende tildes, ñ, apóstrofos, chino, etc. */
export function words(text: string, locale = 'es'): string[] {
  const seg = new Intl.Segmenter(locale, { granularity: 'word' });
  return [...seg.segment(text)].filter((s) => s.isWordLike).map((s) => s.segment);
}

export function stats(text: string) {
  const w = words(text);
  const sentences = [...new Intl.Segmenter('es', { granularity: 'sentence' }).segment(text)]
    .filter((s) => /[\p{L}\p{N}]/u.test(s.segment)).length; // ignora "oraciones" de solo emojis o signos
  return {
    // [...text] cuenta "puntos de código": un emoji cuenta 1, no 2 como text.length
    chars: [...text].length,
    charsNoSpaces: [...text.replace(/\s/g, '')].length,
    words: w.length,
    sentences,
    paragraphs: text.split(/\n\s*\n/).filter((p) => p.trim()).length,
    lines: text ? text.split('\n').length : 0,
    readingMin: w.length / 200, // ~200 palabras/min leyendo
    speakingMin: w.length / 130, // ~130 palabras/min hablando
  };
}

export function topWords(text: string, n = 8, minLen = 4) {
  const freq = new Map<string, number>();
  for (const w of words(text)) {
    const k = w.toLowerCase();
    if ([...k].length >= minLen) freq.set(k, (freq.get(k) ?? 0) + 1);
  }
  return [...freq].sort((a, b) => b[1] - a[1]).slice(0, n);
}

/** Parte en "piezas" para los cambios de formato de código: "holaMundo feo-bonito" → [hola, mundo, feo, bonito] */
function pieces(text: string): string[] {
  return text
    .replace(/([\p{Ll}\d])(\p{Lu})/gu, '$1 $2') // camelCase → camel Case
    .replace(/(\p{Lu})(\p{Lu}\p{Ll})/gu, '$1 $2') // HTMLParser → HTML Parser
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

const cap = (w: string) => w.charAt(0).toLocaleUpperCase('es') + w.slice(1).toLocaleLowerCase('es');
// Palabras que no van en mayúscula en un título (salvo al inicio), según el idioma
const SMALL: Record<string, Set<string>> = {
  es: new Set(['a', 'al', 'de', 'del', 'el', 'en', 'la', 'las', 'los', 'o', 'u', 'y', 'e', 'con', 'por', 'para', 'un', 'una', 'que', 'se', 'su', 'sin']),
  en: new Set(['a', 'an', 'the', 'and', 'but', 'or', 'nor', 'for', 'so', 'yet', 'as', 'at', 'by', 'in', 'of', 'off', 'on', 'per', 'to', 'up', 'via', 'vs']),
};

export const cases = {
  upper: (t: string) => t.toLocaleUpperCase('es'),
  lower: (t: string) => t.toLocaleLowerCase('es'),
  sentence: (t: string) =>
    t.toLocaleLowerCase('es').replace(/(^\s*|[.!?¡¿]\s*)(\p{L})/gu, (_, p, l: string) => p + l.toLocaleUpperCase('es')),
  title: (t: string, lang = 'es') =>
    t.toLocaleLowerCase(lang).replace(/\p{L}+/gu, (w, i: number) => (i > 0 && SMALL[lang]?.has(w) ? w : cap(w))),
  camel: (t: string) => pieces(t).map((w, i) => (i ? cap(w) : w.toLocaleLowerCase('es'))).join(''),
  pascal: (t: string) => pieces(t).map(cap).join(''),
  snake: (t: string) => pieces(t).map((w) => w.toLocaleLowerCase('es')).join('_'),
  kebab: (t: string) => pieces(t).map((w) => w.toLocaleLowerCase('es')).join('-'),
  constant: (t: string) => pieces(t).map((w) => w.toLocaleUpperCase('es')).join('_'),
};

export const cleaners = {
  spaces: (t: string) => t.replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').trim(),
  emptyLines: (t: string) => t.split('\n').filter((l) => l.trim()).join('\n'),
  joinLines: (t: string) => t.replace(/\s*\n+\s*/g, ' ').trim(),
  // NFD separa "á" en "a" + tilde combinada; luego se borran las tildes. La ñ se conserva.
  accents: (t: string) => t.replace(/ñ/g, '\u0000').replace(/Ñ/g, '\u0001').normalize('NFD')
    .replace(/\p{Diacritic}/gu, '').replace(/\u0000/g, 'ñ').replace(/\u0001/g, 'Ñ').normalize('NFC'),
  sortLines: (t: string) => t.split('\n').sort((a, b) => a.localeCompare(b, 'es')).join('\n'),
  dedupeLines: (t: string) => [...new Set(t.split('\n'))].join('\n'),
};
