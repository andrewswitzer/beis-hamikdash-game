// What only a phone needs: at the first steps a ring shows where the thumb goes to walk, and phone.css gives everything its own place on a small screen.
import { T } from '../../engine/lang.js';
import { calm, menu } from './calm.js';
const DONE = 'beis-hamikdash-walked', known = () => { try { return !!localStorage.getItem(DONE); } catch { return false; } };
let ring = null, over = known(), from = null;
const system = {
  id: 'phone',
  start() {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('./phone.9ec365efaa.css', import.meta.url).href; document.head.append(l);
    if (over || !matchMedia('(pointer:coarse)').matches) { over = true; return; }
    ring = document.createElement('div'); ring.id = 'walkhint'; ring.hidden = true; ring.append(document.createElement('i'), document.createElement('span')); document.body.append(ring);
  },
  tick(dt, w) {
    if (over) return; const thumb = !document.getElementById('stick').hidden, on = w.live && !document.body.classList.contains('watching') && !thumb; if (ring.hidden === on) ring.hidden = !on;
    if (on) { const t = T('Drag here to walk'); if (ring.lastChild.textContent !== t) ring.lastChild.textContent = t; }
    // Only his own steps count, not being put somewhere.
    if (!thumb) from = null; else if (!from) from = { x: w.me.x, z: w.me.z }; else if (Math.hypot(w.me.x - from.x, w.me.z - from.z) > 3) { over = true; ring.remove(); try { localStorage.setItem(DONE, '1'); } catch {} }
  },
};
export default { id: 'phone', screens: { 'phone-menu': menu }, systems: [system, calm] };
