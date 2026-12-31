// What is on the tables, what is carried, and how somebody eats, tells his story and scours a pot.
import { T, V, std, metal, lathe, mesh, ease, on, give } from '../days/kit.js';
import { sit } from '../stories/cast.js';
import { skin, even } from '../scenery/skins.js';
import { GRIPS, CARRY } from '../../people/hold.js';
const CRUST = '#b9793c', PALE = '#e4c792';
// The breads of a todah: one kind is chametz, and three are matzah (Rambam, Ma'aseh Hakorbanos 9:17-18). The chametz ones have three times as much flour.
export const LOAVES = {
  chametz: () => mesh(new T.SphereGeometry(.44, 20, 12).scale(1, .52, 1), std(even('crust', CRUST), { map: skin('crust'), roughness: .95 }), 0, .2, 0),
  chalah: () => mesh(new T.CylinderGeometry(.33, .35, .13, 20), std(PALE), 0, .065, 0),
  rakik: () => mesh(new T.CylinderGeometry(.43, .43, .035, 22), std('#ecd9ae'), 0, .018, 0),
  revuchah: () => mesh(new T.CylinderGeometry(.27, .29, .17, 18), std('#96602c', { roughness: .45 }), 0, .085, 0) };
const clay = '#a9653f', wicker = '#a57a45';
export const plate = (full = 1) => { const g = new T.Group(), m = std('#83492c', { roughness: .55 }); g.add(lathe([[0, .02], [.3, .02], [.42, .09], [.44, .13], [.4, .12], [.28, .06], [0, .06]], std(clay, { side: T.DoubleSide }))); if (full) for (let i = 0; i < 4; i++) { const q = mesh(new T.DodecahedronGeometry(.12, 1).scale(1.2, .75, .9), m, Math.cos(i * 1.7) * .15, .13, Math.sin(i * 1.7) * .15); q.rotation.y = i; g.add(q); } return g; };
export const joint = () => { const g = new T.Group(), m = std('#7a4327', { roughness: .5 }); g.add(lathe([[0, .02], [.55, .02], [.72, .12], [.74, .17], [.68, .15], [.5, .07], [0, .07]], std(clay, { side: T.DoubleSide }))); for (const s of [-1, 1]) { const q = mesh(new T.SphereGeometry(.26, 16, 12).scale(1.45, .8, .85), m, s * .1, .25, s * .22); q.rotation.y = .3 * s; const b = mesh(new T.CylinderGeometry(.045, .055, .4, 8).rotateZ(Math.PI / 2), std('#e9dcc0'), .1 * s + s * .5, .27, s * .22); g.add(q, b); } return g; };
const basket = fill => () => { const g = new T.Group(), m = std(wicker, { roughness: 1, side: T.DoubleSide }); g.add(lathe([[0, 0], [.4, 0], [.52, .2], [.56, .42], [.6, .44], [.6, .48], [.53, .47], [.48, .2], [.36, .04], [0, .04]], m, 26)); for (let i = 0; i < 4; i++) g.add(mesh(new T.TorusGeometry(.43 + i * .035, .018, 5, 26).rotateX(Math.PI / 2), std('#8a6234', { roughness: 1 }), 0, .08 + i * .1, 0)); fill(g); return g; };
const bread = basket(g => { for (let i = 0; i < 7; i++) { const q = LOAVES[['chametz', 'chalah', 'revuchah'][i % 3]](), a = i * 2.4, r = i ? .25 : 0; q.position.x += Math.cos(a) * r; q.position.z += Math.sin(a) * r; q.position.y += .33 + (i === 0 ? .14 : .02 * i); q.rotation.z = .25 * Math.cos(a); g.add(q); } });
const pot = (metalic, full = 1) => { const g = new T.Group(), m = metalic ? metal('#c07a3c', .38) : std(clay, { side: T.DoubleSide }); g.add(lathe([[0, 0], [.45, .02], [.72, .25], [.78, .55], [.68, .85], [.62, .92], [.7, .98], [.64, .97], [.57, .9], [.7, .55], [.62, .28], [.4, .08], [0, .07]], m, 30)); for (const s of [-1, 1]) g.add(mesh(new T.TorusGeometry(.13, .035, 8, 16), m, 0, .8, s * .76)); if (full) { g.add(mesh(new T.CircleGeometry(.64, 24).rotateX(-Math.PI / 2), std('#7a4a26', { roughness: .15 }), 0, .72, 0)); for (let i = 0; i < 6; i++) g.add(mesh(new T.DodecahedronGeometry(.13, 1), std('#8a5233', { roughness: .5 }), Math.cos(i * 1.9) * .32, .74, Math.sin(i * 1.9) * .32)); } return g; };
export const potOn = (metalic = false) => { const g = new T.Group(), p = pot(metalic), stone = std('#8d857a', { roughness: 1 }); p.position.y = .5; g.add(p); for (let i = 0; i < 3; i++) { const a = i * 2.09; g.add(mesh(new T.DodecahedronGeometry(.3, 0), stone, Math.cos(a) * .58, .24, Math.sin(a) * .58)); } for (let i = 0; i < 5; i++) { const l = mesh(new T.CylinderGeometry(.06, .07, 1.1, 7).rotateZ(Math.PI / 2), std('#3a2a20', { roughness: 1 }), 0, .1, 0); l.rotation.y = i * .63; g.add(l); } const f = mesh(new T.ConeGeometry(.3, .5, 9), new T.MeshBasicMaterial({ color: new T.Color(4, 1.4, .3), transparent: true, opacity: .75 }), 0, .3, 0); f.castShadow = false; g.add(f); g.userData.fire = f; return g; };
const cutlet = () => { const g = new T.Group(); g.add(mesh(new T.CylinderGeometry(.13, .14, .05, 14), std(PALE), 0, 0, 0), mesh(new T.DodecahedronGeometry(.085, 1).scale(1.2, .7, 1), std('#83492c', { roughness: .5 }), 0, .06, 0)); return g; };
const half = s => () => { const g = new T.Group(); g.add(mesh(new T.SphereGeometry(.3, 18, 10, 0, Math.PI).scale(1, .52, 1), std(even('crust', CRUST), { map: skin('crust'), roughness: .95 })), mesh(new T.CircleGeometry(.3, 20).scale(1, .52, 1).rotateY(Math.PI), std('#f0dcb0', { roughness: 1 }))); if (s < 0) g.rotation.y = Math.PI; const o = new T.Group(); o.add(g); return o; };
export const props = { 'seudah-basket': bread, 'seudah-plate': plate, 'seudah-bite': cutlet, 'seudah-joint': joint, 'seudah-half': half(-1), 'seudah-half2': half(1), 'seudah-pot': () => pot(true, 0) };
for (const [k, like] of [['basket', 'portion'], ['joint', 'portion'], ['plate', 'portion']]) { GRIPS['seudah-' + k] = GRIPS[like]; CARRY['seudah-' + k] = { ...CARRY[like], size: 1 }; }

// ---- scenes
const serve = give('seudah-plate'), sin = Math.sin;
// He sits on the bench at his place, takes bread with meat, and eats. `w.plan.seudah.seat` says where the bench is.
let seat = null; export const seatAt = q => { seat = q; };
const mouth = k => on(k, .3, .46, .07) + on(k, .64, .8, .07);
const bite = (a, k) => a.B(.85, 1.72, .22).lerp(a.B(.36, 2.02, .03), mouth(k));
const stood = (a, k) => a.B(.7, 2.15, .25).lerp(a.B(.4, 2.86, .03), mouth(k));
const set = (a, c, k) => a.B(.85, 1.75, 0).lerp(V(c.aim.x, c.aim.y, c.aim.z), ease((k - .35) / .35));
const wide = (p, a, w) => ({ L: p.clone().addScaledVector(a.right, -w), R: p.clone().addScaledVector(a.right, w) });
export const scenes = {
  'seudah-serve': serve.scene,
  // He speaks with somebody and shows the way to the table. Nobody touches anybody: it is also used with women, and with a man who is tamei.
  'seudah-talk': { len: 3.6, talk: 1, pose: () => null, shots: [[0, [.9, 3.2, 4.4], [1, 2.3, 0], { to: [.9, 3, 3.8] }], [.5, [-.7, 3.5, 2.4], [1.9, 2.5, 0], { to: [-.4, 3.4, 2.2] }]], hands: (a, c, k) => ({ R: a.B(.8, 2.15 + .12 * sin(a.t * 4), .55).lerp(a.B(.55, 2.4, 1.25), ease((k - .5) / .15)), k: on(k, .08, .9, .1) }), partner: (g, k, t) => { g.userData.bones.head.rotation.z -= .16 * Math.max(0, sin(t * 5)) * on(k, .55, .95, .08); } },
  'seudah-break': { len: 4.4, pose: () => null, shots: [[0, [2, 3.1, 2.6], [.8, 2, 0], { to: [1.6, 2.9, 2.1] }]], hands: (a, c, k) => { const w = .3 + .22 * ease((k - .5) / .15); return { L: a.B(.85, 2, -w), R: a.B(.85, 2, w), k: on(k, .02, .95, .07) }; } },
  'seudah-eat': { len: 7, pose: () => null, root: a => seat ? { x: seat.x, z: seat.z, face: seat.face } : { x: a.S.x, z: a.S.z }, limbs: (b, k, t, q, a) => { sit(a.c.body, 1, t); b.head.rotation.z -= .12 * mouth(k) * q; }, hands: (a, c, k) => ({ R: bite(a, k), L: a.B(.8, 1.7, -.35), k: on(k, .06, .96, .08) }), shots: [[0, [3.1, 3, 2.6], [.5, 1.9, 0], { to: [2.8, 2.7, 2.2] }], [.55, [1.2, 3.6, -4.4], [.8, 1.7, .4], { to: [1.6, 3.8, -4.8] }]] },
  'seudah-stand': { len: 6, pose: () => null, limbs(b, k, t, q) { b.head.rotation.z -= .12 * mouth(k) * q; }, hands: (a, c, k) => ({ R: stood(a, k), L: a.B(.55, 2.1, -.25), k: on(k, .05, .96, .08) }), shots: [[0, [3, 3.4, 3], [.6, 2.3, 0], { to: [2.6, 3.2, 2.5] }], [.5, [-3.4, 4.4, 3], [1.2, 1.9, 0], { to: [-3, 4.2, 3.6] }]] },
  'seudah-set': { len: 3.6, to: 1.2, pose: () => null, shots: [[0, [-.5, 3.2, 4], [.9, 1.8, 0], { to: [-.8, 3, 3.3] }]], hands: (a, c, k) => ({ ...wide(set(a, c, k), a, .45), k: on(k, .01, .8, .08) }) },
  'seudah-tell': { len: 8, talk: 1, pose: () => null, shots: [[0, [5.6, 3.6, 3.4], [0, 2.5, 0], { to: [4.8, 3.3, 2.6] }], [.45, [-2.6, 4, 2], [5, 1.9, 0], { to: [-2.4, 3.8, 1.2] }]], hands: (a, c, k) => ({ R: a.B(.95, 2.35 + .3 * sin(a.t * 2.1), .55 + .15 * sin(a.t * 1.3)), L: a.B(.9, 2.2 + .28 * sin(a.t * 1.7 + 2), -.5), k: on(k, .05, .95, .08) }), limbs(b, k, t, q) { b.head.rotation.y += .4 * sin(t * .8) * q; } },
  'seudah-spice': { len: 3.8, pose: () => null, shots: [[0, [1.9, 3.1, 3.2], [1, 1.2, 0], { to: [1.6, 2.7, 2.6] }]], hands: (a, c, k) => { const p = V(c.aim.x, c.aim.y + .75, c.aim.z), r = .22; return { R: a.B(.6, 1.6, .3).lerp(p.clone().add(V(Math.cos(a.t * 5) * r, 0, Math.sin(a.t * 5) * r)), ease(k / .25)), k: on(k, .03, .95, .08) }; } },
  'seudah-scour': { len: 5.4, pose: () => null, shots: [[0, [2.2, 3, 2.6], [.9, 1.7, 0], { to: [1.8, 2.7, 2.1] }]], hands: (a, c, k) => ({ L: a.B(.85, 1.75, -.4), R: a.B(.85 + .22 * Math.cos(a.t * 9), 2.1, .05 + .22 * sin(a.t * 9)), k: on(k, .02, .96, .06) }) } };
export const shows = {
  'seudah-serve': serve.show,
  'seudah-eat': { run(a, c) { if (c.k > .08 && c.k < .8) a.hold('seudah-bite', bite(a, c.k).add(V(0, .06, 0)), { size: c.k > .42 ? .75 : 1.05 }); } },
  'seudah-stand': { run(a, c) { if (c.k > .07 && c.k < .8) a.hold('seudah-bite', stood(a, c.k).add(V(0, .06, 0)), { size: c.k > .42 ? .75 : 1.05 }); } },
  'seudah-set': { run(a, c) { if (c.k < .72) a.hold('seudah-basket', set(a, c, c.k), { size: 1 }); } }, 'seudah-tell': { run() {} }, 'seudah-talk': { run() {} },
  'seudah-break': { run(a, c) { const w = .14 + .22 * ease((c.k - .5) / .15); if (c.k > .08 && c.k < .92) for (const s of [-1, 1]) a.hold('seudah-half' + (s < 0 ? '' : '2'), a.B(.88, 2.02, s * w), { size: 1 }); } },
  'seudah-spice': { run(a, c, dt) { if (c.k > .25 && c.k < .85 && Math.random() < dt * 60) a.drop(a.R.clone(), V((Math.random() - .5) * .4, -.6, (Math.random() - .5) * .4), '#6f7a3a', .025, { floor: c.aim.y, wet: false, rest: 1, life: 1.4 }); } },
  'seudah-scour': { run(a, c, dt) { a.hold('seudah-pot', a.B(.95, 1.1, 0), { size: 1 }); if (Math.random() < dt * 45) a.drop(a.R.clone(), V((Math.random() - .5) * 1.2, .8, (Math.random() - .5) * 1.2), '#bfe0ee', .035, { floor: a.y + .02, wet: true, rest: 1, life: 1.4 }); } } };
