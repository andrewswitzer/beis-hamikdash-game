// One page with every activity: what there is for each role and day, and in which building it works. A press on a mark begins it there.
import * as catalog from '../../data/catalog.js';
import { T } from '../../engine/lang.js';
import { translate } from '../../data/he.js';
import { activities } from './list.js';
import { index, search } from './search.js';
import { gap, KINDS } from '../../data/gaps.js';

const SHORT = { rishon: 'Rishon', sheini: 'Sheini', shlishi: 'Shlishi' }; // four names have to fit beside each other on a phone
let shown = 'all', typed = ''; // the role that the player looks at, and what he searches for. Both stay while the page is open

const inside = b => T(b.id === 'mishkan' ? 'the Mishkan' : b.name), idsOf = r => [...r.in.values()].map(o => o.mission || (o.goral && 'goralos')).filter(Boolean), gapOf = (r, b) => gap(idsOf(r), b.id, [...r.in.values()].some(o => o.game));
// Why activity `r` isn't in building `b` (src/data/gaps.js), with something close to it to play, and a way to send a source.
function why(w, r, b, back) {
  const g = gapOf(r, b), near = g.like && catalog.MISSIONS.find(m => m.id === g.like), more = [];
  if (near) more.push({ text: `Play here: ${near.name}`, go: () => w.pick.mission(near.id, b.id, back) });
  if (g.as === 'open' || g.as === 'ask' || g.as === 'soon') more.push({ text: 'Send us a source', go: () => w.ui.feedback(() => why(w, r, b, back), `${T('A source for')} “${T(r.name)}” (${T(b.name)}): `) });
  w.ui.source({ head: b.name, title: r.name, sub: g.name || KINDS[g.as].name, text: g.why, src: g.src, more }, back);
}
// What a role can do on this day in another building and not here.
function gaps(w, el, { back = () => w.pick.home() } = {}) {
  const { building: b, role, day } = w.choice, again = () => w.open('gaps', { back }), rows = activities(catalog, [], w.pick.goralos).find(s => s.role === role).rows.filter(r => r.day === day && !r.in.has(b.id)), out = [el('h2', '', 'What isn’t here, and why')], sub = el('p', 'note'); sub.textContent = [b.name, role.name, day.name].map(T).join(' · '); out.push(sub);
  out.push(el('p', '', rows.length ? 'These are only in another building. Press one to read what we know about it.' : 'Everything that the game has for this role and day is here.'));
  for (const as of ['soon', 'ask', 'open', 'no', 'have']) { const list = rows.filter(r => gapOf(r, b).as === as); if (!list.length) continue; const box = el('div', 'picks'); for (const r of list) { const q = el('button', 'big'); q.type = 'button'; q.append(el('b', '', r.name), el('span', '', gapOf(r, b).name || r.what)); q.onclick = () => why(w, r, b, again); box.append(q); } out.push(el('h3', '', KINDS[as].name), box); }
  const acts = el('div', 'acts'), q = el('button', 'go', 'Back'); q.type = 'button'; q.dataset.esc = ''; q.onclick = back; acts.append(q); return [...out, acts];
}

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
      for (const b of places) { const o = r.in.get(b.id), c = el('td'); if (o) { const q = el('button', 'yes'); q.type = 'button'; q.textContent = '✓'; q.title = T('Play it here'); q.setAttribute('aria-label', `${T(r.name)}, ${T(b.name)}: ${T('Play it here')}`); q.onclick = () => begin(o, b, role, r.day); c.append(q); } else { const g = gapOf(r, b), q = el('button', `no ${g.as}`); q.type = 'button'; q.textContent = KINDS[g.as].mark; q.title = T(g.name || KINDS[g.as].name); q.setAttribute('aria-label', `${T(r.name)}, ${T(b.name)}: ${q.title}`); q.onclick = () => why(w, r, b, again); c.append(q); } tr.append(c); }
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
  // What each mark means, in the order of how much we know.
  const key = () => { const p = el('p', 'note keys'); for (const [m, t] of [['–', 'not in that building'], ['≈', 'there in another way'], ['…', 'still to come'], ['?', 'no source yet']]) { const i = el('span'), k = el('b'); k.textContent = m; i.append(k, ` ${T(t)}`); p.append(i); } p.append(el('span', '', 'Press one to read why.')); return p; };
  const later = DAYS.filter(d => !d.ready).map(d => T(d.name)), acts = el('div', 'acts'), back = el('button', 'go', 'Back'); back.type = 'button'; back.dataset.esc = ''; back.onclick = () => w.pick.home(); acts.append(back);
  const soon = el('p', 'note', 'Days that are still to come:'); soon.append(` ${later.join(', ')}`);
  return [el('h2', '', 'Every activity'), el('p', '', 'A ✓ means that it works in that building. Press it to play it there.'), key(), look, pick, count, table, ...(later.length ? [soon] : []), acts];
}

export default { id: 'overview', screens: { overview: page, gaps }, systems: [{ id: 'overview',
  home: { text: 'Every activity', what: 'What there is to do, and in which building', go(w) { shown = 'all'; typed = ''; w.open('overview'); } },
  start() { const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('./overview.80cb7d78a5.css', import.meta.url).href; document.head.append(css); } }] };
