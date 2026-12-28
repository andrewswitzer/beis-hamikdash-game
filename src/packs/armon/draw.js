// What stands in the king's courts beside the walls: the golden shields, the throne with its lions, the animals, the houses of the street, and the Bayis above.
import * as T from '../../../vendor/three.module.min.js';
import { std, metal, mesh, lathe, seeded } from '../days/kit.js';
import { weathered } from '../../engine/materials.js';
import { animal } from '../../people/animals.js';
import { donkeyShape } from '../regel/party.js';
import { C, F, HAR, FOREST, HALL, THRONE, WAY, TERRACE, END, STEPS } from './land.js';
const PI = Math.PI, sin = Math.sin, cos = Math.cos;
export const live = { g: null, hook: null, horses: [], birds: [], t: 0 };

// ---- several shapes of one material as one
function join(list) { const P = [], N = [], I = []; for (const g of list) { const o = P.length / 3, q = g.index ? g : g.clone(), p = q.attributes.position, n = q.attributes.normal; P.push(...p.array); N.push(...n.array); if (q.index) for (const i of q.index.array) I.push(i + o); else for (let i = 0; i < p.count; i++) I.push(i + o); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; }
const ball = (x, y, z, a, b = a, c = a, n = 14) => new T.SphereGeometry(1, n, Math.round(n * .7)).scale(a, b, c).translate(x, y, z), box = (w, h, d, x, y, z) => new T.BoxGeometry(w, h, d).translate(x, y, z), rod = (a, b, h, x, y, z, rx = 0, rz = 0) => new T.CylinderGeometry(a, b, h, 12).rotateX(rx).rotateZ(rz).translate(x, y, z);

// A standing lion of gold that looks to +x. Two stand by the arms of the throne and twelve on its steps (10:19-20)
function lion() {
  const l = [ball(-.05, 1.25, 0, .92, .43, .38), ball(.62, 1.42, 0, .5, .56, .44), ball(-.78, 1.22, 0, .44, .46, .38), ball(1.0, 1.98, 0, .34, .33, .3), ball(1.3, 1.88, 0, .2, .17, .18), ball(1.27, 1.74, 0, .16, .08, .13)];
  for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI; l.push(ball(.84 - .08 * cos(a), 1.93 + sin(a) * .42, cos(a) * .4, .2, .19, .17, 8)); if (i % 2) l.push(ball(.64, 1.76 + sin(a) * .4, cos(a) * .38, .25, .24, .2, 8)); }
  for (const s of [-1, 1]) { l.push(rod(.17, .13, 1.15, .74, .64, s * .24), rod(.2, .12, 1.15, -.86, .64, s * .25), ball(.84, .1, s * .24, .24, .11, .16, 8), ball(-.76, .1, s * .25, .24, .11, .16, 8), ball(.96, 2.27, s * .24, .1, .11, .06, 8), ball(-.8, .98, s * .24, .3, .38, .17, 10)); }
  for (let i = 0; i < 7; i++) l.push(ball(-1.18 - sin(i * .45) * .3, 1.32 - i * .13, 0, .07, .12, .07, 6)); l.push(ball(-1.34, .42, 0, .13, .18, .12, 8)); return join(l);
}
function throne(g, mats) {
  const { x, z, rise, deep, w } = THRONE, y = F + rise * 6, q = new T.Group(), ivory = std('#f4ead2', { roughness: .35 }), gold = metal('#ffc24a', .24), purple = std('#5b2350', { roughness: 1 }), add = (geo, m, X = 0, Y = 0, Z = 0) => { const e = mesh(geo, m, X, Y, Z); e.receiveShadow = true; q.add(e); return e; };
  q.position.set(x, y, z - 5 * deep - 4.1); // it looks south, to +z
  add(box(3.7, .3, 3, 0, .15, 0), gold); add(box(3.2, 1.35, 2.5, 0, .95, 0), ivory); add(box(3.5, .2, 2.8, 0, 1.7, 0), gold); add(box(2.5, .24, 2.1, 0, 1.9, .1), purple); add(box(2.2, .95, 1.1, 0, .47, 2.15), gold); for (const s of [-1, 1]) { add(rod(.17, .2, 1.5, s * 1.6, 1.0, 1.24), gold); add(ball(s * 1.6, 1.85, 1.24, .27), gold); }
  // the back, round at the top (10:19)
  { const s = new T.Shape(); s.moveTo(-1.65, 0); s.lineTo(-1.65, 3.2); s.absarc(0, 3.2, 1.65, PI, 0, true); s.lineTo(1.65, 0); s.closePath(); const back = o => new T.ExtrudeGeometry(s, { depth: o, bevelEnabled: false, curveSegments: 28 }); add(back(.3), gold, 0, 1.75, -1.42); const i = add(back(.12).scale(.84, .9, 1), ivory, 0, 1.95, -1.12); i.castShadow = false; add(new T.TorusGeometry(.62, .07, 8, 30), gold, 0, 5.05, -.98); for (let k = 0; k < 12; k++) add(ball(cos(k * PI / 6) * .34, 5.05 + sin(k * PI / 6) * .34, -.97, .075, .13, .05, 8), gold); }
  // the hands on both sides of the seat
  for (const s of [-1, 1]) { add(box(.42, .22, 2.4, s * 1.62, 3.0, -.05), gold); add(rod(.13, .15, 1.2, s * 1.62, 2.35, 1), ivory); add(ball(s * 1.62, 3.02, 1.2, .26, .2, .3), gold); }
  g.add(q);
  const L = lion(), list = []; for (const s of [-1, 1]) { list.push([x + s * 2.75, y, z - 5 * deep - 3.5]); for (let i = 0; i < 6; i++) list.push([x + s * (w - .85), F + rise * (i + 1), i === 5 ? z - 5 * deep - .9 : z - (i + .5) * deep]); }
  const m = new T.InstancedMesh(L, gold, list.length), o = new T.Object3D(); list.forEach(([a, b, c], i) => { o.position.set(a, b, c); o.rotation.y = -PI / 2; o.scale.setScalar(i % 7 === 0 ? 1.15 : .84); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m);
  { const r = mesh(new T.PlaneGeometry(4.4, HALL.z1 - z - 5.2).rotateX(-PI / 2), std('#6b2338', { roughness: 1 }), x, F + .03, (z + HALL.z1 + 1.2) / 2); r.castShadow = false; r.receiveShadow = true; g.add(r); for (const s of [-1, 1]) { const e = mesh(new T.PlaneGeometry(.28, HALL.z1 - z - 5.2).rotateX(-PI / 2), std('#c99a3e', { roughness: .8 }), x + s * 1.9, F + .045, (z + HALL.z1 + 1.2) / 2); e.castShadow = false; g.add(e); } }
  void mats;
}

// ---- 200 large shields and 300 small ones of beaten gold, on the beams of the House of the Forest of Lebanon (10:16-17). One small hook is empty until the player hangs its shield
export const shieldShape = big => big ? join([ball(0, 0, 0, 1.15, 1.95, .2, 22), ball(0, 0, .12, .42, .7, .2), new T.TorusGeometry(1, .085, 8, 30).scale(1.1, 1.88, 1).translate(0, 0, .06)]) : join([ball(0, 0, 0, .92, .92, .2, 22), ball(0, 0, .14, .3, .3, .2), new T.TorusGeometry(.88, .07, 8, 28).translate(0, 0, .05), new T.TorusGeometry(.55, .035, 6, 24).translate(0, 0, .17)]);
function shields(g) {
  const { rows, z0, z1 } = FOREST, gold = metal('#ffbf45', .2), small = [], big = []; gold.emissive?.set('#5a3606'); gold.emissiveIntensity = .5;
  for (const x of rows) for (const s of [-1, 1]) { for (let i = 0; i < 25; i++) big.push([x + s * 1.0, F + 20.2, z0 + 3.4 + i * (z1 - z0 - 6.8) / 24, s]); for (let i = 0; i < 38 && small.length < 300; i++) small.push([x + s * 1.36, F + 16.2, z0 + 3 + i * (z1 - z0 - 6) / 37, s]); }
  const o = new T.Object3D(); for (const [list, geo] of [[big, shieldShape(1)], [small, shieldShape(0)]]) { const m = new T.InstancedMesh(geo, gold, list.length); list.forEach(([x, y, z, s], i) => { o.position.set(x, y, z); o.rotation.y = s * PI / 2; o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.receiveShadow = true; m.frustumCulled = false; g.add(m); }
  live.gold = gold;
}

// ---- birds with a long train: "apes and peacocks" (10:22, by the Targum, with Rashi and Radak)
function peacock(open) {
  const g = new T.Group(), blue = std('#1d4f9c', { roughness: .4, metalness: .35 }), green = std('#2d7a52', { roughness: .55, metalness: .3, side: T.DoubleSide }), brown = std('#7a6248', { roughness: 1 }), eye = std('#1c3f9a', { roughness: .4, metalness: .4 }), ring = std('#c9973c', { roughness: .5, metalness: .4 }), neck = new T.Group();
  g.add(mesh(ball(0, .95, 0, .55, .34, .3), blue), mesh(ball(-.25, 1.0, 0, .5, .27, .33), brown)); for (const s of [-1, 1]) g.add(mesh(rod(.035, .035, .72, .02, .36, s * .13), brown), mesh(box(.28, .04, .16, .08, .02, s * .13), brown));
  { const c = [[.34, .98], [.5, 1.25], [.53, 1.6], [.5, 1.9], [.6, 2.12]].map(([x, y]) => new T.Vector3(x, y, 0)), t = new T.TubeGeometry(new T.CatmullRomCurve3(c), 20, .13, 12), p = t.attributes.position, q = new T.Vector3(); for (let i = 0; i < p.count; i++) { const u = Math.floor(i / 13) / 20, m = new T.CatmullRomCurve3(c).getPointAt(u); q.fromBufferAttribute(p, i).sub(m).multiplyScalar(1.45 - .65 * u).add(m); p.setXYZ(i, q.x, q.y, q.z); } t.computeVertexNormals(); neck.add(mesh(t, blue)); } const head = mesh(ball(.62, 2.12, 0, .16, .14, .13, 12), blue); neck.add(head, mesh(new T.ConeGeometry(.045, .2, 8).rotateZ(-PI / 2).translate(.83, 2.1, 0), ring)); for (let i = -2; i <= 2; i++) { const a = i * .22; neck.add(mesh(rod(.008, .008, .26, .58 + a * .35, 2.36, 0, 0, -a), brown), mesh(ball(.58 + a * .75, 2.5, 0, .035, .035, .035, 6), eye)); } g.add(neck);
  const train = new T.Group(); train.position.set(-.5, 1.0, 0); for (let i = 0; i < (open ? 25 : 11); i++) { const n = open ? 25 : 11, u = i / (n - 1) * 2 - 1, f = new T.Group(), L = open ? 2.3 : 2.5 + (1 - u * u) * .5; f.add(mesh(new T.PlaneGeometry(L, .17).rotateX(-PI / 2).translate(-L / 2, 0, 0), green), mesh(ball(-L, 0, 0, .19, .03, .14, 10), ring), mesh(ball(-L + .02, .012, 0, .11, .035, .085, 8), eye)); if (open) { f.rotation.set(0, 0, -1.35); const h = new T.Group(); h.rotation.x = u * 1.45; h.add(f); train.add(h); } else { f.rotation.set(0, u * .2, .3 - Math.abs(u) * .06); train.add(f); } } g.add(train); g.userData.neck = neck; return g;
}
// The monkey faces +x. `sit` is how he looks down from somewhere, with his long tail behind him
export function monkey() {
  const g = new T.Group(), fur = std('#7d5f3f', { roughness: 1 }), face = std('#d9b592', { roughness: .9 }), dark = std('#1b120c', { roughness: .3 }), body = new T.Group(), head = new T.Group(), arms = [], at = (p, geo, m) => { const q = mesh(geo, m); p.add(q); return q; }; g.add(body);
  at(body, ball(0, .52, 0, .3, .42, .28), fur); at(body, ball(.12, .52, 0, .2, .3, .2), face); head.position.set(.08, 1.12, 0); body.add(head); at(head, ball(0, 0, 0, .3, .29, .28), fur); at(head, ball(.16, -.04, 0, .19, .2, .21), face); at(head, ball(.28, -.12, 0, .12, .1, .14), face); for (const s of [-1, 1]) { at(head, ball(0, .03, s * .3, .06, .11, .1, 10), face); at(head, ball(.31, .05, s * .085, .035, .045, .035, 8), dark); const leg = at(body, ball(.16, .22, s * .24, .3, .13, .13), fur); leg.rotation.y = -s * .35; at(body, ball(.44, .1, s * .3, .16, .06, .09, 8), face);
    const a = new T.Group(); a.position.set(.04, .78, s * .26); a.add(mesh(rod(.075, .06, .55, 0, -.26, 0), fur), mesh(ball(0, -.55, 0, .08, .09, .07, 8), face)); a.rotation.z = .9; body.add(a); arms.push(a); }
  const pts = []; for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push(new T.Vector3(-.25 - sin(u * 2.6) * .75, .22 + u * u * 1.25, sin(u * 5) * .16)); } const tail = at(body, new T.TubeGeometry(new T.CatmullRomCurve3(pts), 24, .05, 8), fur); g.userData = { body, head, arms, tail }; return g;
}

// ---- the Bayis above, as one sees it from the south
function bayis(g, mats) {
  const l = [], put = (x0, x1, y0, y1, z0, z1) => l.push(box(x1 - x0, y1 - y0, z1 - z0, (x0 + x1) / 2, HAR + (y0 + y1) / 2, (z0 + z1) / 2)), dark = [], Z = -240; // it stands nearer here than it is
  put(-176, -100, 0, 138, Z - 16, Z + 16); put(-104, -88, 0, 138, Z - 25, Z + 25); for (let i = 0; i < 3; i++) put(-180, -108, i * 8, 18 + i * 9, Z + 16, Z + 33 - i * 4); put(-190, 40, 0, 40, Z + 66, Z + 71); put(-190, 40, 40, 41.4, Z + 65, Z + 72);
  const caps = []; for (const [x0, x1, y, z0, z1] of [[-177.4, -98, 138, Z - 17.4, Z + 17.4], [-105.6, -86.4, 138, Z - 26.6, Z + 26.6], [-177, -100, 52, Z - 16.8, Z + 16.8], [-177, -100, 96, Z - 16.8, Z + 16.8]]) caps.push(box(x1 - x0, 2.4, z1 - z0, (x0 + x1) / 2, HAR + y, (z0 + z1) / 2));
  for (const y of [60, 78, 104, 122]) for (let x = -168; x < -106; x += 12) dark.push(box(2.6, 7, .4, x, HAR + y, Z + 16.1));
  const far = weathered(new T.MeshStandardMaterial({ color: '#f3ead8', roughness: .85, map: mats.stone.map, normalMap: mats.stone.normalMap }), { vary: .15 }); const q = mesh(join(l), std('#efe5d0', { roughness: .88 })), c = mesh(join(caps), std('#e0b45a', { metalness: .6, roughness: .4 })), d = mesh(join(dark), std('#4a3d2c')); void far; q.castShadow = c.castShadow = d.castShadow = false; g.add(q, c, d);
}
// The hills around, and the houses on them. The ground falls away from the court on three sides
const hill = (x, z) => { const dx = Math.max(0, Math.abs(x) - 170), dz = Math.max(0, z - END - 10), d = Math.hypot(dx, dz), low = -24 - 60 * (1 - Math.exp(-d / 120)), far = Math.max(0, d - 420) / 900; return low + Math.min(1.4, far) * (190 + 70 * sin(x * .0031 + 2) * cos(z * .0027) + 26 * sin(x * .009 + z * .007)); };
function country(g) {
  const geo = new T.PlaneGeometry(5200, 5200, 150, 150).rotateX(-PI / 2), q = geo.attributes.position, col = [], a = new T.Color('#b7a274'), b = new T.Color('#7f8a52'), c = new T.Color(), r = seeded(5); for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i); q.setY(i, hill(x, z)); c.copy(a).lerp(b, .5 + .5 * sin(x * .009 + 1) * cos(z * .012) + (r() - .5) * .3); col.push(c.r, c.g, c.b); } geo.setAttribute('color', new T.Float32BufferAttribute(col, 3)); geo.computeVertexNormals(); const m = new T.Mesh(geo, std('#ffffff', { vertexColors: true, roughness: 1 })); m.receiveShadow = true; g.add(m);
  const list = []; for (let i = 0; i < 900 && list.length < 330; i++) { const x = (r() - .5) * 760, z = 216 + r() * 330; if (Math.abs(x) < 112 && z < END + 40 || z < 250 && Math.abs(x) < 150) continue; if (list.some(e => Math.abs(e.x - x) < 15 && Math.abs(e.z - z) < 15)) continue; list.push({ x, z, w: 11 + r() * 5, d: 11 + r() * 5, h: 9 + r() * 9 }); }
  const o = new T.Object3D(), h = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), weathered(new T.MeshStandardMaterial({ color: '#ffffff', roughness: .95 }), { vary: .3, streak: .3 }), list.length), t = new T.Color(); list.forEach((e, i) => { const y = hill(e.x, e.z); o.position.set(e.x, y + e.h / 2 - 3, e.z); o.scale.set(e.w, e.h + 6, e.d); o.updateMatrix(); h.setMatrixAt(i, o.matrix); h.setColorAt(i, t.setHSL(.1, .22 + r() * .12, .72 + r() * .14)); }); h.castShadow = h.receiveShadow = true; h.frustumCulled = false; g.add(h);
}

// ---- everything together
export function draw(three, mats, plan, w) {
  const g = new T.Group(), r = seeded(11), o = new T.Object3D(); Object.assign(live, { g, horses: [], birds: [], t: 0 }); country(g); bayis(g, mats); throne(g, mats); shields(g);
  // the king's house: windows with gold around them, and a rail on the roof
  { const gold = [], dark = [], rail = []; for (const [y, h] of [[C + 4, 5.6], [C + 18, 7]]) for (let x = -36; x <= 8; x += 7.3) { gold.push(box(4, h + 1.4, .3, x, y + h / 2, 40.2)); dark.push(box(2.8, h, .5, x, y + h / 2, 40.25)); } for (let x = -42; x <= 13; x += 1.9) rail.push(box(.35, 2, .35, x, C + 32.4, 40.4)); rail.push(box(56, .4, .6, -14.5, C + 33.5, 40.4)); g.add(mesh(join(gold), mats.goldwall), mesh(join(dark), std('#2c2019')), mesh(join(rail), std('#7d4e30'))); }
  // almog wood on the king's way (10:12): a rail to lean on, and a band of it along the middle of the steps. The wood is red here, which is a guess
  { const red = std('#7a3d28', { roughness: .55 }), { x0, x1, z0, z1 } = WAY, n = (HAR - C) / .5, d = (z1 - z0) / n, l = [], slope = Math.atan2(HAR - C, z1 - z0), len = Math.hypot(HAR - C, z1 - z0); for (const x of [x0 + .4, x1 - .4]) { for (let i = 0; i <= n; i += 2) l.push(box(.3, 2.9, .3, x, C + i * .5 + 1.4, z1 - i * d)); l.push(new T.BoxGeometry(.55, .4, len + .6).rotateX(slope).translate(x, (C + HAR) / 2 + 3, (z0 + z1) / 2)); l.push(new T.BoxGeometry(.3, .25, len + .6).rotateX(slope).translate(x, (C + HAR) / 2 + 1.6, (z0 + z1) / 2)); } const band = []; for (let i = 0; i < n; i++) for (let k = -3; k <= 3; k++) band.push(box(.93, .05, d + .02, (x0 + x1) / 2 + k, C + (i + 1) * .5 + .03, z1 - (i + .5) * d), box(.93, .5, .05, (x0 + x1) / 2 + k, C + i * .5 + .25, z1 - i * d + .03)); const q = mesh(join(l), red), b = mesh(join(band), red); b.castShadow = false; b.receiveShadow = true; g.add(q, b); }
  // sacks, jars and baskets in the store, and straw in the stalls
  { const sacks = [], jars = [], straw = []; for (let i = 0; i < 26; i++) sacks.push([23 + (i % 13) * 2.35, C + (i > 12 ? 1.05 : 0), 203.4 + (i > 12 ? .2 : 0), .95 + r() * .2]); for (let i = 0; i < 12; i++) jars.push([24 + (i % 4) * 1.5, C, 196.6 + Math.floor(i / 4) * 1.6, .9 + r() * .3]); for (let i = 0; i < 9; i++) jars.push([14.4 + (i % 3) * 1.3, C, 176 + Math.floor(i / 3) * 1.3, .9 + r() * .25]); for (let i = 0; i < 1500; i++) { const a = r() * PI, x = -123.4 + r() * 58.6, z = 193.5 + r() * 9.5 - (r() < .25 ? r() * 2.5 : 0), n = .5 + r() * .9; straw.push(new T.BoxGeometry(n, .05, .055).rotateZ((r() - .5) * .3).rotateY(a).translate(x, C + .06 + r() * .14, z)); }
    const put = (geo, m, list, turn) => { const q = new T.InstancedMesh(geo, m, list.length); list.forEach(([x, y, z, s], i) => { o.position.set(x, y, z); o.rotation.set(0, turn ? i * 1.7 : 0, 0); o.scale.setScalar(s); o.updateMatrix(); q.setMatrixAt(i, o.matrix); }); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; g.add(q); };
    put(sackShape(), std('#d3c09a', { roughness: 1 }), sacks, 1); put(new T.LatheGeometry([[0, 0], [.26, 0], [.55, .45], [.56, .9], [.3, 1.35], [.22, 1.55], [.32, 1.7]].map(p => new T.Vector2(...p)), 14), std('#b0693f', { roughness: .9, side: T.DoubleSide }), jars, 1); const hay = mesh(join(straw), std('#d6b566', { roughness: 1 })); hay.castShadow = false; hay.receiveShadow = true; g.add(hay); }
  // a stack of cedar beams at the side of the court
  { const l = []; for (let k = 0; k < 4; k++) for (let i = 0; i < 7 - k; i++) l.push(box(15, 1, 1, -30, C + .5 + k, 163.5 + (i + k * .5) * 1.08 - 3.2)); const q = mesh(join(l), std('#6d4a31', { roughness: .85 })); q.receiveShadow = true; g.add(q); }
  // lamps by the throne would be a guess, so the light comes in from the doors. A soft light keeps the inside from being black
  for (const [x, y, z, k, d] of [[THRONE.x, F + 15, 92, 320, 70], [THRONE.x, F + 13, 136, 130, 50], [87, F + 13, 86, 200, 60], [87, F + 13, 132, 200, 60]]) { const q = new T.PointLight('#ffd9a0', k, d, 1.6); q.position.set(x, y, z); g.add(q); }
  // the horses of the king, in their stalls
  donkeyShape().then(() => { if (live.g !== g) return; [[-105, 0], [-92.6, 1], [-68, 2]].forEach(([x, i]) => { const h = horse(w.scale, i); h.position.set(x, C, 199.4); h.rotation.y = -PI / 2; g.add(h); live.horses.push(h); }); live.ready?.(); });
  [[40, 172, .4, 0], [52, 164, 2.4, 1], [-44, 148, 5, 0]].forEach(([x, z, a, open], i) => { const b = peacock(open); b.scale.setScalar(1.15); b.position.set(x, C, z); b.rotation.y = a; b.userData.i = i; g.add(b); live.birds.push(b); });
  // the houses along the street and around the open place
  import('../city/streets.js').then(s => { if (live.g !== g) return; const B = []; TERRACE.forEach(([z0, z1, y], i) => { const end = i < 2 ? z1 - STEPS : z1; for (const q of [-1, 1]) { const a = i ? z0 : z0 + 14, side = q < 0 ? 'e' : 'w'; B.push({ x0: q < 0 ? -24 : 8, x1: q < 0 ? -8 : 24, z0: a, z1: end, base: -34, side: { [side]: { flat: y } } }, { x0: q < 0 ? -48 : 32, x1: q < 0 ? -32 : 48, z0: a + 5, z1, base: -44, side: { [side]: { flat: y - 2 } } }, { x0: q < 0 ? -72 : 56, x1: q < 0 ? -56 : 72, z0: a, z1, base: -50, side: { [side]: { flat: y - 5 } } }); if (i < 2) B.push({ x0: q < 0 ? -24 : 8, x1: q < 0 ? -8 : 24, z0: end, z1, base: -34, side: { [side]: { flat: y } } }); } }); for (const q of [-1, 1]) B.push({ x0: q < 0 ? -102 : 86, x1: q < 0 ? -86 : 102, z0: 216, z1: 262, base: -40, side: { [q < 0 ? 'e' : 'w']: { flat: 0 } } }, { x0: q < 0 ? -86 : 8, x1: q < 0 ? -8 : 86, z0: 262, z1: 276, base: -34, side: { n: { flat: 0 } } }); const h = s.rows(T, mats, B); h.traverse(e => { if (e.isMesh) e.castShadow = e.receiveShadow = true; }); g.add(h); }).catch(e => console.warn('armon houses:', e));
  g.userData.doors = []; g.userData.drapes = []; return g;
}
export const sackShape = () => join([ball(0, .55, 0, .82, .62, .68), ball(0, 1.12, 0, .3, .2, .28), ball(.05, 1.32, 0, .4, .1, .34)]);
// A horse, from the figure of the donkey: larger, with short ears, and a mane and a long tail of its own
export function horse(scale, i = 0) {
  const h = animal('donkey', scale * 1.42, i), b = h.userData.bones, coat = ['#6b4128', '#43291b', '#8a7a68'][i % 3], hair = std('#1d1410', { roughness: 1 }); h.userData.mesh.material = std(coat, { roughness: .62 }); h.userData.mesh.material.skinning = true;
  for (const k of [12, 13]) b[k].scale.set(.6, .38, .6); for (let k = 0; k < 9; k++) b[1].add(mesh(ball(-.13 + k * .055, .16 + k * .062, 0, .1, .16, .045, 8), hair)); for (let k = 0; k < 6; k++) b[11].add(mesh(ball(-.06 - k * .025, -.1 - k * .15, 0, .085, .16, .075, 8), hair)); return h;
}
export function tick(w, dt) { live.t += dt; const t = w.calm ? 0 : live.t; for (const b of live.birds) { const i = b.userData.i; b.userData.neck.rotation.z = sin(t * .7 + i * 2) * .1; b.userData.neck.rotation.y = sin(t * .43 + i) * .4; } }
