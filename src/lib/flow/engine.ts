// Motor de flujos: ejecuta los pasos uno tras otro; la salida de cada paso es la entrada del siguiente.
// Un flujo es una lista de pasos { op, params }. El formato guardado ya trae "id" por paso, para poder pasar
// más adelante de una lista a un grafo con ramas sin perder los flujos que la gente haya guardado.
import { detectKind, type Kind } from '../kinds';
import { opById, type Item, type Op, type Params } from './ops';

export interface Step { id: string; op: string; params: Params }
export interface FlowDef { id: string; name: string; steps: Step[]; updated: number; v: 1 }

export const defaultParams = (op: Op): Params => Object.fromEntries(op.params.map((p) => [p.key, p.default]));
export const newStep = (opId: string): Step => ({ id: crypto.randomUUID().slice(0, 8), op: opId, params: defaultParams(opById(opId)!) });
const accepts = (op: Op, kind: Kind) => op.accepts === 'any' || op.accepts.includes(kind);

/** Comprueba que los pasos encajan: el tipo que sale de uno debe aceptarlo el siguiente. Devuelve el índice del primer paso roto, o -1 */
export function firstBrokenStep(steps: Step[], inputKind?: Kind): number {
  let kind = inputKind;
  for (let i = 0; i < steps.length; i++) {
    const op = opById(steps[i].op);
    if (!op) return i;
    if (kind && !accepts(op, kind)) return i;
    kind = op.produces;
  }
  return -1;
}

export type Progress = (stepIndex: number, phase: 'start' | 'done', count: number) => void;

export async function runFlow(steps: Step[], files: File[], onProgress?: Progress): Promise<Item[]> {
  let items: Item[] = files.map((f) => ({ name: f.name, blob: f }));
  for (let i = 0; i < steps.length; i++) {
    const op = opById(steps[i].op);
    if (!op) throw new Error(`op:${steps[i].op}`);
    for (const it of items) {
      const kind = await detectKind(new File([it.blob], it.name, { type: it.blob.type }));
      if (!accepts(op, kind)) throw new Error(`kind:${it.name}`);
    }
    onProgress?.(i, 'start', items.length);
    const params = { ...defaultParams(op), ...steps[i].params };
    // Un archivo por vez en los pasos "each": pdf.js y los codificadores de imágenes gastan memoria
    if (op.mode === 'all') items = await op.run(items, params);
    else { const next: Item[] = []; for (const it of items) next.push(...(await op.run([it], params))); items = next; }
    onProgress?.(i, 'done', items.length);
  }
  return items;
}
