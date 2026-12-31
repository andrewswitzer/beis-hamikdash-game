// The simpler screens of a phone. The first screen shows what was picked in one line, with Start and Watch. While playing, only the task, the map, "What do I do now?" and the menu stay in view; the menu has everything else.
// Nothing is built twice: the usual buttons are still there, moved or hidden by phone.css, and the menu presses them.
import { strip } from './strip.js';
import { T, mode } from '../../engine/lang.js';
const small = globalThis.matchMedia?.('(pointer:coarse) and (max-width:500px),(pointer:coarse) and (max-height:500px)'), $ = id => document.getElementById(id);
const el = (t, c = '', text = '') => { const e = document.createElement(t); if (c) e.className = c; if (text) e.textContent = T(text); return e; };
const button = (text, go, c = '') => { const b = el('button', c, text); b.type = 'button'; b.onclick = go; return b; };
let changing = false, world = null;

function home({ s, redo, rest }) {
  if (!small.matches) return; const { building, role, day } = world.choice;
  const kids = [...s.children], find = c => kids.find(k => k.classList.contains(c)), title = kids.find(k => k.tagName === 'H1'), acts = find('acts'), links = find('links'), langs = find('langs'), player = find('player'), less = [...acts.querySelectorAll(':scope>.less')], fine = s.querySelector('.fine');
  const again = open => { changing = open; world.ui.home(...redo); };
  const panel = el('div', 'change'); panel.append(...kids.filter(k => k.tagName === 'FIELDSET'));
  const head = el('div', 'top'), other = langs?.querySelector(mode() === 'he' ? '[aria-pressed=false]' : 'button:last-child'); if (other) other.classList.add('tongue'); head.append(title, ...(other ? [other] : []), ...(player ? [player] : []));
  s.classList.add('calm');
  if (changing) { s.replaceChildren(head, panel, acts); acts.replaceChildren(button('Ready', () => again(false), 'go')); return; }
  const line = button('', () => again(true), 'picked'), words = el('span'), b = el('b'); b.dir = mode() === 'he' ? 'rtl' : 'ltr'; for (const [i, q] of [role, building].entries()) { const n = el('bdi', '', q.name); b.append(i ? ' · ' : '', n); } words.append(b, el('small', '', day.name)); line.append(words, el('em', '', 'Change'));
  // "Every activity" stays, and all the others go under More.
  const all = less.find(q => q.textContent === T('Every activity') || q.firstChild?.textContent === T('Every activity')), page = () => {
    const list = less.filter(q => q !== all).flatMap(q => { const text = q.firstChild?.textContent || ''; return text === T('More') ? rest : [{ text, what: q.querySelector('small')?.textContent || '', go: () => q.click() }]; });
    const p = player?.querySelectorAll('button')[1]; if (p) list.push({ text: p.textContent, what: '', go: () => p.click() });
    const q = links?.querySelector(':scope>button'); if (q) list.push({ text: q.textContent, what: '', go: () => q.click() });
    const g = langs?.querySelector('.quick'); if (g) list.push({ text: g.textContent, what: g.title, go: () => g.click() });
    world.ui.menu({ title: 'More', top: list, groups: [], back: () => world.ui.home(...redo) });
  };
  const watch = [...acts.querySelectorAll('.named b')].find(q => q.textContent === T('Watch')); if (watch) watch.textContent = T('Watch it done');
  for (const q of less) q.remove(); const two = el('div', 'two'); if (all) two.append(all); two.append(button('More', page)); acts.append(two);
  s.replaceChildren(head, line, acts, ...(fine ? [fine] : []));
}

// ---- the menu while playing
const shown = id => { const b = $(id); return b && !b.hidden && b.style.display !== 'none' ? b : null; };
export function menu(w) {
  const press = b => () => { w.ui.close(); setTimeout(() => b.click(), 40); }, out = [], grid = el('div', 'pm'), put = (b, text, c = '') => { const q = button('', press(b), c); q.textContent = text || b.innerText || b.textContent; grid.append(q); return q; };
  const go = button('Back to the game', () => w.ui.close(), 'go'); go.dataset.esc = '';
  const state = el('div', 'pm-top'), score = shown('score'), clock = shown('clock'); if (score) { const q = button('', press(score)); q.textContent = score.textContent; state.append(q); } if (clock) { const q = button('', press(clock)); for (const c of clock.querySelectorAll('b,span')) if (c.textContent) { const t = el(c.tagName === 'B' ? 'b' : 'small'); t.textContent = c.textContent; q.append(t); } state.append(q); }
  if (state.children.length) out.push(state);
  for (const b of document.querySelectorAll('#goal .under>button')) if (!b.hidden && !document.body.classList.contains('gaming')) put(b, (b.querySelector('span') || b).textContent);
  if (!document.body.classList.contains('gaming')) { if (shown('more')) put($('more'), $('more').querySelector('span').textContent); if (!$('jump').getClientRects().length) for (const id of ['jump', 'crouch']) put($(id), $(id).textContent); }
  for (const b of [...document.querySelectorAll('#quick button'), $('tellers')]) if (b) put(b, b.querySelector('span').textContent, b.getAttribute('aria-pressed') === 'true' ? 'on' : '');
  put($('menu'), T('Preferences')); put($('keys'), T('Controls')); if (!$('say').hidden) put($('say'), T('Feedback')); const main = button('Main menu', () => { w.ui.close(); setTimeout(() => { through = true; $('main').click(); }, 40); });
  const acts = el('div', 'acts'); acts.append(go, main); out.push(grid, acts); return out;
}
let through = false;
export const calm = {
  id: 'phone-calm',
  start(w) {
    world = w; const set = () => document.body.classList.toggle('calm', small.matches); set(); small.addEventListener('change', set); strip(small); w.on('homed', home); w.on('home', () => { changing = false; });
    const goal = $('goal'), under = () => { const r = goal.getBoundingClientRect(); document.body.style.setProperty('--goal', `${Math.max(66, Math.round(r.bottom + 8))}px`); }; new ResizeObserver(under).observe(goal); // the map stands under the task
    $('main').addEventListener('click', e => { if (through) { through = false; return; } if (!small.matches || document.body.dataset.mode !== 'play' || w.ui.modal) return; e.stopImmediatePropagation(); w.open('phone-menu'); }, true);
  },
  tick(dt, w) { const on = !!w.def?.free; if (on !== this.on) document.body.classList.toggle('roaming', this.on = on); },
};
