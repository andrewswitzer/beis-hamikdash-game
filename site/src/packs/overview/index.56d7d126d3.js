// One page with every activity: what there is for each role and day, and in which building it works. A press on a mark begins it there.
import * as catalog from '../../data/catalog.js';
import { T } from '../../engine/lang.js';
import { translate } from '../../data/he.js';
import { activities } from './list.js';
import { index, search } from './search.js';

const SHORT = { rishon: 'Rishon', sheini: 'Sheini', shlishi: 'Shlishi' }; // four names have to fit beside each other on a phone
let shown = 'all', typed = ''; // the role that the player looks at, and what he searches for. Both stay while the page is open

function page(w, el) {
  const { BUILDINGS, DAYS } = catalog, places = BUILDINGS.filter(b => b.ready && !b.aside), sections = activities(catalog, w.pick.games(), w.pick.goralos), again = () => w.open('overview');
  const begin = (o, b, role, day) => o.mission ? w.pick.mission(o.mission, o.building || b.id, again, role?.id, day?.id) : o.game ? w.pick.game(o.game) : o.goral ? w.pick.goral(o.lead) : o.look ? w.explore.ask(b.id, again) : w.pick.walk(b.id);
  const table = el('table', 'every'), head = el('tr'), top = el('thead'); head.append(el('th', '', 'Activity')); for (const b of places) { const h = el('th', '', SHORT[b.id] || b.name); h.scope = 'col'; h.title = T(b.name); head.append(h); } top.append(head); table.append(top); const lines = [], parts = [];
  for (const { role, rows } of sections) {
    const body = el('tbody'), name = role ? role.name : 'Everybody'; body.dataset.role = role ? role.id : 'any'; const line = el('tr', 'role'), title = el('th', '', name); title.scope = 'rowgroup'; line.append(title); const sums = [];
    for (const b of places) { const n = rows.filter(r => r.in.has(b.id)).length, c = el('td', n ? '' : 'none'); c.textContent = n; line.append(c); sums.push(c); } body.append(line); parts.push({ body, sums });
    let last = '', head = null; for (const r of rows) {
      const under = [r.day?.name, r.group].filter(Boolean); if (under.join() !== last) { last = under.join(); head = null; if (last) { const g = el('tr', 'under'), c = el('th'); c.colSpan = places.length + 1; c.scope = 'colgroup'; c.textContent = under.map(T).join(' · '); g.append(c); body.append(g); head = g; } }
      const tr = el('tr'), n = el('th'); n.scope = 'row'; n.append(el('b', '', r.name), el('small', '', r.what)); tr.append(n);
      for (const b of places) { const o = r.in.get(b.id), c = el('td'); if (o) { const q = el('button', 'yes'); q.type = 'button'; q.textContent = '✓'; q.title = T('Play it here'); q.setAttribute('aria-label', `${T(r.name)}, ${T(b.name)}: ${T('Play it here')}`); q.onclick = () => begin(o, b, role, r.day); c.append(q); } else { const q = el('span', 'no'); q.textContent = '–'; q.setAttribute('role', 'img'); q.setAttribute('aria-label', T('Not here')); c.append(q); } tr.append(c); }
      body.append(tr); lines.push({ tr, body, head, r, says: [r.name, r.what, ...under, name, ...places.filter(b => r.in.has(b.id)).map(b => b.name)].filter(Boolean) });
    }
    table.append(body);
  }
  const pick = el('div', 'who'), look = el('input'), count = el('p', 'note'); count.setAttribute('role', 'status');
  look.type = 'search'; look.value = typed; look.placeholder = T('Search, such as menorah or goat'); look.setAttribute('aria-label', T('Search the activities')); look.autocomplete = 'off'; look.spellcheck = false; look.enterKeyHint = 'search';
  // What a line can be found by is worked out at the first letter. It is in both languages, so a word is found in either alphabet.
  const show = () => {
    const on = !!typed.trim(); if (on && !lines[0].find) for (const l of lines) l.find = index([...l.says, ...l.says.map(t => translate(t, 'he'))]);
    const got = on ? search(lines, typed) : { list: lines }, mine = l => shown === 'all' || l.body.dataset.role === shown, here = got.list.filter(mine), other = on && !here.length && got.list.length > 0, seen = new Set(other ? got.list : here); // nothing for this role: then what the others have
    for (const l of lines) { l.tr.hidden = !seen.has(l); if (l.head) l.head.hidden = true; } for (const l of seen) if (l.head) l.head.hidden = false;
    for (const { body, sums } of parts) { const own = [...seen].filter(l => l.body === body); body.hidden = !own.length; places.forEach((b, i) => { const n = own.filter(l => l.r.in.has(b.id)).length; sums[i].textContent = n; sums[i].className = n ? '' : 'none'; }); }
    for (const b of pick.children) b.setAttribute('aria-pressed', String(b.dataset.role === shown)); table.hidden = !seen.size; table.classList.toggle('found', on); count.hidden = !on;
    if (on) count.textContent = [!seen.size ? 'Nothing here fits that. Try another word.' : seen.size === 1 ? '1 activity' : `${seen.size} activities`, got.close && 'Nothing has all of these words. These come closest.', other && 'Nothing for this role, so here is what the others have.'].filter(Boolean).map(T).join('. ').replace(/\.\. /g, '. ');
  };
  look.oninput = () => { typed = look.value; show(); }; look.onkeydown = e => { if (e.key === 'Enter') return look.blur(); if (e.key !== 'Escape') return; e.stopPropagation(); if (typed) { e.preventDefault(); look.value = typed = ''; show(); } else look.blur(); };
  for (const [id, name] of [['all', 'All roles'], ...sections.filter(s => s.role).map(s => [s.role.id, s.role.name])]) { const b = el('button', '', name); b.type = 'button'; b.dataset.role = id; b.onclick = () => { shown = id; show(); }; pick.append(b); } show();
  if (matchMedia('(pointer:fine)').matches) setTimeout(() => { if (look.isConnected) look.focus({ preventScroll: true }); }); // ready to type, but on a phone the keyboard would cover the list
  const later = DAYS.filter(d => !d.ready).map(d => T(d.name)), acts = el('div', 'acts'), back = el('button', 'go', 'Back'); back.type = 'button'; back.dataset.esc = ''; back.onclick = () => w.pick.home(); acts.append(back);
  const soon = el('p', 'note', 'Days that are still to come:'); soon.append(` ${later.join(', ')}`);
  return [el('h2', '', 'Every activity'), el('p', '', 'A ✓ means that it works in that building. Press it to play it there.'), el('p', 'note', 'A line means that it isn’t in that building, or not yet.'), look, pick, count, table, ...(later.length ? [soon] : []), acts];
}

export default { id: 'overview', screens: { overview: page }, systems: [{ id: 'overview',
  home: { text: 'Every activity', what: 'What there is to do, and in which building', go(w) { shown = 'all'; typed = ''; w.open('overview'); } },
  start() { const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('./overview.dfa01d6ae6.css', import.meta.url).href; document.head.append(css); } }] };
