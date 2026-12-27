// What stands on the large map: the names of the places in a building, and whether the player may go there now. Everything comes from the plan, so a new building or room is on the map by itself.
// A place is { name, x, z, zone, size, kind }. `size` decides whose name is written first when there is no room for all of them.
const AROUND = ['har', 'out', 'city', 'road'], BELOW = ['tevilah', 'mesibah'], ABOVE = ['parvahroof']; // a tunnel and a roof lie under and over other places, so they aren't drawn
const GATES = { sheini: [['Shaar Nikanor', 'nikanorOut'], ['The Chuldah gates', 'chuldahMid']] };
const cut = (z, b) => ({ x0: Math.max(z.x0, b.x0), x1: Math.min(z.x1, b.x1), z0: Math.max(z.z0, b.z0), z1: Math.min(z.z1, b.z1) });
export const drawn = plan => plan.zones.filter(z => !BELOW.includes(z.id) && !ABOVE.includes(z.id));
export const zoneAt = (plan, x, z) => drawn(plan).find(q => x >= q.x0 && x <= q.x1 && z >= q.z0 && z <= q.z1);
// The same rule as at the entrance itself (main.js): the role, the day, the building, or the task that he is in the middle of.
export function may(w, z) { const { role, day } = w.choice, id = z?.id; return !z || !!w.def?.guest || id === 'out' || !!role.enter?.includes(id) || !!w.plan.open?.includes(id) || !!day.enter?.[role.id]?.includes(id) || !!w.mission?.flags.has(z.needs); }
// Why not. The words of the zone are meant for a Yisrael with a korban, so somebody else gets a plain line.
export function why(w, z) { const own = z.say && !/Your korban/.test(z.say) && (w.choice.role.id === 'yisrael' || !/Yisrael/.test(z.say)); return { text: own ? z.say : 'You have nothing to do in there now.', src: own ? z.saySrc : null }; }
// The courts and the buildings, without what lies around them.
export function heart(plan) { const l = drawn(plan).filter(z => !AROUND.includes(z.id)).map(z => cut(z, plan.bounds)); return l.length ? l.reduce((a, z) => ({ x0: Math.min(a.x0, z.x0), x1: Math.max(a.x1, z.x1), z0: Math.min(a.z0, z.z0), z1: Math.max(a.z1, z.z1) })) : plan.bounds; }

export function places(w) {
  const { plan } = w, zones = drawn(plan), b = plan.bounds, out = [];
  // The name stands where its place is widest, and not on a smaller place inside it.
  zones.forEach((z, i) => {
    const r = cut(z, b), W = r.x1 - r.x0, H = r.z1 - r.z0; if (W <= 0 || H <= 0) return; const d = Math.max(1, Math.min(W, H) / 14, Math.max(W, H) / 48), nx = Math.max(1, Math.floor(W / d)), nz = Math.max(1, Math.floor(H / d)), over = zones.slice(0, i).filter(q => q.x0 < r.x1 && q.x1 > r.x0 && q.z0 < r.z1 && q.z1 > r.z0); let best = null, n = 0;
    for (let a = 0; a < nx; a++) for (let c = 0; c < nz; c++) { const x = r.x0 + (a + .5) * W / nx, y = r.z0 + (c + .5) * H / nz; let room = Math.min(x - r.x0, r.x1 - x, y - r.z0, r.z1 - y); for (const q of over) { const gap = Math.hypot(Math.max(q.x0 - x, 0, x - q.x1), Math.max(q.z0 - y, 0, y - q.z1)); if (gap < room) room = gap; } if (room > 0) n++; const off = Math.hypot(x - (r.x0 + r.x1) / 2, y - (r.z0 + r.z1) / 2) * .01; if (room > 0 && (!best || room - off > best.v)) best = { x, z: y, v: room - off }; }
    const size = n * W / nx * H / nz; if (!best || size < 20) return; if (out.some(q => q.name === z.name && (z.id !== 'city' || Math.hypot(q.x - best.x, q.z - best.z) < 200))) return; out.push({ name: z.name, x: best.x, z: best.z, zone: z, size, kind: 'zone' });
  });
  const add = (name, q, kind = 'thing', size = 900) => { if (q && !out.some(o => o.name === name)) out.push({ name, x: q.x, z: q.z, zone: zoneAt(plan, q.x, q.z), size, kind }); };
  add('Mizbeach', plan.spots.altarFire || plan.aims.fire, 'thing', 1e5); add('Kiyor', plan.spots.kiyor, 'thing', 9e4);
  for (const [name, at] of GATES[w.choice.building.id] || []) add(name, plan.spots[at], 'gate', 8000);
  for (const d of plan.doors) { const name = /This is (Shaar [^.,]+|Kiponus)[.,]/.exec(d.say || '')?.[1]; if (name) add(name, d, 'gate', 300); }
  return out.sort((p, q) => q.size - p.size);
}

// The closest place to `to` that he can really walk to from where he is, or null. `far` is how far beside it that may be.
export function reach(w, to, far = 16) {
  const nav = w.mission?.nav, { me, plan } = w; if (!nav || w.phys.under(me.x, me.z, me.y) != null) return null; nav.spread(me.x, me.z); const zone = zoneAt(plan, to.x, to.z), r = Math.ceil(far / 2); let best = null;
  for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { const x = to.x + a * 2, z = to.z + b * 2, k = nav.cell(x, z); if (k < 0 || nav.bad[k] || nav.from[k] > 1e8) continue; const q = nav.at(k), there = zoneAt(plan, q.x, q.z), d = Math.hypot(q.x - to.x, q.z - to.z) + (there === zone ? 0 : 6); if (d > far || !may(w, there)) continue; if (!best || d < best.d) best = { x: q.x, z: q.z, d, inside: there === zone }; }
  if (!best) return null; const y = w.phys.floor(best.x, best.z, 1e5), pts = nav.path(me, best); let p = me, long = 0; for (const q of [...pts, best]) { const l = Math.hypot(q.x - p.x, q.z - p.z); long += l; for (let i = 1; i <= l / 2; i++) if (!may(w, zoneAt(plan, p.x + (q.x - p.x) * i * 2 / l, p.z + (q.z - p.z) * i * 2 / l)) && may(w, zoneAt(plan, me.x, me.z))) return null; p = q; } return { ...best, y, walk: long };
}
