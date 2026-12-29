// The activities of the game in the order of Shas. Where each one stands is read from the sources of its own steps, so a new mission is in it by itself. What the steps don't say is in also.js.
import * as catalog from '../../data/catalog.js';
import { SOURCES } from '../../data/sources.js';
import { read } from '../sources/refs.js';
import { activities } from '../overview/list.js';
import { SEDARIM } from './masechtos.js';
import { DAPIM } from './dapim.js';
import { ALSO } from './also.js';

const BOOKS = new Set(SEDARIM.flatMap(s => s.masechtos.map(m => m.id))), SEEDS = [1, 2, 3, 5]; // a korban is drawn anew each time, so a few of them are looked at
// On some amudim one perek ends and the next begins. These places are still in the earlier one: { place: its perek }.
const BEFORE = { 'Yoma.73b': 7, 'Pesachim.65b': 5, 'Menachot.87a': 8 };
const pairs = src => !src ? [] : typeof src === 'string' ? read(SOURCES[src]?.ref || '') : typeof src[0] === 'string' ? [src] : src;
const amud = d => { const q = /^(\d+)([ab])$/.exec(d); return q ? q[1] * 2 + (q[2] === 'b') : null; };

// "Mishnah_Yoma.3.1-2" or "https://www.sefaria.org/Yoma.38a.7-9" as places in Shas: [{ book, perek, mishnah, daf, talmud }]. A place in the Gemara goes after the nearest mishnah that begins on its amud or before it. That isn't always the last by number: in Menachos and Sanhedrin the perakim of the Gemara stand in another order.
export function places(address) {
  const q = /^(Mishnah_|Jerusalem_Talmud_|Pirkei_)?([A-Za-z_]+)\.(.+)$/.exec(decodeURIComponent((address || '').split('sefaria.org/').pop().split('?')[0])); if (!q || !BOOKS.has(q[2])) return [];
  const [, kind, book, at] = q, d = /^(\d+[ab])/.exec(at);
  if (d && !kind) {
    const want = amud(d[1]), all = DAPIM[book]; if (!all) return []; let perek = 1, mishnah = 0, near = -1;
    all.forEach((l, i) => { if (BEFORE[`${book}.${d[1]}`] === i) return; l.split(' ').forEach((x, k) => { const a = amud(x); if (a != null && a <= want && a >= near) [perek, mishnah, near] = [i + 1, k + 1, a]; }); });
    return [{ book, perek, mishnah, daf: d[1], order: want }];
  }
  const m = /^(\d+)\.(\d+)(?:-(\d+)(?!\.))?/.exec(at); if (!m || !kind) return []; const [a, b] = [+m[2], +(m[3] || m[2])], talmud = kind.startsWith('Jer');
  return Array.from({ length: Math.min(9, talmud ? 1 : Math.max(1, b - a + 1)) }, (_, i) => ({ book, perek: +m[1], mishnah: a + i, daf: null, talmud, order: talmud ? 1e4 : 0 }));
}

// Every address that a mission names, with the first step that names it: Map(address => { step, title, at, seed }). `also` is what is placed by hand.
function named(id, also, not = {}) {
  const out = new Map(), add = (a, o) => { if (not[id]?.some(q => a?.endsWith(q))) return; const was = out.get(a); if (!was || !was.step && o.step) out.set(a, o); };
  let steps = new Map(); for (const seed of SEEDS) { const d = catalog.make(id, seed); for (const [, a] of [...pairs(d.src), ...pairs(d.introSrc)]) add(a, {}); d.steps.forEach((s, at) => { if (!steps.has(s.id)) steps.set(s.id, { step: s.id, title: s.title, at, seed }); for (const [, a] of pairs(s.src || s.source)) add(a, { step: s.id, title: s.title, at, seed }); }); }
  for (const [a, step] of also[id] || []) add(a, steps.get(step) || {}); return out;
}

// Places in their order, as stretches with nothing between them: [[first, last]]. Mishnayos follow each other by number, and dapim by amud, also when a mishnah begins between them.
export function runs(list) {
  const out = [], kind = p => p.daf ? 'daf' : p.talmud ? 'talmud' : 'mishnah', n = p => p.daf ? p.order : p.mishnah;
  for (const k of ['mishnah', 'daf', 'talmud']) { let last = null; for (const p of list.filter(p => kind(p) === k).sort((a, b) => n(a) - n(b))) { if (last && n(p) - n(last[1]) <= 1) last[1] = p; else out.push(last = [p, p]); } }
  return out;
}

// What makes two lines the same activity when they are counted.
export const idOf = r => [r.name, r.role?.id, r.day?.id].join();

// How a book is divided: where an address stands, what is placed by hand, how places are joined into stretches, and whether an activity stands once in a whole book (at its first perek) or once in each perek. Tanach has its own, in src/packs/tanach/find.js.
const SHAS = { id: 'shas', places, also: ALSO, runs, whole: false };

// Gives { books: Map(id => [{ perek, rows: [{ runs, at, list: [{ row, at: [{ perek, mishnah, daf, talmud, steps: [{ row, step }] }] }] }] }]), count: Map(id => number), rest: [row] }. A row is one activity of the page "Every activity", with its role, day and buildings.
// It is worked out once, and again only when other games are offered.
const last = new Map(); export function shas(games, goralos, kind = SHAS) { const key = games.map(g => g.id).join(), was = last.get(kind.id); if (was?.key === key) return was.all; const all = gather(games, goralos, kind); last.set(kind.id, { key, all }); return all; }
function gather(games, goralos, { places, also, not, runs, whole }) {
  const books = new Map(), rest = [], many = new Map(), who = new Map(); /* row => 'book mission': what each sefer speaks of */
  for (const { role, rows } of activities(catalog, games, goralos)) for (const r of rows) {
    const row = { ...r, role }, first = [...r.in.values()][0]; if (first.walk || first.look) continue; /* no activity, only a place */ const found = new Map();
    for (const o of new Set([...r.in.values()].map(o => o.mission || o.game || (o.goral && 'goral')))) for (const [a, step] of [...r.in.values()].some(v => v.mission === o) ? named(o, also, not) : (also[o] || []).map(([a]) => [a, {}])) for (const p of places(a)) {
      (who.get(row) || who.set(row, new Set()).get(row)).add(`${p.book} ${o}`);
      const key = [p.book, p.perek, p.mishnah, p.order].join(); const all = found.get(key)?.all || found.set(key, { p, all: new Map() }).get(key).all; if (!all.get(o)?.step) all.set(o, { ...step, mission: o }); // the same activity can be another mission in another building
    }
    if (!found.size) { rest.push(row); continue; } many.set(row, found.size);
    for (const [key, { p, all }] of found) {
      const book = books.get(p.book) || books.set(p.book, new Map()).get(p.book), part = whole ? 0 : p.perek, perek = book.get(part) || book.set(part, []).get(part);
      let one = perek.find(o => o.rows.includes(row)); // an activity stands once in a perek, or in the whole book, with all its places there
      if (!one) { one = perek.find(o => idOf(o.rows[0]) === idOf(row) && !o.rows.some(q => [...q.in.keys()].some(b => row.in.has(b)))); one ? one.rows.push(row) : perek.push(one = { rows: [row], at: new Map() }); } // the same korban in the Mishkan is one line with it
      const at = one.at.get(key) || one.at.set(key, { ...p, steps: [] }).get(key); for (const step of [...all.values()].sort((a, b) => !a.step - !b.step)) at.steps.push({ row, step });
    }
  }
  const out = new Map(), count = new Map(), sort = (a, b) => a.perek - b.perek || a.mishnah - b.mishnah || a.order - b.order;
  if (whole) for (const [id, book] of books) { const by = new Map(); for (const o of book.get(0)) { const at = Math.min(...[...o.at.values()].map(p => p.perek)); (by.get(at) || by.set(at, []).get(at)).push(o); } books.set(id, by); }
  for (const [id, book] of books) {
    out.set(id, [...book].sort((a, b) => a[0] - b[0]).map(([perek, list]) => {
      const rows = new Map(); // what stands in the very same places is under one heading
      for (const o of list) {
        const at = [...o.at.values()].sort(sort), key = at.map(p => [p.perek, p.mishnah, p.order]).join(' '), here = r => whole ? [...r.in].filter(([, v]) => who.get(r).has(`${id} ${v.mission || v.game || 'goral'}`)) : [...r.in], /* in Tanach only the buildings that this sefer speaks of: Yechezkel leads to Bayis Shlishi */ row = { ...o.rows[0], in: new Map(o.rows.flatMap(here)) };
        (rows.get(key) || rows.set(key, { runs: runs(at), at, list: [] }).get(key)).list.push({ row, at, many: many.get(o.rows[0]) });
      }
      const all = [...rows.values()].sort((a, b) => sort(a.at[0], b.at[0]) || a.at.length - b.at.length || sort(a.at.at(-1), b.at.at(-1))); for (const r of all) r.list.sort((a, b) => a.many - b.many); // first what is about little else
      return { perek, rows: all };
    })); count.set(id, new Set(out.get(id).flatMap(p => p.rows.flatMap(r => r.list.map(o => idOf(o.row))))).size);
  }
  return { books: out, count, rest };
}
