import { fast } from '../../engine/fast.js';
import { MUSIC } from '../../people/instruments.js';
import { install as animals } from './alive.js';
import { install as instruments } from './instruments.js';
import { install as strings } from './strings.js';
// Animals that breathe, look around, chew and flick their ears, and finer instruments whose strings tremble.
// The game gives every animal and player its pose first and then says 'posed', and only then this adds to it. While a scene plays, the scene alone moves the mission's animal.
const system = {
  id: 'living',
  start(w) {
    if (fast) return; // fast graphics keep the plain instruments, and the animals as they were
    const small = Math.min(innerWidth, innerHeight) < 600, parts = {};
    if (!w.calm) parts.animals = animals(w, { quality: small ? 1 : 2 }); // unless the player asked for less movement
    const fine = instruments(w, 1), sound = strings(MUSIC);
    parts.instruments = { tick(dt) { fine.tick(); if (fine.gut && !w.calm) { sound.bind(fine.gut); sound.tick(dt); } } };
    w.on('posed', ({ dt, acting }) => {
      for (const k in parts) try { parts[k].tick(dt, acting); } catch (e) { console.warn('living:', k, e); delete parts[k]; }
    });
  },
};
export default { id: 'living', systems: [system] };
