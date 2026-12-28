// The stream of Yechezkel 47, from the eastern gate of the outer court and 4,000 amos on, at its true length.
// Everything is measured from the gate: `d` is how many amos one has gone. See NOTES.md for what has a source and what is a guess.
export const MID = 50, MARK = 1000, END = 4400, PAST = 100, ROOM = 250;
const ss = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const table = (l, d) => { for (let i = 1; i < l.length; i++) if (d <= l[i][0]) return mix(l[i - 1][1], l[i][1], (d - l[i - 1][0]) / (l[i][0] - l[i - 1][0])); return l.at(-1)[1]; };
const hash = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
export const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return mix(mix(hash(i, j), hash(i + 1, j), a), mix(hash(i, j + 1), hash(i + 1, j + 1), a), b); };

// Up to the ankles, the knees and the waist after 1,000, 2,000 and 3,000 amos (47:3-4), and after that over the head (47:5). The widths are a guess.
const DEEP = [[0, .02], [150, .06], [800, .26], [MARK, .34], [1800, .85], [2 * MARK, 1], [2800, 1.75], [3 * MARK, 1.95], [3500, 3.4], [4 * MARK, 5.2], [9e3, 6]], WIDE = [[0, .2], [14, .34], [60, .9], [150, 2.2], [500, 8], [MARK, 14], [2 * MARK, 24], [3 * MARK, 36], [4 * MARK, 62], [9e3, 80]];
export const WAIST = 2.35; // with more water than this, the current takes him

// Where the stream runs in a building whose gate is at x = g and whose wall of Har Habayis is at x = h.
export function stream(g, h) {
  const deep = d => table(DEEP, d), wide = d => table(WIDE, d), bend = d => ss(200, 700, d) * ss(60, 320, Math.abs(d - h + g)) * (9 * Math.sin(d * .0061) + 5 * Math.sin(d * .0137 + 2)), north = d => 61 + bend(d), south = d => north(d) + wide(d);
  const fall = x => -Math.max(0, x - h - 30) * .011;                            // it runs down to the Aravah (47:8). How steeply is a guess
  const bank = (x, z, o) => { const out = ss(h + 20, h + 260, x); return fall(x) + (o > 6 ? out * (ss(6, 60, o) * 5 * (noise(x * .013, z * .013) - .3) + ss(70, 420, o) * (14 + 60 * noise(x * .0042 + 7, z * .0042)) + ss(400, 1500, o) * 95 * noise(x * .0021, z * .0021 + 3)) : 0); };
  const top = x => fall(x) - .14 - .2 * ss(150, 900, x - g);                   // the face of the water
  const at = (x, z) => { const d = x - g, n = north(d), s = south(d), o = Math.max(n - z, z - s), lip = top(x), w = wide(d); if (o >= 5) return bank(x, z, o); const edge = mix(lip - .05, fall(x), ss(0, 5, o)); if (o >= 0) return edge; const run = Math.min(w * .32, 9); return lip - .05 - (deep(d) - .05) * ss(0, run, -o); };
  return { g, h, from: h - g > 500 ? 11 : .2, deep, wide, north, south, fall, top, at, x1: g + END, water: (x, z) => { const d = x - g; return z > north(d) && z < south(d) ? top(x) - at(x, z) : 0; } };
}

// Takes a piece out of everything that lies in the way: paving, kerb and wall.
function cut(l, a) {
  const out = []; for (const b of l) { if (b.round || b.slope || b.at || b.x1 <= a.x0 || b.x0 >= a.x1 || b.z1 <= a.z0 || b.z0 >= a.z1) { out.push(b); continue; } const x0 = Math.max(b.x0, a.x0), x1 = Math.min(b.x1, a.x1);
    if (b.x0 < x0) out.push({ ...b, x1: x0 }); if (b.x1 > x1) out.push({ ...b, x0: x1 }); if (b.z0 < a.z0) out.push({ ...b, x0, x1, z1: a.z0 }); if (b.z1 > a.z1) out.push({ ...b, x0, x1, z0: a.z1 }); }
  l.splice(0, l.length, ...out);
}

export const GREEN = [18, 150]; // the strip of earth that the stream runs through on Har Habayis
export function place(p) {
  const big = !!p.s3big, h = big ? 1844 : 223, g = big ? 112 : h + 6, x0 = big ? 261 : h + 5.5, s = stream(g, h), at = (d, side) => { const z = side === 'n' ? s.north(d) - 6 : s.south(d) + 6; return { x: g + d, z, y: s.at(g + d, z) }; }, S = p.spots, A = p.aims ||= {};
  const Z = [GREEN[0] - PAST, GREEN[1] + PAST];
  if (big) { const w = h + 3 - g, gap = { x0: h, x1: h + 6, z0: s.north(w) - 14, z1: s.south(w) + 14 }, strip = { x0, x1: h, z0: GREEN[0], z1: GREEN[1] }; for (const a of [strip, gap]) { cut(p.boxes, a); cut(p.solid, a); } } // how the water passes the wall of Har Habayis isn't told
  p.walk.push({ x0, x1: s.x1, z0: big ? Z[0] : GREEN[0] - 60, z1: Z[1], y: 0, at: s.at });
  if (big) p.guard({ x0: 262, x1: h, z0: Z[0] - 1, z1: Z[0] }), p.guard({ x0: 262, x1: h, z0: Z[1], z1: Z[1] + 1 });
  S['nachal-gate'] = { x: g + 16, z: 57.5, y: 0, r: 3.4 }; A['nachal-gate'] = { x: g + 13.5, y: .1, z: s.north(13.5) + .15 }; // where it comes out beside the chamber of the gate, on the south
  for (let i = 1; i <= 4; i++) { S[`nachal-${i}n`] = { ...at(i * MARK, 'n'), r: 6 }; S[`nachal-${i}s`] = { ...at(i * MARK, 's'), r: 6 }; const x = g + i * MARK, z = s.north(i * MARK) + s.wide(i * MARK) / 2; A[`nachal-${i}`] = { x: x + 6, y: s.top(x), z }; }
  const zone = (id, name, a, b, src) => ({ id, name, x0: g + a, x1: g + b, z0: Z[0], z1: Z[1], src }), first = big ? 150 : 2;
  p.zones.unshift(zone('nachal1', 'The stream, up to 1,000 amos', first, MARK, ['nachal-ankles']), zone('nachal2', 'The stream, past 1,000 amos', MARK, 2 * MARK, ['nachal-knees']), zone('nachal3', 'The stream, past 2,000 amos', 2 * MARK, 3 * MARK, ['nachal-waist']), zone('nachal4', 'The stream, past 3,000 amos', 3 * MARK, 4 * MARK, ['nachal-deep']), zone('nachal5', 'The stream, 4,000 amos away', 4 * MARK, END, ['nachal-deep', 'nachal-trees']));
  p.open = [...(p.open || []), 1, 2, 3, 4, 5].map(i => typeof i === 'number' ? `nachal${i}` : i); if (p.air) for (let i = 1; i <= 5; i++) p.air[`nachal${i}`] = { crowd: 0, birds: 1 };
  p.nachal = s;
}
