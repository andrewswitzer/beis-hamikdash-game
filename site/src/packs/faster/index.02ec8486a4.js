// While an action plays, E, Space or the button here makes it go three times as fast. On a computer a small line says so, until the player has done it twice.
// On a touch screen the button stays, because the blue button is not there during an action and nothing else can do it.
// It is not shown where E does something else (catching the blood), while the avodah is done by itself, or when the action is almost over.
import { T } from '../../engine/lang.js';
import { store } from '../../profiles/store.js';

const ENOUGH = 2, WAIT = .7, LEFT = 1.6; // times until he knows it, seconds before it appears, and how much of the action has to be left
const touch = () => matchMedia('(pointer:coarse)').matches, times = () => store.get('faster')?.n || 0;
let box, was = null, since = 0, counted = false, known = 0;

const words = fast => fast ? 'Three times as fast' : touch() ? known < ENOUGH ? 'Tap here to go three times as fast' : 'Faster' : 'Press E or Space to go three times as fast';
function draw(w, dt) {
  const a = w.ui.modal ? null : w.acting; if (!a) { box.hidden = true; if (!w.acting) was = null; return; }
  if (a.id !== was) { was = a.id; since = 0; counted = false; known = times(); } since += dt;
  if (a.fast && !counted) { counted = true; if (times() < ENOUGH) store.set('faster', { n: times() + 1 }); }
  const on = a.fast ? known < ENOUGH || touch() : (known < ENOUGH || touch()) && since > WAIT && a.left > LEFT; box.hidden = !on; if (!on) return;
  const t = T(words(a.fast)); if (box.textContent !== t) box.textContent = t; box.classList.toggle('on', a.fast);
}
export default { systems: [{ id: 'faster',
  start(w) {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('./faster.c301f97cda.css', import.meta.url); document.head.append(l);
    box = document.createElement('button'); box.id = 'hurry'; box.type = 'button'; box.hidden = true; box.onclick = () => { w.acting?.hurry(); box.blur(); }; document.body.append(box);
  },
  tick(dt, w) { draw(w, dt); } }] };
