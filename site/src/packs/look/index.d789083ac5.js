// Looking around without being a person in the game: every place can be seen, also those where nobody may go. A page before it says that it is only for looking.
// The core knows it by `guest` on the walk (src/data/catalog.js). NOTES.md says what is different then.
import { BUILDINGS } from '../../data/catalog.js';
import { T } from '../../engine/lang.js';
import { places, heart } from '../map/places.js';
import { here, there } from './other.js';

const BIAH = part => [`Rambam, Bias Hamikdash ${part}`, `https://www.sefaria.org/Mishneh_Torah%2C_Admission_into_the_Sanctuary.${part}`], INMOST = ['kodesh', 'mishkan-kodesh'], AROUND = ['har', 'out', 'city'];
const TEXT = {
  title: 'Look around',
  lead: 'This is only for looking. You are not a person here, so the game lets you see every place.',
  real: ['In the Mishkan and the Beis Hamikdash themselves it is not so. There are halachos about who may go in, how far, and when. Only the Kohen Gadol goes into the Kodesh Hakodashim, on Yom Kippur, for the avodah.', 'When you play as a Yisrael, a Levi or a Kohen, those halachos count.'],
  card: 'You only look. You are not a person here',
  kodesh: 'Only the Kohen Gadol goes in here, on Yom Kippur, for the avodah. You are only looking.',
  empty: 'Nobody goes in here. You are only looking.', // in Nov and Givon, without the aron: no source says that the Kohen Gadol went in there
  other: 'You go on looking at the same place there, or at the closest one.',
  heichal: 'A Kohen goes in here for an avodah, or to bow. You are only looking.',
};
const guest = w => !!w.def?.guest && !!w.mission && document.body.dataset.mode === 'play', WEST = Math.PI / 2;
let shown = '', world = null, last = null;

// ---- the places
const inmost = w => places(w).find(p => INMOST.includes(p.zone?.id) && p.kind === 'zone');
function list(w) {
  const all = places(w), h = heart(w.plan), seen = new Set(), take = f => all.filter(p => !seen.has(p.name) && f(p)).map(p => (seen.add(p.name), p)), zone = id => take(p => p.kind === 'zone' && p.zone?.id === id);
  const first = [...INMOST.flatMap(zone), ...zone('heichal'), ...zone('ulam'), ...take(p => p.name === 'Mizbeach'), ...take(p => p.name === 'Kiyor'), ...zone('nashim')], rest = take(p => p.zone && p.x > h.x0 - 1 && p.x < h.x1 + 1 && p.z > h.z0 - 1 && p.z < h.z1 + 1).sort((a, b) => T(a.name).localeCompare(T(b.name)));
  return { first: first.filter(p => stand(w, p)), rest: rest.filter(p => stand(w, p)) };
}
// How far one sees from a point at the height of the eyes, up to `most` amos.
function sight(w, q, face, most = 40) { const y = q.y + 3, dx = -Math.sin(face), dz = -Math.cos(face); for (let d = 1; d < most; d += 1) if (w.phys.inside(q.x + dx * d, y, q.z + dz * d)) return d; return most; }
// Free floor for a place, and the way to look there: in a room from its east side to the west, and at the Mizbeach or the Kiyor toward it. Null when there is none.
function stand(w, p) {
  const { phys, plan } = w, z = p.zone, room = p.kind === 'zone' && !p.loose, free = (x, zz) => { for (let top = 1e5, i = 0; i < 3; i++) { const y = phys.floor(x, zz, top), at = y != null && phys.zone(x, zz, y); if (y == null) return null; if (at && (room ? at.id === z.id : !AROUND.includes(at.id) || p.loose || p.kind === 'gate') && !phys.hit(x, zz, y, 1)) return { x, z: zz, y }; top = y - 2; } return null; }; // a room can have a roof to stand on, so it looks below that too
  const holy = room && ['kodesh', 'mishkan-kodesh', 'heichal', 'ulam'].includes(z.id), wide = room ? z.x1 - z.x0 : 0, aron = room && z.id === 'mishkan-kodesh' && w.choice.building.id === 'mishkan' && plan.measures?.aron !== false && plan.aron, aim = aron ? { x: z.x1 - 1.8, z: aron.z + 3.2 } : room ? { x: holy ? z.x1 - Math.min(3, wide * .2) : p.x, z: holy ? (z.z0 + z.z1) / 2 : p.z } : p.loose ? p : { x: p.x + (p.kind === 'gate' ? 0 : p.name !== 'Mizbeach' ? 7 : plan.spots.altarFire && w.choice.building.id === 'mishkan' ? 11 : 34), z: p.z };
  const clear = q => { const d = Math.hypot(q.x - p.x, q.z - p.z), n = d - (p.name === 'Mizbeach' ? 19 : 3); return n < 1 || sight(w, q, Math.atan2(q.x - p.x, q.z - p.z), n) >= n; }; // nothing stands between
  let best = null; for (let r = 0; r < 26 && !best; r += 1.5) for (let i = 0, n = Math.max(1, Math.round(r * 2)); i < n && !best; i++) { const a = i / n * 2 * Math.PI, q = free(aim.x + Math.cos(a) * r, aim.z + Math.sin(a) * r); if (q && (room || p.loose || p.kind === 'gate' || clear(q))) best = q; }
  if (!best) return null; const turn = aron ? Math.atan2(best.x - aron.x, best.z - aron.z) : !room && !p.loose && p.kind !== 'gate' ? Math.atan2(best.x - p.x, best.z - p.z) : holy ? WEST : null; if (turn != null) return { ...best, face: turn };
  let far = -1; for (let i = 0; i < 16; i++) { const f = WEST + i * Math.PI / 8, d = sight(w, best, f); if (d > far) { far = d; best.face = f; } } return best;
}
function go(w, p) { const q = p && stand(w, p); if (!q) return; last = { name: p.name, x: q.x, z: q.z }; w.put(q.x, q.z, q.face); Object.assign(w.me, { y: q.y, eyeY: q.y }); w.sound.fx?.('swish'); }

// ---- the page before it, and the list inside it
function ask(w, building = w.choice.building.id, back = () => w.pick.home()) {
  const name = BUILDINGS.find(b => b.id === building).name, begin = deep => () => { w.pick.guest(building); if (deep) go(w, inmost(w)); };
  w.ask(TEXT.title, TEXT.lead, [{ text: 'Go straight to the Kodesh Hakodashim', go: begin(true) }, { text: 'Start at the entrance', go: begin(false) }, { text: 'Back', esc: true, go: back }], [name, ...TEXT.real], [BIAH('2:1')]);
}
// Straight to the same place in another building, at the same hour.
const others = w => BUILDINGS.filter(b => b.ready && !b.aside && b.id !== w.choice.building.id);
function move(w, building) {
  const from = here(w, last), hour = w.hour, toast = document.getElementById('toast'); if (toast) toast.hidden = true; last = null; w.pick.guest(building); w.hour = hour; const to = there(w, from, stand); if (to) go(w, to.p);
  if (from.name && !to?.same) w.ui.say(`The game doesn’t show “${from.name}” in this building. This is the closest place.`);
}
const other = w => { if (guest(w) && !w.ui.modal) w.ui.choose('Which building do you want to see?', TEXT.other, others(w).map(b => ({ text: b.name, go: () => move(w, b.id) })), 'Stay here'); };
function open(w) {
  const { first, rest } = list(w), close = () => w.ui.close(), row = p => ({ text: T(p.name).split(',')[0], what: '', go: () => { close(); go(w, p); } });
  w.ui.menu({ title: 'Where do you want to look?', note: TEXT.lead, top: [], back: close, groups: [{ name: 'The main places', items: first.map(row), open: true }, ...(rest.length ? [{ name: 'More places', items: rest.map(row) }] : []),
    { name: 'Another building', items: others(w).map(b => ({ text: b.name, what: 'The same place there, or the closest one', go: () => move(w, b.id) })) },
    { name: 'Take part', items: [{ text: 'Pick something to do', what: 'As one of the people there', go: () => w.pick.tasks() }] }] });
}

// ---- the card at the top, for as long as he looks around
function sign(w) {
  const on = guest(w), id = on && w.zone, line = INMOST.includes(id) && !(id === 'mishkan-kodesh' && w.choice.building.id !== 'mishkan') ? (id === 'mishkan-kodesh' && w.plan.measures?.aron === false ? TEXT.empty : TEXT.kodesh) : id === 'heichal' ? TEXT.heichal : TEXT.card, key = on ? line : ''; document.body.classList.toggle('looking', on);
  if (!on) { if (shown) document.getElementById('goal').hidden = true; shown = ''; return; } const g = document.getElementById('goal'), title = T(TEXT.title); if (key === shown && !g.hidden && document.getElementById('gt').textContent === title && document.getElementById('gh').textContent === T(line)) return;
  shown = key; w.ui.banner(TEXT.title, line);
}
export default { id: 'look', systems: [{ id: 'look',
  start(w) { world = w; const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('./look.e395434c41.css', import.meta.url).href; document.head.append(l); w.explore = { ask: (b, back) => ask(world, b, back), list: () => open(world), stand: p => stand(world, p), go: p => go(world, p), places: () => list(world), move: b => move(world, b) }; },
  tick(dt, w) { sign(w); }, keys: { KeyX: ['While you only look around: the same place in another building', other] }, button: { text: 'Another building', cls: 'other', when: guest, go: other } }] };
