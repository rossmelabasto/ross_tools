// Conversión de Word/Excel/PowerPoint a PDF 100 % en el navegador con ZetaOffice (LibreOffice compilado a WebAssembly).
// El archivo no sale del equipo; lo que se descarga es el motor (~35 MB, con caché del navegador) desde la CDN de ZetaOffice.
// Requiere SharedArrayBuffer => la página debe estar aislada (cabeceras COOP/COEP en public/_headers). Si no lo está
// (Safari, etc.), `canLocal()` da false y la herramienta usa el servidor como respaldo.
const ENGINE = 'https://cdn.zetaoffice.net/zetaoffice_latest/';

export const canLocal = () => typeof crossOriginIsolated !== 'undefined' && crossOriginIsolated && typeof Worker !== 'undefined';

type Hm = { start: (cb: () => void) => void; thrPort: MessagePort };
let ready: Promise<Hm> | null = null;
let pending: ((blob: Blob) => void) | null = null;

function boot(): Promise<Hm> {
  ready ??= (async () => {
    const url = '/zeta/zetaHelper.js'; // archivo estático de public/, no lo procesa el empaquetador
    const { ZetaHelperMain } = await import(/* @vite-ignore */ url);
    // El motor pide un <canvas> aunque trabajemos sin interfaz
    if (!document.getElementById('qtcanvas')) { const c = document.createElement('canvas'); c.id = 'qtcanvas'; c.style.display = 'none'; document.body.append(c); }
    const hm: Hm = new ZetaHelperMain('/zeta/office_thread.js', { threadJsType: 'module', wasmPkg: 'url:' + ENGINE });
    await new Promise<void>((resolve) => hm.start(() => {
      hm.thrPort.onmessage = (e: MessageEvent) => {
        if (e.data.cmd === 'converted') {
          const FS = (globalThis as any).FS;
          const data: Uint8Array = FS.readFile(e.data.to);
          try { FS.unlink(e.data.from); FS.unlink(e.data.to); } catch { /* ya borrados */ }
          pending?.(new Blob([data as BlobPart], { type: 'application/pdf' })); pending = null;
        } else if (e.data.cmd === 'start') resolve();
      };
    }));
    return hm;
  })();
  return ready;
}

/** Convierte un documento de oficina a PDF. La primera vez tarda ~20 s (carga del motor); después, menos de 1 s */
export async function convertLocal(file: File): Promise<Blob> {
  const hm = await boot();
  const FS = (globalThis as any).FS;
  // Ruta fija en el sistema de archivos virtual + extensión original, para que LibreOffice detecte el tipo
  const ext = file.name.includes('.') ? file.name.slice(file.name.lastIndexOf('.')) : '';
  const from = `/tmp/input${ext}`;
  FS.writeFile(from, new Uint8Array(await file.arrayBuffer()));
  return new Promise<Blob>((resolve) => { pending = resolve; hm.thrPort.postMessage({ cmd: 'convert', name: file.name, from, to: '/tmp/output' }); });
}
