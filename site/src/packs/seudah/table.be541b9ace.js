// The courtyard with its tables, and everybody who comes to eat there: who follows the player through the streets, who sits where, and how the food gets less.
import { T } from '../days/kit.js';
import { table, seat, chat, hush, sit } from '../days/more.js';
import { LOAVES, plate, potOn, props, seatAt } from './things.js';
import * as dishes from '../scenery/food.js';
const PI = Math.PI;
// ---- places. `at(d, u)`: d amos in from the doorway, and u amos along it. The courtyard in the city has two tables, and two more are set up for many guests.
const HIGH = [11.15, 18.65], LOW = [6.85, 14.35], MID = [9, 16.5], COLS = [-6.5, 6.5];
export function yard(p, many) {
  const r = p.city.rooms.host, y = r.y, spot = (id, d, u, o) => { const q = r.at(d, u); p.spots['seudah-' + id] = { ...q, r: 2.2, ...o }; }, aim = (id, d, u, h) => { const q = r.at(d, u); (p.aims ||= {})['seudah-' + id] = { x: q.x, y: y + h, z: q.z }; };
  const S = p.seudah = { at: r.at, y, many, zone: r.zone, seat: null };
  spot('door', 5, 0, { r: 2.6 }); spot('in', 13.4, 0); aim('in', 16.5, 0, 1.6); spot('tell', 4.6, 0, { r: 2 }); aim('tell', 12, 0, 2.4); spot('sit', 12.9, 6.5, { r: 2.2 }); aim('sit', 9, 6.5, 1.7); spot('serve', 12.9, -4.4); spot('servee', 12.9, -6.2); aim('servee', 12.9, -6.2, 2.4); spot('pot', 17.6, 9.4, { r: 1.8 }); aim('pot', 19.6, 9.4, .7);
  spot('host', 5.2, -3.4); spot('hostAt', 5.2, -1, { r: 1.8 }); aim('host', 5.2, -3.4, 2.4); spot('home', 8, 0, { r: 3 });
  for (const [m, on] of [[MID[0], 1], [MID[1], many]]) if (on) for (const u of COLS) p.solid.push({ ...r.box(m - 1, m + 1, u - 2.5, u + 2.5), y0: y, y1: y + 1.6 }); p.solid.push({ ...r.box(15.5, 17.5, -1.7, 1.7), y0: y, y1: y + 1.6 }, { ...r.box(18.9, 20.3, 8.7, 10.1), y0: y, y1: y + 1.4 });
  return S;
}
// The seats. The family sits with the player. Of the guests, the women and children sit together, and so do the men. [d, u, side]
const row = (d, side, ...us) => us.map(u => [d, u, side]);
function chairs(many) {
  const home = [...row(HIGH[0], 0, 5.2, 7.9, 4.2), ...row(LOW[0], 1, 7.9, 6.6, 5.2)], a = [...row(HIGH[0], 0, -5, -6.4, -7.8)], b = [...row(LOW[0], 1, -5, -6.4, -7.8)];
  if (!many) return { home, men: a, others: b }; const three = [5, 6.4, 7.8];
  return { home, men: [...row(LOW[1], 1, ...three), ...row(HIGH[1], 0, ...three)], others: [...row(LOW[1], 1, ...three.map(u => -u)), ...row(HIGH[1], 0, ...three.map(u => -u)), ...b, ...a] };
}

// A bench of the two tables that were set up for the guests.
const form = (c, x, y, z) => { const g = new T.Group(), m = new T.MeshStandardMaterial({ color: '#8a6238', roughness: .85 }), box = (a, b, d, h, k) => { const q = new T.Mesh(new T.BoxGeometry(a, b, d), m); q.position.set(0, h, k); q.castShadow = q.receiveShadow = true; g.add(q); }; box(.9, .18, 5, .81, 0); for (const k of [-2, 2]) box(.7, .72, .16, .36, k); c.thing(g, x, y, z); };
/* what: { family: [[kind, number, dx, dz], …], guests: { name: { from: 'spot' or [d, u], helper, who: [[kind, number, dx, dz], …], home (sits with the family), stand (the spot where the helper stands during the meal) } }, food: 'todah' or 'meat', many, pot, kohen }
   effects: join:name (they walk behind the player), table (everybody sits down), food:level (4 is everything, 0 is nothing), cook, hour:h, arrive:name, rise */
export function feast(w, c, what) {
  const S = w.plan.seudah, at = S.at, y = S.y, out = PI, inn = 0; c.barefoot = false; if (w.body.userData.looks?.kind !== 'man') w.wear('man'); const free = chairs(what.many), kin = new Set(), stands = new Map(), trail = [], line = [], all = {}, sat = new Set(); let seated = false, food = 0, last = null;
  const mk = (list, x, z) => list.map(([k, i, dx = 0, dz = 0, size]) => { const f = c.add(k, i, x + dx, z + dz, PI / 2); f.kind = k; f.hips = f.g.userData.bones.hips.position.y; if (size) f.g.scale.multiplyScalar(size); return f; });
  const start = w.plan.spots['seudah-start'], fam = mk(what.family, start.x, start.z); for (const f of fam) { line.push(f); kin.add(f); }
  for (const [f, k] of what.loads?.map(([i, kind]) => [fam[i], kind]) || []) { const o = props[k](); o.scale.setScalar(.9); f.hold(o, .72, 1.72, 0); f.load = o; f.each = () => { f.reach('L', f.at(.75, 1.9, -.45)); f.reach('R', f.at(.75, 1.9, .45)); }; }
  for (const [id, g] of Object.entries(what.guests || {})) { const q = Array.isArray(g.from) ? at(...g.from) : w.plan.spots['seudah-' + g.from]; all[id] = mk(g.who, q.x, q.z); for (const f of all[id]) { if (g.home) kin.add(f); if (g.stand) stands.set(f, g); f.home = [f.g.position.x, f.g.position.z]; f.g.visible = !g.helper || f !== all[id][0]; if (g.hidden) f.g.visible = false; if (q.yaw != null) f.turn = f.g.rotation.y = q.yaw; } if (g.helper) w.helper(g.helper)?.show?.(); }
  // ---- the tables
  if (what.many) for (const u of COLS) { const q = at(MID[1], u); table(c, q.x, y, q.z, 2, 5, 1.7); for (const d of [LOW[1], HIGH[1]]) { const b = at(d, u); form(c, b.x, y, b.z); } }
  const mid = at(MID[1], 0); table(c, mid.x, y, mid.z, 2, 3.4, 1.6); const things = [], put = (o, d, u, h, from) => { const q = at(d, u); c.thing(o, q.x, y + h, q.z, u * 1.7); o.visible = false; things.push([o, from]); return o; };
  if (what.food === 'todah') { const left = [0, 1, 9, 22, 36]; for (const [k, kind] of Object.keys(LOAVES).entries()) for (let n = 0; n < 9; n++) { const h = { chametz: .47, chalah: .135, rakik: .045, revuchah: .18 }[kind], stack = kind === 'chametz' ? 2 : 5, row = Math.floor(n / stack), o = LOAVES[kind](), order = n * 4 + k; put(o, kind === 'chametz' ? 15.95 + (row % 2) * 1 : 15.9 + row * .85, kind === 'chametz' ? -1.25 + Math.floor(row / 2) * .92 : [0, .62, 0, 1.3][k] + (kind === 'rakik' ? .25 : 0) + (kind === 'chalah' ? .3 : 0), 1.6 + (n % stack) * h, left.findIndex(v => v > order)); } }
  else for (let n = 0; n < 6; n++) put(LOAVES.chametz(), 16.1 + (n % 2) * .85, -1.3 + Math.floor(n / 2) * .78, 1.6, 1 + (n % 4)).scale.setScalar(.88);
  // A platter is whole at first, then half eaten, and at the end only the bones are left.
  const platter = (kind, d, u, h, from, size = 1) => { for (const [stage, when] of [['full', from], ['half', -2], ['nearly', -1]]) put(kind(stage), d, u, h, when).scale.setScalar(size); };
  if (what.food !== 'todah') platter(dishes.leg, 16.5, 1.22, 1.6, 3, .78); else put(dishes.jug(), 17.35, 1.2, 1.6, 1);
  const cols = what.many ? [[9, 6.5], [9, -6.5], [16.5, 6.5], [16.5, -6.5]] : [[9, 6.5], [9, -6.5]]; cols.forEach(([d, u], t) => { platter(t % 2 ? dishes.ribs : dishes.leg, d, u, 1.7, 3); put(dishes.jug(), d + .1, u + 1.05, 1.7, 1); put(dishes.olives(), d - .1, u - 1.05, 1.7, 2); for (const s of [-1, 1]) for (const e of [-1.5, 1.5]) { put(plate(1), d + s * .55, u + e, 1.7, 2); put(plate(0), d + s * .55, u + e, 1.7, -1); put(dishes.cup(), d + s * .5, u + e * .62, 1.7, 1); } });
  const dish = what.pot && c.thing(potOn(false), at(19.6, 9.4).x, y, at(19.6, 9.4).z); if (dish) { dish.visible = false; if (what.pot > 1) { const two = potOn(true); two.position.set(0, 0, 1.9); dish.add(two); } }
  const glow = new T.PointLight('#ffb468', 0, 40, 1.5), g0 = at(12.5, 0); c.thing(glow, g0.x, y + 5.4, g0.z); const lamps = [[9, 5], [9, -5], [16.5, 1.4]].map(([d, u]) => { const q = at(d, u), g = new T.Group(); g.add(new T.Mesh(new T.CylinderGeometry(.16, .12, .12, 14), new T.MeshStandardMaterial({ color: '#a9653f' })), new T.Mesh(new T.SphereGeometry(.05, 8, 8).scale(1, 2, 1), new T.MeshBasicMaterial({ color: new T.Color('#ffc36a').multiplyScalar(2.4) }))); g.children[0].position.y = .06; g.children[1].position.y = .2; c.thing(g, q.x, y + 1.7, q.z); g.visible = false; return g; });
  const fill = n => { food = n; for (const [o, from] of things) o.visible = from < 0 ? n === -from : from <= n && from > 0; };
  // ---- people
  const rise = f => { if (!sat.has(f)) return; sat.delete(f); f.each = null; sit(f.g, 0); };
  const place = (f, now) => { f.near = false; f.g.visible = true; if (stands.has(f)) { const g = stands.get(f), q = w.plan.spots['seudah-' + g.stand], h = w.helper(g.helper), end = () => { f.g.visible = false; f.put(q.x, q.z, 0, q.y); if (!h) return; h.show?.(); h.g.visible = true; h.g.position.set(q.x, q.y, q.z); h.face(g.face); }, a = at(12.9, 0); if (c.jump) return end(); f.go([[a.x, a.z], [q.x, q.z, q.y, g.face * PI / 180]], 6.5).then(end); return; }
    const man = f.kind === 'man', pool = kin.has(f) && free.home.length ? free.home : man && free.men.length ? free.men : free.others.length ? free.others : free.home, s = pool.shift(); if (!s) return; const [d, u, side] = s, q = at(d, u), face = side ? out : inn, behind = side ? d - 1.5 : d + 1.5, up = .88 - (f.hips - .83) * f.g.scale.y / w.scale, end = () => { f.put(q.x, q.z, face, y + up); seat(f); sat.add(f); chat(c, f, 6, ['talk', 'nod', 'laugh', 'show']); if (f.load) { f.hold(null); f.load = null; } };
    if (c.jump || now) return end(); { const g = f.g.position, d = at(1, 0); if (Math.hypot(g.x - d.x, g.z - d.z) > 45) f.put(d.x, d.z, out, y); } /* the step was skipped, and he is still far away */ const a = at(Math.max(4, behind), 0), b = at(behind, u); f.go([[a.x, a.z], [b.x, b.z], [q.x, q.z, y + up, face]], 6.5).then(end); };
  const join = id => { const g = what.guests[id], l = all[id]; if (!g) return; const h = g.helper && w.helper(g.helper); if (h) { l[0].put(h.g.position.x, h.g.position.z, h.g.rotation.y); h.g.visible = false; h.hide?.(); } for (const f of l) { f.g.visible = true; if (seated) place(f); else line.push(f); } };
  const me = w.me;
  // Everybody walks where the player walked, two by two.
  const follow = () => { const n = trail.length; if (!last || Math.hypot(me.x - last[0], me.z - last[1]) > .5) { if (last && Math.hypot(me.x - last[0], me.z - last[1]) > 12) { trail.length = 0; line.forEach((f, i) => f.put(me.x + Math.sin(me.face) * (2.4 + Math.floor(i / 2) * 1.7) + (i % 2 ? .8 : -.8) * Math.cos(me.face), me.z + Math.cos(me.face) * (2.4 + Math.floor(i / 2) * 1.7) - (i % 2 ? .8 : -.8) * Math.sin(me.face))); } last = [me.x, me.z]; trail.push(last); if (trail.length > 140) trail.shift(); }
    line.forEach((f, i) => { const back = 5 + Math.floor(i / 2) * 3, k = n - back; if (k < 0) return; const q = trail[Math.min(trail.length - 1, k)], r = trail[Math.min(trail.length - 1, k + 1)], dx = r[0] - q[0], dz = r[1] - q[1], l = Math.hypot(dx, dz) || 1, s = i % 2 ? .85 : -.85, x = q[0] - dz / l * s, z = q[1] + dx / l * s, d = Math.hypot(x - f.g.position.x, z - f.g.position.z); if (d > .7) { f.path = [[x, z]]; f.speed = Math.min(16, 2.5 + d * 1.6); } }); };
  const run = { join, food: n => fill(+n), cook() { if (dish) dish.visible = true; }, hour(h) { const go = () => { w.hour = +h; }; c.jump ? go() : hush(c, go); },
    night() { run.arrive('late'); run.hour(13); }, late() { run.hour(14); }, next() { fill(1); run.hour(10.6); },
    table() { seated = true; for (const f of line.splice(0)) place(f); fill(4); if (dish) dish.visible = true; },
    arrive(id) { const h = w.helper(what.guests[id].helper); if (h) { h.g.visible = true; h.show?.(); } } };
  fill(0); const me0 = at(HIGH[0], 6.55); seatAt({ x: me0.x, z: me0.z, face: -PI / 2 });
  return { run, tick(dt, t) { if (!seated) follow(); { const p = w.cam.position; for (const f of line) { const q = f.g.position, near = Math.hypot(q.x - p.x, q.z - p.z) < 3.2; if (near !== !!f.near) { f.near = near; f.g.visible = !near; } } } // nobody walks through the view
    if (w.live) sit(w.body, 0); const dark = w.hour > 11.8; glow.intensity += ((dark ? 170 : 0) - glow.intensity) * Math.min(1, dt * 3); for (const l of lamps) l.visible = dark && seated; if (dish) dish.userData.fire.scale.y = 1 + .25 * Math.sin(t * 13); }, end() { sit(w.body, 0); } };
}
