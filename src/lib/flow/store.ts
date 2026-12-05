// CRUD de flujos en el navegador (IndexedDB): crear, leer, editar, duplicar, borrar, exportar e importar.
// Nada sale del equipo. La "copia de seguridad" en un archivo JSON es la forma de moverlos a otro navegador.
import { idbAll, idbGet, idbPut, idbDelete } from '../idb';
import { opById } from './ops';
import type { FlowDef, Step } from './engine';

export const listFlows = async () => (await idbAll<FlowDef>('flows')).sort((a, b) => b.updated - a.updated);
export const getFlow = (id: string) => idbGet<FlowDef>('flows', id);
export async function saveFlow(f: Omit<FlowDef, 'updated' | 'v'> & Partial<FlowDef>): Promise<FlowDef> {
  const flow: FlowDef = { v: 1, ...f, updated: Date.now() } as FlowDef;
  await idbPut('flows', flow);
  return flow;
}
export const deleteFlow = (id: string) => idbDelete('flows', id);
export const duplicateFlow = async (f: FlowDef, name: string) => saveFlow({ ...f, id: crypto.randomUUID(), name, steps: f.steps.map((s) => ({ ...s, id: crypto.randomUUID().slice(0, 8) })) });

/** Valida lo que viene de un archivo (o del enlace): descarta lo que no sea un flujo con operaciones conocidas */
export function parseFlows(raw: unknown): FlowDef[] {
  const list = Array.isArray(raw) ? raw : [raw];
  const out: FlowDef[] = [];
  for (const f of list as Partial<FlowDef>[]) {
    if (!f || typeof f.name !== 'string' || !Array.isArray(f.steps)) continue;
    const steps: Step[] = f.steps.filter((s) => s && typeof s.op === 'string' && opById(s.op)).map((s) => ({ id: String(s.id ?? crypto.randomUUID().slice(0, 8)), op: s.op, params: typeof s.params === 'object' && s.params ? s.params : {} }));
    if (steps.length) out.push({ id: crypto.randomUUID(), name: f.name.slice(0, 80), steps, updated: Date.now(), v: 1 });
  }
  return out;
}
