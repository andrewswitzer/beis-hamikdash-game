// The roads up to Yerushalayim. A road is a list of pieces: [length, turn in degrees (to the right is above 0), slope, half its width], and from it come the middle line, the heights and the bends.
// One always goes toward +z, whichever side of the city one comes from. How the roads really ran, and every bend in them, is a guess.
// The race is only the last stretch: on erev Pesach nobody may still be fifteen mil or more from the city in the morning (Rambam, Korban Pesach 5:8–9). So the road from Yafo begins at Beis Choron.
import { clamp } from '../../games/kit.js';
const D = 2, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const R = (radius, deg, slope = 0, half = 8) => [Math.abs(deg) * Math.PI / 180 * radius, deg, slope, half], S = (len, slope = 0, half = 8) => [len, 0, slope, half];

export const ROADS = {
  galil: { id: 'galil', name: 'The road from the Galil', what: 'Wide bends between green hills. A good road to begin with', biome: 'galil', wind: .15, verge: 13, hard: 1, view: 0,
    p: [S(170), R(150, 40), S(60, -.03), R(130, -70), S(90, .02), R(110, 60), S(60), R(80, -75, .03), S(50, .05), R(70, 85), S(140, -.05), R(95, -60, -.03), R(75, 70), S(70, .04), R(60, -95, .05), S(80, .04), R(55, 100, .02), S(200, -.02, 9), R(90, -50), R(70, 60, .04), S(60, .06), R(48, -80, .05), S(50, .05), R(48, 80, .05), S(190, .05, 9)] },
  chevron: { id: 'chevron', name: 'The road from Chevron', what: 'Fast, between walls of vineyards, up and down over the hills', biome: 'vines', wind: -.5, verge: 5, hard: 2, view: Math.PI, walls: true,
    p: [S(190, -.04), R(120, -45, -.05), S(80, .06), R(90, 70, .05), R(90, -70, -.04), S(120, -.09), R(65, 80, -.05), S(60, .07), R(55, -80, .07), S(50), R(42, -45), R(42, 90), R(42, -45), S(200, -.08), R(70, -70, -.03), S(60, .06), R(38, 95, .06), S(70, .04), R(50, -75, .02), S(110, -.07), R(60, 60, -.04), R(45, -70, .05), S(70, .08), R(60, 55, .06), S(200, .05, 9)] },
  yafo: { id: 'yafo', name: 'The road from Yafo', what: 'First the climb of Beis Choron, where the road is narrow. Then the high plain, as fast as you can', biome: 'hills', wind: 0, verge: 9, hard: 3, view: -Math.PI / 2, narrow: true,
    p: [S(170, .03, 9), R(60, 60, .05), S(60, .09, 6), R(34, -120, .09, 6.5), S(70, .12, 5), R(28, 135, .09, 7), S(75, .13, 4.6), R(27, -140, .09, 7), S(70, .13, 4.6), R(30, 130, .09, 7), S(60, .1, 5), R(50, -65, .06), S(330, .005, 9), R(200, 35, 0, 9), S(210, 0, 9), R(140, -50, .01, 9), S(110, .02), R(80, 55, -.03), S(80, -.05), R(45, -75, .03), R(55, 70, .04), S(190, .05, 9)] },
  yericho: { id: 'yericho', name: 'The road from Yericho', what: 'Up out of the desert, one sharp bend after another. The hardest of them all', biome: 'desert', wind: .3, verge: 8, hard: 4, view: Math.PI / 2,
    p: [S(150, .02, 9), R(70, 65, .05), S(50, .07), R(30, -140, .09, 7.5), S(60, .1, 6.5), R(26, 165, .08, 7.5), S(80, .11, 6.5), R(24, -170, .08, 7.5), S(70, .1, 6.5), R(28, 150, .08, 7.5), S(40, .06), R(50, -70, .04), S(130, -.06), R(36, 100, -.02), S(40, .06), R(28, -130, .07, 7.5), S(45, .08, 7), R(24, 160, .07, 7.5), S(55, .08, 7), R(30, -120, .06, 7.5), S(90, .05), R(60, 55, .04), R(48, -60, .04), S(170, .06, 9)] },
};
export const ROAD_ORDER = ['galil', 'chevron', 'yafo', 'yericho'];

const smooth = (a, w) => { const n = a.length, o = new Float64Array(n), sum = new Float64Array(n + 1); for (let i = 0; i < n; i++) sum[i + 1] = sum[i] + a[i]; for (let i = 0; i < n; i++) { const p = Math.max(0, i - w), q = Math.min(n - 1, i + w); o[i] = (sum[q + 1] - sum[p]) / (q - p + 1); } return o; };

export function lay(road) {
  const curve = [], grade = [], half = []; let total = 0; for (const p of road.p) total += p[0]; const n = Math.ceil(total / D) + 1; let i = 0, end = 0;
  for (const [len, deg, g, h] of road.p) { end += len; const k = deg * Math.PI / 180 / len; for (; i * D < end && i < n; i++) { curve.push(k); grade.push(g); half.push(h); } } while (curve.length < n) { curve.push(0); grade.push(grade.at(-1)); half.push(half.at(-1)); }
  const K = smooth(smooth(curve, 4), 3), A = smooth(smooth(grade, 12), 8), W = smooth(half, 5), X = new Float64Array(n), Z = new Float64Array(n), H = new Float64Array(n), Y = new Float64Array(n);
  for (let j = 1; j < n; j++) { H[j] = H[j - 1] + (K[j] + K[j - 1]) / 2 * D; const m = (H[j] + H[j - 1]) / 2; X[j] = X[j - 1] - Math.sin(m) * D; Z[j] = Z[j - 1] + Math.cos(m) * D; Y[j] = Y[j - 1] + (A[j] + A[j - 1]) / 2 * D; }
  { const turn = -Math.atan2(-X[n - 1], Z[n - 1]), c = Math.cos(turn), q = Math.sin(turn); for (let j = 0; j < n; j++) { const x = X[j], z = Z[j]; X[j] = x * c - z * q; Z[j] = z * c + x * q; H[j] += turn; } } // the city lies straight ahead, on the whole
  const mid = (Math.min(...X) + Math.max(...X)) / 2, low = Math.min(...Z); for (let j = 0; j < n; j++) { X[j] -= mid; Z[j] += 70 - low; }
  const length = (n - 1) * D, val = (a, s) => { const q = clamp(s / D, 0, n - 1.0001), j = q | 0; return a[j] + (a[j + 1] - a[j]) * (q - j); };
  const t = { road, length, finish: length - 60, D, n, X, Z, Y, H, K, wind: road.wind, half: s => val(W, s), slope: s => val(A, s), curve: s => val(K, s), y: s => val(Y, s), head: s => val(H, s), dx: s => -Math.sin(val(H, s)), dz: s => Math.cos(val(H, s)), verge: () => road.verge,
    at(s, u = 0) { const over = s < 0 ? s : s > length ? s - length : 0, h = val(H, s); return { x: val(X, s) - Math.sin(h) * over - Math.cos(h) * u, z: val(Z, s) + Math.cos(h) * over - Math.sin(h) * u, h, y: val(Y, s) }; },
    // Where on the road a point is, searching near where it was a moment ago. Whoever may cut across the hill is looked for farther on.
    near(x, z, from, cuts) { const a = Math.max(0, Math.floor(from / D) - 8), b = Math.min(n - 2, Math.floor(from / D) + (cuts ? 90 : 14)); let best = 1e18, at = a, k = 0; for (let j = a; j <= b; j++) { const ex = X[j + 1] - X[j], ez = Z[j + 1] - Z[j], q = clamp(((x - X[j]) * ex + (z - Z[j]) * ez) / (D * D)), px = X[j] + ex * q - x, pz = Z[j] + ez * q - z, d = px * px + pz * pz + (j * D - from > 40 ? 60 : 0); if (d < best) { best = d; at = j; k = q; } } const s = (at + k) * D, h = val(H, s), px = x - val(X, s), pz = z - val(Z, s); return { s, u: -px * Math.cos(h) - pz * Math.sin(h) }; } };
  // The bends, for the signs and for what is said afterwards: {s0, s1, side, tight (the sharpest radius), turn}.
  t.bends = []; let b = null; for (let j = 0; j < n; j++) { const k = K[j], on = Math.abs(k) > 1 / 170; if (b && (!on || Math.sign(k) !== b.side)) { b.s1 = j * D; if (Math.abs(b.turn) > .5) t.bends.push(b); b = null; } if (on) { b ||= { s0: j * D, side: Math.sign(k), tight: 1e9, turn: 0 }; b.turn += k * D; if (1 / Math.abs(k) < b.tight) { b.tight = 1 / Math.abs(k); b.mid = j * D; } } } t.bends.forEach((q, j) => { q.n = j + 1; });
  t.line = line(t); return t;
}
// The quickest way through: wide, then close to the inside, then wide again. A string is pulled tight between the two edges of the road.
function line(t) {
  const step = 6, n = Math.floor(t.length / step) + 1, u = new Float64Array(n), room = Array.from({ length: n }, (_, i) => Math.max(.5, t.half(i * step) - 2)), px = new Float64Array(n), pz = new Float64Array(n), rx = [], rz = [], cx = [], cz = [];
  for (let i = 0; i < n; i++) { const q = t.at(i * step); cx.push(q.x); cz.push(q.z); rx.push(-Math.cos(q.h)); rz.push(-Math.sin(q.h)); px[i] = q.x; pz[i] = q.z; }
  for (let k = 0; k < 900; k++) for (let i = 1; i < n - 1; i++) { const a = Math.max(0, i - 2), b = Math.min(n - 1, i + 2), mx = (px[i - 1] + px[i + 1]) * .667 - (px[a] + px[b]) * .167, mz = (pz[i - 1] + pz[i + 1]) * .667 - (pz[a] + pz[b]) * .167, w = clamp((mx - cx[i]) * rx[i] + (mz - cz[i]) * rz[i], -room[i], room[i]); u[i] += (w - u[i]) * .8; px[i] = cx[i] + rx[i] * u[i]; pz[i] = cz[i] + rz[i] * u[i]; }
  const bend = new Float64Array(n); for (let i = 1; i < n - 1; i++) { const a = Math.atan2(-(px[i] - px[i - 1]), pz[i] - pz[i - 1]), b = Math.atan2(-(px[i + 1] - px[i]), pz[i + 1] - pz[i]); bend[i] = wrap(b - a) / Math.hypot(px[i + 1] - px[i], pz[i + 1] - pz[i]); } const B = smooth(bend, 1);
  const val = (a, s) => { const q = clamp(s / step, 0, n - 1.0001), i = q | 0; return a[i] + (a[i + 1] - a[i]) * (q - i); }; return { at: s => ({ u: val(u, s) }), bend: s => val(B, s) };
}
export const track = id => (track.made ||= {})[id] ||= lay(ROADS[id]);
// Whether two parts of the road come too close to each other, for the tests.
export const crossing = t => { const out = []; for (let i = 0; i < t.n; i += 5) for (let j = i + 40; j < t.n; j += 5) { const d = Math.hypot(t.X[i] - t.X[j], t.Z[i] - t.Z[j]); if (d < 2 * 8 + 6 && (j - i) * t.D > 60) out.push([i * 2, j * 2, d | 0]); } return out; };
