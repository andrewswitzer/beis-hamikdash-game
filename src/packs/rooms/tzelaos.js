import { carve } from './carve.js';
import { floors, leaf, openUp, stairs, TOWER, ways, winding } from './stories.js';
// The small rooms around the Bayis in Bayis Rishon (the yatzia, Melachim I 6:5-10) and in Bayis Shlishi (the tzelaos, Yechezkel 41:5-11), by Rashi.
// Rishon: three stories, 5, 6 and 7 wide, because the wall of the Bayis steps back so that no beam goes into it. Rashi brings from Middos that there were 38. One goes in from outside by the middle room in the south, and up by a winding stair of stone.
// Shlishi: eleven rooms in a story, five in the north, five in the south and one in the west, 4, 5 and 6 wide, with walls of five between them. The door of the easternmost room, on each side, opens to an open place of five amos at the corner (Rashi 41:9).
// NOTES.md lists the guesses. The layout of each building draws them as solid blocks and gives their measures in `p.small`.
const DOOR = { w: 2.4, h: 4.2 }, SIDES = { n: 'north', s: 'south', w: 'west' }, STORIES = ['bottom', 'middle', 'top'], LONG = 12;
export function tzelaos(p, prefs, w) {
  const { UL } = p.levels, { story, west, back, east, north, south, wall, door } = p.small, first = door != null, high = story - .6, Y = l => UL + l * story, MID = (north + south) / 2, wide = first ? [5, 6, 7] : [4, 5, 6], w2 = DOOR.w / 2, voids = [], rooms = [], links = [], towers = [], tl = TOWER.lane;
  const side = (s, a, b) => s === 'n' ? { z0: north + 5 + a, z1: north + 5 + b } : { z0: south - 5 - b, z1: south - 5 - a }, mid = s => s === 'n' ? north + 5 + tl / 2 : south - 5 - tl / 2; // `a` and `b` are counted from the inside of the outer wall
  const open = (x0, x1, z0, z1, y, h, floor = true) => { voids.push({ x0, x1, y0: y, y1: y + h, z0, z1 }); if (floor) p.walk.push({ x0, x1, z0, z1, y, deep: h }); }, get = id => rooms.find(r => r.id === id);
  const room = (s, l, i, q) => { const r = { id: `${s}${l}${i}`, side: s, l, i, y: Y(l), ...q }; rooms.push(r); open(r.x0, r.x1, r.z0, r.z1, r.y, high, false); return r; }, link = (a, b, x0, x1, z0, z1, l, o) => { const q = { a, b, x0, x1, z0, z1, y: Y(l), h: DOOR.h, ...o }; links.push(q); open(x0, x1, z0, z1, q.y, q.h); return q; };
  const gap = first ? (east - 5 - west - 5 - 5 * LONG) / 4 : 5, x1 = i => east - 5 - i * (LONG + gap), stair = (s, i) => first ? s === 's' && i === 2 : i === 0; // which room has the winding stair in it
  for (let l = 0; l < 3; l++) {
    for (const s of ['n', 's']) for (let i = 0; i < 5; i++) {
      room(s, l, i, { x0: x1(i) - LONG, x1: x1(i), ...side(s, 0, wide[l]), ...(stair(s, i) ? { tower: 1, mid: mid(s) } : {}) });
      if (i) { const near = stair(s, i) || stair(s, i - 1), q = near ? side(s, 0, tl) : side(s, .8, .8 + DOOR.w); link(`${s}${l}${i - 1}`, `${s}${l}${i}`, x1(i), x1(i) + gap, q.z0, q.z1, l); }
    }
    const a = west + 5, c = a + (first ? 2.5 : 2), zs = first ? (l < 2 ? [[-13.5, -5.5], [-4, 4], [5.5, 13.5]] : [[-13.5, 4], [5.5, 13.5]]) : [[-10, 10]], n = zs.length - 1;
    zs.forEach(([b, d], i) => { room('w', l, i, { x0: a, x1: a + wide[l], z0: MID + b, z1: MID + d }); if (i) link(`w${l}${i - 1}`, `w${l}${i}`, c - w2, c + w2, MID + zs[i - 1][1], MID + b, l); });
    link(`n${l}4`, `w${l}0`, c - w2, c + w2, get(`n${l}4`).z1, MID + zs[0][0], l); link(`s${l}4`, `w${l}${n}`, c - w2, c + w2, MID + zs[n][1], get(`s${l}4`).z0, l);
  }
  const q = { rooms, links, get, kind: first ? 'rishon' : 'shlishi', wide };
  // ---- the ways in. In Bayis Shlishi the open place is at the corner, open to the outside (Rashi's first explanation, Yechezkel 41:9). By his second one it is between the rooms and the Bayis, and the two can't both be so
  const gates = first ? [{ s: 's', x: door, w: 3, room: 's02', name: 'door' }] : [{ s: 'n', x: east - 2.5, w: 3, room: 'nopen', name: 'north' }, { s: 's', x: east - 2.5, w: 3, room: 'sopen', name: 'south' }], lanes = [];
  if (!first) for (const s of ['n', 's']) {
    const b = side(s, -5.4, 14), L = { id: s + 'open', side: s, l: 0, i: 9, y: UL, x0: east - 5, x1: east, ...b, way: 1 }; lanes.push(L); open(L.x0, L.x1, L.z0, L.z1, UL, 3 * story - .6);
  }
  for (const g of gates) { const o = g.s === 'n', z0 = o ? north : south - 5, z1 = z0 + 5; g.z = o ? north : south; g.out = o ? -1 : 1; if (first) open(g.x - g.w / 2, g.x + g.w / 2, z0, z1 + .4, UL, 5); }
  for (const s of first ? ['s'] : ['n', 's']) { const i = first ? 2 : 0, t = winding(p, voids, { x0: x1(i) - LONG, z: s === 'n' ? north + 5 : south - 5, dir: s === 'n' ? 1 : -1, ys: [0, 1, 2].map(Y), story, deep: wide }); towers.push({ ...t, s, i }); }
  // ---- each room also has an opening to the one above it, as Rashi brings from Middos in both places
  const ups = openUp(q, voids, { row: true, story, mid: MID }), holes = towers.flatMap(t => [0, 1].map(l => ({ a: `${t.s}${l}${t.i}`, y: Y(l), long: true, s: t.hole.x0, len: TOWER.size, x0: t.hole.x0, x1: t.hole.x1, z0: t.hole.z0, z1: t.hole.z1, hole: [t.hole.z0, t.hole.z1], e: t.s === 'n' ? get(`n${l}${t.i}`).z1 : get(`s${l}${t.i}`).z0 })));
  const cut = carve(p, voids, [0, 1, 2].map(l => Y(l) + story - .3));
  floors(p, q, [...ups, ...holes], story, r => first ? 'cedar' : r.l ? 'cedar' : 'court'); stairs(p, ups, story); for (const t of towers) t.draw();
  for (const l of links) p.box('court', l.x0, l.x1, l.y, l.y + .03, l.z0, l.z1); for (const g of first ? gates : []) p.box('court', g.x - g.w / 2, g.x + g.w / 2, UL, UL + .03, south - 5, south);
  for (const L of lanes) p.box('court', L.x0, L.x1, UL, UL + .03, L.z0, L.z1);
  const say = first ? 'This is the door of the small rooms around the Bayis, on its right side, the south. Only kohanim go in here.' : 'This is a door to the small rooms around the Bayis. Only kohanim go in here.', src = first ? 'yatziadoor' : 'tzeladoor';
  const frame = (at, n, w, h, put) => { for (const [a, b, c, d] of [[-w / 2 - .5, -w / 2, 0, h + .5], [w / 2, w / 2 + .5, 0, h + .5], [-w / 2, w / 2, h, h + .5]]) put(at + a, at + b, UL + c, UL + d, Math.min(n[0], n[1]), Math.max(n[0], n[1])); };
  for (const g of gates) {
    if (first) { const z = g.z + g.out * -.7; leaf(p, g.x - g.w / 2, g.x + g.w / 2, z - .3, z + .3, UL, 5, 'cedar', { say, src }); frame(g.x, [g.z, g.z + g.out * .35], g.w, 5, (a, b, c, d, e, f) => p.box('marble', a, b, c, d, e, f)); continue; }
    // a wall of one amah with the door in it, in the open place, on the side of the easternmost room
    const x = east - 5, z = mid(g.s), b = side(g.s, 0, 9), h = DOOR.h, put = (c, d, e, f) => d - c > .01 && p.box('lime', x, x + .8, e, f, c, d, { solid: 1 }); g.door = { x: x + .4, z }; put(b.z0, z - tl / 2, UL, UL + 3 * story - .6); put(z + tl / 2, b.z1, UL, UL + 3 * story - .6); put(z - tl / 2, z + tl / 2, UL + h, UL + 3 * story - .6);
    leaf(p, x + .1, x + .7, z - tl / 2, z + tl / 2, UL, h, 'cedar', { say, src }); p.box('marble', x + .8, x + 1, UL + h, UL + h + .5, Math.max(b.z0, z - tl / 2 - .5), Math.min(b.z1, z + tl / 2 + .5));
  }
  // ---- names, light and sound
  const lock = { needs: 'taim', say: 'These rooms stand against the walls of the Bayis. Only kohanim go in here, when there is work for them.', saySrc: src }, zones = [], Z = (name, x0, x1, z0, z1, top, s) => zones.push({ id: 'tzela', name, x0, x1, z0, z1, top, src: s, ...lock });
  const ext = { n: [west, east, north, wall[0] + (first ? 2.2 : -6)], s: [west, east, wall[1] + (first ? -2.2 : 6), south], w: [west, back + (first ? 2.2 : -1), wall[0] - 6, wall[1] + 6] }, main = first ? ['yatzia', 'yatziawidth', 'yatziastair', 'yatziause'] : ['tzela', 'tzelawidth', 'tzelastair', 'tzelause'];
  for (const s of first ? [] : ['n', 's']) { const b = side(s, -5.4, 14); Z(`The open place in the ${SIDES[s]}`, east - 5, east, b.z0, b.z1, UL + 3 * story, ['tzeladoor', 'tzela']); }
  for (let l = 0; l < 3; l++) for (const s of ['n', 'w', 's']) Z(`The small rooms in the ${SIDES[s]}, ${STORIES[l]} story`, ...ext[s], Y(l) + story - .7, main);
  p.zones.unshift(...zones); const me = w?.me || { x: 0, y: UL, z: 0 }; (p.glow ||= []).unshift({ zone: 'tzela', get x() { return me.x + Math.cos(me.face || 0) * .5; }, get y() { return me.y + 4.3; }, get z() { return me.z - Math.sin(me.face || 0) * .5; }, color: '#ffc68a', power: 30, dark: .9 }); p.air ||= {}; p.air.tzela = {}; p.holy.push('tzela');
  // ---- the ways on foot
  const r = ways(q, ups, { row: true, story }), { edge, P, nodes } = r;
  for (const t of towers) for (const l of [0, 1]) edge(`${t.s}${l}${t.i}`, `${t.s}${l + 1}${t.i}`, t.pts(P, l));
  for (const g of gates) { const z = g.z, i = -g.out; if (first) edge('outside', 's02', [P(g.x, z + g.out * 1.6, UL), P(g.x, mid('s'), UL)]); else { const L = lanes.find(o => o.side === g.s); edge('outside-' + g.s, L.id, [P(g.x, z + g.out * 1.6, UL), P(g.x, mid(g.s), UL)]); edge(L.id, `${g.s}00`, [P(g.x, mid(g.s), UL), P(x1(0) - 1.2, mid(g.s), UL)]); } }
  p.taim = { ...q, ...r, ups, towers, gates, lanes, cut, count: rooms.length };
}
