// "In the order of Tanach": a table of contents by sefer, perek and pasuk. An activity stands once in a sefer, with the pesukim there that speak of what is done in it.
import { T, mode } from '../../engine/lang.js';
import { numeral } from '../../data/words.js';
import { PARTS } from './seforim.js';
import { tanach, runs } from './find.js';
import { idOf } from '../shas/find.js';
import { liner, fill, other, plain, number, presser, OPEN } from '../shas/index.js';

const en = () => mode() === 'en', name = q => en() ? q.name : q.he, n = x => en() ? String(x) : numeral(x), opened = new Set();
// "1:9-20, 24; 2:11", or "120-134" for whole perakim, and in Hebrew letters the same.
function place(at) {
  const by = []; for (const [a, b] of runs(at)) { const t = a.mishnah === b.mishnah && a.perek === b.perek ? '' : `-${n(a.mishnah ? b.mishnah : b.perek)}`; if (!a.mishnah) by.push([0, n(a.perek) + t]); else if (by.at(-1)?.[0] === a.perek) by.at(-1)[1] += `, ${n(a.mishnah)}${t}`; else by.push([a.perek, `${n(a.perek)}:${n(a.mishnah)}${t}`]); }
  return by.map(q => q[1]).join('; ');
}

function page(w, el, data) {
  const all = tanach(w.pick.games(), w.pick.goralos), book = data?.book, again = to => () => w.open('tanach', to), button = presser(el), row = liner(w, el, place, again({ book })), under = fill(el, row);
  const end = (...b) => { const a = el('div', 'acts'); a.append(...b); return a; }, note = el('p', 'note', 'The place is where the pasuk speaks of what you do. An activity stands once in a sefer, at the first perek that speaks of it.');
  if (!book) {
    const out = [el('h2', '', 'In the order of Tanach'), other(w, el, 'shas'), el('p', '', 'Pick a sefer, and see what you can do in it.')];
    for (const s of PARTS) {
      const have = s.seforim.filter(m => all.books.has(m.id)), none = s.seforim.filter(m => !all.books.has(m.id)), list = el('div', 'picks shas'); out.push(plain(el, 'h3', '', name(s)));
      for (const m of have) { const b = button('big', '', again({ book: m.id })); b.dataset.book = m.id; b.append(plain(el, 'b', '', name(m)), plain(el, 'span', '', number(all.count.get(m.id)))); list.append(b); } out.push(list);
      if (none.length) { const q = el('p', 'note', 'Nothing here yet:'), l = document.createElement('bdi'); l.textContent = none.map(name).join(', '); q.append(' ', l); out.push(q); }
    }
    if (all.rest.length) { const d = el('details', 'fold'), s = el('summary'); s.append(el('b', '', 'Not in Tanach'), plain(el, 'small', '', number(all.rest.length))); d.append(s, el('p', 'note', 'These come from the Mishnah, the Gemara or the Midrash, or their place in Tanach is not marked yet.')); for (const r of all.rest) d.append(row({ row: r })); out.push(d); }
    const b = button('go', 'Back', () => w.pick.home()); b.dataset.esc = ''; return [...out, note, end(b)];
  }
  const m = PARTS.flatMap(s => s.seforim).find(q => q.id === book), perakim = all.books.get(book) || [], films = w.mishnah?.films(book) || new Map(), fold = all.count.get(book) > OPEN, out = [plain(el, 'h2', '', name(m)), note];
  for (const c of [...new Set([...perakim.map(p => p.perek), ...films.keys()])].sort((a, b) => a - b)) {
    const rows = perakim.find(q => q.perek === c)?.rows || [], d = el('details', 'fold perek'), s = el('summary'), key = `${book} ${c}`; d.dataset.perek = c; d.open = !fold || opened.has(key); d.ontoggle = () => opened[d.open ? 'add' : 'delete'](key);
    s.append(plain(el, 'b', '', en() ? `Perek ${c}` : `פרק ${numeral(c)}`), plain(el, 'small', '', rows.length ? number(new Set(rows.flatMap(r => r.list.map(o => idOf(o.row)))).size) : T('Only to read and watch'))); d.append(s);
    if (films.has(c)) { const f = el('div', 'reads'); f.append(el('span', '', 'Read it with a film:')); for (const k of films.get(c)) { const b = button('yes', '', () => w.mishnah.open(book, c, k)); b.textContent = k.split('-').map(n).join('-'); b.setAttribute('aria-label', en() ? `Pesukim ${c}:${k}` : `פסוקים ${numeral(c)}, ${b.textContent}`); f.append(b); } d.append(f); }
    for (const r of rows) { d.append(plain(el, 'h4', '', place(r.at))); under(d, r.list); }
    out.push(d);
  }
  const b = button('go', 'All seforim', again()); b.dataset.esc = ''; return [...out, end(b, button('', 'Main menu', () => w.pick.home()))];
}

export default { id: 'tanach', screens: { tanach: page }, systems: [{ id: 'tanach', home: { text: 'In the order of Tanach', what: 'Pick what to do by its place in Tanach', go: w => w.open('tanach') } }] };
