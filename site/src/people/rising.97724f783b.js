import * as THREE from '../../vendor/three.module.min.js';
import { CM } from './figure.js';
import { armTo } from './motion.js';
// Getting up from the floor, and lying down on it the same way back: he lies on his back, sits up with a hand behind him, draws his feet in, crouches over them, and stands.
// Places are in centimeters in front of (+) or behind (-) the place where he stands, and over the floor. Angles are radians, and a positive one leans back.
const { sin, cos, atan2, acos, hypot, max, min, PI } = Math, ease = x => { x = max(0, min(1, x)); return x * x * (3 - 2 * x); };
// Seconds that it takes. Somebody old needs more.
export const RISE = 2.4;
const AT = [0, .13, .32, .47, .62, .79, 1]; // lying, the knees come up, sitting, the feet drawn in, crouching, half up, standing
const KEYS = {
  x: [-31, -33, -34, -30, -20, -11, 0], y: [24, 20, 17, 21, 40, 66, 93], back: [1.5, 1.32, .34, -.2, -.5, -.42, 0], // the hips, and how they lean
  spine: [0, -.16, -.5, -.62, -.55, -.38, 0], head: [0, -.3, -.12, .3, .5, .3, 0], twist: [0, -.12, -.3, -.2, -.05, 0, 0],
  lx: [54, 42, 22, 4, 0, 0, 0], ly: [18, 9, 8, 8, 8, 8, 8], lp: [1.5, .5, .12, 0, 0, 0, 0], // the left ankle, and how far its toes point up
  rx: [54, 50, 32, 0, -9, -8, 0], ry: [18, 13, 8, 9, 13, 11, 8], rp: [1.5, .9, .2, -.15, -.5, -.3, 0], // the right one follows, and stays a little behind on its toes
  open: [0, .06, .2, .26, .24, .14, 0], hitch: [0, .1, .5, .6, .45, .25, 0]
};
// The hands: [forward, up, out], and how much they are held there.
const HANDS = { L: [[-20, 20, 24, 0], [-14, 22, 26, .6], [-4, 35, 16, 1], [5, 36, 16, 1], [30, 41, 15, 1], [15, 53, 17, .9], [4, 80, 20, 0]], R: [[-30, 14, 28, 0], [-56, 5, 30, .8], [-62, 5, 31, 1], [-46, 5, 31, 1], [24, 42, 22, 1], [14, 55, 17, .9], [4, 80, 20, 0]] };
// A smooth way through the values, which never goes past any of them.
function through(v) {
  const n = v.length, d = [], m = [0]; for (let i = 0; i < n - 1; i++) d.push((v[i + 1] - v[i]) / (AT[i + 1] - AT[i])); for (let i = 1; i < n - 1; i++) m.push(d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i])); m.push(0);
  return s => { let i = n - 2; while (i && AT[i] > s) i--; const h = AT[i + 1] - AT[i], u = (s - AT[i]) / h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * v[i] + (u3 - 2 * u2 + u) * h * m[i] + (3 * u2 - 2 * u3) * v[i + 1] + (u3 - u2) * h * m[i + 1]; };
}
const way = Object.fromEntries(Object.entries(KEYS).map(([k, v]) => [k, through(v)])), hand = Object.fromEntries(Object.entries(HANDS).map(([k, v]) => [k, [0, 1, 2, 3].map(i => through(v.map(p => p[i])))]));
const p = new THREE.Vector3(), q = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1);
// `k` is how far he lies, from 0 (standing) to 1 (flat on his back). It is called after move() has drawn him standing.
export function rise(g, k) {
  const u = g.userData, t = u.tilt, b = u.bones; if (k < .001) { t.rotation.z = 0; t.position.set(0, 0, 0); return; }
  const s = 1 - min(1, k), at = n => way[n](s), w = ease(s / .1) * ease((1 - s) / .12), to = (r, a, v) => { r[a] += (v - r[a]) * w; }; // the first and the last moment belong to the way he lies and stands anyway
  const hx = b.hips.position.x / CM, hy = b.hips.position.y / CM, lean = at('back'), c = cos(lean), n = sin(lean), x = at('x'), y = at('y') + (hy - 93) * ease((s - .6) / .4);
  t.rotation.z = lean; t.position.set((x - hx * c + hy * n) * CM, (y - hx * n - hy * c) * CM, 0);
  for (const a of ['x', 'y', 'z']) to(b.hips.rotation, a, 0); to(b.spine.rotation, 'x', 0); to(b.spine.rotation, 'y', at('twist')); to(b.spine.rotation, 'z', at('spine')); to(b.head.rotation, 'z', at('head')); to(b.head.rotation, 'y', -at('twist') * .6);
  for (const [l, sh, f, i, o] of [[b.lL, b.sL, b.ftL, 'l', 1], [b.lR, b.sR, b.ftR, 'r', -1]]) {
    const A = hypot(sh.position.x, sh.position.y) / CM, B = hypot(f.position.x, f.position.y) / CM, ox = l.position.x / CM, oy = l.position.y / CM, dx = at(i + 'x') - x - ox * c + oy * n, dy = at(i + 'y') - y - ox * n - oy * c, d = min(hypot(dx, dy), (A + B) * .999);
    const th = atan2(dx, -dy) + acos(max(-1, min(1, (A * A + d * d - B * B) / (2 * A * d)))), kn = PI - acos(max(-1, min(1, (A * A + B * B - d * d) / (2 * A * B)))), open = at('open') * o;
    to(l.rotation, 'x', 0); to(l.rotation, 'y', open); to(l.rotation, 'z', th - lean); to(sh.rotation, 'z', -kn); to(f.rotation, 'z', at(i + 'p') - th + kn);
  }
  // the hands, from the floor and the knees back to where the arms think of them: on the upright figure
  q.setFromAxisAngle(Z, lean).multiply(b.spine.quaternion).invert();
  for (const side of ['L', 'R']) {
    const [f, up, out, amt] = hand[side].map(h => h(s)), sx = b.spine.position.x / CM, sy = b.spine.position.y / CM; p.set(f - x - sx * c + sy * n, up - y - sx * n - sy * c, side === 'L' ? -out : out).applyQuaternion(q);
    armTo(b, side === 'L', [p.x - 1 - b.aL.position.x / CM, p.y + 138 - b.aL.position.y / CM, side === 'L' ? -p.z : p.z], amt * w, .7);
  }
  if (u.mat.userData.u.hitch) u.mat.userData.u.hitch.value = max(u.mat.userData.u.hitch.value, at('hitch') * w);
}
