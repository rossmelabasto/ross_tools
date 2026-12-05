// "Bandeja de entrada": la portada suelta un archivo, elige una herramienta y navega a ella. Al cambiar de página
// el File se perdería, así que se deja en IndexedDB y la página nueva lo recoge una sola vez (FileField.astro).
import { idbGet, idbPut, idbDelete } from './idb';

const FLAG = 'inbox'; // sessionStorage: solo la pestaña que dejó los archivos los recoge
export async function putInbox(files: File[]) {
  await idbPut('inbox', files, 'files');
  try { sessionStorage.setItem(FLAG, '1'); } catch { /* sin sessionStorage: no se pasa nada */ }
}
export async function takeInbox(): Promise<File[]> {
  try { if (sessionStorage.getItem(FLAG) !== '1') return []; sessionStorage.removeItem(FLAG); } catch { return []; }
  const files = (await idbGet<File[]>('inbox', 'files')) ?? [];
  await idbDelete('inbox', 'files');
  return files;
}
