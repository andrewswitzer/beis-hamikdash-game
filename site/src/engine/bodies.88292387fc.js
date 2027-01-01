// Animals, and people who don't belong to the crowd, are solid for the player: he goes around them. (The people of the crowd answer when they are bumped into, in people/crowd.js.)
// Only his own steps are stopped. Whoever walks up to him never moves him, and if he can't get on for a moment, for example between an ox and a wall, he may pass.
const { hypot, max, min, cos, sin, abs } = Math, FREE = .6;
export class Bodies {
  // `o` gives { scene(), skip(figure): is this one no obstacle, free(x, z): can he stand there, scale() }
  constructor(o) { this.o = o; this.list = []; this.wait = 0; this.stuck = 0; this.pass = new Set(); this.side = new WeakMap(); }
  // Who is there is looked up twice a second, and not in the building itself.
  look() {
    this.list = []; const visit = (g, deep) => { if (!g.visible) return; const u = g.userData; if (u?.bones && u.mesh?.isSkinnedMesh) { if (u.kind !== 'dove') this.list.push(g); return; } if (deep < 5) for (const c of g.children) if (c.isGroup || c.isObject3D && !c.isMesh && !c.isLight && !c.isBone) visit(c, deep + 1); };
    for (const g of this.o.scene().children) if (!this.o.still?.(g)) visit(g, 0);
  }
  // The room that one takes: a line from his front to his back, and how far he reaches on both sides of it.
  room(g) {
    const u = g.userData, e = g.matrixWorld.elements, x = e[12], z = e[14], s = hypot(e[0], e[1], e[2]) || 1; if (!/^(lamb|goat|bull|ram|calf|donkey|camel|ox)/.test(u.kind || '') && !u.high) return { x, y: e[13], z, r: (u.looks?.child ? .95 : 1.2) * this.o.scale(), ax: 0, az: 0, a: 0, b: 0 };
    const m = u.mesh.geometry; if (!m.boundingBox) m.computeBoundingBox(); const q = m.boundingBox, flat = abs(g.rotation.x) > .6, w = (flat ? q.max.y * .5 : max(q.max.z, -q.min.z)) * s, l = hypot(e[0], e[2]) || 1;
    return { x, y: e[13], z, r: min(w, 1.3) + .5 * this.o.scale(), ax: e[0] / l, az: e[2] / l, a: min(0, q.min.x * s + w), b: max(0, q.max.x * s - w) };
  }
  // How far (x, z) is from it, and in which direction.
  from(b, x, z) { const k = max(b.a, min(b.b, (x - b.x) * b.ax + (z - b.z) * b.az)), cx = b.x + b.ax * k, cz = b.z + b.az * k, d = hypot(x - cx, z - cz); return { d, cx, cz, nx: d > 1e-4 ? (x - cx) / d : b.az || 1, nz: d > 1e-4 ? (z - cz) / d : -b.ax }; }
  // He took a step from (ox, oz) to where `me` is now. Whatever stands there turns the step aside. Returns whether anything did.
  step(me, ox, oz) {
    let hit = false; for (const g of this.list) {
      const e = g.matrixWorld.elements; if (abs(e[13] - me.y) > 2.2 || abs(e[12] - me.x) > 7 || abs(e[14] - me.z) > 7 || !g.visible || this.o.skip(g)) continue;
      const b = this.room(g), now = this.from(b, me.x, me.z); if (now.d >= b.r) { this.pass.delete(g); continue; } if (this.pass.has(g)) continue;
      const was = this.from(b, ox, oz); if (now.d >= was.d) continue; hit = true; // who is already inside may always go out
      const r = min(b.r, was.d), vx = me.x - ox, vz = me.z - oz, across = -now.nz * vx + now.nx * vz, len = hypot(vx, vz), one = abs(across) > .25 * len ? Math.sign(across) : this.side.get(g) || (across < 0 ? -1 : 1); this.side.set(g, one);
      let done = false; for (const s of [one, -one]) { const slip = max(0, len * .75 - abs(across)) * s, x = now.cx + now.nx * r - now.nz * slip, z = now.cz + now.nz * r + now.nx * slip; if (this.o.free(x, z)) { me.x = x; me.z = z; this.side.set(g, s); done = true; break; } }
      if (!done) { me.x = ox; me.z = oz; }
    }
    return hit;
  }
  // An animal that he leads steps out of his way. Returns whether it had to.
  aside(g, me) {
    if (abs(g.position.y - me.y) > 2.2) return false; g.updateMatrixWorld(); const b = this.room(g), q = this.from(b, me.x, me.z), d = b.r - q.d; if (d <= 0) return false;
    g.position.x -= q.nx * d; g.position.z -= q.nz * d; g.updateMatrixWorld(); return true;
  }
  tick(dt, me, moved, want, hit) {
    if ((this.wait -= dt) < 0) { this.wait = .5; this.look(); } this.stuck = want && hit && moved < want * .2 ? this.stuck + dt : max(0, this.stuck - dt * 2);
    if (this.stuck > FREE) { this.stuck = 0; for (const g of this.list) { const e = g.matrixWorld.elements; if (abs(e[12] - me.x) < 7 && abs(e[14] - me.z) < 7) { const b = this.room(g); if (this.from(b, me.x, me.z).d < b.r + .4) this.pass.add(g); } } }
  }
}
