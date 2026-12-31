// Rinsing the innards and the legs at one of the ten stands: he holds the dish out before the stand, and water runs over it, three times or more. Where the water comes out is not shown, because how it was drawn from a basin so high up is not written.
import * as THREE from '../../../vendor/three.module.min.js';
const S = Math.sin, ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, on = (k, a, b, s = .06) => ease((k - a) / s) * ease((b - k) / s), V = (x, y, z) => new THREE.Vector3(x, y, z), GAP = 3.3;
const pours = [[.14, .34], [.42, .62], [.7, .9]];
export const scenes = { 'rishon-rinse': { len: 7, to: GAP, pose: () => null, beats: [[.14, 'Once'], [.42, 'Twice'], [.7, 'Three times']],
  shots: [[0, [-1.5, 3.3, 3.2], [1.1, 1.9, 0], { to: [-1.1, 3.1, 2.7] }], [.5, [.2, 3.7, -2.9], [1.1, 1.8, 0], { to: [.3, 3.4, -2.5] }]],
  root: (a, c, k) => { const d = Math.max(0, a.S.d - GAP * a.s) * ease(k / .12); return { x: a.S.x + a.S.f.x * d, z: a.S.z + a.S.f.z * d }; },
  limbs(b, k, t, q) { b.spine.rotation.z -= .16 * on(k, .06, .96) * q; b.head.rotation.z -= .25 * on(k, .06, .96) * q; } } };
export const shows = { 'rishon-rinse': { run(a, c, dt) {
  const k = c.k, out = on(k, .06, .97, .1), wet = pours.some(([x, y]) => k > x && k < y), at = a.carryAt(c.body, 'innards').addScaledVector(a.fwd, .32 * out).add(V(0, (-.12 + (wet ? .025 * S(a.t * 16) : 0)) * out, 0)).addScaledVector(a.right, (wet ? .03 * S(a.t * 9) : 0) * out);
  a.hold('innards', at, { size: a.size('innards'), amt: 1 });
  if (wet) { const top = at.clone().addScaledVector(a.fwd, .5).add(V(0, 2.6, 0)); a.flow(0, top, a.fwd.clone().multiplyScalar(-.9).setY(-1.5), at.y + .16, .06, '#a9d2da', true); if (Math.random() < dt * 60) { const e = at.clone().add(V((Math.random() - .5) * .7, .05, (Math.random() - .5) * .7)); a.drop(e, V((Math.random() - .5) * 1.4, .3, (Math.random() - .5) * 1.4), '#a9d2da', .026, { floor: a.y, life: 1.2 }); } }
  pours.forEach(([x], i) => a.at(x, 'w' + i, () => a.sound.fx?.('water', { vol: .6 })));
  a.at(.3, 'wet', () => a.mark('rinse', V(at.x, a.y, at.z), V(0, 1, 0), '#4d5a58', .9, { opacity: .35, stay: 40 }));
} } };
