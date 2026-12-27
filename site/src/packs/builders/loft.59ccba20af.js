// Bayis Sheini: a repair in the Kodesh Hakodashim. The workers are let down from the upper floor in boxes, so that their eyes don't feast on the room (Middos 4:5; Pesachim 26a).
// So the player sees the wall that he mends and nothing else, and that is on purpose. The room below is never shown here.
import { act, go, on, ease, lift, T, V, std, mesh } from '../days/kit.js';
import { man, avnet, talk as say } from '../days/more.js';
import { looks, pads as makePads, clamp } from '../../games/kit.js';
import { B, MID, ERUV, PES } from './refs.js';

const Z = 67.5, RISE = 45, WEST = -159.2, EAST = -98, LINE = -138.5, N = Z - 10, S = Z + 10, BX = -149, BZ = N + 1.75, LOW = 7, talk = (...a) => say(act, ...a), D = { down: 0 };
// A box of boards, open on the side of the wall (north). Its floor is at the origin.
export const tevah = () => {
  const g = new T.Group(), m = std('#8a6238', { roughness: .92 }), dark = std('#5d4025', { roughness: 1 }), put = (w, h, d, x, y, z, k = m) => { const q = mesh(new T.BoxGeometry(w, h, d), k, x, y, z); q.receiveShadow = true; g.add(q); };
  put(2.5, .12, 2.3, 0, .06, 0); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) put(.08, 3.9, .54, s * 1.22, 2, -.84 + i * .56, i % 2 ? m : dark); for (let i = 0; i < 4; i++) put(.6, 3.9, .08, -.92 + i * .615, 2, 1.12, i % 2 ? dark : m);
  for (const s of [-1, 1]) for (const y of [.5, 3.5]) put(.14, .16, 2.3, s * 1.14, y, 0, dark); put(2.5, .16, .12, 0, 3.92, -1.1, dark); return g;
};
const rope = () => std('#b99c6b', { roughness: 1 });

function loft(p) {
  const { UL } = p.levels, y = UL + RISE, top = y + 24, big = q => q.x0 === -176 && q.x1 === -98 && q.y0 === UL + 40 && q.z0 === N && q.z1 === S; // the filled space over the Heichal and the Kodesh Hakodashim
  const old = p.boxes.find(big); if (!old) return; const roof = old.y1; p.boxes = p.boxes.filter(q => q !== old); p.solid = p.solid.filter(q => !big(q));
  p.box('heichal', -176, WEST, UL + 40, roof, N, S, { solid: 1 }); p.box('heichal', WEST, EAST, top, roof, N, S, { solid: 1 }); // GUESS: drawn 24 high, though the upper floor was 40 (Middos 4:6), so that one lamp lights it
  // The floor, with a place left out for the box.
  const x0 = BX - 1.35, x1 = BX + 1.35, z1 = BZ + 1.25; for (const [a, b, c, d] of [[WEST, x0, N, S], [x1, EAST, N, S], [x0, x1, z1, S]]) p.box('cedar', a, b, y - .5, y, c, d, { walk: 1, src: 'builders-loft' });
  p.box('ceiling', WEST, EAST, top - .4, top, N, S, { over: 1 }); for (const [z, q] of [[N, N + .15], [S - .15, S]]) p.box('lime', WEST, EAST, y, top, z, q); p.box('lime', WEST, WEST + .15, y, top, N, S); p.box('lime', EAST - .15, EAST, y, top, N, S);
  for (const r of [{ x0: WEST - 1, x1: WEST, z0: N, z1: S }, { x0: EAST, x1: EAST + 1, z0: N, z1: S }, { x0: WEST, x1: EAST, z0: N - 1, z1: N }, { x0: WEST, x1: EAST, z0: S, z1: S + 1 }]) p.guard({ ...r, y0: y, y1: top });
  p.guard({ x0, x1, z0: N, z1, y0: y - 1, y1: y + 6 }); for (let x = WEST + 6; x < EAST; x += 9) p.box('cedar', x - .4, x + .4, top - 1.4, top - .4, N, S);
  // The door in the south, and heads of beams in the floor, which show where the Kodesh Hakodashim is below (Middos 4:5).
  p.box('gold', -131, -125, y, y + 9, S - .3, S - .1); p.box('cedar', -130.6, -125.4, y, y + 8.6, S - .4, S - .28); for (let z = N + 1; z < S; z += 1.6) p.box('marble', LINE - .3, LINE + .3, y, y + .09, z, z + .8);
  for (const [a, c] of [[-153.6, S - 4], [-143, S - 4]]) { p.box('cedar', a - 1.2, a + 1.2, y, y + .16, c - 1.2, c + 1.2); for (const s of [-.7, .7]) p.box('bronze', a - 1, a + 1, y + .16, y + .24, c + s - .08, c + s + .08); } // more openings, closed
  for (const x of [x0 - .5, x1 + .5]) { p.box('cedar', x - .2, x + .2, y, y + 7.4, BZ - .2, BZ + .2); p.guard({ x0: x - .4, x1: x + .4, z0: BZ - .4, z1: BZ + .4, y0: y, y1: y + 7 }); } p.box('cedar', x0 - .9, x1 + .9, y + 7.2, y + 7.7, BZ - .25, BZ + .25);
  p.box('cedar', -141.2, -138.8, y + 1, y + 1.16, N + 3, N + 5.6, { solid: 1 }); for (const x of [-141, -139.2]) for (const z of [N + 3.2, N + 5.2]) p.box('cedar', x, x + .2, y, y + 1, z, z + .2);
  p.zones.unshift({ id: 'builders-loft', name: 'The upper floor', x0: WEST, x1: EAST, z0: N, z1: S, src: ['builders-loft', 'builders-boxes'] });
  p.glow.unshift({ zone: 'builders-loft', get x() { return D.down ? BX : -141; }, get y() { return D.down ? UL + RISE * (1 - D.down) + 3.4 : y + 9; }, get z() { return D.down ? BZ + .5 : Z; }, color: '#ffd9a4', get power() { return D.down ? 14 : 170; }, dark: .9 });
  Object.assign(p.spots, { 'builders-up': { x: -128, z: S - 3, y, yaw: Math.PI / 2 }, 'builders-over': { x: -134.6, z: Z + 2, r: 2.2, y }, 'builders-overAt': { x: -137.2, z: Z + 2, y }, 'builders-tools': { x: -140, z: N + 7.4, r: 1.8, y }, 'builders-box': { x: BX, z: z1 + 1.5, r: 1.6, y }, 'builders-rope1At': { x: x0 - 2.2, z: BZ + 1, y }, 'builders-rope2At': { x: x1 + 2.2, z: BZ + 1, y } });
  Object.assign(p.aims, { 'builders-overAt': { x: -137.2, y, z: Z + 2 }, 'builders-tools': { x: -140, y: y + 1.2, z: N + 4.4 }, 'builders-box': { x: BX, y: y + 1.5, z: BZ } });
}
function stage(w, c) {
  D.down = 0; const { UL } = w.plan.levels, y = UL + RISE, box = c.thing(tevah(), BX, y - .1, BZ), m = rope(), lines = [-1, 1].map(s => { const q = mesh(new T.CylinderGeometry(.05, .05, 1, 8), m); q.position.set(BX + s * 1.1, 0, BZ); c.group.add(q); return q; }), plate = c.thing(new T.Group(), -140, y + 1.2, N + 4.4); plate.add(mesh(new T.BoxGeometry(1.1, .05, .9), w.mats.gold)); for (let i = 0; i < 4; i++) plate.add(mesh(new T.SphereGeometry(.05, 8, 6), w.mats.gold, .8, .03, -.3 + i * .2));
  const hang = () => { const b = y - .1 - RISE * D.down; box.position.y = b; for (const q of lines) { const h = y + 7.3 - b - 3.9; q.scale.y = h; q.position.y = b + 3.9 + h / 2; } }; hang();
  return { run: { took() { plate.visible = false; w.carry = 'builders-plate'; }, inside() { w.carry = ''; }, back() { D.down = 0; } }, end() { D.down = 0; avnet(w.body, true); },
    tick() { avnet(w.body, false); hang(); w.body.visible &&= !D.on; for (const id of ['over', 'rope1', 'rope2']) { const h = w.helper(id); if (h) avnet(h.g, false); } } }; // the avnet is worn only for the avodah
}
export const plate = () => { const g = new T.Group(), q = std('#ffc04a', { metalness: 1, roughness: .28 }); g.add(mesh(new T.BoxGeometry(.05, .85, 1.05), q)); return g; };

// ---- in the box: down to the loose plate, press it flat, push the nails in, and up again
export const boxGame = {
  id: 'builders-tevah', name: 'In the box', what: 'Be let down, mend the wall, and see nothing else', goal: 'Call to the men who hold the ropes', kind: 'skill', role: 'kohen', music: 'none', hidden: true,
  start(api) {
    looks(api); const { UL } = api.plan.levels, wall = N + .15, py = UL + LOW, gold = std('#ffc04a', { metalness: .85, roughness: .34 }), g = api.group; api.walk(false); D.on = true;
    // The loose plate hangs by one corner over a dark place in the wall.
    const back = mesh(new T.PlaneGeometry(1.16, .96), std('#4a3322', { roughness: 1 }), BX, py, wall + .02), hinge = new T.Group(), leaf = mesh(new T.BoxGeometry(1.25, 1.05, .04), gold, .62, -.52, 0); hinge.position.set(BX - .62, py + .52, wall + .06); hinge.add(leaf); g.add(back, hinge);
    const nails = [[-.5, .4], [.5, .4], [-.5, -.4], [.5, -.4]].map(([x, h]) => { const q = mesh(new T.CylinderGeometry(.05, .05, .3, 10).rotateX(Math.PI / 2), std('#ffd978', { metalness: .8, roughness: .25 }), BX + x, py + h, wall + .32); q.visible = false; g.add(q); return q; });
    let stage = 'down', y = UL + RISE - .1, flat = 0, n = 0, t = 0, sum = 0, v = 0, near = false, over = false; const want = py - 2.45, OK = .45;
    const tell = s => api.banner('In the box', s), pads = makePads(api, [{ id: 'low', text: 'Lower', key: ['KeyS', 'ArrowDown', 'Space'], label: 'S' }, { id: 'high', text: 'Pull up', key: ['KeyW', 'ArrowUp'], label: 'W' }, { id: 'work', text: 'Press it flat', key: ['KeyE'], label: 'E', hidden: true }, { id: 'nail', text: 'Push the nail in', key: ['KeyF', 'Enter'], label: 'F', hidden: true, press: () => push() }]);
    tell('Hold “Lower” until the loose plate is before you, and let go');
    const push = () => { if (stage !== 'nails' || over) return; const q = nails[n], good = 1 - clamp(Math.abs(Math.sin(t * 2.1)) / .75); sum += .55 + .45 * good; q.position.z = wall + .1; api.fx('tap', .35); if (++n < 4) nails[n].visible = true; else { stage = 'up'; pads.set('nail', { hidden: true }); pads.set('high', { hidden: false }); tell('It holds. Call them to pull you up'); } };
    const see = () => { const s = api.calm ? 0 : Math.sin(t * .9) * .03; api.camera({ pos: [BX + s, y + 2.75, BZ + .82], look: [BX + s * .4, y + 2.5, wall] }); D.down = clamp((UL + RISE - .1 - y) / RISE, 1e-4, 1); };
    see();
    return {
      tick(dt) {
        if (over) return; t += dt; const low = pads.held('low'), high = pads.held('high');
        if (stage === 'down') { const d = Math.abs(y - want), top = d < 4 ? 1.5 : 9, goal = low ? -top : high ? top : 0; v += (goal - v) * Math.min(1, dt * 5); y = clamp(y + v * dt, want - 2, UL + RISE - .1); near = Math.abs(y - want) < OK; if (near && !low && !high && Math.abs(v) < .3) { stage = 'press'; y = want; v = 0; for (const k of ['low', 'high']) pads.set(k, { hidden: true }); pads.set('work', { hidden: false }); api.fx('setdown', .4); tell('Hold the button, and press the plate flat on the wall'); } else if (y < want - OK && !low) tell('A little too far. Hold “Pull up”'); }
        else if (stage === 'press') { flat = clamp(flat + (pads.held('work') ? dt / 1.6 : -dt / 3)); if (flat >= 1) { stage = 'nails'; t = 0; nails[0].visible = true; pads.set('work', { hidden: true }); pads.set('nail', { hidden: false }); api.fx('cloth', .4); tell('Four nails of gold. Press when the nail is straight'); } }
        else if (stage === 'up') { v += ((high ? 11 : 0) - v) * Math.min(1, dt * 4); y += v * dt; if (y >= UL + RISE - .4) { over = true; D.down = 0; return api.finish({ part: clamp(sum / 4) }); } }
        hinge.rotation.z = -.5 * (1 - ease(flat)); hinge.rotation.y = -.35 * (1 - ease(flat)); if (stage === 'nails' && nails[n]) nails[n].rotation.set(0, Math.sin(t * 2.1) * .7, 0); see();
      },
      end() { D.on = false; D.down = 0; }, debug: () => ({ stage, y: y - want, n, t }),
    };
  },
};
export const make = () => ({
  id: 'builders-box', title: 'Mend a wall and see nothing else', finished: 'The wall is mended', again: 'Go down again', start: 'builders-up', hour: 3, sheep: 'away', place: loft, stage, crowd: 0, introSrc: [MID(4, 5), B(7, 23)],
  intro: 'You are a kohen, and you have come up the winding way around the Heichal to its upper floor. Under your feet is the Kodesh Hakodashim. A plate of gold has come loose on its wall, and somebody has to go in and mend it. That is allowed, but not the way you think.',
  helpers: [{ id: 'over', kind: 'kohen', at: 'builders-overAt', face: 0, name: 'The kohen in charge of repairs' }, { id: 'rope1', kind: 'kohen', at: 'builders-rope1At', face: 0, name: 'A kohen at the ropes' }, { id: 'rope2', kind: 'kohen', at: 'builders-rope2At', face: 180, name: 'A kohen at the ropes' }],
  steps: [
    talk('over', 'builders-over', 'Ask who may go in to mend it', 'over', { points: 15, src: [B(7, 23), ERUV], ask: '“Whom shall we send down?” he asks. What do you say?', choices: [
      { text: '“Me. I am a kohen, I am tahor, and I have no mum.”', id: null }, { text: '“Any good builder from the street.”', mark: ['from the street'], miss: 'A Levi goes only when there is no kohen for it, and a Yisrael only when there is no Levi either. Here stands a kohen: you.' }],
      done: '“Good. If there were no such kohen, we would take one with a mum, then a Levi, then a Yisrael. The wall has to be mended.”' }),
    act('tools', 'builders-tools', 'Take the nails and what you need', 'Take them', 'builders-tools', 'builders-tools', { hold: 0, perform: 2.2, points: 5, effect: 'builders-took', src: [B(7, 23)], done: 'Look at the row of beam ends in the floor. They show where the Heichal ends below you, and the Kodesh Hakodashim begins.' }),
    act('in', 'builders-box', 'A box hangs in an opening in the floor', 'Climb in', 'builders-climb', 'builders-box', { hold: 0, perform: 1.6, points: 15, effect: 'builders-inside', src: [MID(4, 5), PES], ask: 'It has boards on three sides, and is open only toward the wall. “Comfortable?” asks the kohen at the ropes.', choices: [
      { text: '“Yes. I need to see one wall, and nothing else.”', id: null }, { text: '“Take these boards off, so that I can see the room.”', mark: ['see the room'], miss: 'That is just what the boards are for. The workers were let down in boxes “so that their eyes should not feast on the Kodesh Hakodashim”.' }], done: '“Hold on, then. And call loudly, we can’t see you either.”' }),
    { id: 'mend', type: 'game', points: 40, title: 'Go down and mend the wall', at: 'builders-box', verb: 'Go down', hold: 0, game: 'builders-tevah', pass: .3, src: [MID(4, 5), B(7, 23)], done: 'You are up again. You were in the Kodesh Hakodashim, and you saw one plate of gold and four nails.' },
    talk('tell', 'builders-over', 'Tell the kohen in charge that it is done', 'over', { points: 15, effect: 'builders-back', src: [B(7, 23), B(7, 22), MID(4, 5)], ask: '“So you were inside! What does it look like?”', choices: [
      { text: '“Like a wall that needed four nails.”', id: null }, { text: '“Send me down again, and this time I’ll look around.”', mark: ['look around'], miss: 'You went in because the wall needed you, and for nothing else. The wall is mended, so there is no reason to go in now.' }],
      done: '“That is the right answer.” He looks at the other walls of the upper floor. Over the Kodesh Hakodashim they come up only once in seven years, to see what needs strengthening.' }),
  ] });
const pick = lift('builders-plate');
export const shows = { 'builders-tools': pick.show, 'builders-climb': {} };
export const scenes = { 'builders-tools': pick.scene, 'builders-climb': { len: 1.6, pose: () => null, shots: [[0, [-3.4, 3.8, 2.8], [1.6, 1.6, 0], { to: [-2.6, 3.6, 2.2], free: 1 }]], root: (a, c, k) => ({ x: a.S.x + (c.aim.x - a.S.x) * ease(k / .9), z: a.S.z + (c.aim.z - a.S.z) * ease(k / .9) }), bob: (a, k) => ({ y: .5 * on(k, .3, .75, .2), roll: 0 }) } };
