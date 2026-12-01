// Datos para scripts/build-og.mjs (imágenes para compartir). Se genera en el build: dist/og-data.json
import { tools, categories } from '../data/tools';
import { ui } from '../i18n';

export function GET() {
  const data = {
    general: { es: { title: ui.es.indexH1, lead: ui.es.indexLead }, en: { title: ui.en.indexH1, lead: ui.en.indexLead } },
    tools: tools.map((t) => ({
      id: t.id, icon: t.icon,
      es: { name: t.es.name, description: t.es.description, slug: t.es.slug, category: categories[t.category].es },
      en: { name: t.en.name, description: t.en.description, slug: `en/${t.en.slug}`, category: categories[t.category].en },
    })),
  };
  return new Response(JSON.stringify(data), { headers: { 'content-type': 'application/json' } });
}
