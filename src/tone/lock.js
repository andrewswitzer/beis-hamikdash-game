// What a parent decides for each player: the humor level, only learning, and nothing assur. It is kept with the player as `held`, so it
// is saved and carried to another device like his preferences: { tone: 1 to 4, learn: true (no Games), assur: 'block', code }.
// `code` is a scrambled copy of the parent's four digits. It keeps a child from changing his own settings. It is no real protection, because
// four digits can be guessed, and whoever clears the browser starts over. The screen tells the parent so.
import { store } from '../profiles/store.js';
import { T } from '../engine/lang.js';
import { LEVELS } from './index.js';
import { show } from './show.js';
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = T(x); return e; };
const scramble = pin => { let a = 0x9e3779b9, b = 0x41c6ce57; for (const c of `beis-hamikdash ${pin}`) { const n = c.charCodeAt(0); a = Math.imul(a ^ n, 2654435761); b = Math.imul(b ^ n, 1597334677); } return ((a ^ b >>> 13) >>> 0).toString(36) + ((b ^ a >>> 16) >>> 0).toString(36); };
const limits = p => { const h = p?.data.held; return h && (h.tone || h.learn || h.assur) ? h : null; };
const setOf = p => limits(p) || {};
const codes = () => store.list().map(p => limits(p)?.code).filter(Boolean);
export const locked = () => codes().length > 0;
export const isHeld = p => !!limits(p);
export const learnOnly = () => !!limits(store.now())?.learn;
export const noAssur = () => limits(store.now())?.assur === 'block';
export const toneHeld = () => !!limits(store.now())?.tone;
const right = pin => codes().includes(scramble(pin));

// ---- the screens. `family` is the Family of family.js, for its panels, its faces and its way back.
// Goes on with `then` right away when no parent set anything, and otherwise only after the code.
export function ask(family, then, back = () => family.who(), why = 'A grown-up has to do this.') {
  if (!locked()) return then();
  sheet(family, 'The parent’s code', why, (f, msg) => {
    const i = digits(); f.append(label('Code', i), msg); f.onsubmit = e => { e.preventDefault(); if (right(i.value)) return then(i.value); msg.textContent = T('That is not the code. Try again.'); i.value = ''; i.focus(); };
  }, 'Go on', back, [['I forgot the code', () => forgot(family, then, back)]]);
}
// Whoever forgot the code shows that he is no small child, and chooses another. All limits stay.
function forgot(family, then, back) {
  const a = 12 + Math.floor(Math.random() * 7), b = 13 + Math.floor(Math.random() * 6);
  sheet(family, 'I forgot the code', `How much is ${a} × ${b}? After that you can choose a new code. The limits stay as they are.`, (f, msg) => {
    const i = digits(3); f.append(label('Answer', i), msg); f.onsubmit = e => { e.preventDefault(); if (+i.value === a * b) return choose(family, then, back); forgot(family, then, back); };
  }, 'Go on', back);
}
function choose(family, then, back) {
  sheet(family, 'Choose a code for parents', 'Four digits that your children don’t know. Don’t use the code of your phone or your bank.', (f, msg) => {
    const i = digits(); f.append(label('Code', i), msg); f.onsubmit = e => {
      e.preventDefault(); if (!/^\d{4}$/.test(i.value)) { msg.textContent = T('It has to be four digits.'); i.focus(); return; }
      for (const p of store.list()) if (isHeld(p)) store.hold(p.id, { ...p.data.held, code: scramble(i.value) }); then(i.value);
    };
  }, 'Go on', back);
}
export function controls(family) { const back = () => family.who(), go = pin => list(family, pin); locked() ? ask(family, go, back, 'Enter it to change what each player can do.') : choose(family, go, back); }
function list(family, pin) {
  const mine = JSON.stringify(setOf(store.now())), done = () => { if (JSON.stringify(setOf(store.now())) !== mine) family.on.changed(); family.who(); };
  family.ui.sheet(s => {
    s.append(el('h2', '', 'Parental controls'), el('p', '', 'Choose for each player. A player can’t change what you set here, and it is saved with the player.'), el('p', 'note', 'Humor goes from Learning only, with no jokes at all, to Lots of fun, with everything. In between, Gentle has friendly lines and no jokes, and Friendly has jokes and no pranks.'));
    for (const p of store.list()) {
      const box = el('section', 'hold'), head = el('h3'), name = document.createElement('span'); name.textContent = family.title(p); head.append(family.face(p), name); box.append(head);
      const set = v => { const h = { ...setOf(store.list().find(q => q.id === p.id)), ...v }; for (const k of ['tone', 'learn', 'assur']) if (!h[k]) delete h[k]; store.hold(p.id, h.tone || h.learn || h.assur ? { ...h, code: scramble(pin) } : {}); };
      const row = (title, key, options) => { const f = el('fieldset'); f.append(el('legend', '', title)); for (const [v, n] of options) { const b = family.ui.button(n, () => { set({ [key]: v }); f.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); }); b.setAttribute('aria-pressed', (setOf(p)[key] || null) === v); f.append(b); } box.append(f); };
      row('Humor', 'tone', [[null, 'The player chooses'], ...LEVELS.map(l => [l.n, l.name])]); box.append(family.ui.button('See the jokes at each level', () => show(family.ui, setOf(store.list().find(q => q.id === p.id)).tone || 4, () => list(family, pin)), 'see')); row('Games', 'learn', [[null, 'Allowed'], [true, 'Left out']]); row('Things that are assur', 'assur', [[null, 'The player chooses'], ['block', 'Stopped before doing them']]); s.append(box);
    }
    s.append(el('p', 'note', 'While any player has a limit, the code is also needed to play as someone without limits, and to add or remove a player. This keeps children inside the settings, but it isn’t a strong lock: erasing the browser’s data removes it.'));
    const a = el('div', 'acts'), b = family.ui.button('Done', done, 'go'); b.dataset.esc = ''; a.append(b); if (locked()) a.append(family.ui.button('Change the code', () => choose(family, q => list(family, q), () => list(family, pin)))); s.append(a);
  }, 'menu family wide');
}
// ---- pieces of the screens
const digits = (n = 4) => { const i = el('input', 'codebox'); i.type = 'text'; i.inputMode = 'numeric'; i.maxLength = n; i.autocomplete = 'off'; i.addEventListener('keydown', e => { if (e.key !== 'Escape') e.stopPropagation(); }); return i; };
const label = (text, i) => { const l = el('label', '', text); l.append(i); return l; };
function sheet(family, title, text, fill, go, back, more = []) {
  family.ui.sheet(s => {
    const f = el('form'), msg = el('p', 'note'), a = el('div', 'acts'), ok = el('button', 'go', go), b = family.ui.button('Back', back); msg.setAttribute('role', 'status'); ok.type = 'submit'; b.dataset.esc = '';
    s.append(el('h2', '', title), el('p', '', text)); fill(f, msg); a.append(ok, b, ...more.map(([t, fn]) => family.ui.button(t, fn))); f.append(a); s.append(f);
  }, 'menu family'); document.querySelector('#sheet input')?.focus({ preventScroll: true });
}
