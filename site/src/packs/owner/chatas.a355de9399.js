// The owner's side of a chatas. It is a quiet one: nobody jokes, nobody shames him, and the mentor says nothing (`grave`).
// He tells the kohen only for what it is, leans on it, says the viduy softly with his own lips, and waits. The kohen does the rest, and nobody of the owner's house eats from it.
// The Torah: Vayikra 4:27-35 and 6:18-19. The Rambam: Shegagos 1:1-4, Teshuvah 1:1, 2:2-5 and 7:4, Ma'aseh Hakorbanos 3:12-15, 4:11, 5:7 and 10:3. What is a guess stands in NOTES.md.
import { kohenKorban } from '../../data/missions/kohen-korban.js';
import { aveirah, SHEGAGOS } from '../../data/missions/aveiros.js';
const S = 'https://www.sefaria.org/', MO = (c, h) => [`Rambam, Ma'aseh Hakorbanos ${c}:${h}`, `${S}Mishneh_Torah%2C_Sacrificial_Procedure.${c}.${h}`], VY = (c, v) => [`Vayikra ${c}:${v}`, `${S}Leviticus.${c}.${v}`], TE = (c, h) => [`Rambam, Teshuvah ${c}:${h}`, `${S}Mishneh_Torah%2C_Repentance.${c}.${h}`], SOTAH = ['Sotah 32b', `${S}Sotah.32b.13-14`], SHESH = ['Zevachim 4:6', `${S}Mishnah_Zevachim.4.6`];
// The aveirah that he picked, or the one that the Kohen's side of the same korban has.
export const sinOf = (seed, o = {}, not) => aveirah(kohenKorban(seed, 'chatas', { sin: o?.sin, not }).sin);
export const introOf = a => `${a.story} It hurts you, and you want to put it right. So you have brought a female lamb for a chatas.`;
export const srcOf = a => [VY(4, '27-32'), SHEGAGOS, a.src];

// `steps` are those of his olah in the same building. `id` puts the building's own beginning before an id, and `yard` is where he waits.
export function chatas(steps, { id = x => x, yard = 'the Ezras Yisrael', by = {}, sin } = {}) {
  const at = 'owner', give = { at, aim: 'owner-give', with: 'kohen', hold: 0 };
  const own = {
    money: { done: 'Money that is tied in a cloth stays behind.' },
    semichah: { source: null, also: null, grant: undefined, effect0: undefined, title: 'Lean on its head with all your strength', src: [VY(4, 33), MO(3, 13), TE(2, 2)], done: 'With both hands on its head, and nothing in between. In your heart you have already decided: I am sorry, and I will be careful not to do it again.' },
    viduy: { title: 'Say viduy over your chatas', source: null, also: null, src: [VY(5, 5), TE(1, 1), TE(2, 2), TE(2, 3), MO(3, 14), MO(3, 15)], done: 'You said it softly, with your own lips. Nobody turned to look.' },
    shechitah: { source: null, also: null, src: [VY(4, 33), MO(3, 12), MO(5, 1)], done: 'It is done at once, in the same place. From receiving the blood onward, the avodah is done by the kohanim.' },
    stand: { title: `Go back to ${yard}, and wait`, seconds: 18, quiet: true, aim: 'neCorner', effect: 'lambAway', source: null, also: null, src: [VY(4, '34-35'), MO(5, 7)], during: 'A kohen dips his finger in the blood, and puts it on the four corners of the Mizbeach, one after another. Then the fats go up on the fire.', done: 'A kohen is coming to you.' } };
  for (const k of Object.keys(by)) own[k] = { ...own[k], ...by[k] };
  const purpose = { id: id('purpose'), type: 'do', points: 15, title: 'Go to the kohen who is waiting for you', ...give, verb: 'Speak to him', perform: .4, src: [SHESH, MO(4, 11), TE(2, 5)], ask: '“Shalom. You don’t have to tell me the story. I only need to know what the korban is for.”',
    choices: [{ text: `“A chatas. ${sin.did}.”`, id: null }, { text: '“An olah. I just wanted to bring something.”', mark: ['An olah'], miss: 'It has to be brought as a chatas, for the aveirah for which it comes. So the kohen has to know. He doesn’t tell anyone.' }, { text: '“A chatas, but I would rather not say for what.”', mark: ['rather not say for what'], miss: 'At the shechitah of a chatas one has in mind the aveirah for which it comes. He only needs to know which one, and nothing more.' }],
    done: 'He nods. He has nothing more to ask.', ...by.purpose };
  const heart = s => ({ id: id('heart'), type: 'do', points: 15, title: 'Stand behind your lamb, in the north of the Azarah', at: 'lambSide', face: s.face, grant: s.grant, effect0: s.effect0, verb: 'Stand there for a moment', hold: 0, perform: .4, src: [VY(6, 18), SOTAH, TE(1, 1), MO(3, 14)], ask: 'What makes this korban bring kaparah?',
    choices: [{ text: 'My teshuvah and my viduy, together with the korban', id: null }, { text: 'The korban does it by itself', mark: ['by itself'], miss: 'Whoever brings a chatas has no kaparah through his korban until he does teshuvah and says viduy.' }],
    done: 'An olah stands in this same place. Whoever sees you here can’t tell which of the two you brought. The Torah gave them one place, so that nobody is put to shame.', ...by.heart });
  const told = { id: id('told'), type: 'do', points: 15, title: 'The kohen is coming back to you', ...give, verb: 'Listen to him', perform: 3, show: 'owner-heart', effect0: 'rise', src: [VY(4, 35), VY(6, '18-19'), MO(10, 3), MO(10, 7)], ask: '“Your chatas has been offered. Do you know who eats the meat?”',
    choices: [{ text: '“Male kohanim, here in the Azarah.”', id: null }, { text: '“My family and I.”', mark: ['My family and I'], miss: 'So it is with the meat of shelamim. The owner doesn’t eat from his chatas. It is for male kohanim, in the Azarah.' }],
    done: '“The kohen shall bring kaparah for him, for the aveirah that he did, and he will be forgiven.”' };
  const last = steps.at(-1).id;
  return steps.filter(s => !['seal', 'nesachim'].includes(s.id)).flatMap(s => {
    const k = Object.keys(own).find(x => s.id === id(x)), q = { ...s, ...own[k] }; if (s.id === last) Object.assign(q, { source: null, also: null, src: [TE(7, 4)], done: 'The Rambam writes about whoever did teshuvah: he is loved and dear to his Creator, as if he had never sinned.' });
    return k === 'semichah' ? [heart(s), q] : k === 'stand' ? [q, { ...told, ...by.told }] : s.id.endsWith('court') ? [q, purpose] : [q];
  });
}
export const helpers = [{ id: 'kohen', kind: 'kohen', at: 'owner-giveAt', name: 'The kohen', look: 27, face: 0, hidden: true }, { id: 'blood', kind: 'kohen', at: 'kohenSide', name: 'A kohen', look: 41, hidden: true }];
export const holds = (id = x => x) => [{ who: 'blood', kind: 'bowl', from: id('stand'), with: 1, tune: o => { const l = o.userData.fill; l.visible = true; l.position.y = .17; l.scale.set(.25, 1, .25); } }];
export function place({ spots: S, aims: A, routes: R }) {
  const m = S.meet; S['owner-giveAt'] = { x: m.x, z: m.z, y: m.y }; A['owner-give'] = { ...S['owner-giveAt'], y: m.y ?? 0 }; S.owner = { r: 2.4, y: m.y, ...S.owner }; if (R.semichah) { R.heart = R.semichah; delete R.semichah; }
}
export const base = { id: 'yisrael-chatas', type: 'chatas', beast: 'ewe', grave: true, gives: true, sheep: 'follow', title: 'Bring your chatas', finished: 'Your chatas has been offered', helpers, holds: holds() };

// ---- where the two kohanim are follows from the step, so going back in time and skipping both work
let seen = null;
export const system = { id: 'owner-chatas', tick(dt, w) {
  const m = w.mission, d = w.def, olah = d?.type === 'asham' /* its blood is thrown like that of an olah */, k = w.helper('kohen'), b = w.helper('blood'); if (!m || !d?.gives || !k || !b) { seen = null; return; }
  if (seen?.m === m && seen.i === m.i) return; const was = seen; seen = { m, i: m.i }; const at = id => d.steps.findIndex(s => s.id.replace(/^mishkan-/, '') === id), P = w.plan.spots, i = m.i, g = P['owner-giveAt'], t = P.tenufah, stand = at('stand'), told = at('told');
  // He has gone around to the ramp while the owner walked back. He goes up, and to the four corners, always to the right.
  if (i === stand || i === told && was?.i !== stand) { b.pose(null); b.hide(); }
  if (i === stand && olah) { const now = () => seen?.m === m && (seen.i === stand || seen.i === told), a = P.kohenSide, ne = P.neCorner, sw = P.swCorner, north = [sw.x, Math.min(ne.z, a.z)], fling = () => { b.pose('reach'); w.sound.fx('swish'); return w.wait(.6).then(() => b.pose(null)); };
    b.put(a.x, a.z, 0, a.y); b.show(); b.go([[ne.x, ne.z]], 6).then(() => now() && fling().then(() => now() && b.go([north, [sw.x, sw.z]], 9).then(() => now() && fling()))); }
  else if (i === stand) { const now = () => seen?.m === m && (seen.i === stand || seen.i === told), way = [P.rampFoot, P.corner0, P.corner1, P.corner2, P.corner3] /* the sovev is too narrow for the map of ways, so from corner to corner he goes straight */; b.put(P.rampFoot.x, P.rampFoot.z, 90, P.rampFoot.y); b.show();
    (async () => { for (let n = 1; n < way.length; n++) { const p = way[n - 1], q = way[n]; await b.go(n === 1 ? [...w.pick.path({ x: p.x, z: p.z, y: p.y }, q), q] : [q], 9.5); if (!now()) return; b.faceTo({ x: (P.corner0.x + P.corner2.x) / 2, z: (P.corner0.z + P.corner2.z) / 2 }); b.pose('reach'); await w.wait(.8); b.pose(null); if (!now()) return; } })(); }
  if (i > told || i < stand) b.hide();
  if (i <= at('purpose')) { k.put(g.x, g.z, 0, g.y); k.show(); }
  else if (i < stand) { if (was?.i === i - 1 && i === at('purpose') + 1 && k.g.visible) k.go([[t.x, t.z]], 6).then(() => { if (seen?.m === m && seen.i > at('purpose') && seen.i < told) k.hide(); }); else if (was?.i !== i - 1) k.hide(); }
  else if (i === stand) k.hide();
  else if (i === told) { k.put(t.x, t.z, 0, t.y); k.show(); k.go([[g.x, g.z]], 5).then(() => k.face(0)); }
  else if (!(k.g.visible && was?.i === i - 1)) { k.put(g.x, g.z, 0, g.y); k.show(); }
} };
