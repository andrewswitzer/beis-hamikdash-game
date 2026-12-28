import { save } from '../../engine/save.js';
import { plain } from '../../tone/index.js';
// What the mentor has said to this player, so that he introduces himself once and doesn't say the same thing every time.
//   n      how many activities began. said: for each line, the activity in which he said it last. met: he introduced himself. hi: the activity of his last greeting
export const REST = 8, HELLO_EVERY = 4; // activities before a line may come again, and between two greetings
const key = t => { let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return h.toString(36); };
const now = () => { const d = save.mentor(), num = v => Number.isFinite(v) ? v : 0; return { met: !!d.met, n: num(d.n), hi: num(d.hi), said: d.said && typeof d.said === 'object' ? { ...d.said } : {} }; };
const ago = (d, t) => { const at = d.said[key(t)]; return Number.isFinite(at) ? d.n - at : Infinity; };
// The line that was said the longest ago. Lines that the humor level leaves out don't count.
const oldest = (d, list) => { const l = list.filter(t => plain(t)), most = Math.max(...l.map(t => ago(d, t))), best = l.filter(t => ago(d, t) === most); return best[Math.floor(Math.random() * best.length)]; };
export const begin = () => { const d = now(); d.n++; save.setMentor(d); };
export const any = list => oldest(now(), list); // for what has to be said
export const fresh = list => { const d = now(); return oldest(d, list.filter(t => ago(d, t) >= REST)); }; // for what can also stay unsaid: undefined when each of them was said lately
export const met = () => now().met;
export const mayGreet = () => { const d = now(); return d.n - d.hi >= HELLO_EVERY; };
export const mark = (text, hello) => { const d = now(); d.said[key(text)] = d.n; if (hello) { d.met = true; d.hi = d.n; } save.setMentor(d); };
