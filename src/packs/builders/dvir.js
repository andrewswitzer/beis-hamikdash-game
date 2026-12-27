// Bayis Rishon while it is being built. The player is one of the workers in the innermost room, before the Bayis is sanctified, so he may go in and look at all of it.
// They build first and sanctify afterward (Meilah 14a). What is a guess, and where the reason has its limits, stands in NOTES.md.
import { act, go, on, ease, step, lift, T, V, std, metal, mesh } from '../days/kit.js';
import { from, man, talk as say, two, chat } from '../days/more.js';
import { M1, DH2, B, MEIL } from './refs.js';

const MID = 67.5, talk = (...a) => say(act, ...a), X = {};
export const sheet = () => { const g = new T.Group(), m = metal('#f0b142', .36); g.add(mesh(new T.BoxGeometry(.05, 1.5, 1.15), m)); for (const y of [-.66, .66]) for (const z of [-.48, .48]) g.add(mesh(new T.SphereGeometry(.045, 8, 6), metal('#ffd36a', .2), .04, y, z)); return g; };
const scraps = () => { const g = new T.Group(), a = std('#b98a56', { roughness: 1 }), b = std('#d9b27c', { roughness: 1 }); for (let i = 0; i < 26; i++) { const q = mesh(new T.BoxGeometry(.16 + (i % 4) * .07, .03, .1), i % 2 ? a : b, Math.cos(i * 2.4) * .1 * Math.sqrt(i), .04 + (26 - i) * .008, Math.sin(i * 2.4) * .1 * Math.sqrt(i)); q.rotation.set((i % 3 - 1) * .3, i, (i % 5 - 2) * .14); g.add(q); } return g; };

// ---- the building site: what is finished later is taken off, and what the workers use is put there
function site(p) {
  const { UL, EK } = p.levels, d = p.rishon.dvir, x0 = d.aron.x - 4.5, x1 = d.aron.x + d.aron.poles + .2, n = d.n, s = d.s, vessel = q => q.y0 === UL && q.y1 <= UL + 4 && q.x1 - q.x0 <= 2 && q.x0 > -134 && q.x1 < -113, aron = q => q.y1 === UL + 4 && q.x0 < d.aron.x && q.x1 > d.aron.x && q.x1 - q.x0 < 2;
  p.solid = p.solid.filter(q => !vessel(q) && !aron(q) && !q.fire); p.extras = p.extras.filter(q => !['shulchan', 'menorah', 'goldaltar', 'drape', 'fire'].includes(q.k)); p.lamps = []; p.fires = []; delete p.spots.altarFire; p.rishon.tables = []; d.unfinished = true;
  // Everybody who works may go in: nothing is sanctified yet. The flag comes with the first step.
  for (const z of p.zones) if (z.needs) { z.needs = 'builders'; z.src = z.id === 'kodesh' ? ['builders-room', 'rishon-dvir', 'rishon-keruvim', 'rishon-length'] : ['builders-room', ...z.src]; } p.holy = [];
  p.glow = [{ zone: 'kodesh', x: x0 + 11, y: UL + 11, z: MID, color: '#ffdcae', power: 190, dark: .95 }, { zone: 'heichal', x: -120, y: UL + 13, z: MID, color: '#ffd9a4', power: 150, dark: .8 }];
  // One place of the north wall still shows its cedar.
  const px = x0 + 13.4; p.box('cedar', px - 1.3, px + 1.3, UL + 1.5, UL + 4.7, n + .15, n + .2);
  // Scaffolds, planks and stones. How they looked is a guess.
  const pole = (x, z, h) => { p.box('cedar', x - .14, x + .14, UL, UL + h, z - .14, z + .14); p.guard({ x0: x - .3, x1: x + .3, z0: z - .3, z1: z + .3, y0: UL, y1: UL + h }); };
  for (const x of [x0 + 6.6, x0 + 11.4]) for (const z of [s - 3.6, s - 1]) pole(x, z, 12.4); for (const y of [6, 11.6]) { p.box('cedar', x0 + 6, x0 + 12, UL + y, UL + y + .18, s - 3.9, s - .7); for (const z of [s - 3.6, s - 1]) p.box('cedar', x0 + 6.2, x0 + 11.8, UL + y - .3, UL + y, z - .1, z + .1); }
  const heap = (x, z, y, m, list) => { for (const [a, b, h, c, e] of list) p.box(m, x + a, x + a + b, y + h, y + h + .42, z + c, z + c + e, { solid: 1 }); };
  heap(-70, 82, EK, 'cedar', [[0, 8, 0, 0, .9], [.3, 8, 0, 1.1, .9], [-.2, 8, 0, 2.2, .9], [.2, 7.6, .45, .5, .9], [0, 7.8, .45, 1.7, .9], [.3, 7.4, .9, 1.1, .9]]);
  for (const [x, z, y] of [[-66, 48, 0], [-62.6, 48, 0], [-64.4, 48.1, 1.7]]) p.box('stone', x, x + 3.1, EK + y, EK + y + 1.65, z, z + 2.3, { solid: 1 });
  const S = p.spots; Object.assign(S, { 'builders-start': { x: -58.6, z: MID + 14, yaw: Math.PI / 2 }, 'builders-chief': { x: -64.4, z: 76.4, r: 2.2, y: EK }, 'builders-chiefAt': { x: -67, z: 76.4, y: EK }, 'builders-pile': { x: -65.4, z: 71, r: 2, y: EK }, 'builders-hall': { x: -103, z: MID, r: 4, y: UL }, 'builders-door': { x: x1 - 3.2, z: MID, r: 2, y: UL }, 'builders-patch': { x: px, z: n + 2.3, r: 1.6, y: UL }, 'builders-west': { x: x0 + 1.8, z: MID, r: 1.7, y: UL }, 'builders-wings': { x: x0 + 12.6, z: MID, r: 1.8, y: UL }, 'builders-scraps': { x: x1 - 4.4, z: s - 3.4, r: 1.8, y: UL } });
  Object.assign(p.aims, { 'builders-chiefAt': { x: -67, y: EK, z: 76.4 }, 'builders-pile': { x: -67.4, y: EK + 1.25, z: 71 }, 'builders-patch': { x: px, y: UL + 3.1, z: n + .22 }, 'builders-wings': { x: d.aron.x, y: UL + 8.2, z: MID }, 'builders-scraps': { x: x1 - 4.4, y: UL + .1, z: s - 1.6 } });
  p.box('cedar', -68.6, -66.2, EK + .95, EK + 1.1, 69.6, 72.4, { solid: 1 }); for (const x of [-68.4, -66.6]) for (const z of [69.8, 72]) p.box('cedar', x, x + .2, EK, EK + .95, z, z + .2);
  p.people = p.people.filter(q => q[0] > 8); p.walkers = p.walkers.filter(l => l.every(q => q[0] > 8 || q[1] > 140 || q[1] < -30));
}
function stage(w, c) {
  const { UL, EK } = w.plan.levels, P = w.plan.spots, A = w.plan.aims; if (w.body.userData.kind !== 'man') w.wear('man'); // nobody works in bigdei kehunah, which are for the avodah
  for (let i = 0; i < 5; i++) { const q = sheet(); q.rotation.z = Math.PI / 2; c.thing(q, -67.4 + (i % 2) * .05, EK + 1.13 + i * .06, 71 + (i % 3 - 1) * .04, 0); q.rotation.set(0, i * .03, Math.PI / 2); }
  const a = A['builders-patch'], done = sheet(); done.scale.set(1.7, 2.24, 2.3); done.rotation.y = -Math.PI / 2; done.position.set(a.x, a.y, a.z + .03); c.group.add(done); done.visible = false; X.done = done;
  const heap = c.thing(scraps(), A['builders-scraps'].x, UL + .05, A['builders-scraps'].z); X.heap = heap;
  // Other workers: one rubs the gold of the south wall, one looks up at the wings, and two carry a beam through the court.
  const rub = c.add('man', 61, P['builders-scraps'].x - 9.6, MID + 4.4, -Math.PI / 2, UL), wall = c.add('man', 74, P['builders-patch'].x + 3.6, w.plan.rishon.dvir.n + 1.5, Math.PI / 2, UL), eye = c.add('man', 83, P['builders-hall'].x - 9, MID + 6, Math.PI, UL); void rub;
  wall.each = (f, t) => { const u = w.calm ? 0 : t; f.reach('R', f.at(1.05, 2.6 + .3 * Math.sin(u * 3), .3 + .35 * Math.cos(u * 3)), 1); }; chat(c, eye, 9);
  const pair = [0, 1].map(i => c.add('man', 90 + i, -56 - i * 5, 98, Math.PI, EK)), beam = mesh(new T.CylinderGeometry(.2, .22, 8, 10).rotateZ(Math.PI / 2), std('#8a6040', { roughness: .95 })); c.group.add(beam); let far = true;
  const round = () => { far = !far; pair.forEach((f, i) => f.go([[(far ? -56 : -72) - (far ? i : -i) * 5, 98 + (far ? 0 : 1)]], 3.2)); c.after(9, round); }; if (!c.jump) round(); else setTimeout(() => c.after(.2, round), 0);
  return { run: { took() { w.carry = 'builders-sheet'; }, put() { w.carry = ''; done.visible = true; }, swept() { heap.visible = false; w.carry = 'sack'; }, out() { w.carry = ''; } },
    tick() { const [p, q] = pair.map(f => f.at(0, 3.02, .5)); beam.position.copy(p).add(q).multiplyScalar(.5); beam.rotation.set(0, Math.atan2(-(p.z - q.z), p.x - q.x), 0); pair.forEach(f => f.reach('R', f.at(.45, 2.95, .55), 1)); } };
}
export const make = () => ({
  id: 'builders-dvir', title: 'Finish the innermost room', finished: 'The innermost room is ready', again: 'Work there again', start: 'builders-start', hour: 3, sheep: 'away', place: site, stage, crowd: ({ x }) => x > 8, introSrc: [M1(6, 1), M1(6, 38), MEIL],
  intro: 'Shlomo is building the Bayis, and it is nearly finished. Nothing in it has been sanctified yet, and you are one of the workers. So today you may go into a room that later only the Kohen Gadol will enter, on one day of the year. Follow the arrows, do your work well, and look at everything.',
  helpers: [man('chief', 'builders-chiefAt', 'The man in charge of the work', 0, { look: 52 })],
  steps: [
    talk('chief', 'builders-chief', 'The man in charge is looking for one more worker', 'chief', { grant: 'builders', points: 15, src: [MEIL, B(6, 14), B(1, 12), B(7, 22)], ask: '“One piece of wall is still bare cedar, in the innermost room, the Kodesh Hakodashim. Will you do it?” What do you say?', choices: [
      { text: '“May I go in there? It isn’t sanctified yet, is it?”', id: null }, { text: '“I’ll be in and out before anybody sees me.”', mark: ['before anybody sees me'], miss: 'No need to hide. You are allowed to be there: it is a building site, and nothing in it has been sanctified yet. Walk in like a man who has work to do.' }],
      done: '“A good question. No, not yet. First we build, and afterward it is sanctified. Then only the Kohen Gadol will go in, on Yom Kippur. So do your work, and look well while you can.”' }),
    act('take', 'builders-pile', 'Take a sheet of gold', 'Take it', 'builders-take', 'builders-pile', { hold: 0, perform: 2.2, points: 15, effect: 'builders-took', src: [M1(6, 7), M1(6, 20), DH2(3, 9)], ask: 'What do you take with it?', choices: [
      { text: 'Nails of gold, and nothing else', id: null }, { text: 'An iron hammer', mark: ['iron hammer'], miss: 'No hammer, no axe and no tool of iron was heard in the Bayis while it was built. The stones came finished.' }], done: 'Listen how quiet it is here. The stones came finished, and no tool of iron is heard in the Bayis.' }),
    go('hall', 'builders-hall', 'Carry it into the Heichal', { points: 5, src: [M1(6, 17), M1(6, 22), M1(7, 51)], done: 'Forty amos long, all gold, and still empty. The menorah, the table and the golden Mizbeach come in when all the work is done.' }),
    go('door', 'builders-door', 'Go through the doorway, into the innermost room', { points: 10, src: [M1(6, 16), M1(6, 20), M1(6, 31)], done: 'This is the Dvir, the Kodesh Hakodashim. Twenty amos long, twenty wide and twenty high, and all of it covered with gold.' }),
    act('patch', 'builders-patch', 'Cover the last bare cedar with gold', 'Put it on the wall', 'builders-patch', 'builders-patch', { hold: 0, perform: 6, points: 25, effect: 'builders-put', src: [M1(6, 20), M1(6, 22), DH2(3, 8)], done: 'Now no cedar is seen on this wall. “All the Bayis he covered with gold, until all the Bayis was finished.”' }),
    act('wings', 'builders-wings', 'Look up at the keruvim that Shlomo made', 'Look up', 'builders-wings', 'builders-wings', { hold: 0, perform: 9, points: 10, src: [M1(6, 23), M1(6, 27), M1(6, 28)], done: 'Of olive wood, ten amos high. Four wings of five amos reach from one wall to the other. One is covered with gold already, and the other still shows its wood. The game draws them as plain forms with wings, on purpose.' }),
    go('west', 'builders-west', 'Walk under the wings to the western wall', { points: 10, src: [B(4, 1), M1(8, 6), M1(6, 19)], done: 'You have walked the whole length of the room. Behind you is the place that is kept for the Aron. It isn’t here yet: the kohanim will bring it in, under the wings.' }),
    act('sweep', 'builders-scraps', 'Look around as long as you like. Then gather the scraps of cedar', 'Gather them', 'builders-sweep', 'builders-scraps', { hold: 0, perform: 3.4, points: 15, effect: 'builders-swept', src: [M1(6, 38)], done: 'The floor is clean. You were the last one with work in here.' }),
    go('leave', 'heichalOut', 'Carry the scraps out', { points: 5, effect: 'builders-out', src: [M1(6, 38)], done: 'You are out of the Bayis. Take one more look back.' }),
    talk('end', 'builders-chief', 'Tell the man in charge that it is finished', 'chief', { points: 20, src: [M1(8, 6), M1(8, 10), B(6, 14), B(7, 22)], ask: '“You have seen it. Will you come back next month, to show your children?”', choices: [
      { text: '“No. Once it is sanctified, nobody goes in there to look.”', id: null }, { text: '“Of course. I know the way now.”', mark: ['I know the way now'], miss: 'You could go in because it was a building site. When it has been sanctified, the same doorway is closed to you, and to everybody but the Kohen Gadol on Yom Kippur.' }],
      done: '“So tell them what you saw.” Soon the kohanim will bring the Aron to its place, and the cloud will fill the Bayis. Your sheet of gold will be there, and only the Kohen Gadol will see it.' }),
  ] });

const pick = lift('builders-sheet'), at = (a, c, k) => a.B(.95, 2.25, 0).lerp(V(c.aim.x, c.aim.y, c.aim.z + .1), ease((k - .12) / .3));
export const shows = {
  'builders-take': pick.show, 'builders-wings': {},
  'builders-patch': { run(a, c) { if (c.k < .42) a.hold('builders-sheet', at(a, c, c.k), { size: 1.3 }); a.at(.42, 'x', () => { if (X.done) X.done.visible = true; a.sound.fx('setdown', { vol: .4 }); }); for (let i = 0; i < 4; i++) a.at(.52 + i * .11, 'n' + i, () => a.sound.fx('cloth', { vol: .35 })); } },
  'builders-sweep': { run(a) { a.at(.1, 'a', () => a.sound.fx('rustle', { vol: .5 })); a.at(.5, 'b', () => a.sound.fx('rustle', { vol: .5 })); a.at(.8, 'x', () => { if (X.heap) X.heap.visible = false; }); } },
};
export const scenes = {
  'builders-take': pick.scene,
  'builders-patch': { len: 6, pose: () => null, root: step(1.35, .3), shots: [[0, [-2.6, 3.6, 3.6], [1.4, 2.4, 0], { to: [-1.8, 3.4, 3], free: 1 }], [.5, [-1.2, 3.4, -2.6], [1.6, 2.6, 0], { to: [-.8, 3.2, -2.2], free: 1 }]], hands: (a, c, k) => { if (k < .45) return { ...two(a, at(a, c, k), .5), k: on(k, .02, .5, .08) }; const i = Math.min(3, Math.floor((k - .48) / .115)), q = V(c.aim.x + (i % 2 ? .62 : -.62), c.aim.y + (i < 2 ? .75 : -.6), c.aim.z + .12); return { R: q, L: V(c.aim.x - .3, c.aim.y, c.aim.z + .12), k: on(k, .4, .96, .05) }; }, limbs(b, k, t, q) { b.spine.rotation.z -= .1 * on(k, .4, .95, .08) * q; } },
  'builders-wings': { len: 9, pose: () => null, shots: [[0, [-3.4, 3.4, 1.6], [5, 6.6, 0], { to: [-2.6, 3.2, .8], free: 1 }], [.5, [-1.5, 6, -4.6], [7.4, 7.8, 1.4], { to: [-1.5, 6.4, 4.6], free: 1 }]], limbs(b, k, t, q) { b.head.rotation.z += .4 * on(k, .04, .96, .1) * q; b.head.rotation.y += .4 * Math.sin(k * 7) * on(k, .15, .9, .1) * q; } },
  'builders-sweep': { len: 3.4, pose: k => k > .08 && k < .86 ? 'wash' : null, root: step(1.15, .2), shots: [[0, [-1.4, 2.8, 3.4], [1, .8, 0], { to: [-1, 2.4, 2.8], free: 1 }]], hands: (a, c, k) => { const s = Math.sin(a.t * 5) * .3 * (1 - k); return { R: V(c.aim.x + .35 + s, c.aim.y + .14, c.aim.z), L: V(c.aim.x - .35 - s, c.aim.y + .14, c.aim.z), k: on(k, .06, .9, .08) }; } },
};
