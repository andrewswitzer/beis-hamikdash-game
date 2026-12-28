// The house of Shlomo HaMelech below Har Habayis, and a street of the city in front of it: Melachim I 7 and 10. A place of its own, beside Bayis Rishon.
// In amos: +x is east, +z is south. The great court is C high, the open place before it is 0. See NOTES.md for what has a source and what is a guess.
import { Plan } from '../../engine/plan.js';
import * as THREE from '../../../vendor/three.module.min.js';
import { draw } from './draw.js';
export const C = 6, F = C + 1, HAR = 24, END = 430; // the great court, the floors in it, Har Habayis, and the wall at the end of the street
export const FOREST = { x0: 62, x1: 112, z0: 58, z1: 158, rows: [67, 80.4, 93.6, 107], first: 63, gap: 10, n: 10, top: 30 }; // 100 long, 50 wide, 30 high (7:2)
export const HALL = { x0: -112, x1: -52, z0: 60, z1: 120, out: 150, h: 24 }, THRONE = { x: -82, z: 80.4, rise: .6, deep: 1.7, w: 5.4 }; // six steps go up from z + 0 to the north (10:19)
export const WAY = { x0: 26, x1: 40, z0: 4, z1: 50 }, TERRACE = [[262, 312, 0], [312, 366, -4], [366, END, -8]], STEPS = 10;
const court = [-132, 132];

// The walls of the great court: three rows of hewn stone and a row of cedar beams, one set above the other (7:12)
const SETS = 2, ROW = 9, course = (p, axis, a0, a1, b0, b1) => { for (let k = 0; k < SETS; k++) { const y = C + k * ROW + 6.75; axis === 'z' ? p.box('cedar', a0 - .15, a1 + .15, y, y + 2.25, b0, b1) : p.box('cedar', b0, b1, y, y + 2.25, a0 - .15, a1 + .15); } };

export function layout() {
  const p = new Plan(), S = p.spots, [w, e] = court, top = C + SETS * ROW; p.armon = { FOREST, HALL, THRONE }; p.levels = { ground: 0, C, F, HAR }; p.bounds = { x0: w - 6, x1: e + 6, z0: -6, z1: END + 8 };
  // ---- the great court
  p.box('pave', w, e, C - 1, C, 0, 210, { walk: 1 }); p.box('pave', -6, 6, C - 1, C, 210, 214.2, { walk: 1 }); p.box('stone', w - 4, e + 4, -34, C - 1, 0, 214, { noTop: 1 });
  p.wall('x', 210, 214, w - 4, e + 4, C, top, [{ c: 0, w: 12, h: 14, door: 'open', mat: 'cedar' }], { plain: 1 }); for (const [a, b] of [[w - 4, -8.4], [8.4, e + 4]]) course(p, 'x', 210, 214, a, b);
  p.wall('z', w - 4, w, 0, 210, C, top, [], { plain: 1 }); course(p, 'z', w - 4, w, 0, 210); p.wall('z', e, e + 4, 0, 210, C, top, [], { plain: 1 }); course(p, 'z', e, e + 4, 0, 210);
  // ---- the southern wall of Har Habayis, with the gate at the top of the king's way
  p.box('stone', -310, 200, -40, HAR + 20, -8, -.2, { solid: 1 }); for (const [y0, y1, o] of [[HAR - .6, HAR + .4, .5], [HAR + 20, HAR + 21, .6]]) p.box('lime', -310, 200, y0, y1, -8 - o, -.2 + o);
  // ---- the way up from the king's house to the Bayis (10:5, 10:12): steps, a floor of almog wood, and a rail on each side
  { const { x0, x1, z0, z1 } = WAY, m = (x0 + x1) / 2; p.stairs('marble', x0, x1, z0, z1, C, HAR); p.box('marble', x0, x1, C, HAR, -.2, z0, { walk: 1 }); p.box('bronze', m - 5, m + 5, HAR, HAR + 15, -.4, .1); p.box('dark', m - .08, m + .08, HAR, HAR + 15, .1, .2); for (const s of [-1, 1]) p.box('marble', m + s * 5.8 - .8, m + s * 5.8 + .8, HAR, HAR + 16.6, -.4, .5); p.box('marble', m - 7.4, m + 7.4, HAR + 15, HAR + 17, -.4, .7); for (const x of [x0 - 1, x1]) p.guard({ x0: x, x1: x + 1, z0: 0, z1, y0: C, y1: HAR + 4 }); }
  // ---- the king's own house, in the other court, inside (7:8). It is closed
  p.wall('x', 58, 61, -46, 20, C, C + 13.5, [{ c: -13, w: 9, h: 9.6 }], { plain: 1 }); p.box('cedar', -46.15, 20.15, C + 11.4, C + 13.6, 57.85, 61.15); p.wall('z', 17, 20, 0, 58, C, C + 13.5, [], { plain: 1 }); p.wall('z', -49, -46, 0, 61, C, C + 13.5, [], { plain: 1 }); p.box('cedar', -17.5, -8.5, C, C + 9.6, 59, 59.6, { solid: 1 }); for (const x of [-15.2, -13, -10.8]) p.box('bronze', x - .12, x + .12, C, C + 9.6, 59.6, 59.75);
  p.box('stone', -42, 13, C, C + 30, 6, 40, { solid: 1 }); p.box('ceiling', -43, 14, C + 30, C + 31.4, 5, 41); p.box('cedar', -42.2, 13.2, C + 13, C + 14.6, 5.8, 40.2);
  // ---- the House of the Forest of Lebanon (7:2-6), as Rashi explains it: four rows of cedar pillars along its length, cedar beams from pillar to pillar, a second row of posts above, and doorways all around for the air
  { const { x0, x1, z0, z1, rows, first, gap, n, top: H } = FOREST, y = C + H;
    p.box('cedar', x0, x1, C, F, z0, z1 + 30, { walk: 1 }); for (let i = 0; i < 2; i++) p.box('marble', x0 - 1.4 * (2 - i), x1 + 1.4 * (2 - i), C, C + .5 * (i + 1), z1 + 30, z1 + 31.4 + 1.4 * (1 - i), { walk: 1 });
    for (const x of rows) { for (let i = 0; i < n; i++) p.column('armon-post', x, first + 5 + i * gap, F, 15, 1.05); p.box('cedar', x - 1.2, x + 1.2, F + 15, F + 17.4, z0 + 1, z1 - 1); for (let i = 0; i < n; i++) p.box('cedar', x - .7, x + .7, F + 17.4, y - 2, first + 4.3 + i * gap, first + 5.7 + i * gap); p.box('cedar', x - .9, x + .9, y - 3.4, y - 2, z0 + 1, z1 - 1); }
    for (const x of [x0, x1 - 2.4]) { for (let i = 0; i <= n; i++) { const z = z0 + i * (z1 - z0) / n, a = Math.max(z0, z - 1.9), b = Math.min(z1, z + 1.9); p.box('stone', x, x + 2.4, C, y, a, b, { solid: 1 }); } p.box('stone', x, x + 2.4, F + 12, F + 16.4, z0, z1); p.box('stone', x, x + 2.4, y - 4, y, z0, z1); p.box('cedar', x - .15, x + 2.55, F + 12, F + 13, z0, z1); }
    for (const [z, open] of [[z0, 0], [z1 - 2.4, 1]]) { for (let i = 0; i <= 5; i++) { const x = x0 + i * 10, a = Math.max(x0, x - 1.9), b = Math.min(x1, x + 1.9); if (open && i > 0 && i < 5) { p.box('stone', a, b, C, y, z, z + 2.4, { solid: 1 }); } else p.box('stone', a, b, C, y, z, z + 2.4, { solid: 1 }); } p.box('stone', x0, x1, F + 12, F + 16.4, z, z + 2.4); p.box('stone', x0, x1, y - 4, y, z, z + 2.4); p.box('cedar', x0, x1, F + 12, F + 13, z - .15, z + 2.55); }
    p.box('ceiling', x0 - 1, x1 + 1, y - 2, y, z0 - 1, z1 + 1, { over: 1 }); p.box('lime', x0 - 1.4, x1 + 1.4, y, y + 1.4, z0 - 1.4, z1 + 1.4);
    // the ulam of pillars before it: 50 along the width of the house, 30 deep, with pillars and a thick beam (7:6)
    for (let i = 0; i < 6; i++) { const x = x0 + 2 + i * 9.2; p.column('armon-post', x, z1 + 28, F, 17, 1.2); if (i === 0 || i === 5) p.column('armon-post', x, z1 + 14, F, 17, 1.2); } p.box('cedar', x0, x1, F + 17, F + 20, z1 + 26.4, z1 + 29.6); for (const x of [x0 + .4, x1 - 3.6]) p.box('cedar', x, x + 3.2, F + 17, F + 20, z1, z1 + 26.4); p.box('ceiling', x0 - 1, x1 + 1, F + 20, F + 21.4, z1 + 1, z1 + 31, { over: 1 }); p.box('lime', x0 - 1.6, x1 + 1.6, F + 21.4, F + 22.6, z1 + 1, z1 + 31.6);
  }
  // ---- the hall of the throne, and before it the hall where people wait for judgment (7:7, Metzudas David). The floor is cedar from wall to wall
  { const { x0, x1, z0, z1, out, h } = HALL, y = F + h, mid = (x0 + x1) / 2; p.box('cedar', x0, x1, C, F, z0, out, { walk: 1 }); for (let i = 0; i < 2; i++) p.box('marble', x0, x1, C, C + .5 * (i + 1), out, out + 1.4 * (2 - i), { walk: 1 });
    p.wall('z', x0 - 3, x0, z0 - 3, out, C, y, [], { plain: 1 }); p.wall('z', x1, x1 + 3, z0 - 3, out, C, y, [{ c: 72, w: 6, h: 11, y: F }], { plain: 1 }); p.wall('x', z0 - 3, z0, x0, x1, C, y, [], { plain: 1 }); p.wall('x', z1, z1 + 3, x0, x1, C, y, [{ c: mid, w: 14, h: 16, y: F, door: 'open', mat: 'cedar' }], { plain: 1 });
    for (let i = 0; i < 2; i++) p.box('marble', x1 + 3, x1 + 3 + 1.4 * (2 - i), C, C + .5 * (i + 1), 67, 77, { walk: 1 }); p.box('cedar', x1, x1 + 3, C, F, 69, 75, { walk: 1 });
    for (const x of [x0 + 11, x1 - 11]) for (let i = 0; i < 5; i++) p.column('marble', x, z0 + 7 + i * 11.5, F, 20, 1.25); for (const x of [x0 + 11, x1 - 11]) p.box('cedar', x - 1.4, x + 1.4, F + 20, F + 22.4, z0, z1); for (const s of [-1, 1]) for (const d of [9, 27]) p.column('marble', mid + s * d, out - 2.4, F, 18, 1.35); p.box('cedar', x0, x1, F + 18, F + 21, out - 4, out - .8);
    p.box('ceiling', x0 - 3.4, x1 + 3.4, y, y + 1.5, z0 - 3.4, out + .6, { over: 1 }); p.box('lime', x0 - 4, x1 + 4, y + 1.5, y + 2.7, z0 - 4, out + 1.2);
    for (const x of [x0, x1 - .3]) for (let i = 0; i < 5; i++) { if (x > x0 && i === 0) continue; p.box('goldwall', x, x + .3, F + 8, F + 8.5, z0 + 3 + i * 11.5, z0 + 11 + i * 11.5); p.box('cedar', x, x + .3, F, F + 8, z0 + 3 + i * 11.5, z0 + 11 + i * 11.5); }
    const t = THRONE; p.ramp('goldwall', t.x - 2.2, t.x + 2.2, t.z + 3.2, t.z, F, F + .55); for (let i = 0; i < 6; i++) p.box('goldwall', t.x - t.w, t.x + t.w, F, F + t.rise * (i + 1), i === 5 ? t.z - 5 * t.deep - 6 : t.z - (i + 1) * t.deep, t.z - i * t.deep, { walk: 1 }); p.guard({ x0: t.x - 1.9, x1: t.x + 1.9, z0: t.z - 5 * t.deep - 5.6, z1: t.z - 5 * t.deep - 2.6, y0: F, y1: F + 12 });
  }
  // ---- the store of the king's table, and the stalls of his horses (5:2-8)
  { const y = C + 11, open = (x0, x1, z, mat) => { p.box(mat, x0, x1, C, y, 206, 210, { solid: 1 }); for (const x of [x0, x1 - 2]) p.box('stone', x, x + 2, C, y, z, 206, { solid: 1 }); p.box('ceiling', x0 - .6, x1 + .6, y, y + 1, z - 1, 210, { over: 1 }); p.box('lime', x0 - 1, x1 + 1, y + 1, y + 1.8, z - 1.4, 210); for (let x = x0 + 1; x <= x1; x += (x1 - x0 - 2) / 4) p.column('armon-post', x, z, C, 11, .7); };
    open(20, 54, 190, 'stone'); open(-126, -62, 188, 'stone'); for (let x = -112; x < -70; x += 12.4) p.box('cedar', x, x + .5, C, C + 4, 193, 206, { solid: 1 }); p.box('marble', -123, -65, C, C + 1.9, 203.4, 206, { solid: 1 }); p.box('dark', -122.6, -65.4, C + 1.9, C + 1.94, 203.8, 205.6); }
  p.box('cedar', 9, 15, C + 2.2, C + 2.5, 179, 181.4, { solid: 1 }); for (const x of [9.2, 14.5]) for (const z of [179.2, 181]) p.box('cedar', x, x + .3, C, C + 2.2, z, z + .3); // the steward's table
  // ---- the steps up to the gate, the open place, and the street
  for (let i = 0; i < 12; i++) p.box('marble', -16, 16, -2, (i + 1) * .5, 214, 214 + (12 - i) * 1.3, { walk: 1, noBottom: 1 });
  p.box('pave', -86, 86, -1.5, 0, 214, 262, { walk: 1 });
  for (const s of [-1, 1]) p.guard({ x0: s < 0 ? -90 : 86, x1: s < 0 ? -86 : 90, z0: 214, z1: 262, y0: -9, y1: 40 });
  TERRACE.forEach(([z0, z1, y], i) => { const n = TERRACE[i + 1], end = n ? z1 - STEPS : z1; p.box('pave', -8, 8, y - 2.4, y, z0, end, { walk: 1 }); if (n) p.stairs('lime', -8, 8, end, z1, n[2], y); for (const s of [-1, 1]) p.solid.push({ x0: s < 0 ? -60 : 8, x1: s < 0 ? -8 : 60, z0, z1, y0: -30, y1: y + 14 }); });
  for (const s of [-1, 1]) p.solid.push({ x0: s < 0 ? -90 : 8, x1: s < 0 ? -8 : 90, z0: 262, z1: 280, y0: -30, y1: 14 });
  p.wall('x', END, END + 5, -120, 120, -40, 10, [{ c: 0, w: 10, h: 12, y: -8 }], { plain: 1 }); p.box('cedar', -5, 5, -8, 4, END + 2, END + 2.6, { solid: 1 }); for (const s of [-1, 1]) p.box('stone', s * 12 - 6, s * 12 + 6, -40, 17, END - 3, END + 8, { solid: 1 }); for (let x = -118; x < 118; x += 5) p.box('stone', x, x + 2.8, 10, 12, END + 3.4, END + 5);

  // ---- spots, aims, zones
  const spot = (id, x, z, y, r = 2.6, yaw) => { S['armon-' + id] = { x, z, y, r, ...(yaw == null ? {} : { yaw }) }; }, aim = (id, x, y, z) => { p.aims['armon-' + id] = { x, y, z }; }; p.aims = {};
  S.start = { x: 0, z: 416, y: -8, yaw: 0 }; S.walk = S.start; const t = THRONE;
  spot('beam', 1, 338, -4, 3); spot('beamAt', -3.6, 333, -4); spot('cart', 15.4, 238, 0, 2.6); spot('steward', 11, 184.6, C, 3); spot('stewardAt', 11.4, 177, C); spot('store', 37, 194, C, 3);
  spot('monkey1', 10, 170, C, 4); spot('monkey2', -20, 172, C, 4); spot('monkey3', -52, 184, C, 3.4); spot('groom', -76, 184, C, 3); spot('groomAt', -80.6, 186.6, C); spot('stall', -83, 199.6, C, 2.4); spot('forest', 87, 150, F, 5); spot('shield', 84.6, 113, F, 2.4); spot('guardAt', 88.4, 116.6, F);
  spot('wait', -74, 136, F, 3); spot('waiterAt', -70, 133, F); spot('hall', t.x + 5, 105, F, 3); spot('heraldAt', t.x + 9.4, t.z + 2, F); spot('kingIn', HALL.x1 + 7, 72, C); spot('up', 45, 156, C, 5);
  aim('beam', -3, -2, 335); aim('cart', 19.6, 2.6, 238); aim('steward', 11.4, C + 3, 177); aim('store', 37, C + 1.4, 201); aim('monkey1', 12, C + 3.4, 180); aim('monkey2', -24, C + 3, 164); aim('monkey3', -57, C + 6, 189); aim('groom', -80.6, C + 3, 186.6); aim('stall', -83, C + 2, 204); aim('forest', 87, F + 10, 100); aim('shield', 80.4, F + 5, 113); aim('waiter', -70, F + 3, 133); aim('throne', t.x, F + 7, t.z - 11); aim('king', t.x, F + 3, t.z + 5); aim('up', 20, 78, -120);
  p.routes = { 'armon-shield': [[87, 120]], 'armon-wait': [[87, 195], [-74, 160]], 'armon-forest': [[87, 194]], 'armon-up': [[-74, 158]] };
  const zone = (id, name, x0, x1, z0, z1, src, o) => p.zones.push({ id: 'armon-' + id, name, x0, x1, z0, z1, src: [].concat(src), ...o });
  zone('way', 'The king’s way up', WAY.x0 - 1, WAY.x1 + 1, -1, WAY.z1, 'armon-way', { needs: 'never', say: 'This is the king’s own way up to the Bayis. Everybody else goes up by the gates of Har Habayis.', saySrc: 'armon-way' });
  zone('hall', 'The hall of the throne', HALL.x0, HALL.x1, HALL.z0 - 3, HALL.z1 + 1, ['armon-hall', 'armon-throne']); zone('wait', 'The hall of judgment', HALL.x0, HALL.x1, HALL.z1 + 1, HALL.out + 3, 'armon-hall'); zone('forest', 'The House of the Forest of Lebanon', FOREST.x0, FOREST.x1, FOREST.z0, FOREST.z1 + 32, ['armon-forest', 'armon-shields']);
  zone('stalls', 'The king’s horses', -126, -62, 187, 210, 'armon-table'); zone('court', 'The great court', w, e, 0, 212, ['armon-court', 'armon-table']); zone('street', 'Ir David', -90, 90, 212, END + 8, 'armon-street');
  p.open = p.zones.filter(z => !z.needs).map(z => z.id); p.air = { 'armon-street': { crowd: .5, birds: .5 }, 'armon-court': { crowd: .4, birds: .5 }, 'armon-wait': { crowd: .3, birds: 0 }, 'armon-hall': { crowd: .05, birds: 0 }, 'armon-forest': { crowd: .1, birds: .3 }, 'armon-stalls': { crowd: .3, birds: .3 } };
  p.walkers.push([[4, 410], [4, 270], [40, 244]], [[-4, 270], [-4, 372], [-4, 412]], [[-60, 240], [60, 246]], [[3, 262], [3, 230], [3, 196], [30, 170]], [[-3, 196], [-3, 232], [-40, 250]], [[50, 170], [-40, 168]], [[118, 60], [120, 180]], [[-40, 80], [-40, 160], [20, 100]], [[87, 100], [87, 150]]);
  p.people.push([-92, 138, 'man', 60], [-95, 134, 'man', 20], [-100, 142, 'woman', 20], [-60, 141, 'man', 170], [-97, 98, 'man', 40], [-99, 92, 'man', 20], [-65, 97, 'man', 150], [-64, 91, 'man', 160], [24, 176, 'man', 200], [21, 180, 'man', 30], [-34, 150, 'man', 300], [-30, 153, 'man', 170], [-30, 238, 'man', 20], [-26, 236, 'man', 190], [60, 230, 'woman', 200], [57, 233, 'woman', 20], [5, 300, 'woman', 180], [-6, 356, 'man', 0], [6, 392, 'man', 170]);
  p.front = { x: 0, y: C, z: 214 }; p.home = q => ({ pos: [64 + Math.sin(q * .05) * 30, 62, 292], look: [-6, 14, 90] }); return p;
}
export const building = { id: 'armon', name: 'The house of Shlomo', aside: 'rishon', ready: true, settings: [], defaults: {}, materials: { 'armon-post': { like: 'lime', color: '#6f4a30', rough: .78 } }, layout, decorate: draw, land: () => new THREE.Group() };
