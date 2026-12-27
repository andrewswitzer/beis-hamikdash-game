// The family on the road: the children, the mother, the donkey with its load, and the animals for the regel. They walk where the player walked, one behind another.
import * as T from '../../../vendor/three.module.min.js';
import { person, move, gesture, face } from '../../engine/actors.js';
import { animal, trot } from '../../people/animals.js';
import { sit } from '../stories/cast.js';
import { plain } from '../../tone/index.js';
import { addKind } from '../../people/animals.js';
import { std, mesh, lathe } from '../days/kit.js';
export const WOMEN = { shown: true }; // whether the mother and the daughter walk along. If not, the text says that they travel ahead with their neighbors

let shape = null; export const donkeyShape = () => shape ||= import('../../figures/donkey.js').then(m => addKind('donkey', { fig: m.default, r: 3.4, size: [1, 1], coats: [['#8d8378', '#ddd3c2', '#3c342c', '#4a3f38', '#453a32'], ['#a08a72', '#e2d6c2', '#40372e', '#4e4038', '#54402f'], ['#6f665f', '#cfc5b6', '#2f2924', '#3b332e', '#2e2723']], kinds: [2, 2, 3, 3, 0, 2] }));

// The load on its back: saddle, two baskets, water skins, blankets. What was packed is what is seen.
function saddle(items) {
  const g = new T.Group(), wool = std('#7a3b2c', { roughness: 1 }), straw = std('#b9935a', { roughness: 1 }), skin = std('#5e4230', { roughness: .8 }), clay = std('#a8663c', { roughness: .9 }), has = k => items.includes(k), put = (o, x, y, z) => { o.position.set(x, y, z); g.add(o); return o; };
  const cloth = new T.CylinderGeometry(.47, .47, .95, 18, 1, true, -1.9, 3.8).rotateZ(Math.PI / 2).rotateX(0), m = put(mesh(cloth, std('#7a3b2c', { roughness: 1, side: T.DoubleSide })), 0, .02, 0); m.rotation.x = -Math.PI / 2; void wool;
  for (const s of [-1, 1]) { const b = put(lathe([[0, 0], [.2, 0], [.28, .28], [.3, .5], [.26, .5], [.22, .06]], std('#b9935a', { roughness: 1, side: T.DoubleSide }), 14), .12, -.32, s * .66); b.scale.set(1.15, 1, .8); if (has('water')) { const w = put(mesh(new T.SphereGeometry(.2, 12, 10).scale(.8, 1.35, .7), skin), -.34, -.12, s * .62); w.rotation.z = .1; } if (has('bread')) for (let i = 0; i < 3; i++) put(mesh(new T.SphereGeometry(.12, 10, 7).scale(1, .7, 1), std('#c99550')), .02 + i * .1, .2, s * .66 + (i % 2) * .08); if (has('feed')) put(mesh(new T.SphereGeometry(.2, 10, 8).scale(1.1, .8, .8), straw), .2, .2, s * .62); }
  if (has('blankets')) { const b = put(mesh(new T.CylinderGeometry(.16, .16, 1.15, 12).rotateX(Math.PI / 2), std('#46607e', { roughness: 1 })), -.42, .55, 0); b.castShadow = true; } if (has('pot')) put(lathe([[0, 0], [.26, .02], [.34, .2], [.3, .38], [.34, .42]], std('#2b2826', { roughness: .6, metalness: .4, side: T.DoubleSide }), 16), .3, .5, .05); if (has('oil')) put(lathe([[0, 0], [.1, 0], [.18, .18], [.16, .4], [.07, .5], [.1, .58]], clay, 14), .42, .42, -.26);
  if (has('wool')) for (const s of [-1, 1]) put(mesh(new T.SphereGeometry(.3, 12, 10).scale(1.2, .9, .8), std('#ece3d0', { roughness: 1 })), -.1, .28, s * .74); return g;
}

export class Party {
  constructor(w, trip) {
    Object.assign(this, { w, trip, group: new T.Group(), all: [], path: [], run: 0, t: 0, still: 0 }); w.scene.add(this.group); const s = w.scale, m = w.me;
    const add = (id, kind, i, gap, side, o = {}) => { const beast = ['lamb', 'ewe', 'ram', 'goat', 'nanny', 'kid', 'cow', 'donkey'].includes(kind), g = beast ? animal(kind, s * (o.size || 1), i) : person(kind, i, s * (o.size || 1), false, o.look); this.group.add(g); const f = { id, kind, g, beast, gap, side, v: 0, k: 0, ...o }; this.all.push(f); return f; };
    add('son', 'boy', 5, 3.4, 1.5, { name: 'Yehuda', look: { height: .82 } }); if (WOMEN.shown) { add('wife', 'woman', 3, 9, -1.7, { name: 'Shifra' }); add('girl', 'girl', 8, 7.4, 1.5, { name: 'Rivka', look: { height: .7 } }); }
    const d = add('donkey', 'donkey', trip.seed % 3, 13, 0, { name: 'The donkey' }); d.pack = saddle(trip.items); d.pack.position.set(0, .3, 0); d.g.userData.bones[0].add(d.pack);
    add('small', 'boy', 14, 13, 0, { name: 'Binyamin', rides: d, look: { height: .56 } }); trip.flock.forEach((a, i) => add('flock' + i, a.kind, a.coat, 5.6 + i * 2.2, i % 2 ? 2.4 : -2.3, { animal: a, limp: a.limp }));
    for (let i = 0; i < Math.min(3, trip.joined || 0); i++) { add('with' + i, 'man', 40 + i * 7, 19 + i * 4.5, i % 2 ? 2 : -1.8); add('withs' + i, i % 2 ? 'lamb' : 'boy', 41 + i * 5, 20.5 + i * 4.5, i % 2 ? -.6 : 1.2); }
    this.gather(m.x, m.z, m.face);
  }
  get(id) { return this.all.find(f => f.id === id); }
  y(x, z) { return this.w.phys.floor(x, z, 1e5) ?? 0; }
  // Everybody stands behind him, in the order in which they walk.
  gather(x, z, face) { const bx = Math.sin(face), bz = Math.cos(face); this.path = []; this.run = 0; for (let i = 40; i >= 0; i--) this.push(x + bx * i, z + bz * i); for (const f of this.all) if (!f.stay) { const q = this.on(f.gap, f.side); f.g.position.set(q.x, this.y(q.x, q.z), q.z); f.g.rotation.y = face + Math.PI / 2; } }
  push(x, z) { const l = this.path.at(-1); if (l) this.run += Math.hypot(x - l[0], z - l[1]); this.path.push([x, z, this.run]); if (this.path.length > 260) this.path.shift(); }
  on(back, side) { const P = this.path, want = this.run - back; let i = P.length - 1; while (i > 1 && P[i - 1][2] > want) i--; const a = P[Math.max(0, i - 1)], b = P[i], l = b[2] - a[2] || 1, k = Math.max(0, Math.min(1, (want - a[2]) / l)), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l; return { x: a[0] + (b[0] - a[0]) * k - dz * side, z: a[1] + (b[1] - a[1]) * k + dx * side }; }
  tick(dt) {
    const { w } = this, m = w.me; this.t += dt; const l = this.path.at(-1), far = Math.hypot(m.x - l[0], m.z - l[1]); if (far > 45) this.gather(m.x, m.z, m.face); else if (far > .7) this.push(m.x, m.z); this.still = m.speed > 1 ? 0 : this.still + dt;
    for (const f of this.all) {
      const g = f.g, p = g.position; if (f.rides) { this.ride(f, dt); continue; }
      const q = f.stay || this.on(f.gap, f.side), dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz), want = d < (f.v > .5 ? .25 : 1.1) ? 0 : Math.min(40, 3 + d * 3.2); f.v += (want - f.v) * Math.min(1, dt * 7); const go = Math.min(d, f.v * dt); if (d > 1e-3 && go > 0) { p.x += dx / d * go; p.z += dz / d * go; }
      p.y += (this.y(p.x, p.z) - p.y) * Math.min(1, dt * 12); const turn = go > .004 ? Math.atan2(-dz, dx) : f.stay?.face ?? null; if (turn != null) { const r = turn - g.rotation.y; g.rotation.y += Math.atan2(Math.sin(r), Math.cos(r)) * Math.min(1, dt * 7); } const stride = Math.min(1, f.v / 9); f.k += (stride - f.k) * Math.min(1, dt * 8); g.userData.walk += go / w.scale * (f.beast ? (f.kind === 'donkey' ? .62 : 1.2) : f.kind === 'boy' || f.kind === 'girl' ? 1.25 : .85);
      const c = w.cam.position.distanceTo(p); g.userData.near(c); if (c > 170) continue; if (f.beast) { trot(g, f.k, w.calm ? 0 : this.t); if (f.limp) { g.userData.bones[0].rotation.x += .1 * Math.max(0, Math.sin(g.userData.walk)) * f.k; g.userData.bones[0].position.y -= .1 * Math.max(0, Math.sin(g.userData.walk)) * f.k; } if (f.down) kneel(g, f.down); } else move(g, f.k * .85, w.calm ? 0 : this.t);
    }
    if (this.still > 5 && !w.calm) { this.still = -7; const l2 = this.all.filter(f => !f.beast && !f.rides); const f = l2[Math.random() * l2.length | 0]; if (f) gesture(f.g, ['shade', 'scratch', 'wave', 'shrug', 'think'][Math.random() * 5 | 0]); }
  }
  ride(f, dt) { const d = f.rides, g = f.g, b = d.g.userData.bones[0]; void dt; d.g.updateMatrixWorld(true); const q = b.localToWorld(new T.Vector3(.18, .42, 0)); move(g, 0, this.w.calm ? 0 : this.t); g.userData.near(this.w.cam.position.distanceTo(q)); sit(g, 1, this.t); const h = g.userData.bones.hips.getWorldPosition(new T.Vector3()).y - g.position.y; g.position.set(q.x, q.y - h + .16, q.z); g.rotation.y = d.g.rotation.y; for (const l of ['lL', 'lR']) g.userData.bones[l].rotation.x += l === 'lL' ? -.5 : .5; }
  say(id, line) { const text = plain(line), f = this.get(id) || this.get('son'); if (!f) return; this.w.bubble?.(f.g, text); this.w.ui.bubble(text); this.w.speak('boy', text); gesture(f.g, 'talk'); clearTimeout(this.hush); this.hush = setTimeout(() => this.w.ui.bubble(null), 1800 + text.length * 60); }
  show(on) { this.group.visible = on; }
  end() { clearTimeout(this.hush); this.w.scene.remove(this.group); this.group.traverse(o => { if (o.geometry && !o.geometry.userData.keep) o.geometry.dispose(); o.skeleton?.dispose(); }); }
}
// An animal that lies down under its load: the legs are folded under it.
export function kneel(g, k) { const b = g.userData.bones; b[0].position.y -= g.userData.high * .56 * k; for (const n of [3, 5]) { b[n].rotation.z = 1.25 * k; b[n + 1].rotation.z = -2.3 * k; } for (const n of [7, 9]) { b[n].rotation.z = -.5 * k; b[n + 1].rotation.z = 1.7 * k; } }
export { saddle, face };
