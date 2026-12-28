// Shabbos in Bayis Sheini: changing the lechem hapanim, and the musaf. The order follows the Rambam, Temidin Umusafin 4:9-14, 5:1-5 and 6:3-11.
// Shabbos in Bayis Rishon uses the same scenes and steps. What is different there is in rishon.js.
import { R, M, G, act, go, wash, bowOut, SALT, ease, on, T, V, std, metal, lathe, mesh, lift, toss, heave, FIRESIDE, day } from '../days/kit.js';
import { shabbosRishon } from './rishon.js';
const MID = 67.5;
// Where the Shulchan stands, the two tables of the Ulam (the one for the way in, and the golden one for the way out) with the place in front of each, and the way that the seven walk out.
const SHEINI = { x: -121, z: 60.5, first: { mat: 'marble', x: -89.4, z: MID + 10, half: 1.7 }, last: { mat: 'gold', x: -89.4, z: MID - 10, half: 1.7 }, stand: [[-87.2, MID + 10], [-87.2, MID - 10]], r: 2.2, side: 58.9,
  south: (i, UL) => [[-116 + i, 64.6, UL], [-109, MID + 6.4, UL], [-99, MID + 3, UL], [-93, MID + 2, UL], [-86.6 + (i % 2) * 1.2, MID - 6.5 - i, UL, Math.PI]],
  north: (i, UL) => [[-114, 59.6, UL], [-109, MID - 6.4, UL], [-99, MID - 3, UL], [-93, MID - 2, UL], [-86 - i, MID + 5 + i * 1.6, UL, 0]] };
// In Bayis Rishon the Shulchan of Moshe stands west of Shlomo's ten tables. Yachin and Boaz stand in the Ulam, so the two tables there are closer to the entrance, and the seven go on down to the court.
const RISHON = { x: -132, z: 62.25, first: { mat: 'silver', x: -89.9, z: MID + 7.8, half: 1.5 }, last: { mat: 'gold', x: -89.9, z: MID - 7.8, half: 1.5 }, stand: [[-88.9, MID + 4.6], [-88.9, MID - 4.6]], r: 1.5, side: 60.6,
  south: (i, UL) => [[-129.7, 65.8, UL], [-116, 65.8, UL], [-109, MID + 1, UL], [-99, MID + 1, UL], [-93, MID, UL], [-90 + (i % 2) * 1.4, MID - 4.4 + (i >> 1) * 1.4, UL, Math.PI / 2]],
  away: (i, UL) => [[-84, MID - 1.5 + i, UL], [-78.5, MID - 5 - i * 1.5, UL, 0]],
  north: (i, UL) => [[-129.7, 60.6, UL], [-129.7, 65.8, UL], [-116, 65.8, UL], [-109, MID - 1, UL], [-99, MID - 1, UL], [-84, MID, UL], [-78.5, MID + 5 + i * 1.5, UL, 0]] };
let TABLE = SHEINI; // of the building that stands now
const swap = { k: 0, on: false }; // how far the loaves have moved while they are changed

// One loaf: a sheet of bread with its two sides folded up, with round edges and a crust that is not even.
let loaf = null; export const bread = () => { if (loaf) return loaf; const s = new T.Shape(), W = .47, H = .27, t = .075, r = .05; s.moveTo(-W + r, 0); s.lineTo(W - r, 0); s.quadraticCurveTo(W, 0, W, r); s.lineTo(W - .01, H - .03); s.quadraticCurveTo(W - .03, H + .01, W - t, H - .03); s.lineTo(W - t - .02, t + .05); s.quadraticCurveTo(W - t - .03, t, W - t - .09, t); s.lineTo(-W + t + .09, t); s.quadraticCurveTo(-W + t + .03, t, -W + t + .02, t + .05); s.lineTo(-W + t, H - .03); s.quadraticCurveTo(-W + .03, H + .01, -W + .01, H - .03); s.lineTo(-W, r); s.quadraticCurveTo(-W, 0, -W + r, 0);
  const g = new T.ExtrudeGeometry(s, { depth: .74, bevelEnabled: true, bevelSize: .025, bevelThickness: .03, bevelSegments: 3, steps: 10, curveSegments: 6 }).translate(0, .02, -.37).rotateY(Math.PI / 2), c = document.createElement('canvas'); c.width = c.height = 256; const q = c.getContext('2d'), R = i => { const v = Math.sin(i * 127.1) * 43758.5; return v - Math.floor(v); }; q.fillStyle = '#dcae6c'; q.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { const x = R(i) * 256, y = R(i + 999) * 256, k = 2 + R(i + 77) ** 3 * 26, dark = R(i + 5) < .6; q.fillStyle = dark ? `rgba(126,72,28,${.03 + R(i + 3) * .06})` : `rgba(240,205,140,${.05 + R(i + 4) * .12})`; for (const a of [0, -256, 256]) for (const b of [0, -256, 256]) { q.beginPath(); q.arc(x + a, y + b, k, 0, 7); q.fill(); } }
  const m = new T.CanvasTexture(c); m.colorSpace = T.SRGBColorSpace; m.wrapS = m.wrapT = T.RepeatWrapping; m.repeat.set(1.4, 1.4); g.userData.keep = true; return loaf = { g, m: [0, 1, 2].map(i => std(['#ffffff', '#f3dfc4', '#fff0da'][i], { map: m, roughness: .9, bumpMap: m, bumpScale: 1.4 })) }; };
const seder = () => { const g = new T.Group(), b = bread(); for (let i = 0; i < 6; i++) { const q = mesh(b.g, b.m[i % 3], Math.sin(i * 2.1) * .012, .02 + i * .3, Math.cos(i * 1.7) * .01); q.rotation.y = Math.sin(i * 3.3) * .025 + (i % 2) * Math.PI; q.receiveShadow = true; g.add(q); } return g; }; // six loaves, one above the other
const bazach = () => { const g = new T.Group(), q = mesh(new T.SphereGeometry(.14, 14, 8, 0, 7, 0, 1.4), std('#f2ead6', { roughness: 1 }), 0, .1, 0); g.add(lathe([[0, 0], [.13, 0], [.19, .22], [.15, .22], [.11, .05], [0, .05]], metal()), q); return g; };
const levonah = () => mesh(new T.SphereGeometry(.13, 10, 7), std('#f2ead6', { roughness: 1 })), small = o => { o.scale.setScalar(.62); return o; }; // a bazach stands on the table beside each stack
const hidden = { bazach: null }, takeBazach = lift('bazach', () => { if (hidden.bazach) hidden.bazach.visible = false; });

export function places(p) {
  TABLE = p.rishon ? RISHON : SHEINI;
  const { UL, EK, AZ } = p.levels, hearth = p.spots.fireSide.y - EK, up = 1.72, { first, last, stand: [a, b], r } = TABLE, low = p.spots.rampLow, foot = p.aims.rampLow, cx = p.spots.rampFoot.x;
  Object.assign(p.spots, { ulamMarble: { x: a[0], z: a[1], r, y: UL }, ulamGold: { x: b[0], z: b[1], r, y: UL }, tableNorth: { x: TABLE.x + .5, z: TABLE.side, r: 1.3, y: UL }, rampEast: p.rishon ? { ...low, x: 2 * cx - low.x } : { x: -33.6, z: AZ + 52, r: 2.4 }, share: { x: -66.8, z: 22, r: 1.6, y: EK }, sharePal: { x: -63.4, z: 22, y: EK }, mishmar: { x: -21.3, z: 118, r: 1.8, y: EK }, mishmarPal: { x: -17.9, z: 118, y: EK } });
  Object.assign(p.aims, { ulamMarble: { x: first.x, y: UL + up, z: first.z }, ulamGold: { x: last.x, y: UL + up, z: last.z }, shulchan: { x: TABLE.x + .5, y: UL + 1.5, z: TABLE.z, close: 5 }, rampEast: p.rishon ? { ...foot, x: 2 * cx - foot.x } : { x: -32.2, y: EK + hearth * 11 / 32, z: AZ + 51, close: 6 }, sharePal: { x: -63.4, y: EK, z: 22 }, mishmarPal: { x: -17.9, y: EK, z: 118 } });
  for (const { mat, x, z, half: h } of [first, last]) { p.box(mat, x - 1, x + 1, UL + 1.45, UL + 1.7, z - h, z + h, { solid: 1 }); for (const a of [x - .8, x + .6]) for (const d of [.2 - h, h - .4]) p.box(mat, a, a + .2, UL, UL + 1.45, z + d, z + d + .2); } // the two tables of the Ulam
  p.extras = p.extras.filter(e => e.k !== 'shulchan' || Math.abs(e.x - TABLE.x) > .1); // the Shulchan is drawn below, because its loaves move
}

const shows = {
  // One side pulls while the other side puts down, so the Shulchan is never without bread.
  'shabbos-lechem': { run(a, c) { swap.on = true; swap.k = ease((c.k - .3) / .4); if (c.k < .99) a.hold('seder', V(TABLE.x + .5, c.aim.y + .06 * Math.sin(swap.k * Math.PI), TABLE.z - 1.15 * (1 - swap.k)), { size: 1 / a.s, turn: 0 }); } },
  'shabbos-bazach': takeBazach.show, 'shabbos-levonah': { ...toss('bazach', levonah), limbs: heave },
};
const scenes = {
  'shabbos-lechem': { len: 6.5, shots: [[0, [-.2, 3.3, 3.6], [1.5, 1.7, -.2], { to: [0, 3, 3.1], free: 1 }], [.3, [-.4, 4.3, 1.9], [1.7, 1.5, -.3], { to: [-.2, 4, 1.6], free: 1 }], [.76, [1.5, 3, 4.4], [1.6, 1.9, -.4], { free: 1 }]], beats: [[.3, 'They pull, and you put down'], [.62, 'His tefach inside your tefach']],
    hands: (a, c, k) => { const z = TABLE.z - 1.15 * (1 - ease((k - .3) / .4)) - .5, y = c.aim.y + .1; return { L: V(TABLE.x + .85, y, z), R: V(TABLE.x + .15, y, z), k: on(k, .02, .86, .08) }; } },
  'shabbos-bazach': { ...takeBazach.scene, shots: [[0, [-2.5, 4.3, -.5], [.3, 1.3, 0], { of: 'aim', to: [-2.2, 4, -.4] }]] }, // from behind him, because the entrance of the Heichal is beside the table 'shabbos-levonah': FIRESIDE,
};
const cues = { 'shabbos-lechem': [[.32, 'scrape'], [.7, 'setdown']], 'shabbos-bazach': [[.4, 'setdown']], 'shabbos-levonah': [[.78, 'swish'], [.88, 'flare'], [.93, 'sizzle']] };

// The Shulchan with its loaves, and the seven kohanim who change them together with the player.
function shulchan(w, c) {
  const { UL } = w.plan.levels, gold = w.mats.gold, g = new T.Group(); swap.k = 0; swap.on = false; hidden.bazach = null;
  const box = (a, h, d, x, y, z) => g.add(mesh(new T.BoxGeometry(a, h, d), gold, x, y, z)); box(2, .14, 1, 0, 1.43, 0); for (const a of [-.9, .9]) for (const b of [-.4, .4]) box(.12, 1.36, .12, a, .68, b); for (const z of [-.5, .5]) box(2.1, .16, .06, 0, 1.2, z); for (const s of [-.5, .5]) for (const z of [-.62, .62]) box(.1, 3.3, .1, s, 1.65, z); c.thing(g, TABLE.x, UL, TABLE.z);
  const stack = x => c.thing(seder(), x, UL + 1.5, TABLE.z), old = [stack(TABLE.x + .5), stack(TABLE.x - .5)], fresh = [stack(TABLE.x + .5), stack(TABLE.x - .5)], cups = [-1, 1].map(s => small(c.thing(bazach(), TABLE.x + s * .97, UL + 1.5, TABLE.z))); let state = 'before';
  // Four stand in the south and take out. Three stand in the north beside the player and bring in.
  const S = [.5, -.5, 2, -2].map((x, i) => c.add('kohen', 20 + i, TABLE.x + x, TABLE.z + 1.8 + (i > 1 ? .5 : 0), Math.PI / 2, UL)), N = [-.6, 2.1, -2.1].map((x, i) => c.add('kohen', 30 + i, TABLE.x + x, TABLE.side - .1, -Math.PI / 2, UL)), news = [bazach(), bazach()]; N[1].hold(news[0]).act('reach', .7); N[2].hold(news[1]).act('reach', .7);
  const grip = (f, x, z) => { f.reach('L', V(x - .35 * (f.side || 1), UL + 1.6, z)); f.reach('R', V(x + .35 * (f.side || 1), UL + 1.6, z)); };
  S.slice(0, 2).forEach((f, i) => { f.each = () => { if (state === 'before' && swap.on) grip(f, TABLE.x + (i ? -.5 : .5), TABLE.z + 1.15 * swap.k + .5); }; }); N[0].side = -1; N[0].each = () => { if (state === 'before') grip(N[0], TABLE.x - .5, TABLE.z - 1.15 * (1 - swap.k) - .5); };
  return { run: {
    // They go out to the golden table of the Ulam, and the loaves and the two bazichin wait there.
    out() {
      state = 'after'; swap.k = 1; old.forEach(o => { o.visible = false; }); cups.forEach(o => { o.visible = false; }); N[1].hold(null).act(null); N[2].hold(null).act(null); fresh.forEach(o => { o.visible = true; o.position.z = TABLE.z; }); news.forEach((o, i) => small(c.thing(o, TABLE.x + (i ? -.97 : .97), UL + 1.5, TABLE.z)));
      const load = [seder(), seder(), bazach(), bazach()], { last } = TABLE, rest = () => { load.forEach((o, i) => c.thing(o, last.x, UL + 1.7, last.z + [-1, 1, -.25, .25][i])); hidden.bazach = load[3]; };
      S.forEach((f, i) => f.hold(load[i], .9, 1.35 + (i > 1 ? .7 : 0)).act('reach', .7).go(TABLE.south(i, UL), 7 - i * .5).then(() => { f.hold(null).act(null); if (i === 3) rest(); if (TABLE.away) f.go(TABLE.away(i, UL), 5); }));
      N.forEach((f, i) => f.go(TABLE.north(i, UL), 4.6 - i * .4));
    } },
    tick() { if (state !== 'before') return; old.forEach(o => { o.position.z = TABLE.z + 1.15 * swap.k; o.position.y = UL + 1.5 + .06 * Math.sin(swap.k * Math.PI); }); fresh.forEach((o, i) => { o.visible = i === 1 || swap.k >= .99; o.position.z = TABLE.z - 1.15 * (1 - swap.k); }); } };
}

const lechem = () => ({
  title: 'Change the lechem hapanim', finished: 'The Shulchan was never empty', place: places, stage: shulchan, hour: 6.5, introSrc: [R.tem(5, 4), R.tem(5, 10), G('Sukkah', '56b')],
  helpers: [{ id: 'mate', kind: 'kohen', at: 'sharePal', face: 180, name: 'A kohen of your mishmar' }, { id: 'next', kind: 'kohen', at: 'mishmarPal', face: 180, name: 'The head of the mishmar that leaves' }],
  intro: 'It is Shabbos. Your mishmar has just arrived for its week, and the mishmar of last week goes home. The twelve loaves were baked on Friday. Eight kohanim change them: four bring in the new and four take out the old. You carry one of the two stacks.',
  steps: [
    act('bless', 'mishmar', 'The mishmar that is leaving has something to say to you', 'Listen to him', 'shalom', 'mishmarPal', { with: 'next', hold: 1, src: [R.tem(6, 4)], ask: '“May the One who dwells in this House put love, brotherhood, peace and friendship among you.”', choices: [
      { text: '“Amen! And go home in peace.”', id: null }, { text: '“Thank you. Which part of the ramp is slippery?”', mark: ['Which part of the ramp'], miss: 'Useful to know, but first answer him. On Shabbos the mishmar that leaves gives this brachah to the one that comes in.' }], done: 'Each Shabbos one mishmar hands over to the next.' }),
    wash(),
    act('loaves', 'ulamMarble', 'Take your six loaves from the marble table in the Ulam', 'Take the loaves', 'take', 'ulamMarble', { hold: 1, effect: 'carry:seder', src: [M.shek(6, 4), R.beis(3, 16)], done: 'The loaves wait on marble on the way in, and on gold on the way out. In kedushah we go up, and not down.' }),
    go('enter', 'tableNorth', 'Go into the Heichal and stand on the north side of the Shulchan', { grant: 'heichal', src: [R.tem(5, 4)], done: 'You stand in the north and face south. The four who take out stand across from you.' }),
    act('change', 'tableNorth', 'Change the loaves together with them', 'Put down the loaves', 'shabbos-lechem', 'shulchan', { points: 30, hold: 0, perform: 6, ask: 'When do you put yours down?', choices: [
      { text: 'While they pull out the old ones, his tefach inside my tefach', id: null }, { text: 'After they have taken the old ones away, so that there is room', mark: ['After they have taken the old ones away'], miss: 'Then the Shulchan would stand empty for a moment. These pull while those put down, because the pasuk says “lefanai tamid”, before Me always.' }], effect: 'carry:none', src: [R.tem(5, 4)], done: 'Lefanai tamid. It was not empty for a moment.' }),
    ...bowOut([R.tem(5, 5)], { src: [M.tam(6, 1)], effect0: 'shabbos-out' }),
    act('bazach', 'ulamGold', 'Take one of the two bazichin of levonah from the golden table', 'Take the bazach', 'shabbos-bazach', 'ulamGold', { hold: 1, points: 5, effect: 'carry:bazach', src: [R.tem(4, 11), R.tem(5, 5)], done: 'The two bazichin of levonah are burned today. Nobody eats the loaves before that.' }),
    act('burn', 'fireSide', 'Go up and put the levonah on the fire', 'Put it on the fire', 'shabbos-levonah', 'fire', { points: 20, hold: 0, perform: 4, ask: 'How do you put it on?', choices: SALT, effect: 'carry:none', src: [R.tem(4, 10), R.tem(6, 11)], done: 'The levonah goes up after the musaf and before its wine. Now the loaves may be eaten.' }),
    act('share', 'share', 'Go to where your mishmar divides its loaves', 'Take your part', 'shalom', 'sharePal', { with: 'mate', points: 15, hold: 1, src: [R.tem(4, 12), R.tem(4, 14), G('Yoma', '39a')], ask: 'In these years there is less brachah in the loaves, and your piece is about the size of a bean. What do you do?', choices: [
      { text: 'Take your bean, and say thank you', id: null }, { text: 'Take yours, and also the piece of the man next to you', mark: ['and also the piece of the man next to you'], miss: 'Somebody once did that. They called him “the grabber” for the rest of his life.' }], done: 'Six loaves are for the mishmar that leaves, and six are for the one that comes in. You divide in the north, and they divide in the south. Good Shabbos!' }),
  ] });

// The one who won a job of the morning tamid does the same for the two lambs of the musaf.
const musaf = () => ({
  title: 'Bring the musaf of Shabbos', finished: 'The musaf of Shabbos has been offered', hour: 6, sheep: 'lying', place: places, stage: () => ({}), introSrc: [R.tem(4, 9), R.tem(6, 3), R.tem(6, 11)],
  intro: 'The morning tamid is finished. Now come the two lambs of the musaf. There is no new goral for them: whoever won a part of the morning tamid does the same part again. You follow one of the two lambs from the bowl to the wine.',
  steps: [
    wash({ points: 5 }),
    act('catch', 'tamidRing', 'Catch the blood in a kli shares', 'Catch the blood', 'fill', 'tamid', { hold: 2, rush: true, effect: 'bowl', src: [R.tem(4, 9), M.zev(5, 4)], done: 'Now carry it to the Mizbeach.' }),
    act('ne', 'neCorner', 'Throw the blood on the northeast corner', 'Throw the blood', 'throwBlood', 'neCorner', { points: 15, hold: 1.5, src: [M.tam(4, 1), M.zev(5, 4)], done: 'It is an olah, so it gets two throws that are four.' }),
    act('sw', 'swCorner', 'Throw the blood on the southwest corner', 'Throw the blood', 'throwBlood', 'swCorner', { points: 15, hold: 1.5, src: [M.tam(4, 1), M.zev(5, 4)], done: 'Two throws, and they reach all four sides.' }),
    act('zerikah', 'yesod', 'Pour out the rest on the southern yesod', 'Pour it out', 'yesod', 'yesod', { points: 5, hold: 1.8, effect: 'noBowl', src: [M.tam(4, 1)], done: 'The second lamb is done the same way.' }),
    act('limbs', 'limbTable', 'Take the limbs from the marble table', 'Take them', 'take', 'limbTable', { points: 5, hold: 1, effect: 'carry:portion', src: [M.shek(6, 4)], done: 'Carry them to the ramp.' }),
    act('set', 'rampEast', 'Put them on the lower half of the ramp', 'Set them down', 'setDown', 'rampEast', { points: 20, hold: 0, perform: 2.6, ask: 'Where on the ramp?', choices: [{ text: 'On the east side', id: null }, { text: 'On the west side, like the tamid', mark: ['west side'], miss: 'The west side is for the tamid. The limbs of a musaf wait on the east side of the ramp.' }, { text: 'Up on top of the Mizbeach, where everybody sees them', mark: ['on top of the Mizbeach'], miss: 'That is for the musaf of Rosh Chodesh. Those limbs go on top, so that everybody knows that it is Rosh Chodesh.' }], effect: 'carry:none', src: [R.tem(6, 3)], done: 'Tamid in the west, musaf in the east, and Rosh Chodesh on top.' }),
    act('up', 'rampEast', 'Take the limbs up again', 'Take the limbs', 'take', 'rampEast', { points: 5, hold: 1, effect: 'carry:portion', src: [R.tem(6, 5)], done: 'Carry them up to the fire.' }),
    act('burn', 'fireSide', 'Put the limbs on the fire', 'Put them on the fire', 'toFire', 'fire', { points: 20, hold: 2.4, effect: 'risen', src: [R.tem(6, 5)], done: 'They go up on the Mizbeach.' }),
    act('jug', 'wineTable', 'Take the wine for the musaf', 'Take the wine', 'take', 'wineTable', { points: 5, hold: .9, effect: 'carry:jug', src: [R.tem(6, 11)], done: 'Two kohanim burn the levonah of the lechem hapanim now. Your wine comes after it.' }),
    act('wine', 'wineCorner', 'Go up to the southwest corner and pour it', 'Pour the wine', 'wine', 'wine', { points: 20, hold: 3, effect: 'song', src: [R.tem(6, 9), R.tem(6, 11)], done: 'With the wine of the musaf the Leviim sing a part of Haazinu. It is divided into six, one part for each Shabbos.' }),
  ] });

export default day('shabbos', { props: { seder, bazach }, shows, scenes, cues, stageEffects: ['out', 'song', 'come'],
  days: [{ id: 'shabbos', name: 'Shabbos', ready: true, hour: 6 }],
  missions: [...shabbosRishon({ lechem, musaf }), { id: 'shabbos-lechem', role: 'kohen', name: 'Change the lechem hapanim', what: 'Eight kohanim, twelve loaves, and a table that is never empty', make: lechem }, { id: 'shabbos-musaf', role: 'kohen', name: 'Bring the musaf', what: 'The lambs of Shabbos, from the bowl to the wine', make: musaf }] });
