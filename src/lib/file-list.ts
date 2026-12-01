// Lista de archivos ordenable (subir, bajar, quitar) para "Unir PDF" e "Imágenes a PDF".
// Mantiene el array de archivos y vuelve a dibujar la lista en cada cambio.

export interface ListItem { file: File; detail?: string; thumb?: string }

export function fileList(box: HTMLElement, labels: { up: string; down: string; remove: string }, onChange: () => void) {
  let items: ListItem[] = [];
  const icon = (d: string) => `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICONS = { up: icon('<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>'), down: icon('<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>'), remove: icon('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>') };

  function render() {
    box.replaceChildren(...items.map((it, i) => {
      const li = document.createElement('li');
      li.className = 'card flex items-center gap-3 p-2';
      if (it.thumb) {
        const img = document.createElement('img');
        img.src = it.thumb; img.alt = ''; img.className = 'size-12 shrink-0 rounded border border-line bg-white object-contain';
        li.append(img);
      } else {
        const n = document.createElement('span');
        n.className = 'grid size-12 shrink-0 place-items-center rounded bg-bg-3 font-display font-bold text-accent-text';
        n.textContent = String(i + 1);
        li.append(n);
      }
      const text = document.createElement('div');
      text.className = 'min-w-0 flex-1';
      const name = document.createElement('p'); name.className = 'truncate text-sm font-medium'; name.textContent = it.file.name; // texto, nunca HTML
      const det = document.createElement('p'); det.className = 'text-xs text-muted'; det.textContent = it.detail ?? '';
      text.append(name, det);
      li.append(text);
      for (const [act, disabled] of [['up', i === 0], ['down', i === items.length - 1], ['remove', false]] as const) {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'btn px-2 py-1'; b.disabled = disabled;
        b.innerHTML = ICONS[act]; b.setAttribute('aria-label', `${labels[act]}: ${it.file.name}`); b.title = labels[act];
        b.addEventListener('click', () => {
          if (act === 'remove') items.splice(i, 1);
          else { const j = act === 'up' ? i - 1 : i + 1; [items[i], items[j]] = [items[j], items[i]]; }
          render(); onChange();
        });
        li.append(b);
      }
      return li;
    }));
  }
  return {
    get items() { return items; },
    add(more: ListItem[]) { items = [...items, ...more]; render(); onChange(); },
    update() { render(); },
    clear() { items = []; render(); onChange(); },
  };
}
