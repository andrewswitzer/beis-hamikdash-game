// The activities of the game in the order of Tanach. Where each one stands is read from the sources of its own steps, as in src/packs/shas/find.js. What the steps don't say is in also.js.
import { shas } from '../shas/find.js';
import { PARTS } from './seforim.js';
import { ALSO, NOT } from './also.js';

const BOOKS = new Set(PARTS.flatMap(s => s.seforim.map(m => m.id)));

// "https://www.sefaria.org/Leviticus.9.22-24" or "Psalms.48" as places: [{ book, perek, mishnah }], one for each pasuk. `mishnah` is the pasuk here, or 0 for a whole perek. A meforash on a pasuk is not the pasuk itself, and gives nothing.
export function places(address) {
  const q = /^([A-Za-z_]+)\.(\d+)(?:\.(\d+)(?:-(\d+))?)?$/.exec(decodeURIComponent((address || '').split('sefaria.org/').pop().split('?')[0])); if (!q || !BOOKS.has(q[1])) return [];
  const [, book, perek] = q, a = +(q[3] || 0), b = +(q[4] || a); return Array.from({ length: Math.max(1, b - a + 1) }, (_, i) => ({ book, perek: +perek, mishnah: a + i, daf: null, order: 0 }));
}

// Places in their order, as stretches with nothing between them: [[first, last]]. A stretch of pesukim stays in one perek, and whole perakim follow each other.
export function runs(at) {
  const out = []; for (const p of [...at].sort((a, b) => a.perek - b.perek || a.mishnah - b.mishnah)) { const l = out.at(-1)?.[1]; if (l && (p.mishnah ? l.mishnah && p.perek === l.perek && p.mishnah - l.mishnah <= 1 : !l.mishnah && p.perek - l.perek <= 1)) out.at(-1)[1] = p; else out.push([p, p]); }
  return out;
}

// An activity stands once in a sefer, at the first perek that speaks of it, with all of its places there. `NOT` takes out a pasuk that a step brings only by the way.
export const tanach = (games, goralos) => shas(games, goralos, { id: 'tanach', places, also: ALSO, not: NOT, runs, whole: true });
