// Where he stands and where the view stands while he does something, so that it can always be seen.
// A scene says where its view stands (shots, in scenes.js). When his own back or a wall would hide what his hands do from there, the view goes around him to the nearest side from which it shows.
// A scene that is meant to be seen from behind, or from one side only, says `behind: 1`, and nothing is turned. One that is done from close by says `near: 1`, and he doesn't step back.
const ANGLES = [25, -25, 50, -50, 75, -75, 100, -100, 125, -125, 150, -150, 180].map(q => q * Math.PI / 180), NEAR = .95, ROOM = 1.04;
const about = (p, o, a) => { const c = Math.cos(a), s = Math.sin(a), x = p.x - o.x, z = p.z - o.z; return p.clone().set(o.x + x * c - z * s, p.y, o.z + x * s + z * c); };

// Someone who stands on top of what he works on would reach behind himself. This gives the nearest place with room for his arms, on the same floor, or null when he stands well.
export function standBack(S, aim, scale, phys) {
  if (!aim || S.d >= NEAR * scale) return null; const l = ROOM * scale, from = Math.atan2(S.x - aim.x, S.z - aim.z);
  const flat = (x, z) => Math.abs((phys.floor(x, z, S.y) ?? 1e9) - S.y) < .3;
  for (const turn of [0, ...ANGLES]) { const w = from + turn, x = aim.x + Math.sin(w) * l, z = aim.z + Math.cos(w) * l, m = .12; if (!phys.hit(x, z, S.y, .3) && flat(x + m, z) && flat(x - m, z) && flat(x, z + m) && flat(x, z - m)) return { x, z }; }
  return null;
}

// Whoever puts a thing down or takes it up walks up to it first. A scene says how near he comes: `to: 1.2`, in amos from the thing for someone of ordinary size, or to(acts, c), which gives { x, z, gap } when the thing doesn't stand at the aim itself.
// This gives the free place at that distance nearest to where he is, with a free way to it, or a bit farther away when a table is as deep as that. Null when he is near enough.
export function stepUp(a, c, to, phys) {
  const S = a.S, q = typeof to === 'function' ? to(a, c) : c.aim && { x: c.aim.x, z: c.aim.z, gap: to }; if (!q) return null; const x0 = S.x - q.x, z0 = S.z - q.z, l0 = Math.hypot(x0, z0), from = Math.atan2(x0, z0), gap = (q.gap || 1.2) * a.s; if (l0 < gap + .08) return null;
  const free = (x, z) => !phys.hit(x, z, S.y, .3) && Math.abs((phys.floor(x, z, S.y) ?? 1e9) - S.y) < 1, way = (x, z) => { const n = Math.ceil(Math.hypot(x - S.x, z - S.z) / .3); for (let i = 1; i <= n; i++) if (!free(S.x + (x - S.x) * i / n, S.z + (z - S.z) * i / n)) return false; return true; };
  for (let l = gap; l < Math.min(l0, gap + 1.6); l += .12) for (const turn of [0, ...ANGLES.slice(0, 6)]) { const w = from + turn, x = q.x + Math.sin(w) * l, z = q.z + Math.cos(w) * l; if (way(x, z)) return { x, z }; }
  return null;
}

// How to turn the view: null to leave it, or { a: how far around, by: how far what it looks at moves }. `shot` is from acts.shot(), `at` is where he stands by then ({ x, y, z, face }), and clear(a, b) tells how far from a to b nothing is in the way (0 to 1).
export function sideFor(shot, at, aim, scale, clear, turned) {
  const V = (x, y, z) => shot.look.clone().set(x, y, z), low = aim && aim.y - at.y < 1.3 * scale, hands = shot.of === 'aim' ? shot.look : V(at.x - Math.sin(at.face) * .56 * scale, at.y + (low ? 1.25 : 2) * scale, at.z - Math.cos(at.face) * .56 * scale);
  const own = (p, wide) => { // his own body between the view and his hands. In a wide view from far off it doesn't matter
    if (p.distanceTo(hands) > 7.5 * scale) return false; const x = p.x - hands.x, z = p.z - hands.z, k = Math.max(0, Math.min(1, ((at.x - hands.x) * x + (at.z - hands.z) * z) / (x * x + z * z || 1))); return k > 0 && Math.hypot(hands.x + x * k - at.x, hands.z + z * k - at.z) < wide * scale && hands.y + (p.y - hands.y) * k < at.y + 3.4 * scale; };
  const from = turned ? shot.other : shot.from; if (!own(from, .42) && clear(hands, from) > .8) return null;
  const look = shot.look.clone().lerp(hands, .7); // once the view is turned, it looks more at his hands
  for (const a of ANGLES) { const p = about(from, look, a); if (!own(p, .5) && clear(hands, p) > .8 && clear(look, p) > .8) return { a, by: look.sub(shot.look) }; }
  return null;
}
// The view of this moment, turned: where it stands and what it looks at.
export const turnView = (from, look, side) => { if (!side) return [from, look]; const l = look.clone().add(side.by); return [about(from, l, side.a), l]; };
