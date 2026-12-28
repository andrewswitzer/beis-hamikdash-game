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

// Every place that a mission names, with the first step that names it: Map(address => { step, title, at, seed }).
function named(id) {
  const out = new Map(), add = (a, o) => { const was = out.get(a); if (!was || !was.step && o.step) out.set(a, o); };
  let steps = new Map(); for (const seed of SEEDS) { const d = catalog.make(id, seed); for (const [, a] of [...pairs(d.src), ...pairs(d.introSrc)]) add(a, {}); d.steps.forEach((s, at) => { if (!steps.has(s.id)) steps.set(s.id, { step: s.id, title: s.title, at, seed }); for (const [, a] of pairs(s.src || s.source)) add(a, { step: s.id, title: s.title, at, seed }); }); }
  for (const [a, step] of ALSO[id] || []) add(a, steps.get(step) || {}); return out;
}

// What makes two lines the same activity when they are counted.
export const idOf = r => [r.name, r.role?.id, r.day?.id].join();

// Gives { books: Map(id => [{ perek, rows: [{ mishnah, daf, talmud, list: [{ row, step }] }] }]), count: Map(id => number), rest: [row] }. A row is one activity of the page "Every activity", with its role, day and buildings.
// It is worked out once, and again only when other games are offered.
let last = null; export function shas(games, goralos) { const key = games.map(g => g.id).join(); return (last?.key === key ? last : last = { key, all: gather(games, goralos) }).all; }
function gather(games, goralos) {
  const books = new Map(), rest = [], many = new Map();
  for (const { role, rows } of activities(catalog, games, goralos)) for (const r of rows) {
    const row = { ...r, role }, first = [...r.in.values()][0]; if (first.walk || first.look) continue; /* no activity, only a place */ const found = new Map();
    for (const o of new Set([...r.in.values()].map(o => o.mission || o.game || (o.goral && 'goral')))) for (const [a, step] of [...r.in.values()].some(v => v.mission === o) ? named(o) : (ALSO[o] || []).map(([a]) => [a, {}])) for (const p of places(a)) {
      const key = [p.book, p.perek, p.mishnah, p.order].join(); if (!found.has(key) || !found.get(key).step.step && step.step) found.set(key, { p, step: { ...step, mission: o } });
    }
    if (!found.size) { rest.push(row); continue; } many.set(row, found.size);
    for (const { p, step } of found.values()) {
      const book = books.get(p.book) || books.set(p.book, new Map()).get(p.book), perek = book.get(p.perek) || book.set(p.perek, new Map()).get(p.perek), key = `${p.mishnah},${p.order}`, here = perek.get(key) || perek.set(key, { ...p, list: [] }).get(key); 
      const same = here.list.find(o => o.row.name === row.name && o.row.role === row.role && o.row.day === row.day && ![...row.in.keys()].some(b => o.row.in.has(b))); // the same korban in the Mishkan is one line with it
      if (same) { same.others = [...(same.others || []), { row, step }]; same.row = { ...same.row, in: new Map([...same.row.in, ...row.in]), all: [...(same.row.all || [same.row]), row] }; } else here.list.push({ row, step });
    }
  }
  const out = new Map(), count = new Map(), most = r => many.get(r.all?.[0] || r);
  for (const [id, book] of books) {
    out.set(id, [...book].sort((a, b) => a[0] - b[0]).map(([perek, q]) => ({ perek, rows: [...q.values()].sort((a, b) => a.mishnah - b.mishnah || a.order - b.order) }))); count.set(id, new Set(out.get(id).flatMap(p => p.rows.flatMap(r => r.list.map(o => idOf(o.row))))).size);
    for (const p of out.get(id)) for (const r of p.rows) r.list.sort((a, b) => most(a.row) - most(b.row)); // first what is about little else
  }
  return { books: out, count, rest };
}
