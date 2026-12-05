// Preferencias del navegador: herramientas fijadas y recientes (localStorage, sin cuenta). Cada navegador guarda
// las suyas; Safari borra lo guardado tras 7 días sin visitar el sitio, por eso hay "copia de seguridad" en Flujos.
const read = (key: string): string[] => { try { const v = JSON.parse(localStorage.getItem(key) ?? '[]'); return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []; } catch { return []; } };
const write = (key: string, v: string[]) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* modo privado o lleno */ } };

export const getPins = () => read('pins');
export function togglePin(id: string): boolean {
  const pins = getPins(), i = pins.indexOf(id);
  if (i >= 0) pins.splice(i, 1); else pins.push(id);
  write('pins', pins);
  return i < 0;
}
export const getRecent = () => read('recent');
export function addRecent(id: string) { write('recent', [id, ...getRecent().filter((x) => x !== id)].slice(0, 6)); }
export const exportPrefs = () => ({ pins: getPins(), recent: getRecent() });
export function importPrefs(p: { pins?: unknown; recent?: unknown }) {
  if (Array.isArray(p.pins)) write('pins', p.pins.filter((x) => typeof x === 'string'));
  if (Array.isArray(p.recent)) write('recent', p.recent.filter((x) => typeof x === 'string').slice(0, 6));
}
