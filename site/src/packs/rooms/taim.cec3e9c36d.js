import { carve } from './carve.js';
// The ta'im: 38 small rooms in three stories around the Heichal, fifteen in the north, fifteen in the south and eight in the west (Mishnah Middos 4:3-7; Rambam, Beis HaBechirah 4:3-12).
// Two ways to arrange them. By the Rambam the Mishnah counts six walls one inside another, and the five spaces between them are the five ta'im of each side. By Rashi (Yechezkel 41:6) five rooms stand in a row along the wall.
// The way up, the mesibah, is in the space beside the outer wall. It goes up along the north, the west and the south, as far as the door of the upper floor (Middos 4:5). NOTES.md lists the guesses.
const MID = 67.5, EAST = -98, WEST = -176, HIGH = 5.4, UP = .5, STEP = { run: .62, n: 12, w: 1.6, hole: 2.4 }, DOOR = { w: 2.4, h: 4.4 }, SMALL = { w: 3, h: 5.6 };
export const STORY = 6, LOFT = 45, LOFTDOOR = -128; // the height of a story, and of the upper floor above the floor of the Heichal
const SIDES = { n: 'north', s: 'south', w: 'west' }, STORIES = ['bottom', 'middle', 'top'];

// ---- what there is: the rooms, and the openings between them. `d` is counted from the outside, where the outer wall begins; the wall of the Heichal ends at 25
function plan(kind, UL) {
  const near = MID - 35, N = d => near + d, S = d => 2 * MID - N(d), zs = (side, a, b) => side === 'n' ? { z0: N(a), z1: N(b) } : { z0: S(b), z1: S(a) }, Y = l => UL + (l - 1) * STORY;
  const rooms = [], links = [], room = (side, l, i, q) => { const r = { id: `${side}${l}${i}`, side, l, i, y: Y(l), ...q }; rooms.push(r); return r; }, get = id => rooms.find(r => r.id === id);
  const link = (a, b, x0, x1, z0, z1, l, o) => links.push({ a, b, x0, x1, z0, z1, y: typeof l === 'number' ? Y(l) : l.y, h: DOOR.h, ...o }), w2 = DOOR.w / 2;
  // The mesibah: steps and landings, as [x or z where it ends, its height]. A landing is at every story, so that it opens into the rooms there.
  const lane = [5.1, 8], land = [[-99, -104.2], [-121, -126.2], [-143, -148.2]], top = UL + 2 * STORY;
  const wayX = l => (land[l][0] + land[l][1]) / 2;
  if (kind === 'rambam') {
    const rows = [[1, 4.6], null, [9, 13], [14, 19], [20, 24]], west = [[1, 5], [6, 11], [12, 16]];
    for (let l = 0; l < 3; l++) {
      for (const side of ['n', 's']) for (let i = 0; i < 5; i++) { if (rows[i]) room(side, l, i, { x0: WEST + 1, x1: EAST, ...zs(side, ...rows[i]) }); else if (side === 's') room(side, l, i, { x0: WEST + 1, x1: EAST, ...zs(side, ...lane), drain: 1 }); else room(side, l, i, { x0: land[l][1], x1: land[l][0], ...zs(side, ...lane), way: 1 }); }
      if (l < 2) west.forEach(([a, b], i) => room('w', l, i, { x0: WEST + a, x1: WEST + b, z0: MID - 9, z1: MID + 9 })); else { room('w', l, 0, { x0: WEST + 1, x1: WEST + 5, z0: MID - 9, z1: MID + 9 }); room('w', l, 1, { x0: WEST + 6, x1: WEST + 16, z0: MID - 9, z1: MID + 9 }); }
      const doors = { n: [wayX(l), wayX(l), [-151, -108.6, -113][l], [-110, -101, -164][l]], s: [[-150, -108, -140][l], [-113, -160, -112][l], [-158, -112, -160][l], [-108, -152, -116][l]] };
      for (const side of ['n', 's']) for (let i = 0; i < 4; i++) { const [a, b] = [[4.6, 5.1], [8, 9], [13, 14], [19, 20]][i]; link(`${side}${l}${i}`, `${side}${l}${i + 1}`, doors[side][i] - w2, doors[side][i] + w2, ...Object.values(zs(side, a, b)), l); }
      // In the west each room opens to the one beside it. The innermost opens to the north, and the outermost to the south.
      const last = l < 2 ? 2 : 1; for (let i = 0; i < last; i++) { const a = WEST + [5, 11][i], z = MID + 7.6; link(`w${l}${i}`, `w${l}${i + 1}`, a, a + 1, z - w2, z + w2, l); }
      link(`n${l}4`, `w${l}${last}`, WEST + 12.8, WEST + 15.2, N(24), MID - 9, l); link(`s${l}4`, `w${l}0`, WEST + 1.8, WEST + 4.2, MID + 9, S(24), l);
    }
  } else { // the lowest 5 wide, the middle 6 and the top 7, because the wall of the Heichal steps back (Middos 4:4)
    const long = 12, gap = (EAST - WEST - 5 - 5 * long) / 4, x1 = i => EAST - i * (long + gap), zw = [[-13.5, -5.5], [-4, 4], [5.5, 13.5]], zt = [[-13.5, 4], [5.5, 13.5]], wide = [5, 6, 7];
    for (let l = 0; l < 3; l++) {
      for (const side of ['n', 's']) { for (let i = 0; i < 5; i++) { room(side, l, i, { x0: x1(i) - long, x1: x1(i), ...zs(side, 13, 13 + wide[l]) }); if (i) link(`${side}${l}${i - 1}`, `${side}${l}${i}`, x1(i), x1(i) + gap, ...Object.values(zs(side, 15 - w2, 15 + w2)), l); } }
      (l < 2 ? zw : zt).forEach(([a, b], i, all) => { room('w', l, i, { x0: WEST + 5, x1: WEST + 5 + wide[l], z0: MID + a, z1: MID + b }); if (i) link(`w${l}${i - 1}`, `w${l}${i}`, WEST + 7.5 - w2, WEST + 7.5 + w2, MID + all[i - 1][1], MID + a, l); });
      link(`n${l}4`, `w${l}0`, WEST + 7.5 - w2, WEST + 7.5 + w2, N(13 + wide[l]), MID - 13.5, l); link(`s${l}4`, `w${l}${l < 2 ? 2 : 1}`, WEST + 7.5 - w2, WEST + 7.5 + w2, MID + 13.5, S(13 + wide[l]), l);
    }
    for (const l of [0, 1]) link(`n${l}${[0, 1][l]}`, 'mesibah', wayX(l) - w2, wayX(l) + w2, N(lane[1]), N(13), l); // the five openings of the Mishnah are in the corner of the middle story; the way to it there is below
  }
  return { kind, rooms, links, get, link, N, S, zs, Y, lane, land, top, wayX, w2 };
}

export function taim(p, prefs, w) {
  const { UL } = p.levels, kind = prefs.taim === 'rashi' ? 'rashi' : 'rambam', q = plan(kind, UL), { N, S, lane, land, top, w2 } = q, voids = [], walk = (x0, x1, z0, z1, y, deep = HIGH) => p.walk.push({ x0, x1, z0, z1, y, deep });
  const open = (x0, x1, z0, z1, y, h = HIGH, floor = true) => { voids.push({ x0, x1, y0: y, y1: y + h, z0, z1 }); if (floor) walk(x0, x1, z0, z1, y, h); };
  for (const r of q.rooms) if (!r.way) open(r.x0, r.x1, r.z0, r.z1, r.y, HIGH, false);
  // ---- the mesibah. Each flight is a row of steps, and the ceiling goes up with it
  const steps = [], flight = (axis, a, b, c, d, y, Y) => { const n = Math.round((Y - y) / UP), run = (b - a) / n; for (let i = 0; i < n; i++) { const s = a + run * i, e = s + run, lo = Math.min(s, e), hi = Math.max(s, e), f = y + (i + 1) * UP, roof = y + Math.min(n, (Math.floor(i / 4) + 1) * 4) * UP + 5.2, r = axis === 'x' ? { x0: lo, x1: hi, z0: c, z1: d } : { x0: c, x1: d, z0: lo, z1: hi }; voids.push({ ...r, y0: f - UP, y1: roof }); steps.push({ ...r, y: f }); } };
  const z0 = N(lane[0]), z1 = N(lane[1]), s0 = S(lane[1]), s1 = S(lane[0]), wx = [WEST + 1, WEST + 4], door = UL + LOFT, flat = (x0, x1, a, b, y) => open(x0, x1, a, b, y, 5.6);
  land.forEach(([a, b], l) => { flat(b, a, z0, z1, q.Y(l)); flight('x', b, land[l + 1]?.[0] ?? -165, z0, z1, q.Y(l), q.Y(l + 1)); });
  const turn = { n: [z0, z1 + 2], s: [s0 - 2, s1] }, rise = Math.round((turn.s[0] - turn.n[1]) / 1.4) * UP, half = top + rise; // the corner landings in the northwest and the southwest
  flat(WEST + 1, -165, z0, z1, top); flat(...wx, z1, turn.n[1], top); flight('z', turn.n[1], turn.s[0], ...wx, top, half); flat(...wx, turn.s[0], s0, half); flat(WEST + 1, WEST + 6, s0, s1, half); flight('x', WEST + 6, LOFTDOOR - 2, s0, s1, half, door); flat(LOFTDOOR - 2, LOFTDOOR + 2, s0, s1, door); open(LOFTDOOR - 2, LOFTDOOR + 2, MID + 10, s0, door, 8);
  // From the corner in the northwest one comes out on the roofs of the ta'im.
  const roof = [N(kind === 'rambam' ? 9 : 13), WEST + (kind === 'rambam' ? 6 : 6.5)], roofs = [[WEST + 6, EAST, roof[0], N(24)], [roof[1], WEST + 16, N(24), S(24)], [WEST + 6, EAST, S(24), S(kind === 'rambam' ? 9 : 13)]]; for (const r of roofs) open(...r, top, HIGH);
  q.link('mesibah', 'roofs', WEST + 7.4, WEST + 9.8, z1, roof[0], { y: top });
  for (const z of [(z0 + z1) / 2, turn.s[1] - 1.2]) voids.push({ x0: WEST, x1: WEST + 1, y0: (z < MID ? top : half) + 1.6, y1: (z < MID ? top : half) + 4.6, z0: z - .6, z1: z + .6 }); // a narrow window at each corner
  // ---- the small door beside the great gate, and the one into the Heichal
  const inner = kind === 'rambam' ? [-104.3, -101.5] : [-101.4, -98.7], fore = q.get(kind === 'rambam' ? 'n14' : 'n10'), fz = kind === 'rambam' ? N(22.5) : N(16), sz = 2 * MID - fz; q.link('ulam', fore.id, EAST, -92, fz - SMALL.w / 2, fz + SMALL.w / 2, 1, { h: SMALL.h, name: 'pishpash' }); q.link(fore.id, 'heichal', ...inner, fore.z1, N(25) + .5, 1, { h: SMALL.h, name: 'inner' });
  if (kind === 'rashi') q.link('n10', 'mesibah', -100.4 - w2, -100.4 + w2, z1, fore.z0, 1, { far: 1 });
  for (const l of q.links) open(l.x0, l.x1, l.z0, l.z1, l.y, l.h);
  if (kind === 'rashi') { q.links = q.links.filter(l => !l.far); }
  // ---- the opening to the room above, with a steep stair of cedar. It stands where there is no door beside it
  const ups = []; for (const r of q.rooms) {
    if (r.way || r.l === 2) continue; const over = q.rooms.find(o => o.side === r.side && o.l === r.l + 1 && !o.way && o.x0 < (r.x0 + r.x1) / 2 && o.x1 > (r.x0 + r.x1) / 2 && o.z0 < (r.z0 + r.z1) / 2 && o.z1 > (r.z0 + r.z1) / 2); if (!over) continue;
    const long = r.x1 - r.x0 > r.z1 - r.z0, run = kind === 'rashi' ? .42 : r.side === 'w' ? .5 : STEP.run, width = r.drain ? 1 : STEP.w, gap = r.drain ? 1.7 : STEP.hole, free = kind === 'rashi' ? 1.5 : 2, len = run * STEP.n, a = long ? r.x0 : r.z0, b = long ? r.x1 : r.z1, side = (r.i + (r.side === 's' ? 1 : 0) + (kind === 'rashi' ? r.l : 0)) % 2, [c, d] = long ? [r.z0, r.z1] : [r.x0, r.x1], [C, D] = long ? [Math.max(c, over.z0), Math.min(d, over.z1)] : [Math.max(c, over.x0), Math.min(d, over.x1)];
    const nearby = s => Math.min(...[...q.links.filter(l => [r.y, over.y].includes(l.y) && l.x1 > r.x0 - 1.2 && l.x0 < r.x1 + 1.2 && l.z1 > r.z0 - 1.2 && l.z0 < r.z1 + 1.2).map(l => { const [e, f] = long ? [l.x0, l.x1] : [l.z0, l.z1]; return Math.max(e - (s + len), s - f); }), 20, ...ups.filter(u => u.b === r.id && kind === 'rambam').map(u => { const [e, f] = long ? [u.x0, u.x1] : [u.z0, u.z1]; return Math.max(e - (s + len), s - f) + .01; })]);
    const fixed = r.side === 'w' ? kind === 'rambam' ? MID + [-7.2, 0][r.l] : (Math.max(a, long ? over.x0 : over.z0) + Math.min(b, long ? over.x1 : over.z1) - len) / 2 : null; let best = fixed == null ? null : { k: 99, s: fixed }; for (let s = a + free; s + len < b - free + .01; s += .25) { const k = nearby(s) - Math.abs(s + len / 2 - (a + b) / 2) * .002 + ((r.i * 7 + r.l * 11 + (r.side === 's' ? 5 : 0)) % 9 === Math.round(s - a) % 9 ? .4 : 0); if (!best || k > best.k) best = { k, s }; } if (!best) continue;
    const e = side ? D : C, hole = side ? [D - gap, D] : [C, C + gap], tread = side ? [D - width, D] : [C, C + width], s = best.s, down = r.side === 'w' || r.i % 2 === 1; // which way it goes up
    voids.push(long ? { x0: s, x1: s + len, z0: hole[0], z1: hole[1], y0: r.y + HIGH, y1: over.y } : { z0: s, z1: s + len, x0: hole[0], x1: hole[1], y0: r.y + HIGH, y1: over.y });
    ups.push({ run, a: r.id, b: over.id, long, down, s, len, tread, hole, y: r.y, x0: long ? s : hole[0], x1: long ? s + len : hole[1], z0: long ? hole[0] : s, z1: long ? hole[1] : s + len, e });
  }
  const cut = carve(p, voids, [0, 1, 2].map(l => q.Y(l) + STORY - .3).concat(top + HIGH + .3));
  // ---- what is drawn in them: floors, beams of cedar under each floor (Melachim I 6:10), steps, stairs and doors
  const B = (...a) => p.box(...a), skin = (x0, x1, z0, z1, y, mat) => /* a floor, with the openings for the stairs left out */ { let parts = [[x0, x1, z0, z1]]; for (const u of ups) if (Math.abs(u.y + STORY - y) < .1) parts = parts.flatMap(([a, b, c, d]) => u.x0 >= b || u.x1 <= a || u.z0 >= d || u.z1 <= c ? [[a, b, c, d]] : [[a, Math.max(a, u.x0), c, d], [Math.min(b, u.x1), b, c, d], [Math.max(a, u.x0), Math.min(b, u.x1), c, Math.max(c, u.z0)], [Math.max(a, u.x0), Math.min(b, u.x1), Math.min(d, u.z1), d]].filter(([e, f, g, h]) => f - e > .01 && h - g > .01)); for (const [a, b, c, d] of parts) { B(mat, a, b, y, y + .03, c, d); walk(a, b, c, d, y); } };
  for (const r of q.rooms) {
    if (r.way) continue; skin(r.x0, r.x1, r.z0, r.z1, r.y, r.l ? 'cedar' : 'court'); const long = r.x1 - r.x0 > r.z1 - r.z0, [a, b] = long ? [r.x0, r.x1] : [r.z0, r.z1], n = Math.max(2, Math.round((b - a) / 5.2)), y = r.y + HIGH, u = ups.filter(o => o.a === r.id);
    for (let i = 0; i <= n; i++) { const s = a + .3 + (b - a - .6) * i / n, hit = u.find(o => s > o.s - .3 && s < o.s + o.len + .3), [c, d] = long ? [r.z0, r.z1] : [r.x0, r.x1], [e, f] = !hit ? [c, d] : hit.e === d ? [c, hit.hole[0]] : [hit.hole[1], d]; long ? B('cedar', s - .25, s + .25, y - .34, y, e, f) : B('cedar', e, f, y - .34, y, s - .25, s + .25); }
    if (r.drain) B('dark', r.x0, r.x1, r.y + .03, r.y + .05, (r.z0 + r.z1) / 2 - .3, (r.z0 + r.z1) / 2 + .3); // where the water of the roofs goes down
  }
  for (const r of roofs) B('lime', r[0], r[1], top, top + .03, r[2], r[3]);
  for (const s of steps) { B('marble', s.x0, s.x1, s.y - UP, s.y, s.z0, s.z1); walk(s.x0, s.x1, s.z0, s.z1, s.y, 4.6); p.solid.push({ ...s, y0: s.y - UP, y1: s.y, walk: 1 }); }
  for (const u of ups) for (let i = 0; i < STEP.n; i++) { const k = u.down ? STEP.n - 1 - i : i, a = u.s + k * u.run, b = a + u.run, h = u.y + (i + 1) * UP, r = u.long ? { x0: a, x1: b, z0: u.tread[0], z1: u.tread[1] } : { z0: a, z1: b, x0: u.tread[0], x1: u.tread[1] }; B('cedar', r.x0, r.x1, h - .16, h, r.z0, r.z1); B('cedar', ...(u.long ? [a + (u.down ? u.run - .1 : 0), a + (u.down ? u.run : .1), u.y, h - .16, r.z0, r.z1] : [r.x0, r.x1, u.y, h - .16, a + (u.down ? u.run - .1 : 0), a + (u.down ? u.run : .1)])); walk(r.x0, r.x1, r.z0, r.z1, h, 4.4); if (i) p.solid.push({ ...r, y0: u.y, y1: h - .75, walk: 1 }); /* lower than the step, or he stops at the next one when the pictures come slowly */ }
  // The two small doors. Nobody goes through the one in the south.
  const leaf = (x0, x1, a, b, y, h, mat, o = {}) => { const x = (x0 + x1) / 2, z = (a + b) / 2, axis = x1 - x0 < b - a ? 'z' : 'x', bar = axis === 'z' ? { x0: x - .3, x1: x + .3, z0: a, z1: b, y0: y, y1: y + h } : { x0: a && x0, x1, z0: z - .3, z1: z + .3, y0: y, y1: y + h }; p.solid.push(bar); p.doors.push({ axis, x, z, y, w: axis === 'z' ? b - a : x1 - x0, h, mat, bar, ...o }); };
  leaf(-93, -92.4, fz - SMALL.w / 2, fz + SMALL.w / 2, UL, SMALL.h, 'gold', { say: 'This is the small door in the north, beside the great gate. Each morning a kohen goes in here with the key.', src: 'taimdoor' }); leaf(...inner, N(25) - .5, N(25) + .1, UL, SMALL.h, 'gold', { say: 'This small door leads into the Heichal.', src: 'taimdoor' });
  B('gold', -92, -91.7, UL, UL + SMALL.h, sz - SMALL.w / 2, sz + SMALL.w / 2); B('dark', -91.72, -91.66, UL, UL + SMALL.h, sz - .04, sz + .04); for (const z of [fz, sz]) for (const [a, b, c, d] of [[z - SMALL.w / 2 - .5, z - SMALL.w / 2, 0, SMALL.h + .5], [z + SMALL.w / 2, z + SMALL.w / 2 + .5, 0, SMALL.h + .5], [z - SMALL.w / 2, z + SMALL.w / 2, SMALL.h, SMALL.h + .5]]) B('marble', -92, -91.5, UL + c, UL + d, a, b);
  // The door of the upper floor, which opens to the south, and beside it the two poles of cedar by which they went up to its roof.
  const lz = MID + 10; B('cedar', LOFTDOOR - 1.7, LOFTDOOR + 1.7, door, door + 6.4, lz, lz + .4, { solid: 1 }); for (const x of [LOFTDOOR - 1.1, LOFTDOOR + 1.1]) B('gold', x - .08, x + .08, door + .3, door + 6.1, lz + .4, lz + .48); for (const x of [LOFTDOOR - 2, LOFTDOOR + 1.7]) B('marble', x, x + .3, door, door + 6.9, lz, lz + .55); B('marble', LOFTDOOR - 2, LOFTDOOR + 2, door + 6.4, door + 6.9, lz, lz + .55);
  for (const s of [0, .9]) { const x = LOFTDOOR + 1.75, z = lz + 3.4 + s; B('cedar', x - .12, x + .12, door, door + 8, z - .12, z + .12); } for (let y = 1; y < 8; y += 1) B('cedar', LOFTDOOR + 1.68, LOFTDOOR + 1.82, door + y, door + y + .12, lz + 3.4, lz + 4.3); p.solid.push({ x0: LOFTDOOR + 1.5, x1: LOFTDOOR + 2, z0: lz + 3.2, z1: lz + 4.5, y0: door, y1: door + 8 });
  // ---- names, light and sound
  const say = { needs: 'taim', say: 'These rooms open into the Heichal. Only kohanim go in here, when there is work for them.', saySrc: 'between' }, ext = { n: [WEST, EAST + 6, N(0), N(25)], s: [WEST, EAST, S(25), S(0)], w: [WEST, WEST + 16.8, N(25), S(25)] }, Z = (id, name, [x0, x1, a, b], ceiling, src) => ({ id, name, x0, x1, z0: a, z1: b, top: ceiling, src, ...say }), zones = [];
  const lanes = (r, y, name = 'The mesibah, the way up around the rooms') => Z('taim-way', name, r, y, ['taimway', 'taim']);
  zones.push(lanes([land[2][1] + .1, EAST, z0 - .2, z1 + .2], top - .2), lanes([WEST, land[2][1] + .1, z0 - .2, z1 + .2], top + 7)); // the lane in the north
  for (let l = 0; l < 3; l++) for (const side of ['n', 'w', 's']) zones.push(Z('taim', `The small rooms in the ${SIDES[side]}, ${STORIES[l]} story`, ext[side], q.Y(l) + STORY - .7, ['taim', kind === 'rambam' ? 'taimrambam' : 'taimrashi', ...(l === 1 && side === 'n' ? ['taimdoor'] : []), 'taimuse']));
  zones.push(lanes([WEST, WEST + 5.5, z1, s1 + .2], door + 9), lanes([WEST, EAST, s0 - .2, s1 + .2], door + 9), lanes([LOFTDOOR - 2.2, LOFTDOOR + 2.2, lz, s0], door + 9, 'The door of the upper floor'));
  for (const r of Object.values(ext)) zones.push(Z('taim-roof', 'The roofs of the small rooms', r, top + 6.5, ['taimway', 'taim']));
  p.zones.unshift(...zones);
  const me = w?.me || { x: -110, y: UL, z: fz }; for (const zone of ['taim', 'taim-way', 'taim-roof']) { p.glow.unshift({ zone, get x() { return me.x + Math.cos(me.face || 0) * .5; }, get y() { return me.y + 4.3; }, get z() { return me.z - Math.sin(me.face || 0) * .5; }, color: '#ffc68a', power: 30, dark: .9 }); p.air[zone] = {}; p.holy.push(zone); }
  // ---- the way on foot from one place to another, as turning points for the arrows. In a room he keeps to the side where no stair stands
  const free = r => { const long = r.x1 - r.x0 > r.z1 - r.z0, [c, d] = long ? [r.z0, r.z1] : [r.x0, r.x1], busy = ups.filter(u => u.a === r.id || u.b === r.id).map(u => u.b === r.id ? [u.hole[0] - .1, u.hole[1] + .1] : [u.tread[0] - .85, u.tread[1] + .85]).sort((a, b) => a[0] - b[0]); let at = c + .85, best = [at, at]; for (const [a, b] of [...busy, [d - .85, d - .85]]) { if (a - at > best[1] - best[0]) best = [at, a]; at = Math.max(at, b); } return { long, mid: (best[0] + best[1]) / 2 }; };
  const nodes = new Map(q.rooms.map(r => [r.id, { edges: [], ...free(r), y: r.y, r }])), edge = (a, b, pts) => { for (const [x, y, l] of [[a, b, pts], [b, a, [...pts].reverse()]]) { if (!nodes.has(x)) nodes.set(x, { edges: [] }); nodes.get(x).edges.push({ to: y, pts: l }); } }, P = (x, z, y, near = .7) => ({ x, z, y, near, door: true });
  for (const l of q.links) { const x = (l.x0 + l.x1) / 2, z = (l.z0 + l.z1) / 2, across = l.x1 - l.x0 < l.z1 - l.z0 && l.a !== 'mesibah' || l.a === 'ulam', dz = [0, 1].map(k => k ? l.z1 + 1 : l.z0 - 1), o1 = kind === 'rashi' && l.a !== 'ulam' ? .86 : 1, dx = [l.x0 - o1, l.x1 + o1]; const two = (kind === 'rashi' && l.a[0] === 'n' && l.b[0] === 'n' || l.a[0] === 's' && l.b[0] === 's' && kind === 'rashi' || l.a === 'ulam' || (kind === 'rambam' && l.a[0] === 'w' && l.b[0] === 'w')) ? dx.map(v => P(v, z, l.y)) : dz.map(v => P(x, v, l.y)); const at = nodes.get(l.a)?.r, near = at ? Math.hypot(two[0].x - Math.max(at.x0, Math.min(at.x1, two[0].x)), two[0].z - Math.max(at.z0, Math.min(at.z1, two[0].z))) : l.a === 'ulam' ? 1 : two[0].z > two[1].z ? 1 : 0; l.pts = near > .5 ? two.reverse() : two; const name = id => id === 'mesibah' ? 'way' + [0, 1, 2, 3].find(k => Math.abs(l.y - (k < 3 ? q.Y(k) : top)) < .1) : id; l.nodes = [name(l.a), name(l.b)]; if (l.a === 'mesibah' && Math.abs(l.y - top) < .1) l.nodes[0] = 'corner'; edge(...l.nodes, l.pts); }
  for (const u of ups) { const c = u.e === u.tread[0] ? u.e + .8 : u.e - .8, o = kind === 'rashi' ? .65 : .9, [lo, hi] = u.down ? [u.s + u.len + o, u.s - o] : [u.s - o, u.s + u.len + o], at = (v, y) => u.long ? P(v, c, y, .5) : P(c, v, y, .5); u.pts = [at(lo, u.y), at(hi, u.y + STORY)]; edge(u.a, u.b, u.pts); }
  const lz0 = (z0 + z1) / 2, lz1 = (s0 + s1) / 2, lx = (wx[0] + wx[1]) / 2, ways = l => kind === 'rambam' ? `n${l}1` : `way${l}`; for (const l of [0, 1]) edge(ways(l), ways(l + 1), [P(land[l][1] + 1, lz0, q.Y(l)), P(land[l + 1][0] - 1, lz0, q.Y(l + 1))]);
  edge(ways(2), 'corner', [P(land[2][1] + 1, lz0, q.Y(2)), P(-166.5, lz0, top)]); edge('corner', 'south', [P(lx, lz0, top), P(lx, lz1, half)]); edge('south', 'loft', [P(lx, lz1, half), P(LOFTDOOR, lz1, door), P(LOFTDOOR, lz + 4.4, door)]);
  const far = (a, b) => a && b ? Math.hypot(a.x - b.x, a.z - b.z) + Math.abs(a.y - b.y) * .5 : 0, way = (from, to, start) => { // the shortest way
    const best = new Map([[from, { d: 0, at: start }]]), open = new Set([from]); while (open.size) { const a = [...open].reduce((m, k) => best.get(k).d < best.get(m).d ? k : m); open.delete(a); if (a === to) break; const q = best.get(a); for (const e of nodes.get(a)?.edges || []) { let d = q.d + far(q.at, e.pts[0]); for (let i = 1; i < e.pts.length; i++) d += far(e.pts[i - 1], e.pts[i]); if (!best.has(e.to) || d < best.get(e.to).d - 1e-6) { best.set(e.to, { d, a, e, at: e.pts.at(-1) }); open.add(e.to); } } }
    if (!best.has(to)) return null; const hops = []; for (let k = to; best.get(k).a; k = best.get(k).a) hops.unshift(best.get(k)); return hops; };
  // `from` and `to` are names of rooms; the last turning point is where he comes into the room, and then the side of the room that is free.
  const inside = (id, a, b) => { const n = nodes.get(id); if (!n?.r || n.r.way || !a || !b) return []; const y = n.y; return n.long ? [P(a.x, n.mid, y, .5), P(b.x, n.mid, y, .5)] : [P(n.mid, a.z, y, .5), P(n.mid, b.z, y, .5)]; };
  const walkTo = (from, to, start, end) => { const hops = way(from, to, start); if (!hops) return null; const out = []; let at = start, id = from; for (const h of hops) { out.push(...inside(id, at, h.e.pts[0]), ...h.e.pts); at = h.e.pts.at(-1); id = h.e.to; } out.push(...inside(id, at, end)); return out; };
  const spot = (id, k = .5) => { const n = nodes.get(id), r = n.r; return n.long ? { x: r.x0 + (r.x1 - r.x0) * k, z: n.mid, y: r.y } : { x: n.mid, z: r.z0 + (r.z1 - r.z0) * k, y: r.y }; };
  p.taim = { ...q, nodes, walkTo, spot, ups, fore, fz, sz, cut, half, door, roofs, turn, wx, count: q.rooms.length };
}
