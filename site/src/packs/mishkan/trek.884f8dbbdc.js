// One game in three parts for a Levi: take the Mishkan down, travel after the cloud, and set the Mishkan up again.
// Nothing is asked. The player joins the sons of Gershon or the sons of Merari, and does that family's work with his hands: he takes a part down,
// carries it to the family's wagon and loads it. The other family's work happens beside him. The holy vessels are covered before the game begins and are
// never touched or carried by the player: they belong to the sons of Kehas, who are seen carrying them, covered, on poles on their shoulders:
// behind the camp on the road, and into the Mishkan at the arrival (the owner of the project chose to show this).
// The order of taking down is a guess (see NOTES.md). The order of setting up follows Shemos 40:18-33.
import { look, own } from './decorate.js';
import { animal, trot } from '../../people/animals.js';
import * as carts from '../scenery/wagons.js';
const S = 'https://www.sefaria.org/', RASHI = ['Rashi, Bamidbar 10:17', 'https://www.sefaria.org/Rashi_on_Numbers.10.17'], N = (c, v, to) => [`Bamidbar ${c}:${v}${to ? '-' + to : ''}`, `${S}Numbers.${c}.${v}${to ? '-' + to : ''}`], X = (v, to) => [`Shemos 40:${v}${to ? '-' + to : ''}`, `${S}Exodus.40.${v}${to ? '-' + to : ''}`];
export const FAMILIES = { g: { name: 'the sons of Gershon', wagons: 2, src: [N(4, 24, 26), N(7, 7)], z: 6, via: [-30, 6], carry: 'the curtains, the covers, the screens and the hangings, with their cords' }, m: { name: 'the sons of Merari', wagons: 4, src: [N(4, 31, 32), N(7, 8)], z: 44, via: [-30, 45.5], carry: 'the planks, the bars, the pillars and the sockets' } };
const LINEN = '#efe6d0', WOOL = '#4a3f8a', GOAT = '#6a5139', SKIN = '#8a3b2e', WOOD = '#b58a3c', SILVER = '#c9ccd2', COPPER = '#b8743a';
// What is taken down, in order. `fam` is whose work it is, `at` where he stands for it, `off` what goes down.
export const DOWN = [
  { id: 'gate', fam: 'g', at: [-3.5, 25], off: ['gate'], verb: 'Take down the screen of the gate', load: 'the screen of the gate', color: WOOL, src: N(4, 26) },
  { id: 'hangings', fam: 'g', at: [-50, 5], off: ['hangings'], verb: 'Take down the hangings of the courtyard', load: 'the hangings', color: LINEN, src: N(4, 26) },
  { id: 'pillars', fam: 'm', at: [-50, 45], off: ['pillars'], load: 'the pillars of the courtyard, with their sockets, pegs and cords', color: COPPER, src: N(4, 32) },
  { id: 'skins', fam: 'g', at: [-65, 15.5], off: ['tachash', 'ram'], verb: 'Take off the covers of skin', load: 'the covers of skin', color: SKIN, src: N(4, 25) },
  { id: 'goat', fam: 'g', at: [-58, 15.5], off: ['goat'], verb: 'Take off the curtains of goat hair', load: 'the curtains of goat hair', color: GOAT, src: N(4, 25) },
  { id: 'woven', fam: 'g', at: [-46.5, 25], off: ['woven', 'door'], verb: 'Take down the curtains of the Mishkan and the screen of the entrance', load: 'the curtains of the Mishkan', color: WOOL, src: N(4, 25) },
  { id: 'bars', fam: 'm', at: [-65, 34.5], off: ['bars'], verb: 'Draw out the bars', load: 'the bars', color: WOOD, src: N(4, 31) },
  { id: 'planks', fam: 'm', at: [-72, 34.5], off: ['planks'], verb: 'Take down the planks', load: 'the planks', color: WOOD, src: N(4, 31) },
  { id: 'sockets', fam: 'm', at: [-58, 34.5], off: ['sockets', 'posts'], verb: 'Lift the sockets and the pillars', load: 'the sockets and the pillars', color: SILVER, src: N(4, 31) },
];
DOWN[2].verb = 'Take down the pillars of the courtyard';
// What is set up, in the order of Shemos 40. `on` is what stands again. 'kehas' is the arrival of the holy vessels, which nobody of the other families does.
export const UP = [
  { id: 'sockets', fam: 'm', at: [-58, 34.5], on: ['sockets'], verb: 'Lay the sockets', load: 'the sockets', color: SILVER, src: X(18) },
  { id: 'planks', fam: 'm', at: [-72, 34.5], on: ['planks'], verb: 'Stand the planks in their sockets', load: 'the planks', color: WOOD, src: X(18) },
  { id: 'bars', fam: 'm', at: [-65, 34.5], on: ['bars'], verb: 'Slide in the bars', load: 'the bars', color: WOOD, src: X(18) },
  { id: 'posts', fam: 'm', at: [-52, 34.5], on: ['posts'], verb: 'Stand the pillars', load: 'the pillars', color: WOOD, src: X(18) },
  { id: 'woven', fam: 'g', at: [-46.5, 25], on: ['woven'], verb: 'Spread the curtains of the Mishkan', load: 'the curtains of the Mishkan', color: WOOL, src: X(19) },
  { id: 'goat', fam: 'g', at: [-58, 15.5], on: ['goat'], verb: 'Spread the curtains of goat hair over them', load: 'the curtains of goat hair', color: GOAT, src: X(19) },
  { id: 'skins', fam: 'g', at: [-65, 15.5], on: ['tachash', 'ram'], verb: 'Lay the covers of skin on top', load: 'the covers of skin', color: SKIN, src: X(19) },
  { id: 'kehas' },
  { id: 'door', fam: 'g', at: [-46.5, 25], on: ['door'], verb: 'Hang the screen of the entrance', load: 'the screen of the entrance', color: WOOL, src: X(28) },
  { id: 'pillars', fam: 'm', at: [-50, 45], on: ['pillars'], verb: 'Stand the pillars of the courtyard', load: 'the pillars of the courtyard', color: COPPER, src: X(33) },
  { id: 'hangings', fam: 'g', at: [-50, 5], on: ['hangings'], verb: 'Hang the hangings of the courtyard', load: 'the hangings', color: LINEN, src: X(33) },
  { id: 'gate', fam: 'g', at: [-3.5, 25], on: ['gate'], verb: 'Hang the screen of the gate', load: 'the screen of the gate', color: WOOL, src: X(33) },
];
const ALL = ['gate', 'hangings', 'pillars', 'tachash', 'ram', 'goat', 'woven', 'door', 'bars', 'planks', 'sockets', 'posts'];
// The covered vessels as they stand waiting for the sons of Kehas: [x, z, wide (x), deep (z), high, the colour of the outer cover]. Only the aron has techeiles outside (Bamidbar 4:6).
const COVERED = [[-75, 25, 1.9, 3, 3.3, '#2c57a6'], [-65, 23, 2.6, 1.8, 3.3, '#6f7f93'], [-65, 27.5, 1.4, 3.2, 3.6, '#6f7f93'], [-62.5, 25, 1.4, 1.4, 2.3, '#6f7f93']];
// The road: out to the south-east, round in a wide bow, and back to the place from the north-east. The land is flat as far as it reaches.
export const road = u => [14 + 230 * Math.sin(Math.PI * u), 25 + 110 * Math.sin(2 * Math.PI * u)], LENGTH = (() => { let l = 0, a = road(0); for (let i = 1; i <= 400; i++) { const b = road(i / 400); l += Math.hypot(b[0] - a[0], b[1] - a[1]); a = b; } return l; })();
export const RESTS = [.3, .64];
export const medal = (strikes, seconds) => !strikes && seconds < 600 ? 'gold' : strikes <= 2 ? 'silver' : 'bronze';

export default {
  id: 'mishkan-trek', prefs: { 'mishkan-place': 'midbar' }, name: 'The Mishkan travels', what: 'Take the Mishkan down, travel after the cloud, and set it up again', kind: 'skill', role: 'levi', building: 'mishkan', goal: 'Set the Mishkan up in its new place',
  start(api) {
    const { THREE, me, plan } = api, mat = c => new THREE.MeshStandardMaterial({ color: c, roughness: .9 }), near = (p, r = 2.2) => Math.hypot(me.x - p[0], me.z - p[1]) < r, face = (dx, dz) => Math.atan2(-dx, -dz);
    let fam = null, part = 0, over = false, time = 0, strikes = 0, done = 0, want = null, was = null, T = 0, trip = null, ended = false; const total = DOWN.length + UP.length - 1;
    const open0 = plan.open; plan.open = [...(open0 || []), 'between']; // the work of the Leviim takes them past the Mizbeach. The place of the Ohel Moed itself stays closed to them
    api.crowd?.(false); api.walk?.(true); api.put(6, 25, face(-1, 0)); look.veil = false; look.off.add('fire'); look.cloud = [-66, 25, 60];
    // Everything of the place that this pack did not draw: the vessels, the Mizbeach and its ramp. It is hidden while the camp is away.
    const site = []; { let top = api.group; while (top.parent) top = top.parent; const mine = own(), box = new THREE.Box3(), c = new THREE.Vector3(), d = new THREE.Vector3(), b = { x0: -101, x1: 1, z0: -1, z1: 51 };
      const walk = o => { if (o === api.group || o === mine || !o.visible) return; if (o.isSkinnedMesh) return; if (o.isMesh || o.isSprite || o.isPoints || o.isLine) { box.setFromObject(o); if (!box.isEmpty()) { box.getCenter(c); box.getSize(d); if (c.x > b.x0 && c.x < b.x1 && c.z > b.z0 && c.z < b.z1 && Math.max(d.x, d.z) < 45 && Math.hypot(c.x - me.x, c.z - me.z) > 4) site.push(o); } } else for (const q of o.children) walk(q); }; walk(top); }
    const show = v => { for (const o of site) o.visible = v; };
    const drapes = new THREE.Group(); api.group.add(drapes); for (const [x, z, sx, sz, h, c] of COVERED) { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, h, sz), mat(c)); m.position.set(x, h / 2, z); drapes.add(m); }
    { const a = plan.aims?.fire || { x: -25, z: 25 }, top = plan.aims?.fire?.y || 9, m = new THREE.Mesh(new THREE.BoxGeometry(5.5, top + .3, 5.5), mat('#6f7f93')); m.position.set(a.x, (top + .3) / 2, a.z); drapes.add(m); } // the Mizbeach of copper: argaman, and the skin over it (4:13-14)
    // The sons of Kehas: each covered vessel on two poles, on the shoulders (Bamidbar 4:15, 7:9). `lag` is how far behind the player they walk on the road, `path` their way in at the arrival.
    const IN = [[26, 25], [2, 25]], bearers = [];
    const units = [[0, 4, 62, [[-45, 25], [-75, 25]]], [3, 4, 74, [[-45, 25], [-62.5, 25]]], [1, 4, 86, [[-45, 25], [-58, 25], [-65, 23]]], [2, 4, 98, [[-45, 25], [-58, 25], [-65, 27.5]]], [4, 8, 112, [[-12, 25], [drapes.children[4].position.x, 25]]]].map(([i, n, lag, path], k) => {
      const src = drapes.children[i], q = src.geometry.parameters, load = new THREE.Group(), box = new THREE.Mesh(src.geometry, src.material), low = n > 4 ? .5 : .9; box.position.y = low + q.height / 2; load.add(box);
      const reach = n > 4 ? 5 : 2.5; for (const s of [-1, 1]) { const pole = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, q.width + reach, 8).rotateZ(Math.PI / 2), mat('#c9a445')); pole.position.set(0, 1.47, s * (q.depth / 2 + .1)); load.add(pole); }
      const slots = []; for (const a of n > 4 ? [-1, -.7, .7, 1] : [-1, 1]) for (const b of [-1, 1]) slots.push([a * (q.width / 2 + (n > 4 ? 2.1 : .95)), b * (q.depth / 2 + .1)]);
      const men = slots.map((_, j) => { const f = api.person?.('levi', 20 + k * 8 + j, { x: 400, z: 400 + k * 3 + j }); if (f) { f.g.visible = false; bearers.push(f); } return f; }).filter(Boolean);
      load.visible = false; api.group.add(load); return { i, src, load, slots, men, lag, path: [...IN, ...path], at: null, t: 0, down: false }; });
    const carry = (u, x, z, dx, dz, v) => { u.load.position.set(x, 0, z); u.load.rotation.y = Math.atan2(-dz, dx); u.men.forEach((f, j) => { const [a, b] = u.slots[j], tx = x + dx * a - dz * b, tz = z + dz * a + dx * b; if (Math.hypot(tx - f.x, tz - f.z) > 6) f.put(tx, tz, face(dx, dz)); f.path = [[tx, tz]]; f.speed = Math.max(v, .01) * 1.15; if (v < .3) { f.path = []; f.face(face(dx, dz)); } }); };
    const seen = (u, v) => { u.load.visible = v; for (const f of u.men) f.g.visible = v; };
    let coming = null; // the arrival: each unit walks in, sets its vessel down in its place, and its bearers go out again
    const bring = dt => { let all = true; for (const [k, u] of units.entries()) { if (u.down) continue; all = false; u.t += dt; const go = (u.t - k * 4) * 7; if (go < 0) continue; if (!u.load.visible) seen(u, true);
        let d = go, n = 0; while (n < u.path.length - 2 && d > Math.hypot(u.path[n + 1][0] - u.path[n][0], u.path[n + 1][1] - u.path[n][1])) { d -= Math.hypot(u.path[n + 1][0] - u.path[n][0], u.path[n + 1][1] - u.path[n][1]); n++; }
        const a = u.path[n], b = u.path[n + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), f = Math.min(1, d / l), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l; carry(u, a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, dx, dz, f < 1 ? 7 : 0);
        if (f >= 1 && n === u.path.length - 2) { u.down = true; u.load.visible = false; u.src.visible = true; api.fx('setdown'); const out = u.i === 4 ? [[-8, 14], [24, 14]] : [[-47, 22], [-8, 13], [24, 13]]; for (const [j, m] of u.men.entries()) m.go(out.map(([x, z]) => [x + (j % 2) * 1.3, z + (j >> 1) * 1.3]), 8).then(() => { m.g.visible = false; }); } }
      if (all && coming) { const ok = coming; coming = null; ok(); } };
    // The wagons, each with two oxen (Bamidbar 7:7-8).
    // They are covered. One of Merari has no roof on its hoops: the planks lie across it, with a cloth over them.
    const wagons = [], dark = mat('#4a3a2a'), FLAT = 2;
    const wagon = (f, i) => { const flat = f === 'm' && i === FLAT, g = carts.wagon(!flat);
      const oxen = [-1, 1].map((s, k) => { const a = animal('cow', api.scale || 1, i * 2 + k + 3); a.position.set(4.35, 0, s * .75); g.add(a); return a; });
      const x = -9 - (i % 2) * 9, z = FAMILIES[f].z + (i > 1 ? (f === 'm' ? -11 : 4.6) : 0); g.position.set(x, 0, z); api.group.add(g); const w = { g, f, i, oxen, home: [x, z], n: 0, flat, loads: g.userData.cargo }; wagons.push(w); return w; };
    for (const f of ['g', 'm']) for (let i = 0; i < FAMILIES[f].wagons; i++) wagon(f, i);
    const bundle = c => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.CylinderGeometry(.32, .32, 1.5, 12).rotateZ(Math.PI / 2), mat(c)); g.add(m); for (const x of [-.45, .45]) { const r = new THREE.Mesh(new THREE.TorusGeometry(.33, .03, 6, 14).rotateY(Math.PI / 2), dark); r.position.x = x; g.add(r); } return g; };
    // What lies on the wagon: [what, its size, how high it lies]. The planks lie across the wagon, on its sides (Shabbos 99a).
    const LOADS = { gate: ['curtains', 1], hangings: ['linen', 1.1], skins: ['goathair', 1.15], goat: ['goathair', 1.1], woven: ['curtains', 1.15], door: ['curtains', .8], pillars: ['pillars', 1], posts: ['pillars', .9], bars: ['bars', 1], planks: ['planks', 1], sockets: ['sockets', 1.15] };
    const of = f => wagons.filter(w => w.f === f), load = s => { const long = s.id === 'planks', l = of(s.fam).filter(w => w.flat === long), w = l.reduce((a, q) => q.n < a.n ? q : a, l[0]), [kind, size] = LOADS[s.id], g = new THREE.Group(), add = (x, y, z, turn = 0) => { const o = carts.load(kind); o.scale.setScalar(size); o.position.set(x, y, z); o.rotation.y = turn; g.add(o); return o; };
      if (long) { for (const x of [-1.55, 0, 1.55]) add(x, .86, 0, Math.PI / 2); const c = carts.sheet(); c.position.y = 1.62; g.add(c); } else if (s.fam === 'm') { if (kind === 'sockets') { add(-1.2, 0, 0); add(1, 0, 0); } else for (const z of [-.55, .55]) add(0, 0, z); } else add(w.n % 2 ? 1.1 : -1.1, w.n > 1 ? .8 : 0, 0, Math.PI / 2);
      if (s.id === 'pillars') { const o = carts.load('cords-pegs'); o.position.set(-1.9, .5, 0); g.add(o); } g.userData.id = s.id; w.loads.add(g); w.n++; api.fx('setdown'); };
    // Taken off again: that part itself, or what was loaded last. The pillars of the courtyard and those of the Mishkan come from different loads.
    const unload = s => { const all = of(s.fam).flatMap(w => w.loads.children.map(g => [w, g])), [w, g] = all.find(([, g]) => g.userData.id === s.id) || (s.id === 'posts' || s.id === 'door' ? [] : all[all.length - 1]) || []; if (g) { w.loads.remove(g); w.n--; } };
    const spot = f => { const w = of(f)[0]; return [w.home[0] - 4, w.home[1] + (f === 'g' ? 2.6 : -2.6)]; };
    const tags = ['g', 'm'].map(f => { const t = api.tag?.(FAMILIES[f].name.replace(/^the s/, 'S')), p = spot(f); if (t) t.position.set(p[0], 3.4, p[1]); return t; });
    const men = { g: [], m: [] }; for (const f of ['g', 'm']) for (let i = 0; i < 2; i++) { const p = spot(f), q = api.person?.('levi', (f === 'g' ? 0 : 7) + i, { x: p[0] + 1 - i * 1.8, z: p[1] + (f === 'g' ? -5.6 : 5.6), face: face(0, f === 'g' ? 1 : -1) }); if (q) men[f].push(q); }
    const hand = new THREE.Group(); api.group.add(hand); hand.visible = false; const hold = s => { hand.clear(); if (s) { if (s.fam === 'g') { const o = carts.load(LOADS[s.id][0]); o.scale.setScalar(.8); o.position.y = -.25; hand.add(o); } else hand.add(bundle(s.color)); } hand.visible = !!s; };
    const step = (p, verb, fn) => { want = { p, verb, fn }; api.arrow?.({ x: p[0], z: p[1], r: 1.8 }); }, wait = s => new Promise(ok => api.wait(s, ok)), press = (p, verb) => new Promise(ok => step(p, verb, ok));
    // The other family's work: two of them go to the place, do it, and come back to their wagon.
    const others = async (f, at, fn) => { const l = men[f], h = l.map(q => [q.x, q.z]), v = FAMILIES[f].via; if (!l.length) { await wait(2); fn(); return; } await Promise.all(l.map((q, i) => q.go([[v[0], v[1] + i], [at[0] + i * 1.2, at[1]]], 10))); if (over) return; fn(); await wait(1.2); await Promise.all(l.map((q, i) => q.go([[v[0], v[1] + i], h[i]], 10))); for (const q of l) q.face(face(0, f === 'g' ? 1 : -1)); };
    const count = () => { done++; api.score?.(Math.max(0, done * 10 - strikes * 5)); };

    const takeDown = async () => {
      part = 1; api.say(`You are with ${FAMILIES[fam].name}. On the journey they carry ${FAMILIES[fam].carry}. Aharon and his sons have covered the holy vessels, and nobody else comes near them.`, [...FAMILIES[fam].src, N(4, 15), N(4, 20)]);
      for (const s of DOWN) { if (over) return; const down = () => { for (const n of s.off) look.off.add(n); api.fx('cloth'); };
        if (s.fam === fam) { await press(s.at, s.verb); down(); hold(s); api.say(`Carry ${s.load} to the wagon.`, [s.src]); await press(spot(fam), 'Load the wagon'); hold(null); load(s); count(); }
        else { api.arrow?.(null); api.say(`${FAMILIES[s.fam].name.replace(/^t/, 'T')} take down ${s.load}. That is their work, and each family keeps to its own.`, [s.src]); await others(s.fam, s.at, down); if (over) return; load(s); count(); } }
      api.arrow?.(null); api.say('The Mishkan is down, and the wagons are loaded. The sons of Kehas will carry the covered vessels on their shoulders, and they set out later, after the camp of Reuven.', [N(10, 17), RASHI, N(7, 9), N(10, 21)]); await wait(5); if (!over) travel();
    };

    // ---- The journey: the player walks while he holds the button, and rests when the cloud rests ----
    const cloudAt = { u: .07, rest: 0, next: 0, lifted: true }, train = [];
    const travel = () => {
      part = 2; want = null; api.button(null); api.arrow?.(null); hold(null); show(false); drapes.visible = false; look.off.add('aron'); look.off.add('altar'); look.off.add('tents'); for (const t of tags) if (t) t.visible = false; for (const q of [...men.g, ...men.m]) q.g.visible = false;
      api.walk(false); trip = { u: .012, v: 0, pads: api.buttons([{ id: 'go', text: 'Walk', key: ['KeyW', 'ArrowUp', 'Space'], side: 'right' }]), warned: 0 };
      wagons.forEach((w, i) => train.push({ w, back: (i < 2 ? 13 + i * 12 : -12 - (i - 2) * 12) })); // the wagons of Gershon ahead of the player, and those of Merari behind
      api.fx('trumpets'); api.say('The cloud has lifted, and the trumpets sound a teruah. Hold the button to walk, and follow the cloud.', [N(9, 17), N(10, 5, 6)]);
    };
    const along = u => { const a = road(Math.max(0, u - .002)), b = road(Math.min(1, u + .002)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, p = road(Math.min(1, Math.max(0, u))); return { x: p[0], z: p[1], dx: (b[0] - a[0]) / l, dz: (b[1] - a[1]) / l }; };
    const journey = dt => { const c = cloudAt, held = trip.pads?.go?.held, ahead = (c.u - trip.u) * LENGTH;
      if (c.rest > 0) { c.rest -= dt; if (c.rest <= 0) { c.lifted = true; api.fx('trumpets'); api.say('The cloud lifts. The camp sets out again.', [N(9, 21, 22)]); } }
      else if (c.u < 1.06) { if (ahead < 50) c.u += 11 / LENGTH * dt; const r = RESTS[c.next]; if (r != null && c.u >= r + .06) { c.next++; c.rest = 7; c.lifted = false; api.say('The cloud rests, so the camp rests. Stand still until it lifts.', [N(9, 18, 19)]); } }
      const resting = c.rest > 0, go = held && !resting && ahead > 20 && trip.u < 1 ? 1 : 0;
      if (held && resting) { trip.warned += dt; if (trip.warned > .8) { trip.warned = -4; strikes++; api.fx('wrong'); api.say('The camp moves only when the cloud lifts. Whether it rests for two days, a month or a year, they stay.', [N(9, 22)]); } } else if (trip.warned > 0) trip.warned = 0;
      trip.v += (go * 10 - trip.v) * Math.min(1, dt * 4); trip.u = Math.min(1, trip.u + trip.v / LENGTH * dt); const p = along(trip.u); api.put(p.x, p.z, face(p.dx, p.dz)); api.stride(trip.v / 10);
      api.camera({ pos: [p.x - p.dx * 12 - p.dz * 4, 4.6, p.z - p.dz * 12 + p.dx * 4], look: [p.x + p.dx * 12, 2.6, p.z + p.dz * 12] });
      { const q = along(Math.min(c.u, 1.08)); look.cloud = [c.u >= 1 ? -66 : q.x, c.u >= 1 ? 25 : q.z, c.rest > 0 || c.u >= 1 ? -12 : 4, .42]; }
      for (const t of train) { const q = along(trip.u + t.back / LENGTH), side = t.back > 0 ? 0 : 0; t.w.g.position.set(q.x + q.dz * side, 0, q.z - q.dx * side); t.w.g.rotation.y = Math.atan2(-q.dz, q.dx); for (const o of t.w.oxen) { o.userData.walk += trip.v * dt * 1.1 / (api.scale || 1); trot(o, trip.v / 10, T); } carts.roll(t.w.g, trip.v * dt); }
      for (const u of units) { const q = along(trip.u - u.lag / LENGTH); if (trip.u * LENGTH > u.lag + 6) { if (!u.load.visible) seen(u, true); carry(u, q.x, q.z, q.dx, q.dz, trip.v); } }
      { const on = trip.u > .4 && trip.u < .52 ? 1 : 0; trip.back = (trip.back || 0) + (on - (trip.back || 0)) * Math.min(1, dt * 2.5); if (on && !trip.told) { trip.told = true; api.say('Look back. Behind the camp come the sons of Kehas, carrying the covered holy vessels on their shoulders.', [N(10, 21), N(7, 9), N(4, 15)]); }
        if (trip.back > .02) { const k = trip.back, cam = [p.x + p.dx * 13 + p.dz * 7, 6.5, p.z + p.dz * 13 - p.dx * 7], at = [p.x - p.dx * 60, 2.5, p.z - p.dz * 60], was = { pos: [p.x - p.dx * 12 - p.dz * 4, 4.6, p.z - p.dz * 12 + p.dx * 4], look: [p.x + p.dx * 12, 2.6, p.z + p.dz * 12] }; api.camera({ pos: was.pos.map((v, i) => v + (cam[i] - v) * k), look: was.look.map((v, i) => v + (at[i] - v) * k) }); } }
      api.banner('The Mishkan travels', c.rest > 0 ? 'The cloud rests' : 'Follow the cloud');
      if (trip.u >= 1 && !trip.end) { trip.end = true; api.say('The cloud has come to rest. Here the camp will stand.', [N(9, 17)]); api.wait(3.5, arrive); }
    };
    const arrive = () => { api.buttons(null); api.camera(null); api.stride(0); api.walk(true); trip = null; api.put(6, 25, face(-1, 0)); look.cloud = null; look.off.delete('tents');
      for (const w of wagons) { w.g.position.set(w.home[0], 0, w.home[1]); w.g.rotation.y = 0; for (const o of w.oxen) trot(o, 0, T); } for (const t of tags) if (t) t.visible = true; for (const q of [...men.g, ...men.m]) q.g.visible = true; for (const u of units) { seen(u, false); for (const f of u.men) { f.path = []; f.put(400, 400); } } setUp(); };

    const setUp = async () => {
      part = 3; api.say('The Leviim pitch their tents around the place, and set up the Mishkan before the sons of Kehas arrive with the holy vessels. The Torah does not give the order on a journey. This is the order of the day Moshe first set it up.', [N(1, 51), N(1, 53), N(10, 21), X(18, 33)]);
      for (const s of UP) { if (over) return;
        if (s.id === 'kehas') { api.arrow?.(null); api.say('The Mishkan stands. Now the sons of Kehas arrive, and set the covered vessels in their places.', [N(10, 21)]); for (const d of drapes.children) d.visible = false; drapes.visible = true; for (const u of units) { u.t = 0; u.down = false; for (const f of u.men) f.put(u.path[0][0], u.path[0][1]); } await new Promise(ok => { coming = ok; }); if (over) return; await wait(2.5); if (over) return; show(true); look.off.delete('altar'); look.off.delete('aron');
          await wait(1.5); if (over) return; drapes.visible = false; look.veil = true; look.off.delete('fire'); api.fx('cloth'); api.say('The kohanim take off the covers, and the paroches hangs in front of the aron again.', [X(21)]); await wait(3.5); continue; }
        const up = () => { for (const n of s.on) look.off.delete(n); api.fx('cloth'); };
        if (s.fam === fam) { await press(spot(fam), `Take ${s.load} from the wagon`); unload(s); hold(s); api.fx('tick'); await press(s.at, s.verb); hold(null); up(); count(); api.say(`${s.load.replace(/^t/, 'T')} ${/^the screen/.test(s.load) ? 'stands' : 'stand'} in place.`, [s.src]); }
        else { api.arrow?.(null); api.say(`${FAMILIES[s.fam].name.replace(/^t/, 'T')} bring ${s.load}.`, [s.src]); unload(s); await others(s.fam, s.at, up); if (over) return; count(); } }
      finish();
    };
    const finish = () => { if (ended) return; ended = true; over = true; api.arrow?.(null); api.button(null); look.cloud = null; const m = medal(strikes, time), min = Math.round(time / 60);
      api.finish({ medal: m, title: 'The Mishkan stands in its new place', lines: [`You did the work of ${FAMILIES[fam].name} and followed the cloud${strikes ? `, and started walking ${strikes} ${strikes > 1 ? 'times' : 'time'} while it rested` : ' without moving once while it rested'}.`, 'The cloud covers the Ohel Moed again. So it was at every one of the journeys.', `It took about ${min} ${min === 1 ? 'minute' : 'minutes'}.`], src: [X(34), X(36, 38), N(9, 23)], score: Math.max(0, done * 10 - strikes * 5) }); };
    const reset = () => { plan.open = open0; look.veil = true; look.off.clear(); look.cloud = null; show(true); };

    api.say('The cloud has lifted from over the Mishkan, and the camp will travel. Two families of Leviim stand by their wagons. Walk to one of them and join it.', [N(9, 17), N(10, 17)]);
    return {
      tick(dt) {
        if (over) return; time += dt; T += dt;
        if (part === 2) { if (trip) journey(dt); return; }
        if (coming) bring(dt);
        api.banner('The Mishkan travels', part === 0 ? 'Join a family of Leviim' : `${part === 1 ? 'Taking down' : 'Setting up'}: ${done} of ${total}`);
        if (hand.visible) { hand.position.set(me.x - Math.sin(me.face) * .75, (me.y || 0) + 1.25, me.z - Math.cos(me.face) * .75); hand.rotation.y = me.face; }
        let key = null, verb = null, fn = null;
        if (part === 0) { const f = ['g', 'm'].find(q => near(spot(q), 3.2)); if (f) { key = 'join' + f; verb = `Join ${FAMILIES[f].name}`; fn = () => { fam = f; api.fx('chime'); takeDown(); }; } }
        else if (want && near(want.p, 2.4)) { key = want; verb = want.verb; fn = () => { const w = want; want = null; api.arrow?.(null); w.fn(); }; }
        if (key !== was) { was = key; api.button(verb, fn); }
      },
      end() { over = true; reset(); },
    };
  },
};
