// Delegación de eventos: cualquier botón con data-copy="<id>" copia el value/texto de ese elemento.
const done = () => (document.documentElement.lang === 'en' ? 'Copied ✓' : 'Copiado ✓');
const fail = () => (document.documentElement.lang === 'en' ? 'Could not copy' : 'No se pudo copiar');
document.addEventListener('click', async (e) => {
  const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-copy]');
  if (!btn) return;
  const el = document.getElementById(btn.dataset.copy!);
  if (!el) return;
  const text = el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement ? el.value : el.textContent ?? '';
  const old = btn.textContent;
  try { await navigator.clipboard.writeText(text); btn.textContent = done(); }
  catch { btn.textContent = fail(); }
  setTimeout(() => (btn.textContent = old), 1500);
});
