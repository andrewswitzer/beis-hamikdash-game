// The thoughts on a phone: one at a time in a strip at the bottom. A swipe, or the arrows, shows the next one, and a tap picks it. The usual list (UI.thoughts) stays as it is; this shows one of its buttons, adds the arrows and dots, and keeps a swipe from picking.
import { T } from '../../engine/lang.js';
let box = null, small = null, at = 0, was = '', down = null, passing = false;
const all = () => [...box.querySelectorAll(':scope>button:not(.turn)')], rtl = () => getComputedStyle(box).direction === 'rtl';
const go = d => { const n = all().length; if (n) { at = (at + d + n) % n; show(d); } };
function show(d = 0) {
  const list = all(); list.forEach((b, i) => { b.classList.toggle('now', i === at); b.classList.toggle('from', d > 0); b.setAttribute('aria-hidden', i !== at); });
  box.querySelectorAll('.dots i').forEach((e, i) => { e.classList.toggle('x', i === at); e.classList.toggle('mine', list[i]?.getAttribute('aria-pressed') === 'true'); });
}
function dress() { // after every new list, and after a pick, which draws the same list again
  const list = all(); if (!small.matches || !list.length || box.querySelector('.dots')) { if (!small.matches) box.classList.remove('strip'); return; }
  const key = list.map(b => b.textContent).join('|'), mine = list.findIndex(b => b.getAttribute('aria-pressed') === 'true'); if (key !== was) { was = key; at = 0; } if (mine >= 0) at = mine; at = Math.min(at, list.length - 1);
  box.classList.add('strip'); const turn = (c, d, name) => { const b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1; b.className = `turn ${c}`; b.dataset.d = d; b.setAttribute('aria-label', T(name)); return b; }, dots = document.createElement('div'); dots.className = 'dots'; dots.append(...list.map(() => document.createElement('i')));
  box.append(...(list.length > 1 ? [turn('back', -1, 'The thought before'), turn('next', 1, 'The next thought')] : []), dots); show();
}
export function strip(phone) {
  small = phone; box = document.getElementById('thoughts'); new MutationObserver(dress).observe(box, { childList: true }); small.addEventListener('change', dress);
  new ResizeObserver(() => document.body.style.setProperty('--mind', `${box.offsetHeight}px`)).observe(box); // the blue button stands above it
  // UI picks as soon as a finger lands. Here it has to wait, to tell a tap from a swipe.
  box.addEventListener('pointerdown', e => { if (passing || !box.classList.contains('strip')) return; e.preventDefault(); e.stopPropagation(); down = { id: e.pointerId, x: e.clientX, y: e.clientY, on: e.target.closest('button') }; try { box.setPointerCapture(e.pointerId); } catch {} }, true);
  const done = () => { down = null; for (const b of all()) b.style.transform = ''; };
  box.addEventListener('pointermove', e => { if (down?.id === e.pointerId && !down.on?.classList.contains('turn')) all()[at].style.transform = `translateX(${Math.max(-60, Math.min(60, (e.clientX - down.x) * .6))}px)`; });
  box.addEventListener('pointercancel', done);
  box.addEventListener('pointerup', e => { if (down?.id !== e.pointerId) return; const { x, y, on } = down, dx = e.clientX - x, dy = e.clientY - y; done();
    if (Math.abs(dx) > 28 && Math.abs(dx) > Math.abs(dy)) return go(dx < 0 === !rtl() ? 1 : -1); if (Math.hypot(dx, dy) > 14 || !on) return;
    if (on.dataset.d) return go(+on.dataset.d); if (!on.isConnected) return; passing = true; on.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); passing = false; });
}
