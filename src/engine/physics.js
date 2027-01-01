// Floors and solids are axis-aligned, so walking is a few comparisons a frame.
const CELL = 12, cell = (x, z) => Math.floor(x / CELL) * 8192 + Math.floor(z / CELL), SHEER = /cloth|linen|paroches|flame|glass|water/;
export class Physics {
  constructor(plan) { this.walk = plan.walk; this.solid = plan.solid; this.zones = plan.zones; this.kept = {}; this.deep = plan.walk.filter(w => w.deep);
    this.around = []; this.hung = []; this.shown = new Map(); for (const b of plan.boxes) { if (b.solid || b.over || SHEER.test(b.mat) || b.y1 - b.y0 < .4) continue; for (let x = Math.floor((b.x0 - 1) / CELL); x <= Math.floor((b.x1 + 1) / CELL); x++) for (let z = Math.floor((b.z0 - 1) / CELL); z <= Math.floor((b.z1 + 1) / CELL); z++) { const k = x * 8192 + z; if (!this.shown.has(k)) this.shown.set(k, []); this.shown.get(k).push(b); } } }
  // Only what is near a place, out of a long list, kept for every field of 8 amos. Whatever is in the lists may go up and down, but it doesn't move sideways. A list that got something new is looked up again.
  near(name, x, z, r = 0) {
    const all = this[name], n = all.length; if (n < 60 || r > 1.5) return all; const last = all[n - 1]; let c = this.kept[name]; if (!c || c.all !== all || c.n !== n || c.last !== last) c = this.kept[name] = { all, n, last, at: new Map() };
    const i = Math.floor(x / 8), j = Math.floor(z / 8), k = i * 8192 + j; let l = c.at.get(k); if (!l) { const a = i * 8 - 1.6, b = j * 8 - 1.6; l = all.filter(s => s.x1 > a && s.x0 < a + 11.2 && s.z1 > b && s.z0 < b + 11.2); c.at.set(k, l); } return l;
  }
  top(s, z, x) { const r = s.slope; return s.at ? s.at(x, z) : r ? r.y0 + (r.y1 - r.y0) * Math.max(0, Math.min(1, (r.zLow - z) / (r.zLow - r.zHigh))) : s.y ?? s.y1; } // height of a floor or solid, which may slope. Open land has `at(x, z)`, its height at any place
  // The floor of a tunnel, for someone who is in it. Null for everybody else.
  under(x, z, feet, step = 1.2) { let best = null; for (const w of this.deep) if (x >= w.x0 && x <= w.x1 && z >= w.z0 && z <= w.z1 && w.y <= feet + step && feet < w.y + w.deep && (best == null || w.y > best)) best = w.y; return best; }
  floor(x, z, feet, step = 1.2) {
    // The highest floor here, or null if it is too high to step onto. Assumes no floor is above another, except above a tunnel.
    if (this.deep.length) { const d = this.under(x, z, feet, step); if (d != null) return d; }
    let best = -1e9; for (const w of this.near('walk', x, z)) if (w.y > best && x >= w.x0 && x <= w.x1 && z >= w.z0 && z <= w.z1 && (!w.disc || (x - w.disc.x) ** 2 + (z - w.disc.z) ** 2 <= w.disc.r ** 2)) best = Math.max(best, this.top(w, z, x));
    return best > -1e8 && best <= feet + step ? best : null;
  }
  // `step` is how high he can step up. In the air it is almost nothing, so nobody jumps into the middle of a bench.
  hit(x, z, feet, r = .8, step = 1.15) { for (const s of this.near('solid', x, z, r)) if (!s.round && x > s.x0 - r && x < s.x1 + r && z > s.z0 - r && z < s.z1 + r && this.top(s, z, x) > feet + (s.walk || s.slope ? 1.15 : step) && s.y0 < feet + 3) return true; return false; }
  // How far a point is into the margin around walls. Someone who steps down beside a ramp starts inside it, and may only move outward.
  depth(x, z, feet, r = .8, step = 1.15) { let d = 0; for (const s of this.near('solid', x, z, r)) if (!s.round && x > s.x0 - r && x < s.x1 + r && z > s.z0 - r && z < s.z1 + r && this.top(s, z, x) > feet + (s.walk || s.slope ? 1.15 : step) && s.y0 < feet + 3) d = Math.max(d, Math.min(x - s.x0 + r, s.x1 + r - x, z - s.z0 + r, s.z1 + r - z)); return d; }
  // What he stands on: the floor, or the top of something low that he jumped onto.
  stand(x, z, feet) { let y = this.floor(x, z, feet); for (const s of this.near('solid', x, z, .5)) if (!s.round && !s.slope && !s.over && s.y1 <= feet + .12 && (y == null || s.y1 > y) && x > s.x0 - .45 && x < s.x1 + .45 && z > s.z0 - .45 && z < s.z1 + .45) y = s.y1; return y; }
  // Moves something that is not steered by the player out of anything solid, to the nearest side.
  push(p, r = .7) { for (const s of this.solid) { if (s.round || s.slope || s.walk || s.over || s.y0 > p.y + 2 || s.y1 < p.y + .3) continue; const a = p.x - s.x0 + r, b = s.x1 + r - p.x, c = p.z - s.z0 + r, d = s.z1 + r - p.z, m = Math.min(a, b, c, d); if (m <= 0) continue; if (m === a) p.x -= a; else if (m === b) p.x += b; else if (m === c) p.z -= c; else p.z += d; } this.clear(p, r); }
  // Slide around columns instead of stopping at them.
  clear(p, r = .8) { for (const s of this.solid) { const c = s.round; if (!c || s.y0 > p.y + 3 || s.y1 < p.y + 1) continue; let dx = p.x - c.x, dz = p.z - c.z; const l = Math.hypot(dx, dz), m = c.r + r; if (l >= m) continue; if (l < .01) { dx = 1; dz = 0; } const k = m / Math.max(l, .01); p.x = c.x + (dx - dz * .04) * k; p.z = c.z + (dz + dx * .04) * k; } }
  // Is this point inside something? Used to keep the camera out of walls. What has `seen` stops him, but is see-through for the view at that moment (the curtains of the Kodesh Hakodashim).
  inside(x, y, z, g = .3) { for (const s of this.near('solid', x, z, g)) if (!s.round && !s.seen && x > s.x0 - g && x < s.x1 + g && z > s.z0 - g && z < s.z1 + g && y > s.y0 - g && y < this.top(s, z, x) + g) return true; const f = this.under(x, z, y) ?? this.floor(x, z, 1e5); return f != null && y < f + g; }
  // Rooms and tunnels are cut out of large blocks that are drawn around them. A block that he himself is in hides nothing.
  enter(x, y, z) { this.around = (this.shown.get(cell(x, z)) || []).filter(b => x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1 && z > b.z0 && z < b.z1); }
  // The same for the view behind the player. It also stays out of what is only drawn and stops nobody, such as doorposts, cornices and beams, because from inside a block one sees through it. `hung` are the curtains (main.js sets them): one that is closed hides, one that parted for him doesn't.
  hides(x, y, z, g) { return this.inside(x, y, z, g) || this.hung.some(d => d.k < .5 && Math.abs(x - d.x) < g && Math.abs(z - d.z) < d.w / 2 + g && y < d.y + d.h + g && y > d.y - g) || !!this.shown.get(cell(x, z))?.some(b => !this.around.includes(b) && x > b.x0 - g && x < b.x1 + g && z > b.z0 - g && z < b.z1 + g && y > b.y0 - g && y < b.y1 + g); }
  // How far one can go from `a` in the direction `d` (a unit vector) before something hides him, at most `far`. `g` is the room that the view keeps on every side.
  reach(a, d, far, g) {
    const x0 = Math.min(a.x, a.x + d.x * far) - g, x1 = Math.max(a.x, a.x + d.x * far) + g, z0 = Math.min(a.z, a.z + d.z * far) - g, z1 = Math.max(a.z, a.z + d.z * far) + g, close = l => l.filter(b => b.x1 >= x0 && b.x0 <= x1 && b.z1 >= z0 && b.z0 <= z1);
    const part = Object.assign(Object.create(this), { kept: {}, solid: close(this.solid), walk: close(this.walk), deep: close(this.deep) }); // only what is along the way, looked up once
    const at = l => part.hides(a.x + d.x * l, a.y + d.y * l, a.z + d.z * l, g); let l = 0; if (at(0)) return 0; while (l < far && !at(Math.min(far, l + .3))) l += .3; if (l >= far) l = far; else { let b = Math.min(far, l + .3); for (let i = 0; i < 5; i++) { const m = (l + b) / 2; if (at(m)) b = m; else l = m; } }
    // A column may stand between him and the view, but the view may not stand inside one.
    for (const s of part.solid) { const c = s.round; if (!c) continue; const x = a.x + d.x * l, y = a.y + d.y * l, z = a.z + d.z * l, r = c.r + g; if (y < s.y0 - g || y > s.y1 + g || Math.hypot(x - c.x, z - c.z) >= r) continue; const h = d.x * d.x + d.z * d.z, q = (a.x - c.x) * d.x + (a.z - c.z) * d.z, w = (a.x - c.x) ** 2 + (a.z - c.z) ** 2 - r * r; l = w <= 0 ? 0 : Math.max(0, (-q - Math.sqrt(Math.max(0, q * q - h * w))) / (h || 1)); }
    return l;
  }
  // A zone in a tunnel has `top`, and counts only for someone below that height.
  zone(x, z, y) { return this.zones.find(q => (q.top == null || y < q.top) && x >= q.x0 && x <= q.x1 && z >= q.z0 && z <= q.z1); }
}
