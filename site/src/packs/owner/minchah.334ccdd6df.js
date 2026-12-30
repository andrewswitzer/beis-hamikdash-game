// The owner's side of a minchah of fine flour. He brings it from home, mixes the oil into it, puts it in a kli shares with its levonah, and gives it to the kohen. From the kemitzah on it is the avodah of the kohen.
// The Torah: Vayikra 2:1-3. The Rambam: Ma'aseh Hakorbanos 12:5-14, 13:5 and 13:12, and Pesulei Hamukdashin 11:6-7 for who may pour and mix, and where. What is a guess stands in NOTES.md.
// The scenes of the dish, the oil and the levonah are those of the Kohen's minchah (src/packs/korbanos/minchahscenes.js).
import { THREE, give, on } from './things.js';
const S = 'https://www.sefaria.org/', MO = (c, h) => [`Rambam, Ma'aseh Hakorbanos ${c}:${h}`, `${S}Mishneh_Torah%2C_Sacrificial_Procedure.${c}.${h}`], PM = (c, h) => [`Rambam, Pesulei Hamukdashin ${c}:${h}`, `${S}Mishneh_Torah%2C_Sacrifices_Rendered_Unfit.${c}.${h}`], VY = v => [`Vayikra 2:${v}`, `${S}Leviticus.2.${v}`], RASHI = ['Rashi, Vayikra 2:1', `${S}Rashi_on_Leviticus.2.1`], MN = (c, m) => [`Menachos ${c}:${m}`, `${S}Mishnah_Menachot.${c}.${m}`];
export const intro = 'You want to give something to Hashem, but a lamb costs too much for you. So you promised a minchah, and you have brought flour.';
export const introSrc = [VY(1), RASHI, MO(13, 12)];

// `steps` are those of his olah in the same building: the way there and back is the same. `inside` says where he prepares it.
export function minchah(steps, { inside = 'This is the Ezras Yisrael. It is already part of the Azarah, so here you can prepare your minchah.', yard = 'the Ezras Yisrael', by = {} } = {}) {
  const at = 'owner', table = { at: 'owner-table', aim: 'owner-table' }, plain = id => id.replace(/^mishkan-/, '');
  const way = { money: { done: 'Money that is tied in a cloth stays behind.' }, court: { done: inside, src: [PM(11, 6), ['Rashi, Vayikra 2:2', `${S}Rashi_on_Leviticus.2.2`]], source: null, also: null }, ...by };
  const dish = { id: 'dish', type: 'do', points: 5, title: 'Take your dish of flour', at: 'bench', aim: 'bench', verb: 'Take the dish', hold: .9, show: 'take', effect: 'carry:minchah', look: 'flour', src: [MO(13, 12)], done: 'You bring the flour from your own home, in a dish of silver or of another metal.' };
  const own = [
    { id: 'measure', type: 'do', points: 15, title: 'Go to the kohen who is waiting for you', at, aim: 'owner-give', with: 'kohen', verb: 'Show him your dish', hold: 0, perform: .4, src: [MO(12, 5), MO(13, 5), MO(14, 2)], ask: '“Shalom! What have you brought?”',
      choices: [{ text: '“An isaron of fine wheat flour, for a minchah.”', id: null }, { text: '“Half an isaron. I don’t have more.”', mark: ['Half an isaron'], miss: 'A minchah has at least one whole isaron of flour.' }, { text: '“Flour, from my neighbor and me together.”', mark: ['my neighbor and me together'], miss: 'Two people can bring one lamb together, but not one minchah. A minchah always comes from one person.' }],
      done: 'It is measured with the isaron of the Mikdash.' },
    { id: 'oil', type: 'do', points: 20, title: 'Go to the table, and prepare your minchah', ...table, verb: 'Begin', hold: 0, perform: 5, show: 'minchahOil', look: 'oiled', src: [VY(1), VY(2), MO(12, 7), MO(12, 23), MO(13, 5), MO(13, 12), PM(11, 7), RASHI], ask: 'Who mixes the oil into the flour?',
      choices: [{ text: 'I do it myself', id: null }, { text: 'Only a kohen may do that', mark: ['Only a kohen'], miss: 'The Torah says first that he pours oil on it, and only then that he brings it to the kohanim. From this we learn that the oil may be poured and mixed by someone who is not a kohen.' }, { text: 'Nobody. The flour stays dry', mark: ['stays dry'], miss: 'A minchah that you give as a gift needs oil, one log for every isaron.' }],
      done: 'One log of oil goes with the isaron, in three parts: some in the dish before the flour, some on the flour to be mixed in, and the last of it on top.' },
    { id: 'vessel', type: 'do', points: 20, title: 'Put it into a kli shares', ...table, verb: 'Put it in', hold: 0, perform: 6.6, show: 'minchahPour', look: 'gold', src: [VY(1), VY(11), MO(12, 7), MO(12, 23), MO(13, 5), MO(13, 12)], ask: 'What goes on top of it?',
      choices: [{ text: 'The rest of the oil, and one kometz of levonah', id: null }, { text: 'Honey, to make it sweet', mark: ['Honey'], miss: 'The Torah says that no honey goes up on the Mizbeach. On top come the rest of the oil and a kometz of levonah.' }, { text: 'Nothing more', mark: ['Nothing more'], miss: 'The rest of the oil still has to be poured over it, and a kometz of levonah goes on top.' }],
      done: 'The kli shares makes it kodesh.' },
    { id: 'handover', type: 'do', points: 15, title: 'Bring it to the kohen', at, aim: 'owner-give', with: 'kohen', verb: 'Give it to him', hold: 0, perform: 3.4, show: 'owner-minchah', effect: 'carry:none', src: [VY(2), MO(13, 12), MO(17, 2), MN(12, 2)], ask: '“Is this what you promised?”',
      choices: [{ text: '“Yes. I promised a minchah of flour, and this is it.”', id: null }, { text: '“I promised one that is baked in a pan, but this is less work.”', mark: ['but this is less work'], miss: 'Whoever promised one kind of minchah and brings another kind has not kept his promise.' }],
      done: 'From the kemitzah on, it is the avodah of the kohen.' },
    { id: 'watch', type: 'watch', quiet: true, points: 10, seconds: 13, title: `Wait in ${yard}, and look toward the Mizbeach`, at, aim: 'fire', effect: 'rise', src: [VY(2), MO(13, 12), MN(13, 11)], ...by.watch, during: 'He touches the southwest corner of the Mizbeach with it. Then he takes one kometz, and puts it into another kli shares with all of the levonah. He carries it up, salts it, and puts it on the fire.', done: 'The Torah says the same words about an olah of an animal, about an olah of a bird and about a minchah: “a pleasing aroma to Hashem.” One gives much and another gives little, as long as his heart is directed to Heaven.' },
    { id: 'eaten', type: 'do', points: 15, title: 'The kohen is coming back to you', at, aim: 'owner-give', with: 'kohen', verb: 'Listen to him', hold: 0, perform: 3, show: 'owner-heart', src: [VY(3), MO(10, 3), MO(10, 7), MO(10, 8), RASHI], ask: '“The kometz is on the fire. Do you know who eats the rest?”',
      choices: [{ text: '“Male kohanim, here in the Azarah, today and tonight, until midnight.”', id: null }, { text: '“I do, at home with my family.”', mark: ['I do', 'at home with my family'], miss: 'So it is with the meat of shelamim. The owner doesn’t eat from a minchah. The rest of it is for male kohanim, in the Azarah.' }, { text: '“The kohanim, at home with their wives and children.”', mark: ['at home with their wives and children'], miss: 'So it is with the chest and the thigh of shelamim. The rest of a minchah is eaten only by male kohanim, and only in the Azarah.' }],
      done: 'It is mostly a poor man who brings a minchah. Rashi writes that Hashem says: “I count it for him as if he had offered his own soul.”' }];
  const l = steps.filter(s => ['staff', 'shoes', 'money', 'feet', 'gate', 'breach', 'court', 'leave', 'out'].includes(plain(s.id))).map(s => ({ ...s, ...way[plain(s.id)] })), feet = l.findIndex(s => s.id === 'feet'), court = l.findIndex(s => plain(s.id) === 'court');
  if (feet < 0) l[0] = { ...l[0], effect0: 'carry:minchah' }; // he comes with the dish in his hands
  return [...l.slice(0, feet + 1), ...(feet >= 0 ? [dish] : []), ...l.slice(feet + 1, court + 1), ...own, ...l.slice(court + 1)];
}
export const helpers = [{ id: 'kohen', kind: 'kohen', at: 'owner-giveAt', name: 'The kohen', look: 27, face: 0, hidden: true }];
export const holds = [{ who: 'kohen', kind: 'minchah', from: 'handover', until: 'watch', with: 1, look: 'gold' }, { who: 'kohen', kind: 'minchah', from: 'watch', look: 'rest' }];
export function place({ spots: S, aims: A }) {
  const m = S.meet; S['owner-giveAt'] = { x: m.x, z: m.z, y: m.y }; A['owner-give'] = { ...S['owner-giveAt'], y: m.y ?? 0 }; S.owner = { r: 2.4, y: m.y, ...S.owner };
  S['owner-table'] = { x: m.x + 2.9, z: m.z - 5.5, y: m.y, r: 2 }; A['owner-table'] = { x: m.x - .2, z: m.z - 5.5, y: (m.y ?? 0) + 1.7 };
}

// ---- the scene, the table, the dish on the bench, and the kohen
const hand = give('minchah', false, { w: .42 });
// He lays a hand on his heart, and nobody touches the dish.
const heart = { len: 3.4, talk: 1, pose: () => null, shots: [[0, [.9, 3.2, 4.1], [.9, 2.4, 0], { to: [.9, 3, 3.5] }], [.5, [-.5, 3.4, 2.3], [1.7, 2.6, 0], { to: [-.2, 3.3, 2.1] }]], hands: (a, c, k) => ({ R: a.B(.52, 2.72, .02), k: on(k, .06, .84, .14) }) };
export const scenes = { 'owner-minchah': hand.scene, 'owner-heart': heart }, shows = { 'owner-minchah': hand.show, 'owner-heart': { run() {} } };
const mine = w => w.mission && w.def?.type === 'minchah' && w.def.owns, at = (w, id) => w.def.steps.findIndex(s => s.id === id);
let table = null, seen = null;
// Of stone, like the marble tables of the Azarah, and of wood in the midbar.
function makeTable(wood) { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial(wood ? { color: '#8a5a34', roughness: .8 } : { color: '#e6dcc8', roughness: .6 }), box = (w, h, d, x, y, z) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; g.add(q); }; box(2, .12, 3.4, 0, -.06, 0); for (const z of [-1.2, 1.2]) box(1.3, 1.6, .3, 0, -.9, z); return g; }
export const system = { id: 'owner-minchah', tick(dt, w) {
  const yes = mine(w) && w.plan.aims['owner-table']; if (!yes) { if (table) w.scene.remove(table); table = seen = null; return; }
  if (!table) { const a = w.plan.aims['owner-table']; table = makeTable(w.choice.building.id === 'mishkan'); table.position.set(a.x, a.y, a.z); w.scene.add(table); }
  const m = w.mission, i = m.i, n = at(w, 'dish'), b = w.plan.aims.bench; if (n >= 0 && i <= n && b && !w.acts.ready('minchah')) { const q = w.acts.leave('minchah', { x: b.x + 1.5, y: b.y, z: b.z }); q.userData.show('flour', 'soles'); }
  const k = w.helper('kohen'); if (!k || seen?.m === m && seen.i === i) return; const was = seen; seen = { m, i }; const still = () => seen?.m === m && seen.i === i, P = w.plan.spots, g = P['owner-giveAt'], t = P.tenufah, ne = P.neCorner, sw = P.swCorner, go = at(w, 'watch');
  if (i < go) { k.put(g.x, g.z, 0, g.y); k.show(); }
  else if (i === go) { k.put(g.x, g.z, 0, g.y); k.show(); k.go([[t.x, t.z], [ne.x, ne.z], [sw.x, ne.z], [sw.x, sw.z]], 9).then(() => still() && k.hide()); }
  else if (i === go + 1) { k.put(t.x, t.z, 0, t.y); k.show(); k.go([[g.x, g.z]], 5).then(() => k.face(0)); }
  else if (!(k.g.visible && was?.i === i - 1)) { k.put(g.x, g.z, 0, g.y); k.show(); }
} };
