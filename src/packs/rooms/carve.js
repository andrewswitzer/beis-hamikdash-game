// Cuts empty spaces out of the solid blocks of a building, so that one can walk inside what was drawn as one block. Each block that a space touches is replaced by smaller ones around it.
// A space is {x0, x1, y0, y1, z0, z1}. Returns how many blocks were cut.
const E = 1e-4, hit = (b, v) => v.x0 < b.x1 - E && v.x1 > b.x0 + E && v.y0 < b.y1 - E && v.y1 > b.y0 + E && v.z0 < b.z1 - E && v.z1 > b.z0 + E;
const cuts = (a, b, l) => [a, ...l.filter(q => q > a + E && q < b - E), b].sort((p, q) => p - q).filter((q, i, all) => !i || q - all[i - 1] > E);
function rest(b, voids) { // what is left of a block: slices along z, in them strips along x, and in them the parts that are not empty. Equal neighbors are joined again
  const out = [], zs = cuts(b.z0, b.z1, voids.flatMap(v => [v.z0, v.z1])); let last = null;
  for (let i = 0; i < zs.length - 1; i++) {
    const a = zs[i], c = zs[i + 1], in2 = voids.filter(v => v.z0 < c - E && v.z1 > a + E), xs = cuts(b.x0, b.x1, in2.flatMap(v => [v.x0, v.x1])), strips = [];
    for (let j = 0; j < xs.length - 1; j++) {
      const d = xs[j], e = xs[j + 1], holes = in2.filter(v => v.x0 < e - E && v.x1 > d + E).map(v => [v.y0, v.y1]).sort((p, q) => p[0] - q[0]), parts = []; let y = b.y0;
      for (const [lo, hi] of holes) { if (lo > y + E) parts.push([y, Math.min(lo, b.y1)]); y = Math.max(y, hi); } if (y < b.y1 - E) parts.push([y, b.y1]);
      const key = JSON.stringify(parts), s = strips.at(-1); if (s?.key === key) s.x1 = e; else strips.push({ x0: d, x1: e, parts, key });
    }
    const key = JSON.stringify(strips); if (last?.key === key) { last.list.forEach(q => { q.z1 = c; }); continue; }
    last = { key, list: strips.flatMap(s => s.parts.map(([y0, y1]) => ({ x0: s.x0, x1: s.x1, y0, y1, z0: a, z1: c }))) }; out.push(...last.list);
  }
  return out;
}
// The same with the strips along z first. Whichever way gives fewer blocks is taken.
const flip = q => ({ ...q, x0: q.z0, x1: q.z1, z0: q.x0, z1: q.x1 });
const fewest = (b, v) => { const one = rest(b, v), two = rest(flip(b), v.map(flip)).map(flip); return two.length < one.length ? two : one; };
// `at` are heights where a block may be divided first, so that what is cut out below doesn't divide what is above.
const around = (b, v, at) => { const ys = cuts(b.y0, b.y1, at), parts = ys.slice(1).flatMap((y, i) => { const c = { ...b, y0: ys[i], y1: y }, l = v.filter(q => hit(c, q)); return l.length ? fewest(c, l) : [{ x0: b.x0, x1: b.x1, z0: b.z0, z1: b.z1, y0: c.y0, y1: c.y1 }]; }), whole = fewest(b, v); return parts.length < whole.length ? parts : whole; };
export function carve(p, voids, at = []) {
  let n = 0; const all = (list, part) => list.flatMap(b => { if (b.round || b.slope || b.y1 > 900) return [b]; const v = voids.filter(q => hit(b, q)); if (!v.length) return [b]; n++; return around(b, v, at).map(q => part({ ...b, ...q }, b)); });
  // The foot of a wall is drawn darker than its top. Each part keeps the tone that it had in the whole block, so that no seams show.
  p.boxes = all(p.boxes, (q, b) => { const [lo, hi] = b.tone || [.7, 1.04], at = y => lo + (hi - lo) * (y - b.y0) / (b.y1 - b.y0); return { ...q, tone: [at(q.y0), at(q.y1)] }; });
  const solid = all(p.solid, q => q); p.solid.length = 0; p.solid.push(...solid); return n;
}
