// Where everything of Hakhel stands. Coordinates in amos, as in the building.
import { LIGHTS } from '../sukkos/place.js';
export { LIGHTS };
export const MID = 67.5, BIMAH = { x: 80, w: 9, d: 7 }, DECK = 2.6, ME = { x: 80, z: 81 }, LINE = [97, 94.2, 91.4, 88.6], RENT = { x: -48, z: 440.6 }, WALL = [{ x: -30, z: 440 }, { x: 24, z: 424 }];
const PI = Math.PI, aims = (p, ids) => { for (const id of ids) { const q = p.spots[`hakhel-${id}At`]; p.aims[`hakhel-${id}At`] = { x: q.x, y: q.y || 0, z: q.z }; } };
const middle = p => { const { EN } = p.levels; p.guard({ x0: BIMAH.x - BIMAH.w / 2, x1: BIMAH.x + BIMAH.w / 2 + 2.4, z0: MID - BIMAH.d / 2, z1: MID + BIMAH.d / 2, y0: EN, y1: EN + DECK }); for (const q of LIGHTS) p.guard({ x0: q.x - 1.4, x1: q.x + 1.4, z0: q.z - 1.4, z1: q.z + 1.4, y0: EN, y1: EN + 6 }); };
export function court(p) {
  const { EN } = p.levels; middle(p); const S = (id, x, z, o) => { p.spots[`hakhel-${id}`] = { x, z, r: 2, y: EN, ...o }; };
  S('start', 172, 93, { yaw: PI / 2, y: 0 }); S('son', 171, 88, { y: 0 }); S('sonAt', 171, 85.4, { y: 0 }); S('ger', 169, 66, { y: 0 }); S('gerAt', 169, 63.4, { y: 0 }); S('in', 122, 82, { r: 3 }); S('build', 98.4, 78.4, { r: 1.8 }); S('sage', 63.4, 82, {}); S('sageAt', 61, 82, {}); S('place', ME.x, ME.z, { r: 1.6 }); S('near', ME.x - .6, ME.z, { r: 2 }); S('nearAt', ME.x + 2.2, ME.z + .4, {}); S('far', 79, 104, { r: 2 }); S('farAt', 79, 106.6, {}); S('out', 126, 78, { r: 3 }); S('ask', 126, 78, { r: 3 }); S('askAt', 128.8, 78, {});
  aims(p, ['son', 'ger', 'sage', 'near', 'far', 'ask']); Object.assign(p.aims, { 'hakhel-pile': { x: BIMAH.x + 13.4, y: EN + .7, z: 78.4 }, 'hakhel-bimah': { x: BIMAH.x, y: EN + DECK + 1.6, z: MID }, 'hakhel-king': { x: BIMAH.x, y: EN + DECK + 2, z: MID + .6 }, 'hakhel-line': { x: 91.6, y: EN + 2.4, z: MID }, 'hakhel-walk': { x: 100, y: EN + 2.6, z: MID } });
  p.guard({ x0: 91, x1: 96.4, z0: 77.2, z1: 79.8, y0: EN, y1: EN + .8 });
}
export function town(p) {
  const { EN } = p.levels, S = (id, x, z, o) => { p.spots[`hakhel-${id}`] = { x, z, r: 2, ...o }; }; middle(p);
  for (const [a, b, h] of [[-72, -39, 8.4], [-21, -7, 9.6], [-5, 13, 7.8]]) { p.box('stone', a, b, 0, h, 445, 454, { solid: 1 }); p.box('lime', a - .2, b + .2, h - .4, h, 444.75, 454.2); p.box('cedar', (a + b) / 2 - 1.5, (a + b) / 2 + 1.5, 0, 5, 444.9, 445.1); }
  for (const q of WALL) for (const s of [-1, 1]) { p.box('stone', q.x + (s < 0 ? -8.4 : 2.6), q.x + (s < 0 ? -2.6 : 8.4), 0, 4.4, q.z, q.z + 1.6, { solid: 1 }); p.box('stone', q.x + (s < 0 ? -2.6 : 1.7), q.x + (s < 0 ? -1.7 : 2.6), 0, 2.2, q.z, q.z + 1.6, { solid: 1 }); } // two old walls, each with a gap in it
  S('start', -58, 435, { yaw: -PI / 2 }); S('rent', RENT.x, RENT.z - 2.6, {}); S('rentAt', RENT.x, RENT.z + 1.9, {}); S('gap', WALL[0].x, WALL[0].z - 1.4, { r: 1.6 }); S('father', -15, 438.4, {}); S('fatherAt', -15, 441, {}); S('tamei', -1, 427, { r: 2.2 }); S('tameiAt', 4.6, 421.6, {}); S('again', 6, 436, {}); S('againAt', 8.6, 436, {}); S('lame', WALL[1].x - 2, WALL[1].z - 2, {}); S('lameAt', WALL[1].x + .6, WALL[1].z - 2, {}); S('gap2', WALL[1].x - 2, WALL[1].z - 2.4, { r: 1.8 }); S('har', 10, 372, { r: 6, y: 0 }); S('in', 110, MID, { r: 3.4, y: EN });
  aims(p, ['rent', 'father', 'tamei', 'again', 'lame']); Object.assign(p.aims, { 'hakhel-city': { x: WALL[0].x, y: 4, z: WALL[0].z - 40 }, 'hakhel-city2': { x: WALL[1].x - 2, y: 4, z: WALL[1].z - 40 }, 'hakhel-full': { x: BIMAH.x, y: EN + 4, z: MID } });
  p.guard({ x0: RENT.x - 2.8, x1: RENT.x + 2.8, z0: RENT.z - .9, z1: RENT.z + .9, y0: 0, y1: 2 }); p.zones.unshift({ id: 'out', name: 'Yerushalayim, on the day of Hakhel', x0: -72, x1: 34, z0: 405, z1: 455, src: ['hakhel-street'] }); p.people = p.people.filter(q => !(q[1] > 405));
}
