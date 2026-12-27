// How much humor the player wants. Every funny line has a kind (lines.js), and a level is only a list of the kinds that it allows, so the
// levels can change without going over the lines again. It has nothing to do with how hard the game is.
//   plain(text)   the line as this level shows it: the line itself, a plain one in its place, or '' when it is left out
//   allows(kind)  for things that are not lines, such as a prank or a game
// T() and the voices go through plain(), so the data and the engine keep their own English lines.
import { store } from '../profiles/store.js';
import { LINES } from './lines.js';
export const KINDS = {
  warm: 'Light, friendly lines', joke: 'Jokes and funny remarks', geo: 'Jewish geography', stray: 'Silly thoughts',
  tender: 'Light lines beside a chatas or an asham, and on Yom Kippur', prank: 'Pranks, slapstick, taunts, and the silly troublemakers' };
export const LEVELS = [
  { n: 1, name: 'Learning only', what: 'No jokes at all', kinds: [] },
  { n: 2, name: 'Gentle', what: 'Friendly, light lines, and no jokes', kinds: ['warm'] },
  { n: 3, name: 'Friendly', what: 'Jokes and Jewish geography, and no pranks', kinds: ['warm', 'joke', 'geo', 'stray'] },
  { n: 4, name: 'Lots of fun', what: 'Everything', kinds: Object.keys(KINDS) }];
const MOST = 4, isLevel = n => LEVELS.some(l => l.n === n);
// What a parent set for this player comes before what the player picked. See lock.js.
export const held = () => store.get('held') || {};
let picked = MOST;
export const level = () => isLevel(held().tone) ? held().tone : picked;
export function setLevel(n) { picked = isLevel(n) ? n : MOST; }
export const allows = kind => LEVELS[level() - 1].kinds.includes(kind);
// The games that are left out with the pranks, whether or not they are played inside something else.
const PRANKS = ['shortcut-gang', 'runaway-goat', 'ravens', 'pickpocket'];
export const fits = game => allows('prank') || !PRANKS.includes(game.id);

// ---- finding a line
const spoken = t => [...t.matchAll(/“([^”]+)”/g)].map(m => m[1]).join(' '); // what is said aloud of a line that also tells what happens (mission.js does the same)
const exact = new Map(), shapes = [];
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function put(kind, text, instead) {
  if (/\{\w+\}/.test(text)) { const names = []; shapes.push({ kind, instead, names, at: new RegExp(`^${text.split(/\{(\w+)\}/).map((s, i) => i % 2 ? (names.push(s), '(.+?)') : esc(s)).join('')}$`, 's') }); return; }
  exact.set(text, { kind, instead });
}
for (const [kind, list] of Object.entries(LINES)) for (const [text, instead] of Object.entries(list)) { put(kind, text, instead); const s = spoken(text); if (s && s !== text && !exact.has(s)) put(kind, s, spoken(instead) || (/“/.test(instead) ? '' : instead)); }
function look(text) {
  const e = exact.get(text); if (e) return e;
  for (const s of shapes) { const m = s.at.exec(text); if (m) return { kind: s.kind, instead: s.instead.replace(/\{(\w+)\}/g, (all, n) => m[s.names.indexOf(n) + 1] ?? all) }; }
  if (/[^.]\.$/.test(text)) { const q = look(text.slice(0, -1)); return q && { kind: q.kind, instead: q.instead && q.instead.replace(/([^.?!])$/, '$1.') }; } // the title of a step, shown with a full stop
  return null;
}
// A line that a mission put together with other words, such as the end of one story and the beginning of the next.
const long = [...exact].filter(([t]) => t.length > 24).map(([text, e]) => ({ text, ...e }));
const inside = text => { if (text.length < 40) return null; const parts = long.filter(q => text.includes(q.text)); return parts.length ? { parts } : null; };
const known = new Map();
export function plain(text) {
  if (level() === MOST || typeof text !== 'string' || !text) return text;
  let e = known.get(text); if (e === undefined) { e = look(text); if (!e && /^“[^“”]*”$/.test(text)) { const q = look(text.slice(1, -1)); e = q && { kind: q.kind, instead: q.instead && `“${q.instead}”` }; } if (!e) e = inside(text); if (known.size > 4000) known.clear(); known.set(text, e); }
  return !e ? text : e.parts ? e.parts.reduce((t, q) => allows(q.kind) ? t : t.replace(q.text, () => q.instead), text).replace(/ {2,}/g, ' ').trim() : allows(e.kind) ? text : e.instead;
}
export const funny = text => !!look(text);
