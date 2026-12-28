// The people and things of Hakhel. Each of the two missions has a stage of its own.
import { T, V, std, metal, mesh, ease, trumpets } from '../days/kit.js';
import { blower, gesture, sit, chat, table } from '../days/more.js';
import { crowned, man as grown } from '../stories/cast.js';
import { trumpet as silver, candle } from '../sukkos/things.js';
import { person, move, reachTo } from '../../engine/actors.js';
import { sefer } from '../yk/stage.js';
import { MID, BIMAH, DECK, ME, RENT, LIGHTS, LINE } from './place.js';
const PI = Math.PI, SOUTH = -PI / 2, rnd = i => { const v = Math.sin(i * 91.7 + 3.1) * 43758.5; return v - Math.floor(v); };
export const X = {}; // what the scenes need from the stage that stands now
const fresh = () => { for (const k in X) delete X[k]; };
export const SON = 44, ALL = 17; // the look of his son, and the number of pieces of the platform

// ---- things
export const golden = () => { const g = silver(), m = metal('#ffc04a', .22); g.traverse(q => { if (q.isMesh) q.material = m; }); return g; };
// The platform, piece by piece: `show(n)` says how many of its pieces stand.
function bimah() {
  const g = new T.Group(), oak = std('#8a5f38', { roughness: .85 }), pale = std('#a87a4a', { roughness: .85 }), all = [], { w, d } = BIMAH, put = (sx, sy, sz, x, y, z, m = oak) => { const q = mesh(new T.BoxGeometry(sx, sy, sz), m, x, y, z); q.receiveShadow = true; g.add(q); all.push(q); };
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) put(.6, DECK - .2, .6, a * (w / 2 - .4), (DECK - .2) / 2, b * (d / 2 - .4)); for (const s of [-1, 1]) { put(w - .2, .4, .3, 0, DECK - .5, s * (d / 2 - .4)); put(.3, .4, d - .2, s * (w / 2 - .4), DECK - .5, 0); }
  for (let i = 0; i < 5; i++) put(w / 5 - .06, .2, d, -w / 2 + (i + .5) * w / 5, DECK - .1, 0, i % 2 ? oak : pale); for (let i = 0; i < 3; i++) put(.8, DECK * (3 - i) / 4, 3.4, w / 2 + .4 + i * .8, DECK * (3 - i) / 8, 0, pale); // three steps, on the east
  put(1.7, 1.75, 1.1, 0, DECK + .87, d / 2 - 1.1, pale); const list = [...all]; g.userData.show = n => list.forEach((q, i) => { q.visible = i < n; }); return g;
}
export const planks = () => { const g = new T.Group(); for (let i = 0; i < 9; i++) g.add(mesh(new T.BoxGeometry(5.4 - i % 3 * .4, .22, .62), std(i % 2 ? '#8a5f38' : '#a87a4a', { roughness: .9 }), i % 2 * .2, .11 + Math.floor(i / 3) * .23, (i % 3 - 1) * .72)); return g; };
export const post = () => mesh(new T.BoxGeometry(2.2, .3, .3), std('#8a5f38', { roughness: .85 }));
function dye(g, colors) { const u = g.userData.mat?.userData.u; if (!u || g.userData.dyed) return; g.userData.dyed = 1; colors.forEach((q, i) => { const k = new T.Color(q); u.pal.value[6 + i].set(k.r, k.g, k.b, u.pal.value[6 + i].w); }); }
const seat = () => { const g = new T.Group(), m = std('#6b4222', { roughness: .7 }), gold = metal('#ffc04a', .3); g.add(mesh(new T.BoxGeometry(1.3, .2, 1.3), m, 0, 1.05, 0), mesh(new T.BoxGeometry(1.3, 2, .16), m, 0, 2, -.6)); for (const a of [-1, 1]) { for (const b of [-1, 1]) g.add(mesh(new T.BoxGeometry(.16, 1, .16), m, a * .56, .5, b * .56)); g.add(mesh(new T.SphereGeometry(.13, 12, 9), gold, a * .58, 3.08, -.6)); } return g; };

// The people who stand further off. A few figures are frozen as they stand, and each is drawn many times, so that a phone can carry a whole court. Nobody of them stands where the player walks.
function throng(w, c, hole = 20) {
  const { EN } = w.plan.levels, few = Math.min(innerWidth, innerHeight) < 600, all = [], step = few ? 4.6 : 3.7;
  for (let x = 27, i = 0; x < 134; x += step) for (let z = 26; z < 112; z += step, i++) { const a = x + (rnd(i) - .5) * 2.2, b = z + (rnd(i + 900) - .5) * 2.2; if (a > 86 && b > 58 && b < 88 || a > 54 && a < 106 && b > 72 || Math.hypot(a - BIMAH.x, b - MID) < hole || LIGHTS.some(q => Math.hypot(q.x - a, q.z - b) < 4.6) || rnd(i + 77) < Math.hypot(a - BIMAH.x, b - MID) / 110) continue; all.push([a, b, i]); }
  const kinds = ['man', 'man', 'youth', 'man', 'man', 'boy', 'man', 'man', 'man', 'youth'], v = V(), n = V(), M = new T.Matrix4(), R = new T.Matrix4();
  kinds.forEach((kind, k) => {
    const p = person(kind, 300 + k * 7, w.scale), mine = all.filter(q => q[2] % kinds.length === k); p.userData.near(80); move(p, 0, k * 1.3, null, 0); p.updateMatrixWorld(true); const m = p.userData.mesh, g = m.geometry.clone(), pos = g.attributes.position, nor = g.attributes.normal, P = new Float32Array(pos.count * 3), N = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); n.fromBufferAttribute(nor, i).multiplyScalar(.01).add(v); m.applyBoneTransform(i, v); m.applyBoneTransform(i, n); n.sub(v).normalize(); v.toArray(P, i * 3); n.toArray(N, i * 3); }
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.deleteAttribute('skinIndex'); g.deleteAttribute('skinWeight'); g.userData = {}; const q = new T.InstancedMesh(g, m.material, mine.length);
    mine.forEach(([x, z], i) => { R.makeRotationY(Math.atan2(z - MID, BIMAH.x - x) + (rnd(i + k * 50) - .5) * .5).setPosition(x, EN, z); q.setMatrixAt(i, M.multiplyMatrices(R, m.matrixWorld)); }); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; c.group.add(q);
  });
}

// ---- a Yisrael and his family, and the king who reads
export function court(w, c) {
  fresh(); w.wear?.('man'); const { EN } = w.plan.levels, B = c.thing(bimah(), BIMAH.x, EN, MID), pile = c.thing(planks(), BIMAH.x + 13.4, EN, 78.4, .2), chair = c.thing(seat(), BIMAH.x - 2.4, EN + DECK, MID - 1.4, PI * .5); chair.visible = pile.visible = true; B.userData.show(0); chair.visible = false; X.bimah = B; X.pile = pile; X.n = 0;
  for (const q of LIGHTS) { const l = candle(q.x, EN, q.z); c.thing(l.g, q.x, EN, q.z); } // the great menorahs of the nights, not lit now
  throng(w, c);
  const folk = []; for (let i = 0; i < 58; i++) { const a = i * 2.39996, r = 13.5 + 2.35 * Math.sqrt(i * 1.35), x = BIMAH.x + Math.cos(a) * r * 1.12, z = MID + Math.sin(a) * r; if (Math.abs(z - MID) < 5 && x > BIMAH.x || Math.hypot(x - ME.x, z - ME.z) < 5 || Math.abs(x - ME.x) < 3 && z > ME.z || Math.hypot(x - 93.6, z - 78.4) < 5 || LIGHTS.some(q => Math.hypot(q.x - x, q.z - z) < 4) || z < 22 || z > 114) continue;
    const f = c.add(i % 9 === 4 ? 'youth' : i % 7 === 3 ? 'boy' : 'man', 100 + i, x, z, Math.atan2(z - MID, BIMAH.x - x), EN); folk.push(f); if (i % 3 === 0) chat(c, f, 8, ['talk', 'nod', 'shrug']); } X.folk = folk;
  for (let i = 0; i < 18; i++) { const s = i % 2; c.add(i % 5 === 2 ? 'girl' : 'woman', 20 + i, 52 + (i >> 1) * 6 + rnd(i) * 1.4, s ? 128.6 : 6.4, s ? PI / 2 : -PI / 2, EN + 14); } // the balconies that were put up for Sukkos
  // four men who bring the wood and build with him
  const crew = [[-6.6, -3.6, 0], [-6.6, 3.6, 0], [1.6, -6, SOUTH], [6.8, 5.6, 2.6]].map(([x, z, f], i) => c.add('man', 180 + i, BIMAH.x + x, MID + z, f, EN)); X.crew = crew; crew.forEach((f, i) => { f.each = (q, t) => { if (!X.busy) return; const u = Math.abs(Math.sin(t * 5 + i)); f.reach('R', f.at(1.2, 1.7 + .5 * u, .2), .95); f.reach('L', f.at(1.2, 1.7, -.25), .95); }; });
  // The sefer goes from hand to hand, from the last in rank to the first.
  const line = LINE.map((x, i) => c.add('man', [64, 33, 47, 71][i], x, MID, i ? 0 : PI, EN)), king = c.add('man', grown(120), 150, MID, PI, EN), book = c.thing(sefer(), 0, 0, 0); X.king = king; X.line = line; king.g.visible = false; crowned(king.g); dye(king.g, ['#5b1f6e', '#7a2c86', '#c9a24a', '#ece2cc']); dye(line[3].g, ['#f2eee4', '#e9e3d6', '#f2eee4', '#dcd4c2']); // the segan and the Kohen Gadol come in their own clothes, since this is not avodah
  const men = [...line, king], hands = f => f.at(.92, 2.15, 0), at = V(), to = V(), stand = () => king.put(BIMAH.x + 2.6, MID, 0, EN + DECK); let k = 0, going = false, reading = false; book.visible = true;
  const guards = [-1, 1].map((s, i) => c.add('man', 210 + i, 152, MID + s * 1.7, PI, EN)); guards.forEach(f => { f.g.visible = false; dye(f.g, ['#8e2b22', '#5a4632', '#8a5a2c', '#4a3524']); });
  // his family
  const boy = c.add('boy', SON, 171, 85.4, 0, 0), wife = c.add('woman', 16, 174, 95, 0, 0), girl = c.add('girl', 5, 175.4, 94, 0, 0); X.boy = boy; let along = false, high = 0, parted = false; X.up = 0;
  const heel = (f, back, side) => { const m = w.me, x = m.x - Math.cos(m.face) * back + Math.sin(m.face) * side, z = m.z + Math.sin(m.face) * back + Math.cos(m.face) * side, q = f.g.position, d = Math.hypot(x - q.x, z - q.z); if (d > 26) f.put(x, z, m.face); else if (d > 1.1) f.go([[x, z]], Math.min(13, 3 + d * 1.6)); };
  return { run: {
      along() { along = true; },
      built() { X.busy = false; X.n = ALL; B.userData.show(ALL); chair.visible = true; pile.visible = false; crew.forEach((f, i) => f.go([[[62, 64, 60, 97][i], [54, 82, 78, 60][i], EN, i === 3 ? 2.4 : 0]], 5)); },
      part() { parted = true; wife.go([[128, 100, EN], [128, 118, EN]], 6); girl.go([[129.4, 101, EN], [129.4, 119, EN]], 6); if (c.jump) wife.g.visible = girl.g.visible = false; else c.after(9, () => { wife.g.visible = girl.g.visible = false; }); },
      king() { king.g.visible = true; guards.forEach(f => { f.g.visible = true; }); if (c.jump) { stand(); guards.forEach((f, i) => f.put(BIMAH.x + 10, MID + (i ? 5 : -5), PI, EN)); return; } trumpets(w); king.put(128, MID, PI, EN); guards.forEach((f, i) => f.put(130, MID + (i ? 1.9 : -1.9), PI, EN)); line.forEach((f, i) => f.go([[LINE[i], MID + 3.6, EN, PI / 2]], 5));
        king.go([[92, MID, EN], [BIMAH.x + BIMAH.w / 2 + 2.6, MID, EN], [BIMAH.x + BIMAH.w / 2 - .6, MID, EN + DECK], [BIMAH.x + 2.6, MID, EN + DECK, 0]], 5.6); guards.forEach((f, i) => f.go([[94, MID + (i ? 1.9 : -1.9), EN], [BIMAH.x + 10, MID + (i ? 5 : -5), EN, PI]], 5.4)); },
      chain() { line.forEach((f, i) => f.go([[LINE[i], MID, EN, i ? 0 : PI]], 5)); if (c.jump) { k = 4; X.k = 4; } else c.after(1.4, () => { going = true; }); },
      read() { reading = true; king.go([[BIMAH.x, MID + .6, EN + DECK, SOUTH]], 3); folk.forEach(f => { f.still = 1; }); },
      up() { X.up = 1; }, down() { X.up = 0; }, answer() { if (!c.jump) folk.forEach((f, i) => { if (i % 3 === 0) gesture(f.g, 'nod'); }); },
      over() { X.done = 1; }, gerIn() { const g = w.helper('ger'); if (c.jump) g?.hide(); else g?.go([[163, MID], [140, MID], [126, MID + 6]], 5).then(() => g.hide()); }, },
    tick(dt, t) {
      const i = w.mission?.i ?? 0, son = w.helper('son'), sage = w.helper('sage'); const last = w.def.steps.findIndex(s => s.id === 'ask'), ask = w.helper('ask'); if (son) son.g.visible = !along; boy.g.visible = along && i < last; if (ask) ask.g.visible = i >= last; if (sage) sit(sage.g, 1, t); const far = w.helper('far'); if (far) { const g = far.g, u = i > w.def.steps.findIndex(s => s.id === 'far'); reachTo(g, 'R', g.localToWorld(u ? V(.34, 2.35, .05) : V(.12, 3.2, .42)), .97); }
      if (along && !X.up && high < .02) heel(boy, 1.6, 1.7); if (along && !parted) { heel(wife, 3.4, 1); heel(girl, 3.6, -.9); }
      // on his father's shoulders, with a hand of his father on each leg
      high += Math.sign(X.up - high) * Math.min(Math.abs(X.up - high), c.jump ? 1 : dt / 1.5); X.high = high; if (high > 0) { const b = w.body, u = ease(high), q = b.localToWorld(at.set(.75 - .83 * u, 2.5 * u + .55 * Math.sin(u * PI), 0)); boy.path = []; boy.g.position.copy(q); boy.turn = b.rotation.y; boy.g.rotation.y = b.rotation.y; sit(boy.g, ease((high - .45) / .5), t); for (const s of [1, -1]) reachTo(b, s > 0 ? 'R' : 'L', b.localToWorld(V(.42, 2.35, .24 * s)), Math.min(1, high * 1.2)); }
      if (going && k < 4) { k = Math.min(4, k + dt / 2.1); X.k = k; } const n = Math.min(3, Math.floor(k)), u = k >= 4 ? 1 : ease((k - n - .55) / .4), a = men[n], b = men[n + 1]; line.forEach((f, j) => { if (!f.path.length && (going || k > 0)) f.turn = k > j - .05 && j > 0 && k < j + .2 ? 0 : k >= j ? PI : 0; }); // each one turns to the next
      if (!reading && !X.done) { at.copy(hands(a)); to.copy(hands(b)); book.position.copy(at).lerp(to, u); book.rotation.y = u > .5 ? b.g.rotation.y : a.g.rotation.y; for (const [f, v] of [[a, 1 - u * .9], [b, k > n + .4 ? 1 : 0]]) { if (!v || !f.g.visible) continue; const p = book.position; f.reach('R', V(p.x, p.y - .05, p.z + (Math.cos(f.g.rotation.y) > 0 ? .42 : -.42)), Math.min(1, v + .3)); f.reach('L', V(p.x, p.y - .05, p.z + (Math.cos(f.g.rotation.y) > 0 ? -.42 : .42)), Math.min(1, v + .3)); } }
      else { X.done = 1; book.position.set(BIMAH.x, EN + DECK + 1.78, MID + BIMAH.d / 2 - 1.1); book.rotation.y = SOUTH; if (!king.path.length) { king.reach('R', V(BIMAH.x - .5 + Math.sin(t * .5) * .25, EN + DECK + 2.05, MID + BIMAH.d / 2 - 1.3), .95); king.reach('L', V(BIMAH.x + .55, EN + DECK + 2.05, MID + BIMAH.d / 2 - 1.3), .95); king.g.userData.bones.head.rotation.z -= .22 + .1 * Math.sin(t * .7); } }
    } };
}

// ---- a Kohen who calls the city together
export function town(w, c) {
  fresh(); w.wear?.('man'); table(c, RENT.x, 0, RENT.z, 5.4, 1.6, 1.5); const wares = [-1.6, -.5, .6, 1.7].map((x, i) => { const g = golden(); c.thing(g, RENT.x + x - .3, 1.6, RENT.z + (i % 2 ? .22 : -.22), .5 + i * .12); return g; }); X.wares = wares;
  const mates = [0, 1].map(i => { const f = c.add('man', 230 + i, [-66, 30][i], [429, 421][i], [PI, 0][i], 0); return blower(f, golden); }); X.mates = mates; mates.forEach((f, i) => { const go = () => { f.toot(2.6); c.after(9 + i * 3, go); }; c.after(3 + i * 4, go); });
  const tail = []; let slot = 0; const join = list => { for (const [kind, look, x, z] of list) { const f = c.add(kind, look, x, z, PI, 0); f.slot = slot++; tail.push(f); } };
  const { EN } = w.plan.levels, inside = []; for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 12 + 2.6 * Math.sqrt(i), x = BIMAH.x + Math.cos(a) * r, z = MID + Math.sin(a) * r; if (Math.hypot(x - 104, z - MID) < 7) continue; inside.push(c.add(i % 6 === 2 ? 'youth' : 'man', 100 + i, x, z, Math.atan2(z - MID, BIMAH.x - x), EN)); } for (let i = 0; i < 10; i++) c.add('woman', 20 + i, 54 + i * 5.4, i % 2 ? 128.6 : 6.4, i % 2 ? PI / 2 : -PI / 2, EN + 14); const B = c.thing(bimah(), BIMAH.x, EN, MID); B.userData.show(ALL); throng(w, c, 9);
  const last = w.helper('lame'), horn = golden();
  return { run: {
      rent() { wares[1].visible = false; w.carry = 'hakhel-trumpet'; }, family() { join([['man', 171, -18, 437], ['woman', 11, -16.6, 438], ['boy', 12, -17, 436], ['girl', 8, -15.6, 437], ['boy', 23, -15, 438]]); }, again() { join([['man', 97, 8.4, 431], ['youth', 21, 10, 432]]); }, crowd() { join([['man', 140, 24, 416], ['man', 141, 26, 414], ['woman', 14, 28, 416], ['youth', 142, 23, 413], ['man', 143, 30, 413], ['girl', 9, 28.6, 417]]); },
      settle() { X.settled = 1; tail.forEach((f, i) => f.go([[96 + (i % 4) * 2.4, MID + (i % 2 ? 1 : -1) * (5 + (i >> 1) * 1.7), EN, PI]], 5.4)); }, },
    tick(dt) {
      c.barefoot = w.me.z < 385; // he takes his shoes off before he goes up to Har Habayis
      const father = w.helper('father'), again = w.helper('again'), i = w.mission?.i ?? 0, at = id => w.def.steps.findIndex(s => s.id === id); if (father) father.g.visible = i <= at('father'); if (again) again.g.visible = i <= at('again');
      if (last && !horn.parent) { last.g.add(horn); horn.position.set(.5, 2, .1); } if (last) { const k = X.lift || 0; horn.position.set(.42 + .1 * (1 - k), 2 + .98 * k, .08 * (1 - k)); horn.rotation.set(0, 0, -.5 + .62 * k); }
      if (!X.settled) for (const f of tail) { const m = w.me, b = 4 + (f.slot >> 1) * 1.9, s = (f.slot % 2 ? 1.5 : -1.5) + rnd(f.slot) - .5, x = m.x - Math.cos(m.face) * b + Math.sin(m.face) * s, z = m.z + Math.sin(m.face) * b + Math.cos(m.face) * s, q = f.g.position, d = Math.hypot(x - q.x, z - q.z); if (d > 40) f.put(x, z, m.face); else if (d > 1.4) f.go([[x, z]], Math.min(14, 3 + d)); }
    } };
}
