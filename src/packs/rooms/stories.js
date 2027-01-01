// What the small rooms of all the buildings share: the opening from each room to the one above it with a steep stair of cedar, floors and beams, and the way on foot from room to room.
// `q` has `rooms` ({id, side, l, i, x0, x1, z0, z1, y}, l is the story from 0) and `links`, the openings between two rooms. `row` is true where the rooms of a side stand in a row, and false where they lie one inside another.
export const STEP = { run: .62, n: 12, w: 1.6, hole: 2.4 };
// The opening upward. It stands where there is no door beside it.
export function openUp(q, voids, { row, story, mid }) {
  const ups = []; for (const r of q.rooms) {
    if (r.way || r.tower || r.l === 2) continue; const over = q.rooms.find(o => o.side === r.side && o.l === r.l + 1 && !o.way && o.x0 < (r.x0 + r.x1) / 2 && o.x1 > (r.x0 + r.x1) / 2 && o.z0 < (r.z0 + r.z1) / 2 && o.z1 > (r.z0 + r.z1) / 2); if (!over) continue;
    const long = r.x1 - r.x0 > r.z1 - r.z0, run = row ? .42 : r.side === 'w' ? .5 : STEP.run, width = r.drain ? 1 : STEP.w, gap = r.drain ? 1.7 : STEP.hole, free = row ? 1.5 : 2, len = run * STEP.n, a = long ? r.x0 : r.z0, b = long ? r.x1 : r.z1, side = (r.i + (r.side === 's' ? 1 : 0) + (row ? r.l : 0)) % 2, [c, d] = long ? [r.z0, r.z1] : [r.x0, r.x1], [C, D] = long ? [Math.max(c, over.z0), Math.min(d, over.z1)] : [Math.max(c, over.x0), Math.min(d, over.x1)];
    const nearby = s => Math.min(...[...q.links.filter(l => [r.y, over.y].includes(l.y) && l.x1 > r.x0 - 1.2 && l.x0 < r.x1 + 1.2 && l.z1 > r.z0 - 1.2 && l.z0 < r.z1 + 1.2).map(l => { const [e, f] = long ? [l.x0, l.x1] : [l.z0, l.z1]; return Math.max(e - (s + len), s - f); }), 20, ...ups.filter(u => u.b === r.id && !row).map(u => { const [e, f] = long ? [u.x0, u.x1] : [u.z0, u.z1]; return Math.max(e - (s + len), s - f) + .01; })]);
    const fixed = r.side === 'w' ? !row ? mid + [-7.2, 0][r.l] : (Math.max(a, long ? over.x0 : over.z0) + Math.min(b, long ? over.x1 : over.z1) - len) / 2 : null; let best = fixed == null ? null : { k: 99, s: fixed }; for (let s = a + free; s + len < b - free + .01; s += .25) { const k = nearby(s) - Math.abs(s + len / 2 - (a + b) / 2) * .002 + ((r.i * 7 + r.l * 11 + (r.side === 's' ? 5 : 0)) % 9 === Math.round(s - a) % 9 ? .4 : 0); if (!best || k > best.k) best = { k, s }; } if (!best) continue;
    const e = side ? D : C, hole = side ? [D - gap, D] : [C, C + gap], tread = side ? [D - width, D] : [C, C + width], s = best.s, down = r.side === 'w' || r.i % 2 === 1; // which way it goes up
    voids.push(long ? { x0: s, x1: s + len, z0: hole[0], z1: hole[1], y0: r.y + story - .6, y1: over.y } : { z0: s, z1: s + len, x0: hole[0], x1: hole[1], y0: r.y + story - .6, y1: over.y });
    ups.push({ run, a: r.id, b: over.id, long, down, s, len, tread, hole, y: r.y, x0: long ? s : hole[0], x1: long ? s + len : hole[1], z0: long ? hole[0] : s, z1: long ? hole[1] : s + len, e });
  }
  return ups;
}
// The floor of each room, with the openings for the stairs left out, and beams of cedar under the floor above (Melachim I 6:10).
export function floors(p, q, ups, story, mat) {
  const B = (...a) => p.box(...a), walk = (x0, x1, z0, z1, y, deep = story - .6) => p.walk.push({ x0, x1, z0, z1, y, deep }), skin = (x0, x1, z0, z1, y, m) => /* a floor, with the openings for the stairs left out */ { let parts = [[x0, x1, z0, z1]]; for (const u of ups) if (Math.abs(u.y + story - y) < .1) parts = parts.flatMap(([a, b, c, d]) => u.x0 >= b || u.x1 <= a || u.z0 >= d || u.z1 <= c ? [[a, b, c, d]] : [[a, Math.max(a, u.x0), c, d], [Math.min(b, u.x1), b, c, d], [Math.max(a, u.x0), Math.min(b, u.x1), c, Math.max(c, u.z0)], [Math.max(a, u.x0), Math.min(b, u.x1), Math.min(d, u.z1), d]].filter(([e, f, g, h]) => f - e > .01 && h - g > .01)); for (const [a, b, c, d] of parts) { B(m, a, b, y, y + .03, c, d); walk(a, b, c, d, y); } };
  for (const r of q.rooms) {
    if (r.way) continue; skin(r.x0, r.x1, r.z0, r.z1, r.y, mat(r)); const long = r.x1 - r.x0 > r.z1 - r.z0, [a, b] = long ? [r.x0, r.x1] : [r.z0, r.z1], n = Math.max(2, Math.round((b - a) / 5.2)), y = r.y + story - .6, u = ups.filter(o => o.a === r.id);
    for (let i = 0; i <= n; i++) { const s = a + .3 + (b - a - .6) * i / n, hit = u.find(o => s > o.s - .3 && s < o.s + o.len + .3), [c, d] = long ? [r.z0, r.z1] : [r.x0, r.x1], [e, f] = !hit ? [c, d] : hit.e === d ? [c, hit.hole[0]] : [hit.hole[1], d]; long ? B('cedar', s - .25, s + .25, y - .34, y, e, f) : B('cedar', e, f, y - .34, y, s - .25, s + .25); }
    if (r.drain) B('dark', r.x0, r.x1, r.y + .03, r.y + .05, (r.z0 + r.z1) / 2 - .3, (r.z0 + r.z1) / 2 + .3); // where the water of the roofs goes down
  }
}
export function stairs(p, ups, story) {
  for (const u of ups) for (let i = 0; i < STEP.n; i++) { const k = u.down ? STEP.n - 1 - i : i, a = u.s + k * u.run, b = a + u.run, h = u.y + (i + 1) * story / STEP.n, r = u.long ? { x0: a, x1: b, z0: u.tread[0], z1: u.tread[1] } : { z0: a, z1: b, x0: u.tread[0], x1: u.tread[1] }; p.box('cedar', r.x0, r.x1, h - .16, h, r.z0, r.z1); p.box('cedar', ...(u.long ? [a + (u.down ? u.run - .1 : 0), a + (u.down ? u.run : .1), u.y, h - .16, r.z0, r.z1] : [r.x0, r.x1, u.y, h - .16, a + (u.down ? u.run - .1 : 0), a + (u.down ? u.run : .1)])); p.walk.push({ ...r, y: h, deep: 4.4 }); if (i) p.solid.push({ ...r, y0: u.y, y1: h - .75, walk: 1 }); /* lower than the step, or he stops at the next one when the pictures come slowly */ }
}
// The way on foot from one place to another, as turning points for the arrows. In a room he keeps to the side where no stair stands
export function ways(q, ups, { row, story, name = id => id, first }) {
  const free = r => { const long = r.x1 - r.x0 > r.z1 - r.z0, [c, d] = long ? [r.z0, r.z1] : [r.x0, r.x1], busy = r.mid != null ? [] : ups.filter(u => u.a === r.id || u.b === r.id).map(u => u.b === r.id ? [u.hole[0] - .1, u.hole[1] + .1] : [u.tread[0] - .85, u.tread[1] + .85]).sort((a, b) => a[0] - b[0]); let at = c + .85, best = [at, at]; for (const [a, b] of [...busy, [d - .85, d - .85]]) { if (a - at > best[1] - best[0]) best = [at, a]; at = Math.max(at, b); } return { long, mid: r.mid ?? (best[0] + best[1]) / 2 }; };
  const nodes = new Map(q.rooms.map(r => [r.id, { edges: [], ...free(r), y: r.y, r }])), edge = (a, b, pts) => { for (const [x, y, l] of [[a, b, pts], [b, a, [...pts].reverse()]]) { if (!nodes.has(x)) nodes.set(x, { edges: [] }); nodes.get(x).edges.push({ to: y, pts: l }); } }, P = (x, z, y, near = .7) => ({ x, z, y, near, door: true });
  for (const l of q.links) { if (l.pts) { l.nodes = [l.a, l.b]; edge(l.a, l.b, l.pts); continue; } const x = (l.x0 + l.x1) / 2, z = (l.z0 + l.z1) / 2, across = l.x1 - l.x0 < l.z1 - l.z0 && l.a !== 'mesibah' || l.a === 'ulam', dz = [0, 1].map(k => k ? l.z1 + 1 : l.z0 - 1), o1 = row && l.a !== 'ulam' ? .86 : 1, dx = [l.x0 - o1, l.x1 + o1]; const two = (row && l.a[0] === 'n' && l.b[0] === 'n' || l.a[0] === 's' && l.b[0] === 's' && row || l.a === 'ulam' || (!row && l.a[0] === 'w' && l.b[0] === 'w')) ? dx.map(v => P(v, z, l.y)) : dz.map(v => P(x, v, l.y)); const at = nodes.get(l.a)?.r, near = at ? Math.hypot(two[0].x - Math.max(at.x0, Math.min(at.x1, two[0].x)), two[0].z - Math.max(at.z0, Math.min(at.z1, two[0].z))) : l.a === 'ulam' ? 1 : two[0].z > two[1].z ? 1 : 0; l.pts = near > .5 ? two.reverse() : two; l.nodes = [name(l.a, l), name(l.b, l)]; first?.(l); edge(...l.nodes, l.pts); }
  for (const u of ups) { const c = u.e === u.tread[0] ? u.e + .8 : u.e - .8, o = row ? .65 : .9, [lo, hi] = u.down ? [u.s + u.len + o, u.s - o] : [u.s - o, u.s + u.len + o], at = (v, y) => u.long ? P(v, c, y, .5) : P(c, v, y, .5); u.pts = [at(lo, u.y), at(hi, u.y + story)]; edge(u.a, u.b, u.pts); }
  const far = (a, b) => a && b ? Math.hypot(a.x - b.x, a.z - b.z) + Math.abs(a.y - b.y) * .5 : 0, way = (from, to, start) => { // the shortest way
    const best = new Map([[from, { d: 0, at: start }]]), open = new Set([from]); while (open.size) { const a = [...open].reduce((m, k) => best.get(k).d < best.get(m).d ? k : m); open.delete(a); if (a === to) break; const q = best.get(a); for (const e of nodes.get(a)?.edges || []) { let d = q.d + far(q.at, e.pts[0]); for (let i = 1; i < e.pts.length; i++) d += far(e.pts[i - 1], e.pts[i]); if (!best.has(e.to) || d < best.get(e.to).d - 1e-6) { best.set(e.to, { d, a, e, at: e.pts.at(-1) }); open.add(e.to); } } }
    if (!best.has(to)) return null; const hops = []; for (let k = to; best.get(k).a; k = best.get(k).a) hops.unshift(best.get(k)); return hops; };
  // `from` and `to` are names of rooms; the last turning point is where he comes into the room, and then the side of the room that is free.
  const inside = (id, a, b) => { const n = nodes.get(id); if (!n?.r || n.r.way || !a || !b) return []; const y = n.y; return n.long ? [P(a.x, n.mid, y, .5), P(b.x, n.mid, y, .5)] : [P(n.mid, a.z, y, .5), P(n.mid, b.z, y, .5)]; };
  const walkTo = (from, to, start, end) => { const hops = way(from, to, start); if (!hops) return null; const out = []; let at = start, id = from; for (const h of hops) { out.push(...inside(id, at, h.e.pts[0]), ...h.e.pts); at = h.e.pts.at(-1); id = h.e.to; } out.push(...inside(id, at, end)); return out; };
  const spot = (id, k = .5) => { const n = nodes.get(id), r = n.r; return n.long ? { x: r.x0 + (r.x1 - r.x0) * k, z: n.mid, y: r.y } : { x: n.mid, z: r.z0 + (r.z1 - r.z0) * k, y: r.y }; };
  return { nodes, edge, P, walkTo, spot };
}
// A small door with one leaf, which opens when he comes.
export function leaf(p, x0, x1, a, b, y, h, mat, o = {}) { const x = (x0 + x1) / 2, z = (a + b) / 2, axis = x1 - x0 < b - a ? 'z' : 'x', bar = axis === 'z' ? { x0: x - .3, x1: x + .3, z0: a, z1: b, y0: y, y1: y + h } : { x0, x1, z0: z - .3, z1: z + .3, y0: y, y1: y + h }; p.solid.push(bar); p.doors.push({ axis, x, z, y, w: axis === 'z' ? b - a : x1 - x0, h, mat, bar, ...o }); }
// A winding stair of stone around a pillar (Rashi, Melachim I 6:8), five by five. Beside the outer wall it is level, so that one can walk through to the next room, and from there three flights go up around the pillar to the story above.
// `x0` is its western side, `z` the inside of the outer wall, and `dir` is 1 where the building is south of that wall, and -1 where it is north of it.
export const TOWER = { size: 5, lane: 1.9 };
export function winding(p, voids, { x0, z, dir, ys, story, deep, mat = 'stone' }) {
  const { size, lane } = TOWER, far = size - lane, n = 12, up = story / n, run = (far - lane) / 3, at = (a, b, c, d) => ({ x0: x0 + a, x1: x0 + b, z0: Math.min(z + dir * c, z + dir * d), z1: Math.max(z + dir * c, z + dir * d) }), parts = [];
  for (let i = 0; i < 3; i++) parts.push(at(far, size, lane + i * run, lane + (i + 1) * run)); parts.push(at(far, size, far, size));
  for (let i = 0; i < 3; i++) parts.push(at(far - (i + 1) * run, far - i * run, far, size)); parts.push(at(0, lane, far, size));
  for (let i = 0; i < 3; i++) parts.push(at(0, lane, far - (i + 1) * run, far - i * run));
  const top = ys.at(-1), box = (r, y0, y1, m = mat, o) => p.box(m, r.x0, r.x1, y0, y1, r.z0, r.z1, o), steps = [];
  voids.push({ ...at(0, size, 0, size), y0: ys[0], y1: top + story - .6 });
  for (const y of ys.slice(0, -1)) parts.forEach((r, i) => { const h = y + (i + 1) * up; steps.push({ r, h }); });
  return { hole: at(0, size, lane, size), draw() {
    for (const { r, h } of steps) { box(r, h - .55, h); p.walk.push({ ...r, y: h, deep: 4.2 }); p.solid.push({ ...r, y0: h - 1.1, y1: h - .75, walk: 1 }); }
    box(at(lane, far, lane, far), ys[0], top + story - .6, 'lime', { solid: 1 });
    const edge = deep.map(d => [size, size + .3, lane, d]); ys.forEach((y, i) => { const last = i === ys.length - 1, high = last ? 1.7 : story - .6; if (edge[i][3] > lane) box(at(...edge[i]), y, y + high, 'lime', { solid: 1 }); if (last) box(at(far, size, lane, lane + .3), y, y + 1.7, 'lime', { solid: 1 }); });
    box(at(0, lane, lane, lane + .3), ys[0], ys[0] + 3.9, 'lime', { solid: 1 }); // under the last steps
  }, pts: (P, l) => [[far + lane / 2, lane / 2, 0], [far + lane / 2, far + lane / 2, 4], [lane / 2, far + lane / 2, 8], [lane / 2, lane / 2, 12]].map(([a, c, k]) => P(x0 + a, z + dir * c, ys[l] + k * up, .5)) };
}
