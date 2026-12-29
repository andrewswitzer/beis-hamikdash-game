// "In the order of Shas": a table of contents by masechta, perek and mishnah or daf. An activity stands wherever the Mishnah or the Gemara speaks of what is done in it.
import { T, mode } from '../../engine/lang.js';
import { numeral } from '../../data/words.js';
import { BUILDINGS } from '../../data/catalog.js';
import { SEDARIM } from './masechtos.js';
import { shas, runs, idOf } from './find.js';

export const FEW = 4, OPEN = 12; // how many activities of one place are shown at once, and how many of a masechta before its perakim are folded
export const plain = (el, tag, cls, text) => { const e = el(tag, cls); e.textContent = text; return e; }, name = q => mode() === 'en' ? q.name : q.he;
const en = () => mode() === 'en', side = d => d.endsWith('a') ? 'א' : 'ב', leaf = d => numeral(parseInt(d, 10)), perek = n => en() ? `Perek ${n}` : `פרק ${numeral(n)}`;
// Dapim from one to another: "Daf 31a-b" or "Daf 31b-32a", and in Hebrew letters the same.
const dapim = (a, b) => { const same = parseInt(a, 10) === parseInt(b, 10); if (en()) return a === b ? a : `${a}-${same ? b.slice(-1) : b}`; return a === b ? `${leaf(a)} ע״${side(a)}` : same ? `${leaf(a)} ע״${side(a)}-ע״${side(b)}` : `${leaf(a)} ע״${side(a)} - ${leaf(b)} ע״${side(b)}`; };
const numbers = (a, b) => { const n = en() ? String : numeral; return a === b ? n(a) : `${n(a)}-${n(b)}`; };
// "Mishnah 1-3, 5; Daf 31a-b", from places in their order.
function place(at) {
  const list = runs(at), of = (is, word, say) => { const q = list.filter(([p]) => is(p)); return q.length ? `${word} ${q.map(say).join(', ')}` : ''; }, m = ([a, b]) => numbers(a.mishnah, b.mishnah);
  return [of(p => !p.daf && !p.talmud, en() ? 'Mishnah' : 'משנה', m), of(p => p.daf, en() ? 'Daf' : 'דף', ([a, b]) => dapim(a.daf, b.daf)), of(p => p.talmud, en() ? 'Yerushalmi, halachah' : 'ירושלמי, הלכה', m)].filter(Boolean).join('; ');
}
export const number = n => T(n === 1 ? '1 activity' : `${n} activities`);
export const presser = el => (cls, text, go) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = go; return b; };
// The step of a place as it is in one building, where the same activity can be another mission.
const there = (p, b) => { const l = p.steps.filter(o => { const q = o.row.in.get(b); return q && (!q.mission || q.mission === o.step.mission); }); return l.find(o => o.step.step) || l[0]; };
// Gives what writes one activity. `place` says in words where it stands, and `back` opens the page again. src/packs/tanach/ uses it too.
export function liner(w, el, place, back) {
  const button = presser(el);
  // One activity: what it is, for whom, and a button for each building where it can be done. `at` are its places in this perek, each with the step that speaks of it.
  return ({ row: r, at = [] }) => {
    const steps = new Map(); for (const p of at) { const { step } = there(p, w.choice.building.id) || there(p, 'sheini') || p.steps[0]; if (step.title) (steps.get(step.step) || steps.set(step.step, { step, at: [] }).get(step.step)).at.push(p); } // in the building that he picked, when it can be done there
    const step = steps.size === 1 ? [...steps.values()][0].step : null, start = s => () => w.places.at(s.mission, s.step, undefined, s.seed);
    const box = el('div', 'one'), says = el('div'), who = [r.role?.name, r.day && r.day.id !== 'chol' ? r.day.name : '', r.day ? '' : 'Game'].filter(Boolean).map(T).join(' · '), go = el('div', 'go2');
    says.append(el('b', '', r.name), plain(el, 'small', '', who)); if (step?.title) says.append(plain(el, 'span', '', `${T('Here')}: ${T(step.title)}`)); else if (!steps.size && r.what) says.append(el('span', '', r.what));
    if (steps.size > 1) { const d = el('details', 'begins'), s = el('summary'); s.textContent = T(`Begin at one of ${steps.size} steps`); d.append(s); for (const o of steps.values()) { const b = button('from', '', start(o.step)); b.append(plain(el, 'i', '', place(o.at)), plain(el, 'span', '', T(o.step.title))); d.append(b); } says.append(d); }
    for (const [id, o] of r.in) { const b = BUILDINGS.find(q => q.id === id), q = button('yes', '', () => o.mission ? w.pick.mission(o.mission, o.building || id, back) : o.game ? w.pick.game(o.game) : w.pick.goral(o.lead)); q.textContent = `▶ ${T(b.name)}`; q.setAttribute('aria-label', `${T(r.name)}, ${T(b.name)}: ${T('Play it here')}`); go.append(q); }
    if (step?.at > 0) { const q = button('from', 'Begin at this step', start(step)); q.setAttribute('aria-label', `${T(r.name)}: ${T('Begin at this step')}`); go.append(q); }
    box.append(says, go); return box;
  };
}
// The activities of one place: the first few, and a button for the others.
export const fill = (el, row) => (d, list) => { d.append(...list.slice(0, FEW).map(row)); const more = list.slice(FEW); if (!more.length) return; const b = presser(el)('more', '', () => { b.replaceWith(...more.map(row)); }); b.textContent = T(`${more.length} more`); d.append(b); };
// The two tables of contents lead to each other.
export const other = (w, el, to) => { const d = el('div', 'other'); d.append(presser(el)('more', to === 'tanach' ? 'Or in the order of Tanach' : 'Or in the order of Shas', () => w.open(to))); return d; };
const opened = new Set(); // the perakim that the player opened stay open while he goes back and forth

function page(w, el, data) {
  const all = shas(w.pick.games(), w.pick.goralos), book = data?.book, again = to => () => w.open('shas', to), button = presser(el);
  const row = liner(w, el, place, again({ book })), under = fill(el, row);
  const end = (...b) => { const a = el('div', 'acts'); a.append(...b); return a; }, note = el('p', 'note', 'The place is where the Mishnah or the Gemara speaks of what you do. An activity can stand in more than one place.');
  if (!book) {
    const out = [el('h2', '', 'In the order of Shas'), other(w, el, 'tanach'), el('p', '', 'Pick a masechta, and see what you can do in it.')];
    for (const s of SEDARIM) {
      const have = s.masechtos.filter(m => all.books.has(m.id)), none = s.masechtos.filter(m => !all.books.has(m.id)); out.push(plain(el, 'h3', '', mode() === 'en' ? `Seder ${s.name}` : `סדר ${s.he}`)); const list = el('div', 'picks shas');
      for (const m of have) { const b = button('big', '', again({ book: m.id })); b.dataset.book = m.id; b.append(plain(el, 'b', '', name(m)), plain(el, 'span', '', number(all.count.get(m.id)))); list.append(b); } if (have.length) out.push(list);
      if (none.length) { const n = el('p', 'note', 'Nothing here yet:'), l = document.createElement('bdi'); l.textContent = none.map(name).join(', '); n.append(' ', l); out.push(n); }
    }
    if (all.rest.length) { const d = el('details', 'fold'), s = el('summary'); s.append(el('b', '', 'Not in Shas'), plain(el, 'small', '', number(all.rest.length))); d.append(s, el('p', 'note', 'These come from Tanach, the Midrash or the Rambam, or their place in Shas is not marked yet.')); for (const r of all.rest) d.append(row({ row: r })); out.push(d); }
    const b = button('go', 'Back', () => w.pick.home()); b.dataset.esc = ''; return [...out, note, end(b)];
  }
  const m = SEDARIM.flatMap(s => s.masechtos).find(q => q.id === book), perakim = all.books.get(book) || [], films = w.mishnah?.films(book) || new Map(), fold = all.count.get(book) > OPEN, out = [plain(el, 'h2', '', name(m)), note];
  const chapters = [...new Set([...perakim.map(p => p.perek), ...films.keys()])].sort((a, b) => a - b);
  for (const n of chapters) {
    const p = perakim.find(q => q.perek === n), d = el('details', 'fold perek'), s = el('summary'), key = `${book} ${n}`, rows = p?.rows || []; d.dataset.perek = n; d.open = !fold || opened.has(key); d.ontoggle = () => opened[d.open ? 'add' : 'delete'](key);
    s.append(plain(el, 'b', '', perek(n)), plain(el, 'small', '', rows.length ? number(new Set(rows.flatMap(r => r.list.map(o => idOf(o.row)))).size) : T('Only to read and watch'))); d.append(s);
    if (films.has(n)) { const f = el('div', 'reads'); f.append(el('span', '', 'Read it with a film:')); for (const k of films.get(n)) { const b = button('yes', '', () => w.mishnah.open(book, n, k)); b.textContent = mode() === 'en' ? k : numeral(k); b.setAttribute('aria-label', mode() === 'en' ? `Mishnah ${n}:${k}` : `משנה ${numeral(n)}, ${numeral(k)}`); f.append(b); } d.append(f); }
    for (const r of rows) {
      d.append(plain(el, 'h4', r.at[0].daf ? 'daf' : '', place(r.at))); under(d, r.list);
    }
    out.push(d);
  }
  const b = button('go', 'All masechtos', again()); b.dataset.esc = ''; return [...out, end(b, button('', 'Main menu', () => w.pick.home()))];
}

export default { id: 'shas', screens: { shas: page }, systems: [{ id: 'shas',
  home: { text: 'In the order of Shas', what: 'Pick what to do by its place in the Mishnah or Gemara', go: w => w.open('shas') },
  start() { const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('./shas.ad7e0a582d.css', import.meta.url).href; document.head.append(css); } }] };
