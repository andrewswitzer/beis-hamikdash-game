// The Yisrael's side of the korbanos that a Kohen brings for him. The shelamim, the todah, the minchah, the chatas and the asham, in all three Batei Mikdash. The Mishkan has them too, in its own pack.
import * as THREE from '../../../vendor/three.module.min.js';
import { CARRY, GRIPS } from '../../people/hold.js';
import { eimurim, gift } from '../../people/korban.js';
import { WHERE } from '../../data/strays.js';
import { olahNedavah } from '../../data/missions/yisrael-olah.js';
import { missions as rishon } from '../rishon/missions.js';
import { missions as shlishi } from '../shlishi/missions.js';
import { ease, on, give } from '../days/kit.js';
import { LOAVES } from '../seudah/things.js';
import * as flour from './minchah.js';
import * as sorry from './chatas.js';
import * as debt from './asham.js';
import * as errs from './errs.js';
import { chooseAveirah } from '../../data/missions/aveiros.js';
import { chooseAsham } from '../../data/missions/ashamos.js';
import { shelamim, todah, todahIntro, todahSrc, helpers, holds, place, intro, introSrc } from './steps.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), { sin, PI } = Math;
WHERE['yisrael-shelamim'] = WHERE['yisrael-todah'] = WHERE['yisrael-minchah'] = WHERE['yisrael-olah']; // the same way up, with the same stray thoughts

const KIND = { shelamim: { steps: shelamim, intro, base: { id: 'yisrael-shelamim', type: 'shelamim', title: 'Bring your shelamim', finished: 'Your shelamim has been offered', introSrc } },
  todah: { steps: todah, intro: todahIntro, base: { id: 'yisrael-todah', type: 'todah', title: 'Bring your todah', finished: 'Your todah has been offered', introSrc: todahSrc } } };
for (const k of Object.values(KIND)) Object.assign(k.base, { sheep: 'follow', helpers, holds: holds() });
KIND.minchah = { steps: flour.minchah, way: { gate: { title: 'Bring your flour up to the northern gate of the outer court' } }, intro: flour.intro, inside: 'This is the inner court. Here you can prepare your minchah.', place: flour.place, base: { id: 'yisrael-minchah', type: 'minchah', minchah: 'soles', owns: true, title: 'Bring your minchah', finished: 'Your minchah has been offered', introSrc: flour.introSrc, sheep: 'away', helpers: flour.helpers, holds: flour.holds } };
// `draw` makes the kind that depends on what the player picked: the aveirah for which he brings his chatas.
KIND.chatas = { place: sorry.place, draw(seed, o) { const a = sorry.sinOf(seed, o); return { ...this, intro: sorry.introOf(a), steps: (s, q) => sorry.chatas(s, { ...q, sin: a }), base: { ...sorry.base, sin: a.id, introSrc: sorry.srcOf(a) } }; } };
KIND.asham = { place: debt.place, draw(seed, o) { const a = debt.sinOf(seed, o); return { ...this, intro: debt.introOf(a), steps: (s, q) => debt.asham(s, { ...q, sin: a }), base: { ...debt.base, helpers: debt.helpersOf(a), sin: a.id, introSrc: debt.srcOf(a) } }; } };
const drawn = f => k => (seed, o) => f(k.draw ? k.draw(seed, o) : k)();
const ready = k => `${k.intro} You have immersed, and the morning tamid has been offered. Follow the arrows and do each thing you are told.`, CARRIED = { lamb: { source: null, also: null, src: [['Zevachim 5:7', 'https://www.sefaria.org/Mishnah_Zevachim.5.7']], done: 'He takes it into the Azarah for you. You will meet it inside.' } };
const of = (list, id) => list.find(m => m.id === id).make();
const sheini = drawn(k => () => ({ ...k.base, intro: ready(k), steps: k.steps(olahNedavah.steps, { by: CARRIED }), place: k.place || place }));
const first = drawn(k => () => ({ ...k.base, intro: `${ready(k)} This is the Bayis that Shlomo built.`, steps: k.steps(of(rishon, 'rishon-olah').steps, { yard: 'your place', by: CARRIED, inside: k.inside }), place: k.place || place }));
const third = drawn(k => () => {
  const olah = of(shlishi, 'shlishi-yisrael-olah'), steps = k.steps(olah.steps, { yard: 'Yisrael’s part of the court', out: false, inside: k.inside, by: k.way });
  return { ...k.base, id: `shlishi-${k.base.id}`, intro: `${k.intro} Follow the arrows, and do each thing you are told.`, steps, place(p, w) { olah.place(p, w); for (const id of ['court', 'out']) { const s = steps.find(q => q.id === id), o = olah.steps.find(q => q.id === id); s.grant = o.grant; s.revoke = o.revoke; } (k.place || place)(p); } }; // which gate is open decides where he goes in
});

// ---- the tenufah of two people: it comes onto his hands, and the hands of the kohen stay underneath
const FOUR = Object.keys(LOAVES), SMALL = .62;
// The breads of the meal (src/packs/seudah), with round edges, so that in a pile each one can be seen by itself.
const round = (r, h) => new THREE.LatheGeometry([[0, 0], [r * .8, 0], [r * .94, h * .14], [r, h * .42], [r * .95, h * .75], [r * .78, h * .95], [0, h]].map(p => new THREE.Vector2(...p)), 24), SHAPE = { chalah: [.34, .13], rakik: [.43, .036], revuchah: [.29, .17] };
const one = k => { const l = LOAVES[k](); if (SHAPE[k]) { l.geometry = round(...SHAPE[k]); l.position.y = 0; } return l; };
const loaf = (k, n = 0) => { const g = new THREE.Group(), l = one(k); l.material.color.multiplyScalar(1 - .07 * (n * 3 % 4)); g.add(l); g.scale.setScalar(SMALL); return g; }, ON = [[.02, .47, -.22], [.02, .47, .2], [.02, .56, .2], [.02, .59, .2]]; // where the four breads lie on the meat
const gifts = () => { const g = new THREE.Group(), e = eimurim(), f = gift(); g.add(e, f); for (const h of e.userData.pieces) if (/kidneys|lobe/.test(h.userData.kind)) h.position.y += .07; const b = g.userData.bread = new THREE.Group(); FOUR.forEach((k, i) => { const l = loaf(k); l.position.set(...ON[i]); b.add(l); }); b.visible = false; g.add(b); return g; }; // on his hands, without a vessel: the fats, then the chest and the thigh, then the kidneys and the lobe (Rambam, Maaseh Hakorbanos 9:8)
CARRY['owner-gifts'] = CARRY.portion; GRIPS['owner-gifts'] = GRIPS.portion;
const his = a => a.c?.partner ? a.c.partner.localToWorld(V(.9, 2.05, 0)) : a.B(1.4, 2.05, 0);
const spot = (a, k, from = .26) => { const u = Math.max(0, (k - from) / (.98 - from)), p = u * PI * 4; return his(a).lerp(a.B(.86 + (u < .5 ? .24 * sin(p) : 0), 2.05 + (u >= .5 ? .4 * sin(p) : 0), 0), ease((k - .04) / .16)); };
const under = (a, k, from = .26) => { const p = spot(a, k, from), u = (k - from) / (.98 - from); if (u >= .5) p.y += .2 * sin(u * PI * 4); return p; }; // arms bend less than the point they reach for, so on the way up and down they aim further
// With a todah the kohen takes four breads from the stand at his right, one of each kind, and lays them on top. Then his hand goes underneath, and they wave it all.
const T0 = .5, PICK = .16, EACH = .078, flight = (k, i) => (k - PICK - i * EACH) / EACH;
const loafAt = (g, k, i) => { const s = stand.userData.top[i].getWorldPosition(V()), q = g.localToWorld(V(...ON[i])), f = ease((flight(k, i) - .4) / .55); return s.lerp(q, f).add(V(0, .45 * sin(f * PI), 0)); };
const busy = k => k < PICK || k > PICK + 4 * EACH ? -1 : Math.min(3, Math.floor((k - PICK) / EACH));
const take = give('meat', true);
export const scenes = {
  'owner-tenufah': { len: 9, talk: 1, pose: () => null, shots: [[0, [.9, 3.5, 4.5], [.9, 2.2, 0], { to: [.9, 3.2, 3.7], free: 1 }], [.6, [.4, 2.1, 3.9], [.9, 2.5, 0], { to: [.9, 1.9, 3.7], free: 1 }]], beats: [[.03, 'Onto your hands'], [.17, 'His hands under yours'], [.28, 'Out'], [.4, 'And back'], [.64, 'Up'], [.76, 'And down']],
    hands: (a, c, k) => { const p = under(a, k); return { L: p.clone().add(V(0, -.05, 0)).addScaledVector(a.right, -.17), R: p.add(V(0, -.05, 0)).addScaledVector(a.right, .17), k: on(k, .05, .99, .05) }; },
    partner: (g, k, t, a) => { const p = under(a, k).add(V(0, -.18, 0)); a.reach(g, 'R', p.clone().addScaledVector(a.right, -.16), 1 - ease((k - .97) / .03) * .5); a.reach(g, 'L', p.addScaledVector(a.right, .16), 1 - ease((k - .97) / .03) * .5); } },
  'owner-tenufah4': { len: 13, talk: 1, pose: () => null, shots: [[0, [.6, 4.3, -4.3], [1.5, 1.9, -.5], { to: [.8, 4, -3.7], free: 1 }], [.5, [.9, 3.5, 4.5], [.9, 2.2, 0], { to: [.9, 3.2, 3.7], free: 1 }], [.74, [.4, 2.1, 3.9], [.9, 2.5, 0], { to: [.9, 1.9, 3.7], free: 1 }]], beats: [[.02, 'Onto your hands'], [PICK, 'One bread of each kind'], [.48, 'His hands under yours'], [.53, 'Out'], [.6, 'And back'], [.76, 'Up'], [.86, 'And down']],
    hands: (a, c, k) => { const p = under(a, k, T0); return { L: p.clone().add(V(0, -.05, 0)).addScaledVector(a.right, -.17), R: p.add(V(0, -.05, 0)).addScaledVector(a.right, .17), k: on(k, .03, .99, .04) }; },
    partner: (g, k, t, a) => { const p = under(a, k, T0).add(V(0, -.18, 0)), i = busy(k), pile = a.props.get('owner-gifts'); a.reach(g, 'L', p.clone().addScaledVector(a.right, .16), 1 - ease((k - .97) / .03) * .5); if (i >= 0 && stand && pile) { const f = flight(k, i); a.reach(g, 'R', loafAt(pile, k, i).add(V(0, .08, 0)), f < .3 ? ease(f / .3) : 1 - ease((f - .92) / .08) * .5); } else a.reach(g, 'R', p.addScaledVector(a.right, -.16), k < PICK ? 1 - ease((k - PICK + .03) / .03) * .5 : ease((k - PICK - 4 * EACH) / .03)); } },
  'owner-take': take.scene };
export const shows = { 'owner-tenufah': { run(a, c) { a.hold('owner-gifts', spot(a, c.k), { size: 1.15, grip: false }).userData.bread.visible = false; } },
  'owner-tenufah4': { run(a, c) { const g = a.hold('owner-gifts', spot(a, c.k, T0), { size: 1.15, grip: false }); g.updateMatrixWorld(true); g.userData.bread.visible = false; if (stand) FOUR.forEach((k, i) => { const go = flight(c.k, i) > .4; stand.userData.top[i].visible = !go; if (go) a.hold(`owner-${k}`, loafAt(g, c.k, i), { size: 1.15 * SMALL, grip: false }); }); } }, 'owner-take': take.show };
const cues = { 'owner-tenufah': [[.3, 'swish'], [.44, 'swish'], [.66, 'swish'], [.8, 'swish']], 'owner-tenufah4': [[.55, 'swish'], [.65, 'swish'], [.79, 'swish'], [.88, 'swish']] };

// ---- the forty breads of a todah, on a wooden stand next to the kohen: ten of each kind, so that whoever counts them finds forty
let stand = null;
const PLACES = { chametz: [...[-1, -.44, .12].flatMap(x => [[x, 0, -.27], [x, 0, .27]]), ...[-.72, -.16].flatMap(x => [[x, .27, -.2], [x, .27, .2]])], chalah: [.62, 1.06].flatMap(x => [0, 1, 2, 3, 4].map(n => [x, n * .083, -.3])), rakik: [...Array(10)].map((_, n) => [.64, n * .024, .24]), revuchah: [.06, .43].flatMap(z => [0, 1, 2, 3, 4].map(n => [1.08, n * .107, z])) };
function makeStand() {
  const g = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ color: '#7d5a38', roughness: .9 }), cloth = new THREE.MeshStandardMaterial({ color: '#efe6d2', roughness: 1 }), box = (w, h, d, x, y, z, m = wood) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; g.add(q); };
  box(2.8, .1, 1.24, 0, 1.05, 0); box(2.7, .02, 1.14, 0, 1.11, 0, cloth); for (const x of [-1.28, 1.28]) for (const z of [-.5, .5]) box(.11, 1, .11, x, .5, z);
  g.userData.top = FOUR.map(k => { let last; for (const [n, p] of PLACES[k].entries()) { last = loaf(k, n); last.position.set(p[0] + (k === 'chametz' ? 0 : .025 * sin(n * 2.3)), 1.12 + p[1], p[2] + (k === 'chametz' ? 0 : .025 * sin(n * 3.7 + 1))); g.add(last); } return last; }); return g;
}
const breads = { id: 'owner-breads', tick(dt, w) {
  const d = w.def, at = x => d.steps.findIndex(s => s.id.replace(/^mishkan-/, '') === x), i = w.mission?.i, p = w.plan.spots['owner-kohenAt'], n = w.mission && d?.type === 'todah' && d.holds && p ? at('loaves') : -1, yes = n >= 0 && i >= n && i < at('part');
  if (!yes) { if (stand) w.scene.remove(stand); stand = null; return; }
  if (!stand) { stand = makeStand(); stand.scale.setScalar(w.scale); stand.position.set(p.x + .85 * w.scale, p.y ?? 0, p.z + 1.6 * w.scale); w.scene.add(stand); stand.updateMatrixWorld(true); }
  if (w.acts.name !== 'owner-tenufah4') for (const l of stand.userData.top) l.visible = i <= at('tenufah');
} };

// ---- where the kohanim are follows from the step, so going back in time and skipping both work
let seen = null;
const system = { id: 'owner-kohanim', tick(dt, w) {
  const m = w.mission, d = w.def, dam = w.helper('dam'), k = w.helper('kohen'); if (!m || !d?.holds || !dam || !k || !w.plan.spots['owner-kohenAt']) { seen = null; return; }
  if (seen?.m === m && seen.i === m.i) return; const was = seen; seen = { m, i: m.i }; const at = id => d.steps.findIndex(s => s.id.replace(/^mishkan-/, '') === id), P = w.plan.spots, still = () => seen?.m === m && seen.i === i, i = m.i, t = P['owner-kohenAt'], g = P['owner-giveAt'];
  dam.hide(); dam.pose(null);
  if (i === at('wait')) { const a = P.kohenSide, ne = P.neCorner, sw = P.swCorner, north = [sw.x, Math.min(ne.z, a.z)], fling = () => { dam.pose('reach'); w.sound.fx('swish'); return w.wait(.6).then(() => dam.pose(null)); }; dam.put(a.x, a.z, 0, a.y); dam.show(); dam.go([[ne.x, ne.z]], 6).then(() => still() && fling().then(() => still() && dam.go([north, [sw.x, sw.z]], 9).then(() => still() && fling()))); }
  if (at('bread') >= 0 && i >= at('bread') - 1 && i <= at('bread')) { k.put(g.x, g.z, 0, g.y); k.show(); return; }
  if (at('bread') >= 0 && was?.i === at('bread') && i === was.i + 1) { k.show(); k.go([[t.x, t.z]], 6).then(() => still() && k.hide()); return; }
  if (i <= at('wait')) return k.hide();
  if (i === at('tenufah') || i === at('loaves')) { k.put(t.x, t.z, 0, t.y); k.show(); }
  else if (i === at('stand')) { const r = P.rampFoot; if (was?.i !== i - 1) k.put(t.x, t.z, 0, t.y); k.show(); k.go([[t.x, r.z], [r.x, r.z]], 7).then(() => still() && k.hide()); }
  else if (i === at('part')) { k.put(t.x, t.z, 0, t.y); k.show(); k.go([[g.x, g.z]], 5).then(() => k.face(0)); }
  else if (was && !(k.g.visible && was.i === i - 1)) { k.put(g.x, g.z, 0, g.y); k.show(); }
} };

// Where the way up doesn't begin with the bench outside, he has already left his staff, his shoes and his money there: nobody goes up with them (Rambam, Beis HaBechirah 7:2, Berachos 54a).
const bare = { id: 'owner-bare', tick(dt, w) { const d = w.def, k = w.body.userData.kit; if (!k || !w.mission || !/yisrael-(olah|shelamim|todah|minchah|chatas|asham)$/.test(d?.id || '') || d.steps.some(s => s.id === 'staff')) return; k.staff.visible = k.pouch.visible = false; for (const s of k.shoes) s.visible = false; } };

const M = (id, building, make, name, what, o) => ({ id, building, role: 'yisrael', day: 'chol', name, what, make: (...a) => errs.withErrs(make(...a)), ...o });
export default { id: 'owner', props: { 'owner-gifts': gifts, ...Object.fromEntries(FOUR.map(k => [`owner-${k}`, () => one(k)])) }, scenes: { ...scenes, ...flour.scenes, ...debt.scenes }, shows: { ...shows, ...flour.shows, ...debt.shows }, cues, systems: [system, breads, flour.system, sorry.system, bare, errs.system], screens: { 'owner-err': errs.screen }, missions: [
  M('yisrael-shelamim', 'sheini', sheini(KIND.shelamim), 'Bring your shelamim', 'Lean on it, do the tenufah together with a kohen, and take home your meat', { key: 'yisrael-shelamim' }),
  M('rishon-yisrael-shelamim', 'rishon', first(KIND.shelamim), 'Bring your shelamim', 'Part for the Mizbeach, part for the kohanim, and the rest for you and your family', { key: 'yisrael-shelamim' }),
  M('shlishi-yisrael-shelamim', 'shlishi', third(KIND.shelamim), 'Bring your shelamim', 'Your hands, with the hands of a kohen under them'),
  M('yisrael-todah', 'sheini', sheini(KIND.todah), 'Bring your todah', 'You came home safely from the sea. Give thanks, with a lamb and forty breads', { key: 'yisrael-todah' }),
  M('rishon-yisrael-todah', 'rishon', first(KIND.todah), 'Bring your todah', 'A lamb and forty breads, of four kinds. Which of them are for the kohen?', { key: 'yisrael-todah' }),
  M('shlishi-yisrael-todah', 'shlishi', third(KIND.todah), 'Bring your todah', 'Forty breads, one evening, and many guests'),
  M('yisrael-minchah', 'sheini', sheini(KIND.minchah), 'Bring your minchah', 'Only flour, oil and levonah. You prepare it with your own hands', { key: 'yisrael-minchah' }),
  M('rishon-yisrael-minchah', 'rishon', first(KIND.minchah), 'Bring your minchah', 'You can’t afford a lamb. Mix the oil into the flour yourself', { key: 'yisrael-minchah' }),
  M('shlishi-yisrael-minchah', 'shlishi', third(KIND.minchah), 'Bring your minchah', 'One gives much, and another gives little'),
  M('yisrael-chatas', 'sheini', sheini(KIND.chatas), 'Bring your chatas', 'You did something by mistake, and you want to put it right', { key: 'yisrael-chatas', choose: chooseAveirah() }),
  M('rishon-yisrael-chatas', 'rishon', first(KIND.chatas), 'Bring your chatas', 'You did something by mistake, and you want to put it right', { key: 'yisrael-chatas', choose: chooseAveirah() }),
  M('shlishi-yisrael-chatas', 'shlishi', third(KIND.chatas), 'Bring your chatas', 'You did something by mistake, and you want to put it right', { choose: chooseAveirah() }),
  M('yisrael-asham', 'sheini', sheini(KIND.asham), 'Bring your asham', 'First you give back what you took, and then you bring a ram', { key: 'yisrael-asham', choose: chooseAsham() }),
  M('rishon-yisrael-asham', 'rishon', first(KIND.asham), 'Bring your asham', 'First you give back what you took, and then you bring a ram', { key: 'yisrael-asham', choose: chooseAsham() }),
  M('shlishi-yisrael-asham', 'shlishi', third(KIND.asham), 'Bring your asham', 'First you give back what you took, and then you bring a ram', { choose: chooseAsham() })] };
