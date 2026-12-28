// The way from the southern wall of Har Habayis to the northern gates of the city, by Yechezkel 48 as Rashi measures it. +x is east and +z is south.
// It is much shorter here than it really is, and `real` tells how many amos one has really gone. See NOTES.md for what has a source and what is a guess.
import * as T from '../../../vendor/three.module.min.js';
import { survey, layout, build } from '../regel/land.js';
import { std, mesh } from '../days/kit.js';
import { weathered } from '../../engine/materials.js';
const PI = Math.PI;
export const EDGE = { kohanim: 300, leviim: 620, wall: 760, cross: 700 }, WHOLE = 90000;
// The strip of the kohanim goes on for 4,750 kanim south of Har Habayis, that of the Leviim is 10,000 wide, and the open belt around the city 250. A kaneh is 6 amos.
const TRUE = [[4, 0], [EDGE.kohanim, 28500], [EDGE.leviim, 88500], [EDGE.wall, WHOLE]];
export const real = z => { for (let i = 1; i < TRUE.length; i++) if (z <= TRUE[i][0]) { const [a, b] = [TRUE[i - 1], TRUE[i]]; return Math.max(0, b[1] + (a[1] - b[1]) * (b[0] - z) / (b[0] - a[0])); } return WHOLE; };

const house = (x, z, w, d, h, face) => ({ x, z, w, d, h, face });
const DAY = {
  name: 'The road to the city', biome: 'vines', W: 230, L: 790, seed: 11, far: .3, start: [0, 16, PI],
  calm: z => z > EDGE.leviim - 4 ? 0 : z < 24 ? 0 : Math.min(1, (z - 24) / 40),
  roads: [{ p: [[0, -30], [0, 60], [26, 130], [10, 220], [0, 300], [-30, 380], [-10, 470], [16, 560], [0, 640], [0, 700], [0, 840]] }, { p: [[0, 700], [80, 712], [250, 718]] }, { p: [[0, 700], [-80, 712], [-250, 718]] }],
  houses: [house(-34, 74, 17, 14, 9, 1), house(46, 96, 15, 13, 8, 1), house(-20, 132, 16, 13, 9, 1), house(62, 150, 18, 14, 9.5, -1), house(-26, 188, 15, 14, 8.5, 1), house(42, 200, 16, 13, 9, 1), house(-60, 160, 15, 13, 8, 1), house(-74, 108, 16, 13, 8.5, -1), house(44, 254, 15, 13, 8, -1), house(88, 214, 14, 13, 8, 1),
    house(34, 372, 16, 13, 8.5, 1), house(52, 404, 14, 13, 8, -1), house(-62, 420, 17, 14, 9, 1), house(28, 440, 15, 13, 8, 1), house(-48, 520, 16, 13, 8.5, 1), house(56, 548, 15, 14, 8.5, 1), house(-70, 556, 14, 13, 8, -1)],
  fields: [{ kind: 'garden', x0: -120, x1: -88, z0: 66, z1: 130 }, { kind: 'orchard', x0: 84, x1: 150, z0: 70, z1: 130 }, { kind: 'vines', x0: 74, x1: 170, z0: 330, z1: 400 }, { kind: 'wheat', x0: -180, x1: -90, z0: 330, z1: 440 }, { kind: 'orchard', x0: 82, x1: 180, z0: 440, z1: 540 }, { kind: 'vines', x0: -190, x1: -100, z0: 470, z1: 540 }],
  flat: [[0, 6, 30], [14, 118, 8], [0, 300, 12], [-12, 465, 14], [0, 700, 60], [0, 760, 60], [-100, 760, 60], [100, 760, 60], [-200, 760, 60], [200, 760, 60]], trees: [[14, 66, 0, 11], [-11, 104, 2], [12, 180, 0, 12], [-14, 342, 0, 11], [-34, 460, 0, 12], [32, 500, 2]],
  spots: { out: [22, 118, 6], bank: [0, 300, 7], belt: [0, 634, 7] },
  extra: (m, k) => extra(m, k) };

// ---- walls, gates and what stands along the way
const GATE = 7; // half the width of a gate
const stone = () => weathered(new T.MeshStandardMaterial({ color: '#d8c6a2', roughness: .95 }), { vary: .35, streak: .3 });
let mats = null;
function extra(m, { box, join, add }) {
  const g = new T.Group(), l = [], cap = [], roofs = [], put = (list, x0, x1, y0, y1, z0, z1) => list.push(box(x1 - x0, y1 - y0, z1 - z0, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)), far = m.W + 1400, y = m.at(0, 0), Y = m.at(0, EDGE.wall);
  // the southern wall of Har Habayis, one kaneh high and one thick (40:5), with its gate, and the Bayis far behind it
  for (const s of [-1, 1]) put(l, Math.min(s * 5, s * far), Math.max(s * 5, s * far), y - 12, y + 6, -8, -2);
  { const b = [], q = (x, w, d, h, z) => put(b, x - w / 2, x + w / 2, y - 12, y + h, z - d / 2, z + d / 2); q(-60, 318, 6, 10, -1740); q(-60, 40, 20, 50, -1738); q(-60, 112, 6, 24, -1846); q(-60, 30, 18, 50, -1844); q(-150, 100, 70, 100, -1890); q(-103, 14, 100, 106, -1890); const e = mesh(join(b), mats?.house || stone()); e.castShadow = false; g.add(e); }
  // the northern wall of the city, with the gate of Yehudah. Each side is 4,500 kanim, so one sees no end to it. Its height is a guess
  const top = Y + 34; for (const s of [-1, 1]) put(l, Math.min(s * GATE, s * far), Math.max(s * GATE, s * far), Y - 30, top, EDGE.wall, EDGE.wall + 9); put(l, -GATE, GATE, Y + 17, top, EDGE.wall, EDGE.wall + 9);
  for (let x = GATE + 9; x < far; x += x < 40 ? 200 : 110) for (const s of [-1, 1]) { put(l, s * x - 9, s * x + 9, Y - 30, top + 9, EDGE.wall - 5, EDGE.wall + 12); put(cap, s * x - 9.8, s * x + 9.8, top + 9, top + 10.2, EDGE.wall - 5.8, EDGE.wall + 12.8); }
  put(cap, -far, far, top, top + 1, EDGE.wall - .8, EDGE.wall + 9.8); for (let x = -far; x < far; x += 5) if (Math.abs(x) < 420) put(l, x, x + 2.8, top + 1, top + 3.4, EDGE.wall - .4, EDGE.wall + .8);
  for (const s of [-1, 1]) { put(cap, s * (GATE + .9) - 1, s * (GATE + .9) + 1, Y - 2, Y + 17, EDGE.wall - 5.6, EDGE.wall - 4.8); } put(cap, -GATE - 2, GATE + 2, Y + 17, Y + 19.4, EDGE.wall - 5.6, EDGE.wall - 4.6);
  // some roofs behind it
  for (let i = 0; i < 46; i++) { const a = i * 2.399, x = (i - 23) * 17 + Math.sin(a) * 6, h = 30 + Math.abs(Math.sin(i * 5.1)) * 13, z = EDGE.wall + 50 + Math.abs(Math.cos(i * 3.3)) * 60; if (Math.abs(x) < 14) continue; put(roofs, x - 7, x + 7, Y - 30, Y + h, z, z + 14); }
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) put(roofs, s * 15 - 7, s * 15 + 7, Y - 10, Y + 13 + i * 2, EDGE.wall + 16 + i * 17, EDGE.wall + 32 + i * 17); put(roofs, -10, 10, Y - 10, Y + 20, EDGE.wall + 72, EDGE.wall + 86);
  { const dark = []; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const z = EDGE.wall + 24 + i * 17; for (const [y0, y1, w] of [[-1, 6, 1.3], [8.4, 10.4, .6]]) for (const e of y0 < 0 ? [0] : [-4, 4]) put(dark, s * 8 - .12, s * 8 + .12, Y + y0, Y + y1, z + e - w, z + e + w); } g.add(mesh(join(dark), std('#3a2c20', { roughness: 1 }))); }
  for (const [list, mat] of [[l, mats?.house || stone()], [cap, weathered(new T.MeshStandardMaterial({ color: '#efe3c8', roughness: .8 }), { vary: .15 })], [roofs, stone()]]) { const q = mesh(join(list), mat); q.castShadow = q.receiveShadow = true; g.add(q); }
  // the two doors of the gate stand open
  for (const s of [-1, 1]) { const d = mesh(new T.BoxGeometry(.6, 16.6, 6.6), std('#7b4f2c', { roughness: .8 }), s * (GATE - .4), Y + 8.3, EDGE.wall + 5); g.add(d); }
  // heaps of stones where one strip ends and the next begins
  for (const z of [EDGE.kohanim, EDGE.leviim]) for (let x = -210; x <= 210; x += 42) { const px = x + (Math.abs(x) < 1 ? 9 : 0); for (let i = 0; i < 9; i++) { const h = Math.floor(i / 4), a = i * 1.7, r = 1.3 - h * .5, s = 1.25 - h * .2; add('rock' + i % 2, px + Math.cos(a) * r, m.at(px, z) + h * 1.2, z + Math.sin(a) * r, s, s * .8, s, a, new T.Color('#e2d6b8')); } }
  return g;
}

export const building = { id: 'derech', name: 'The road to the city', aside: 'shlishi', ready: true, settings: [], defaults: {}, land: () => new T.Group(),
  layout() {
    const m = survey(DAY, 'pesach'), p = layout(m), at = (x, z, o) => ({ x, z, y: m.at(x, z), ...o }), S = p.spots, bar = (x0, x1, z0, z1) => p.solid.push({ x0, x1, z0, z1, y0: -400, y1: 900 }); p.derech = m; p.regel = null;
    bar(-230, 230, -8, 0); bar(-230, -GATE, EDGE.wall - 5, EDGE.wall + 12); bar(GATE, 230, EDGE.wall - 5, EDGE.wall + 12); bar(-GATE, GATE, EDGE.wall + 8, EDGE.wall + 12);
    Object.assign(S, { 'derech-kohen': at(21, 122, { r: 3 }), 'derech-kohenAt': at(24.6, 122), 'derech-cart': at(-13, 458, { r: 2.6 }), 'derech-cartAt': at(-15.6, 455), 'derech-tree': at(8, 648, { r: 3 }), 'derech-treeAt': at(12.4, 649), 'derech-cross': at(0, EDGE.cross - 8, { r: 5 }), 'derech-dan': at(7, 689), 'derech-asher': at(-8, 691), 'derech-boy': at(-9.6, 692.6), 'derech-yehudah': at(5, 681), 'derech-gate': at(0, EDGE.wall - 14, { r: 5 }) });
    p.aims = { 'derech-kohen': { x: 24.6, y: m.at(24.6, 122) + 3, z: 122 }, 'derech-cart': { x: -12, y: m.at(-12, 463) + 1.6, z: 463 }, 'derech-tree': { x: 11, y: m.at(11, 651) + 1, z: 651.5 }, 'derech-dan': { ...S['derech-dan'], y: S['derech-dan'].y + 3 }, 'derech-asher': { ...S['derech-asher'], y: S['derech-asher'].y + 3 }, 'derech-yehudah': { ...S['derech-yehudah'], y: S['derech-yehudah'].y + 3 }, 'derech-gate': { x: 0, y: m.at(0, EDGE.wall) + 14, z: EDGE.wall } };
    p.routes = { 'derech-out': [[0, 56]], 'derech-bank': [[26, 134], [10, 220]], 'derech-carts': [[-30, 380]], 'derech-belt': [[-8, 476], [16, 560]] };
    const zone = (id, name, a, b, src) => ({ id, name, x0: -270, x1: 270, z0: a, z1: b, src: [src] }); p.zones = [zone('derech1', 'The strip of the kohanim', -40, EDGE.kohanim, 'derech-kohanim'), zone('derech2', 'The strip of the Leviim', EDGE.kohanim, EDGE.leviim, 'derech-leviim'), zone('derech3', 'The open belt around the city', EDGE.leviim, 900, 'derech-belt')]; p.open = ['derech1', 'derech2', 'derech3'];
    p.walkers.push([[3, 20], [3, 58], [28, 130], [13, 220], [3, 292]], [[-3, 290], [6, 220], [22, 130], [-3, 60], [-3, 24]], [[2, 304], [-27, 380], [-7, 470], [19, 560], [3, 640]], [[-3, 638], [13, 560], [-13, 470], [-33, 380], [-4, 308]], [[2, 640], [2, 742]], [[-3, 744], [-3, 706], [-80, 715], [-180, 718]], [[180, 715], [80, 709], [8, 702]], [[4, 715], [4, 746]], [[-24, 96], [-24, 120]], [[40, 384], [40, 420]]);
    p.air = { derech1: { crowd: .2, birds: .8 }, derech2: { crowd: .15, birds: 1 }, derech3: { crowd: .4, birds: .6 }, har: { crowd: .2, birds: .7 } }; p.bounds = { x0: -230, x1: 230, z0: 0, z1: 790 }; return p;
  },
  decorate(three, all, plan) { mats = all; const g = build(plan.derech); g.userData.doors = []; g.userData.drapes = []; return g; } };
