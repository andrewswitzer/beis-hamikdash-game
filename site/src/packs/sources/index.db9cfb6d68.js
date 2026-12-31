import { T, mode } from '../../engine/lang.js';
import { SOURCES } from '../../data/sources.js';
import { read } from './refs.js';
import { bare, byComputer, NIKUD } from '../../data/nikud.js';
// The sources beside the game: the words of the Mishnah, the Rambam and the others for the step that the player is doing, and for the place where they stand.
// It is turned on and off with the Sources button, which is one of the extras (src/engine/tellers.js). It only reads what each step already names, so a new step or a new pack is in it by itself.
// On a computer it is a panel at the side. On a phone it is one line in the box of the step, and a tap opens it.
let panel, line, on = false, wide = false, words = null, failed = false, past = [], at = null, shown = '', open = new Set();
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = T(x); return e; };
const button = (c, x, label, go) => { const b = el('button', c); b.type = 'button'; b.textContent = x; b.setAttribute('aria-label', T(label)); b.title = T(label); b.onclick = () => { b.blur(); go(); }; return b; };
const named = (t, z) => { const e = el(t); e.textContent = `${T('About this place')}: ${T(z.name)}`; return e; };
const low = () => innerHeight <= 500; // a phone held sideways, where there is only room for a small button in the row of the step
const small = () => innerWidth <= 760 || low();
// Any way in which a step or a place names its source: an id of sources.js, one pair of name and address, or a list of them.
const pairs = src => !src ? [] : typeof src === 'string' ? read(SOURCES[src]?.ref || '') : typeof src[0] === 'string' ? [src] : src;
const refOf = a => (a || '').split('sefaria.org/').pop().split('?')[0], address = a => /^https?:/.test(a) ? a : `https://www.sefaria.org/${a}`;
// The words are about 700 KB together, so they come only when the view is on.
function fetchWords() { if (words) return; failed = false; Promise.all([import('../../data/quotes.js'), import('../../data/quotes-en.js')]).then(([a, b]) => { words = { he: a.QUOTES, en: b.ENGLISH, ours: b.OURS }; shown = ''; }, () => { failed = true; shown = ''; }); }
// One source: its name, which opens it on Sefaria, its words, and a translation for whoever doesn't play in Hebrew.
function quote([name, a]) {
  const box = el('div', 'one'), key = refOf(a), he = words?.he[key], en = mode() !== 'he' && words?.en[key]; let head = el('b', '', name);
  if (a) { head = el('a', '', name); head.href = address(a); head.target = '_blank'; head.rel = 'noopener'; } box.append(head); if (!words) return box;
  if (he) { const q = el('blockquote'); q.lang = 'he'; q.dir = 'rtl'; q.textContent = he; box.append(q); } if (en) { const p = el('p', 'en'); p.lang = 'en'; p.dir = 'ltr'; p.textContent = en; box.append(p); if (words.ours.has(key)) box.append(el('p', 'none', 'Translated for this game, and not reviewed yet.')); }
  if (he && (bare(he).length > 420 || en?.length > 620)) { const more = el('button', 'more'), set = () => { const yes = open.has(key); box.classList.toggle('long', !yes); more.textContent = T(yes ? 'Show less' : 'Show all of it'); }; more.type = 'button'; more.onclick = () => { more.blur(); open.has(key) ? open.delete(key) : open.add(key); set(); }; set(); box.append(more); }
  if (!he && a) box.append(el('p', 'none', 'The words are not here. The name opens them on Sefaria.')); return box;
}
// What stands in the panel now. Where the game doesn't say what comes next (the harder levels), only the step that the player has begun is shown, or the last one that was done.
function now(w) {
  const m = w.mission, s = m && !w.def?.free ? m.step : null, step = s?.title && s.id !== 'open' ? { title: s.title, src: s.src || s.source } : null; if (at != null && past[at]) return { ...past[at], old: true }; if (!step && m?.open && m.step && past.length) return { ...past.at(-1), old: true }; return step;
}
function place(w) { if (w.mission?.open && w.mission.level === 4) return null; const z = w.plan?.zones.find(q => q.id === w.zone); return z?.src?.length ? z : null; } // by heart, the names of the places are not told
function build(w) {
  const q = now(w), z = place(w), list = pairs(q?.src), body = el('div', 'body'), head = el('div', 'head'), n = at ?? past.length; head.append(el('strong', '', q?.title || z?.name || 'Sources'));
  const go = k => { at = k >= past.length ? null : k; shown = ''; }, arrows = el('span', 'arrows'); if (past.length) { const a = button('', '‹', 'The step before', () => go(Math.max(0, n - 1))), b = button('', '›', 'The step after', () => go(n + 1)); a.disabled = n === 0; b.disabled = at == null; arrows.append(a, b); }
  arrows.append(small() ? button('', '⌃', 'Make it small', () => { wide = false; shown = ''; }) : button('', '×', 'Turn off the sources', () => w.sourcesOff())); head.append(arrows);
  if (at != null) body.append(el('p', 'when', 'A step that you already did'));
  if (failed) { const b = el('button', 'more', 'Try again'); b.type = 'button'; b.onclick = () => { fetchWords(); shown = ''; }; body.append(el('p', 'none', 'The words could not be loaded.'), b); } else if (!words) body.append(el('p', 'none', 'Getting the words…'));
  if (typeof q?.src === 'string' && SOURCES[q.src]) body.append(el('p', 'say', SOURCES[q.src].say)); for (const p of list) body.append(quote(p)); if (words && list.some(p => byComputer(refOf(p[1])))) body.append(el('p', 'none', NIKUD)); if (q && !list.length) body.append(el('p', 'none', 'This step has no source of its own.'));
  if (z) { const d = el('details', 'place'); d.open = !list.length; d.append(named('summary', z)); for (const id of z.src) { const s = SOURCES[id]; if (!s) continue; d.append(el('p', 'say', s.say)); const l = read(s.ref), c = el('small', '', `${s.ref}.`); d.append(c); if (l.length) { const k = el('details'); k.append(el('summary', '', 'The words')); k.ontoggle = () => { if (k.open && k.children.length < 2) k.append(...l.map(quote)); }; d.append(k); } } body.append(d); }
  const was = panel.dataset.of, id = `${q?.title}|${at}|${z?.id}`, top = panel.lastChild?.scrollTop || 0; panel.replaceChildren(head, body); if (was === id) body.scrollTop = top; panel.dataset.of = id;
  const tiny = low(), first = tiny ? null : list[0], he = first && words?.he[refOf(first[1])]; line.replaceChildren(first || !z || tiny ? el('b', '', first?.[0] || 'Sources') : named('b', z), el('i', '', '⌄')); if (he) { const x = el('span'); x.lang = 'he'; x.dir = 'rtl'; x.textContent = he.split(/\s+/).slice(0, 26).join(' '); line.append(x); } line.setAttribute('aria-expanded', wide);
}
// Between the top buttons and what stands at the bottom right, such as the thoughts and the button of the step.
function fit() {
  const s = small(), goal = document.getElementById('goal'); panel.hidden = !on || s && !wide; line.hidden = !on || !s || wide; if (!on) return;
  if (s && !line.hidden) { const home = goal.hidden ? document.body : low() ? goal.querySelector('.under') : goal; if (line.parentNode !== home) home.append(line); line.classList.toggle('alone', goal.hidden); line.classList.toggle('tiny', low()); }
  if (s || panel.hidden) return void (panel.style.maxHeight = ''); let foot = innerHeight - 24; for (const id of ['thoughts', 'more', 'act']) { const r = document.getElementById(id).getBoundingClientRect(); if (r.height && r.right > innerWidth - 390) foot = Math.min(foot, r.top - 12); } panel.style.maxHeight = `${Math.max(170, Math.round(foot - panel.offsetTop))}px`;
}
const scroll = k => () => { const b = panel.querySelector('.body'); if (!panel.hidden && b) b.scrollBy({ top: k * b.clientHeight * .85, behavior: 'smooth' }); };
let left = 0;
export default { id: 'sources', systems: [{
  id: 'sources',
  start(w) {
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('./sources.f76d70b771.css', import.meta.url).href; document.head.append(css);
    panel = el('aside'); panel.id = 'srcs'; panel.hidden = true; line = el('button'); line.id = 'srcline'; line.type = 'button'; line.hidden = true; line.onclick = () => { line.blur(); wide = true; shown = ''; }; document.body.append(panel, line);
    const set = v => { on = v; document.body.classList.toggle('sourced', v); shown = ''; if (v) fetchWords(); else { wide = false; at = null; } fit(); }; w.on('sources', e => set(e.on)); set(w.sources);
    const clear = () => { past = []; at = null; shown = ''; }; w.on('mission', clear); w.on('rewind', clear); w.on('home', clear);
    const add = q => { if (!q.src || past.at(-1)?.title === q.title) return; past.push(q); if (past.length > 60) { past.shift(); if (at) at--; } }; // what is being read stays
    w.on('step', ({ step }) => { at = null; if (step?.title) add({ title: step.title, src: step.src || step.source }); shown = ''; }); w.on('score', e => { if (e.points < 0 && e.src) { add({ title: e.text, src: e.src }); shown = ''; } });
  },
  tick(dt, w) {
    if (!on) return; const q = now(w), z = place(w), key = [q?.title, at, past.length, z?.id, mode(), small(), low(), wide, !!words, failed].join('|'); if (key !== shown) { build(w); shown = key; left = 0; } if ((left -= dt) <= 0) { left = .2; fit(); }
  },
  keys: { PageDown: ['Read on in the sources', scroll(1)], PageUp: ['Go back up in the sources', scroll(-1)] },
}] };
