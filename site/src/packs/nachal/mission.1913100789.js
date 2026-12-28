// Walking along the stream with a measuring line: after every 1,000 amos through the water, until it cannot be crossed (Yechezkel 47:1-12).
import * as T from '../../../vendor/three.module.min.js';
import { MARK, WAIST } from './layout.js';
import { Y, RASHI, RADAK, MD, YOMA, BER } from './refs.js';
const go = (id, at, title, o) => ({ id: `nachal-${id}`, type: 'reach', points: 10, title, at, ...o }), act = (id, at, title, verb, show, aim, o) => ({ id: `nachal-${id}`, type: 'do', points: 10, title, at, verb, hold: 0, show, aim, direct: 1, ...o });
const along = (n, side, done) => go(`far${n}`, `nachal-${n}${side}`, n === 1 ? 'Measure 1,000 amos along the water' : 'Measure another 1,000 amos along the water', { long: 1, src: [Y(n === 1 ? 3 : n === 4 ? 5 : 4)], done });
const over = (n, side, title, done, src) => go(`over${n}`, `nachal-${n}${side}`, title, { direct: 1, src, done });

// The tree with the low branch, and the bank next to it.
const spots = p => { const s = p.nachal, d = 4 * MARK + 46, x = s.g + d, z = s.south(d) + 15; p.nachal.tree = { x, z, y: s.at(x, z) }; p.spots['nachal-tree'] = { x: x - 1, z: z - 4, y: s.at(x - 1, z - 4), r: 2.6 }; p.aims['nachal-tree'] = { x: x - .4, y: s.at(x, z) + 4.1, z: z - 1.7 }; const u = d + 34, b = s.south(u) + 7; p.spots['nachal-rest'] = { x: s.g + u, z: b, y: s.at(s.g + u, b), r: 2.6 }; p.spots['nachal-sit'] = { x: s.g + u + 2.6, z: b, y: s.at(s.g + u + 2.6, b) }; p.aims['nachal-foot'] = { x: s.g + u + 2.2, y: s.at(s.g + u, b) + .4, z: b }; [['n', 1], ['s', 2], ['n', 3], ['s', 4]].forEach(([side, n]) => { p.routes[`nachal-far${n}`] = Array.from({ length: 9 }, (_, i) => { const e = (n - 1) * MARK + (i + 1) * 100; return [s.g + e, side === 'n' ? s.north(e) - 7 : s.south(e) + 7]; }); }); /* the arrows keep to the bank */ p.spots['nachal-friend'] = { x: -46, z: -150, y: 0 }; };

const make = () => () => ({
  id: 'nachal', title: 'Along the stream that comes out of the Bayis', finished: 'You measured the stream', again: 'Walk it again', start: 'start', hour: 3, crowd: .5, sheep: 'away', place: spots, introSrc: [Y(1), Y(2), Y(3)],
  intro: 'Yechezkel saw water coming out from under the threshold of the Bayis, and a man with a measuring line in his hand going east along it. You have borrowed a line too, and a friend to hold the other end of it. The way is as long as in the pasuk: four times 1,000 amos. You can walk all of it, or pass over a part.',
  helpers: [{ id: 'friend', kind: 'man', look: 26, at: 'nachal-friend', face: 0, name: 'Your friend with the line' }],
  steps: [
    go('round', 'nachal-gate', 'Go around, on the outside, to the gate that faces east', { src: [Y(2), RASHI(47, 2)], done: 'This is the way Yechezkel was led: out by the north, and around on the outside to the eastern gate.' }),
    act('spring', 'nachal-gate', 'Find the water, south of the gate', 'Bend down and look', 'take', 'nachal-gate', { perform: 3, src: [Y(1), Y(2), YOMA('77b')], done: 'It began as thin as the horns of a locust. Here at the gate it is as wide as the mouth of a small jug.' }),
    along(1, 'n', '1,000 amos. The jug has become a stream.'),
    over(1, 's', 'Go through the water to the other bank', 'Water up to the ankles.', [Y(3)]),
    along(2, 's', '2,000 amos. Har Habayis is behind you.'),
    over(2, 'n', 'Go through the water to the other bank', 'Water up to the knees.', [Y(4)]),
    along(3, 'n', '3,000 amos.'),
    over(3, 's', 'Go through the water to the other bank', 'Water up to the waist. From this pasuk the Gemara learns that one may cross water up to the waist.', [Y(4), YOMA('77b')]),
    along(4, 's', '4,000 amos.'),
    act('stay', 'nachal-4s', 'Look at the water, and decide how to go on', 'Look at the water', null, 'nachal-4', { points: 20, src: [Y(5), YOMA('77b')], ask: 'Your friend gives you the end of the line. “Same as before?” he says.', choices: [
      { text: '“No. Here we stay on this bank.”', id: null },
      { text: '“Same as before. It was only up to the waist.”', mark: ['Same as before'], miss: 'That was 1,000 amos ago. This is a stream that one cannot cross on foot.' },
      { text: '“This time we swim.”', mark: ['we swim'], miss: '“For the waters rose, waters to swim in, a stream that could not be crossed.” The Gemara says that nobody swims across it either.' }], done: 'It is a stream that cannot be crossed.' }),
    act('fruit', 'nachal-tree', 'Pick a fruit from the low branch', 'Pick a fruit', 'take', 'nachal-tree', { perform: 3, src: [Y(7), Y(12), BER], ask: 'It is a ripe fig, and there is another one behind it that will be ripe next month.', choices: [{ text: 'Say “borei pri ha’eitz”, and eat it', id: null }, { text: 'Eat it. It grows here for everybody', mark: ['Eat it.'], miss: 'It does. But first comes the brachah.' }], done: '“Its leaf will not wither, and its fruit will not end.” Every month there is new fruit, because the water comes out of the Mikdash.' }),
    act('leaf', 'nachal-rest', 'Your friend stands on one leg. He has a cut in his foot', 'Lay a leaf on it', 'take', 'nachal-foot', { perform: 3.4, src: [Y(12), RADAK(47, 12), MD(47, 12)], done: '“Its fruit will be for eating, and its leaf for healing.” He puts his foot down carefully, and then not so carefully.' }),
    { id: 'nachal-look', type: 'watch', points: 10, seconds: 6, title: 'Look back along the banks', at: 'nachal-rest', aim: 'nachal-4', direct: 1, src: [Y(6), Y(7), Y(8)], during: 'Very many trees, on this side and on that side.', done: 'From here the water goes on east, down to the Aravah and to the sea, and the sea will be healed by it.' },
  ] });
export const missions = ['yisrael', 'levi'].map(role => ({ id: `nachal${role === 'yisrael' ? '' : '-' + role}`, building: 'shlishi', role, day: 'chol', name: 'Measure the stream', what: 'Out of Har Habayis along the water, 1,000 amos at a time, until it cannot be crossed', make: make() }));
export const effects = {};

// ---- the friend, who goes where the player goes, and the line between them
const SAID = { 'nachal-far1': [3, '“You walk, and I count. One, two, three…”'], 'nachal-over1': [.4, '“Cold!”'], 'nachal-far2': [4, '“I was at 412, and then you said something. The line knows.”'], 'nachal-over2': [.4, '“Hold up your hem. Higher. Not like that.”'], 'nachal-far3': [5, '“There is no fish yet. I am looking.”'], 'nachal-over3': [.4, '“I am shorter than you. Remember that, when you say ‘waist’.”'], 'nachal-far4': [4, '“Yechezkel didn’t have to carry the line.”'] };
let step = null, wait = 0, cord = null, was = null; const up = new T.Vector3(0, 1, 0), a = new T.Vector3(), b = new T.Vector3(), q = new T.Vector3(), o = new T.Object3D(), N = 14;
function line(w, from, to) { // hangs a little in the middle
  if (!cord) { cord = new T.InstancedMesh(new T.CylinderGeometry(.035, .035, 1, 5), new T.MeshStandardMaterial({ color: '#e6dcc2', roughness: 1 }), N); cord.frustumCulled = false; cord.geometry.userData.keep = 1; } if (cord.parent !== w.scene) w.scene.add(cord); cord.visible = !!from; if (!from) return;
  const at = (k, v) => { v.lerpVectors(from, to, k); v.y -= Math.sin(k * Math.PI) * .9; return v; }; for (let i = 0; i < N; i++) { at(i / N, a); at((i + 1) / N, b); const l = a.distanceTo(b); o.position.copy(a).lerp(b, .5); o.quaternion.setFromUnitVectors(up, q.subVectors(b, a).normalize()); o.scale.set(1, l, 1); o.updateMatrix(); cord.setMatrixAt(i, o.matrix); } cord.instanceMatrix.needsUpdate = true;
}
export function follow(w, dt) {
  { const k = w.body?.userData.kit; if (k && (w.def?.free || w.def?.id === 'nachal')) { k.staff.visible = k.pouch.visible = false; k.shoes.forEach(o => { o.visible = false; }); } } // he comes from Har Habayis, where nobody has a staff, a pouch or shoes
  const m = w.mission, h = m?.def?.id === 'nachal' ? w.helper('friend') : null, s = w.plan.nachal, me = w.me; if (!h) { if (cord) cord.visible = false; way(w, m, false); return; }
  const id = m.step?.id, g = h.g.position; way(w, m, true); if (id !== step) { step = id; wait = SAID[id]?.[0] ?? 0; h.sitting = false; } if (wait > 0 && w.live && (wait -= dt) <= 0) h.say(SAID[id][1].slice(1, -1), { who: 'man' });
  if (id === 'nachal-leaf' || id === 'nachal-look' || !id && me.x > s.g + 4000) { const t = w.plan.spots['nachal-sit']; if (!h.sitting) { h.sitting = true; if (Math.hypot(g.x - t.x, g.z - t.z) > 40) h.put(t.x - 12, t.z); h.go([[t.x, t.z]], 11).then(() => { h.face(180); }); } if (cord) cord.visible = false; return; }
  // He stays a few amos behind, with the line between them
  const long = !!m.step?.long, back = long ? 9 : 4, dir = Math.hypot(me.dx || 0, me.dz || 0) > .5 ? [me.dx, me.dz] : [1, 0]; let x = me.x - dir[0] * back + dir[1] * 1.6, z = me.z - dir[1] * back - dir[0] * 1.6; if (s.water(x, z) > WAIST) { const d = x - s.g; z = me.z < (s.north(d) + s.south(d)) / 2 ? s.north(d) - 4 : s.south(d) + 4; } const d = Math.hypot(x - g.x, z - g.z);
  if (d > 60) { h.put(x, z); was = null; } else if (d > 2.5 && (!was || Math.hypot(x - was[0], z - was[1]) > 1.5)) { was = [x, z]; h.go([[x, z]], Math.max(6, Math.min(52, d * 2.6))); }
  if (me.x > s.g - 4 && m.i >= 2 && id !== 'nachal-fruit') { const f = me.face, c = h.g.rotation.y; line(w, new T.Vector3(g.x + Math.cos(c) * .25 + Math.sin(c) * .62, g.y + 1.62, g.z - Math.sin(c) * .25 + Math.cos(c) * .62), new T.Vector3(me.x - Math.sin(f) * .5, me.eyeY + me.up + 2.1, me.z - Math.cos(f) * .5)); } else if (cord) cord.visible = false;
}
// The arrows find their way around the courts by themselves. Along the water they go straight.
let core = null; function way(w, m, ours) { if (!m) return; const out = w.zone?.startsWith('nachal') || ours && m.i >= 2; if (out && m.nav) { core = [m, m.nav]; m.nav = null; m.way = null; } else if (!out && !m.nav && core?.[0] === m) { m.nav = core[1]; m.way = null; } }

// Deeper than the waist the current takes him, and puts him back on the bank that he came from.
let drift = null; export function swept(w, s, deep) {
  const { me } = w; if (drift) { drift.t += w.calm ? 1 : 1 / 60; me.up = Math.max(me.up, deep - 1.9); me.vy = 0; } if (drift || deep < WAIST) return; const d = me.x - s.g, side = me.z < (s.north(d) + s.south(d)) / 2 ? -1 : 1; drift = { t: 0 }; w.sound.fx('pour');
  const run = (async () => { const n = w.calm ? 1 : 12, x0 = me.x; for (let i = 0; i < n; i++) { me.x = Math.min(s.x1 - 20, x0 + (i + 1) * 40 / n); me.v = 0; await w.wait(.12); } const e = me.x - s.g; me.z = side < 0 ? s.north(e) - 5 : s.south(e) + 5; me.y = me.eyeY = s.at(me.x, me.z); me.up = me.v = 0; drift = null; w.score(-5, 'Went into water that cannot be crossed', [Y(5), YOMA('77b')]); w.ui.say('The current took your feet away, and it carried you 40 amos before you got hold of the bank. It is “a stream that could not be crossed”.', [Y(5), YOMA('77b')]); })(); run.catch(() => { drift = null; });
}
