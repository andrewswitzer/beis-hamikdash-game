// What only a phone needs. Three short hints for a new player: where the thumb goes to walk, where to look around, and how to run. Each goes away once he has done it, and doesn't come back. phone.css gives everything its own place on a small screen.
import { T } from '../../engine/lang.js';
import { calm, menu } from './calm.js';
const get = k => { try { return localStorage.getItem(k); } catch { return null; } }, set = k => { try { localStorage.setItem(k, '1'); } catch {} };
const HINTS = [['walk', 'Drag here to walk', 'beis-hamikdash-walked'], ['look', 'Drag here to look around', 'beis-hamikdash-looked'], ['run', 'Drag further to run', 'beis-hamikdash-ran']];
const left = HINTS.filter(h => !get(h[2])), did = { look: 0, run: 0 }, fingers = new Map();
let ring = null, from = null, rest = 0;
const done = () => { set(left.shift()[2]); from = null; rest = 1.2; did.look = did.run = 0; ring.hidden = true; if (!left.length) ring.remove(); };
const system = {
  id: 'phone',
  start() {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('./phone.e26dd9aa88.css', import.meta.url).href; document.head.append(l);
    if (!matchMedia('(pointer:coarse)').matches) left.length = 0; if (!left.length) return;
    ring = document.createElement('div'); ring.id = 'walkhint'; ring.hidden = true; ring.append(document.createElement('i'), document.createElement('span')); document.body.append(ring);
    // How far one finger has turned the view, at the side where that is done (see controls.js). Two fingers are a zoom and don't count.
    const view = document.getElementById('view'), end = e => fingers.delete(e.pointerId);
    view.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') fingers.set(e.pointerId, { x: e.clientX, right: e.clientX >= innerWidth * .45 }); });
    view.addEventListener('pointermove', e => { const f = fingers.get(e.pointerId); if (!f) return; if (f.right && [...fingers.values()].filter(q => q.right).length === 1) did.look += Math.abs(e.clientX - f.x); f.x = e.clientX; });
    view.addEventListener('pointerup', end); view.addEventListener('pointercancel', end);
  },
  tick(dt, w) {
    if (!left.length) return; const [id, text] = left[0], thumb = !document.getElementById('stick').hidden, live = w.live && !document.body.classList.contains('watching');
    if (rest > 0) { rest -= dt; did.look = 0; return; }
    const on = live && (id === 'run' || !thumb); if (ring.hidden === on) ring.hidden = !on;
    if (on) { ring.className = `${id}${thumb ? ' held' : ''}`; const t = T(text); if (ring.lastChild.textContent !== t) ring.lastChild.textContent = t; }
    if (!live) { from = null; did.look = 0; return; }
    if (id === 'look') { if (did.look > 90) done(); return; }
    // Only his own steps count, not being put somewhere.
    if (!thumb) { from = null; did.run = 0; return; }
    if (id === 'run') { const k = document.getElementById('stick').firstElementChild.style.transform.match(/-?[\d.]+/g) || [0, 0]; did.run = Math.hypot(+k[0], +k[1]) > 34 * .93 ? did.run + dt : 0; if (did.run > .7) done(); return; }
    if (!from) from = { x: w.me.x, z: w.me.z }; else if (Math.hypot(w.me.x - from.x, w.me.z - from.z) > 3) done();
  },
};
export default { id: 'phone', screens: { 'phone-menu': menu }, systems: [system, calm] };
