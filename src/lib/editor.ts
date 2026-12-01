// Lógica del editor de imágenes, sin DOM (se puede probar en Node).

export type Rotation = 0 | 90 | 180 | 270;
/** Recorte en fracciones (0–1) de la imagen ya girada: así no depende de la resolución. */
export interface Crop { x: number; y: number; w: number; h: number }
export interface Adjust { brightness: number; contrast: number; saturate: number; gray: boolean } // en %, 100 = sin cambio

export const FULL: Crop = { x: 0, y: 0, w: 1, h: 1 };
export const NO_ADJUST: Adjust = { brightness: 100, contrast: 100, saturate: 100, gray: false };

/** Tamaño de la imagen después de girarla (90° y 270° intercambian ancho y alto) */
export const orientedSize = (w: number, h: number, rot: Rotation) => (rot % 180 ? { w: h, h: w } : { w, h });

/**
 * Recorte centrado más grande posible con la proporción `ratio` (ancho/alto en píxeles reales)
 * para una imagen de ow×oh píxeles. Devuelve fracciones.
 */
export function centeredCrop(ratio: number | null, ow: number, oh: number): Crop {
  if (!ratio) return { ...FULL };
  const imgRatio = ow / oh;
  if (ratio > imgRatio) { const h = imgRatio / ratio; return { x: 0, y: (1 - h) / 2, w: 1, h }; }
  const w = ratio / imgRatio;
  return { x: (1 - w) / 2, y: 0, w, h: 1 };
}

/**
 * Mueve una esquina del recorte hasta (px, py) (fracciones), con proporción opcional.
 * corner: 'nw' | 'ne' | 'sw' | 'se'. La esquina opuesta queda fija.
 */
export function resizeCrop(c: Crop, corner: string, px: number, py: number, ratio: number | null, ow: number, oh: number, min = 0.03): Crop {
  const ax = corner.includes('w') ? c.x + c.w : c.x; // esquina fija (ancla)
  const ay = corner.includes('n') ? c.y + c.h : c.y;
  const clamp = (v: number) => Math.min(1, Math.max(0, v));
  let w = Math.max(min, Math.abs(clamp(px) - ax));
  let h = Math.max(min, Math.abs(clamp(py) - ay));
  if (ratio) {
    // En fracciones, la proporción real es (w·ow)/(h·oh) = ratio → h = w·ow/(ratio·oh)
    const hFromW = (w * ow) / (ratio * oh);
    if (hFromW <= h) h = hFromW; else w = (h * ratio * oh) / ow;
  }
  // Que no se salga del borde por el lado que crece
  const maxW = corner.includes('w') ? ax : 1 - ax;
  const maxH = corner.includes('n') ? ay : 1 - ay;
  if (w > maxW) { w = maxW; if (ratio) h = (w * ow) / (ratio * oh); }
  if (h > maxH) { h = maxH; if (ratio) w = (h * ratio * oh) / ow; }
  return { x: corner.includes('w') ? ax - w : ax, y: corner.includes('n') ? ay - h : ay, w, h };
}

export const moveCrop = (c: Crop, dx: number, dy: number): Crop => ({
  ...c,
  x: Math.min(1 - c.w, Math.max(0, c.x + dx)),
  y: Math.min(1 - c.h, Math.max(0, c.y + dy)),
});

/** El mismo filtro CSS que se ve en la vista previa, para mostrarlo idéntico */
export const cssFilter = (a: Adjust) =>
  `brightness(${a.brightness}%) contrast(${a.contrast}%) saturate(${a.saturate}%)${a.gray ? ' grayscale(1)' : ''}`;

/**
 * Aplica los ajustes a los píxeles con las fórmulas de la especificación de filtros CSS
 * (en el mismo orden que cssFilter), así lo exportado coincide con la vista previa en todos
 * los navegadores (Safari antiguo no soporta ctx.filter en canvas).
 */
export function applyAdjust(data: Uint8ClampedArray, a: Adjust) {
  if (a.brightness === 100 && a.contrast === 100 && a.saturate === 100 && !a.gray) return;
  const b = a.brightness / 100, k = a.contrast / 100;
  // grayscale(1) equivale a saturate(0) aplicado después
  const sats = a.gray ? [a.saturate / 100, 0] : [a.saturate / 100];
  const mats = sats.map((s) => [
    0.213 + 0.787 * s, 0.715 - 0.715 * s, 0.072 - 0.072 * s,
    0.213 - 0.213 * s, 0.715 + 0.285 * s, 0.072 - 0.072 * s,
    0.213 - 0.213 * s, 0.715 - 0.715 * s, 0.072 + 0.928 * s,
  ]);
  for (let i = 0; i < data.length; i += 4) {
    let r = data[i] * b, g = data[i + 1] * b, bl = data[i + 2] * b; // brillo: multiplica
    r = Math.min(255, Math.max(0, r)); g = Math.min(255, Math.max(0, g)); bl = Math.min(255, Math.max(0, bl));
    r = (r - 127.5) * k + 127.5; g = (g - 127.5) * k + 127.5; bl = (bl - 127.5) * k + 127.5; // contraste: aleja del gris medio
    r = Math.min(255, Math.max(0, r)); g = Math.min(255, Math.max(0, g)); bl = Math.min(255, Math.max(0, bl));
    for (const m of mats) { // saturación: matriz de color
      const nr = m[0] * r + m[1] * g + m[2] * bl, ng = m[3] * r + m[4] * g + m[5] * bl, nb = m[6] * r + m[7] * g + m[8] * bl;
      r = nr; g = ng; bl = nb;
    }
    data[i] = r; data[i + 1] = g; data[i + 2] = bl; // Uint8ClampedArray redondea y recorta a 0–255 sola
  }
}
