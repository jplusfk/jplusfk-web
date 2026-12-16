// Pomocné funkce pro akce: načtení, řazení, české datum a rozdělení na připravované / proběhlé.
import { getCollection, type CollectionEntry } from 'astro:content';

export type Akce = CollectionEntry<'akce'>;

const TZ = 'Europe/Prague';

/** Datum akce jako text RRRR-MM-DD (pro porovnání s dneškem i v prohlížeči). */
export const klic = (d: Date) => d.toISOString().slice(0, 10);

/** Dnešní datum v Praze jako RRRR-MM-DD. */
export const dnes = () => new Date().toLocaleDateString('sv-SE', { timeZone: TZ });

/** „11. 12. 2026“ */
export const datumKratce = (d: Date) =>
  new Intl.DateTimeFormat('cs-CZ', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: TZ }).format(d);

/** „pátek 11. 12. 2026“ */
export const datumDlouze = (d: Date) =>
  `${new Intl.DateTimeFormat('cs-CZ', { weekday: 'long', timeZone: TZ }).format(d)} ${datumKratce(d)}`;

/** Všechny zveřejněné akce: připravované od nejbližší, proběhlé od nejnovější. */
export async function nactiAkce() {
  const vse = (await getCollection('akce', (a) => a.data.zverejnit)).sort(
    (a, b) => a.data.datum.getTime() - b.data.datum.getTime(),
  );
  const den = dnes();
  return {
    vse,
    pripravovane: vse.filter((a) => klic(a.data.datum) >= den),
    probehle: vse.filter((a) => klic(a.data.datum) < den).reverse(),
  };
}

/** Úvodní fotka akce: vybraná titulní, jinak první z galerie. */
export const titulni = (a: Akce) => a.data.titulni_foto ?? a.data.fotky[0];

/** ID videa z odkazu na YouTube (youtu.be/…, watch?v=…, shorts/…, embed/…). */
export function youtubeId(url?: string) {
  if (!url) return undefined;
  const m = url.match(/(?:youtu\.be\/|v=|shorts\/|embed\/|live\/)([\w-]{11})/);
  return m?.[1];
}
