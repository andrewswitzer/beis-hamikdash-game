// Nadav and Avihu: Vayikra 9 and 10, with Rashi. The player is one of Yisrael, and stands in the courtyard on the eighth day.
// Nothing of how they died is shown. The two are seen only from behind, the screen closes, and the pasuk tells the rest in the dark.
import { q, ours, hear, act, dark, pause, begin, ref, aimAt } from './tell.js';
import { man, fire } from './cast.js';
import { eye } from './view.js';
import { T, std, mesh, metal, ease } from '../days/kit.js';
import { face, gesture } from '../../engine/actors.js';
const V = (c, n) => ref(`Vayikra ${c}:${n}`, `Leviticus.${c}.${n}`), at = (c, n) => `Vayikra ${c}:${n}`, R = n => ref(`Rashi, Vayikra 10:${n}`, `Rashi_on_Leviticus.10.${n}`);
const ME = { x: -8.5, z: 25 }, DOOR = -49.25, MID = 25;
let me = null;

function place(p) {
  Object.assign(p.spots, { 'story-start': { x: 12, z: 25, yaw: Math.PI / 2 }, 'story-stand': { ...ME, r: 2.4 } }); Object.assign(p.aims, { 'story-aharon': { x: -36, y: 1.6, z: 33 }, 'story-ohel': { x: DOOR, y: 3, z: MID } });
}
const pan = () => { const g = new T.Group(), m = metal('#c98a4b', .35); g.add(mesh(new T.CylinderGeometry(.3, .24, .16, 18), m, .3, 0, 0), mesh(new T.CylinderGeometry(.035, .035, .9, 8).rotateZ(Math.PI / 2), m, -.3, 0, 0), mesh(new T.SphereGeometry(.2, 12, 8).scale(1, .4, 1), std('#3a2c26', { roughness: 1, emissive: '#c4401a', emissiveIntensity: .5 }), .3, .08, 0)); return g; };
function stage(w, c) {
  if (w.body.userData.looks.kind !== 'man') w.wear('man');
  const people = []; for (let i = 0; i < 34; i++) { const x = -5.5 - (i % 3) * 3.1 + (i * .37 % 1), z = 4 + Math.floor(i / 3) * 3.9 + (i % 3) * .9; if (Math.hypot(x - ME.x, z - ME.z) > 2.8 && Math.abs(z - MID) > 2.2) people.push(c.add('man', man(20 + i * 4, i % 5 === 0), x, z, Math.PI, 0)); }
  const moshe = c.add('man', man(12, true), -38, 31, 0, 0), aharon = c.add('gadol', 5, -36, 33, 0, 0), two = [c.add('kohen', 31, -34, 37.5, Math.PI, 0), c.add('kohen', 38, -34, 39.5, Math.PI, 0)], left = [c.add('kohen', 45, -33.6, 41.5, 0, 0), c.add('kohen', 52, -33.6, 43.5, 0, 0)];
  const beam = c.thing(fire(23, 1.1, 1.7), DOOR + 1, 7.5, MID); beam.rotation.z = -Math.PI / 2; const top = c.thing(fire(26, 1.4, 2.6), -25, 9, MID); let on = 0, hands = 0, up = 0;
  me = { down: false, k: 0 }; const fall = v => { for (const f of people) { f.fall = v; if (!v) f.act(null); } };
  const s = begin({ me: 'You', people: {}, down: () => me.k > .4,
    bless(v) { hands = v ? 1 : 0; }, inside() { moshe.go([[-41, 27, 0], [-46.5, 26, 0], [-53, 25, 0]], 5); aharon.go([[-41, 24, 0], [-46.5, 24, 0], [-53, 24, 0]], 5); }, outside() { moshe.go([[-46, 26, 0], [-38, 20.5, 0, 0]], 5); aharon.go([[-46, 24, 0], [-37, 19, 0], [-34, 17.5, 0, 0]], 5); },
    fire(v) { on = v ? 1 : 0; if (v) w.sound.fx('fire'); }, fall() { me.down = true; fall(1); w.sound.fx('cloth'); },
    pans() { two.forEach((f, i) => { f.hold(pan(), .7, 1.9, 0); f.act('carry', .8); f.go([[-41, 30 - i * 2, 0], [-46.5, 26.2 - i * 2, 0], [-54, 26 - i * 2, 0]], 3.6).then(() => { f.g.visible = false; }); }); } });
  const shown = v => { for (const f of [moshe, aharon, ...left, ...two]) f.g.visible = v; };
  const set = {
    start() { shown(true); on = hands = 0; fall(0); me.down = false; two.forEach((f, i) => { f.hold(null); f.act(null); f.put(-34, 37.5 + i * 2, 0, 0); }); moshe.put(-38, 31, 0, 0); aharon.put(-34, 17.5, 0, 0); }, fallen() { on = 0; if (c.jump) me.k = 0; }, stand() { me.down = false; fall(0); on = 0; },
    after() { two.forEach(f => { f.hold(null); f.g.visible = false; }); on = 0; me.down = false; fall(0); moshe.put(-37, 21.6, -Math.PI / 2, 0); aharon.put(-37, 25, Math.PI / 2, 0); left.forEach((f, i) => f.put(-34 + i * 2, 38, Math.PI / 2, 0)); for (const f of [...people, aharon, ...left]) face(f.g, 'sad', 1e9); },
    weep() { set.after(); people.forEach((f, i) => { face(f.g, 'cry', 1e9); gesture(f.g, i % 3 ? 'weep' : 'cry', { hold: true }); }); } };
  eye.room = { x0: -48, x1: -1.6, z0: 1.6, z1: 48.4 }; eye.body = () => { const g = w.body, k = ease(me.k); g.userData.tilt.rotation.z = -1.42 * k; g.userData.tilt.position.set(-1.6 * k, .42 * k, 0); };
  s.weep = () => set.weep();
  return { run: { set: n => set[n]?.() }, tick(dt, t) {
    me.k += Math.sign((me.down ? 1 : 0) - me.k) * Math.min(Math.abs((me.down ? 1 : 0) - me.k), dt * 1.3); if (w.live && w.me.v > .5) me.down = false; beam.userData.up(dt, t, on); top.userData.up(dt, t, on); up += (hands - up) * Math.min(1, dt * 2.5);
    if (up > .02) { const b = aharon.g.userData.bones; for (const a of [b.aL, b.aR]) a.rotation.z += 1.75 * up; for (const f of [b.fL, b.fR]) f.rotation.z += .5 * up; }
  }, end() { eye.body = eye.room = null; w.body.userData.tilt.rotation.z = 0; w.body.userData.tilt.position.set(0, 0, 0); } };
}
const court = () => aimAt([-6.6, 6.4, 20.5], [-38, 3, 27], [-.2, 0, .05]), near = () => aimAt([-28.8, 3.6, 13.6], [-35, 2.4, 18], [-.1, 0, .05]), ohel = () => aimAt([-20, 6.6, 40.5], [-47, 4, 25], [-.25, 0, -.1]), flames = () => aimAt([-7.4, 5.2, 34], [-30, 8.5, 25], [.1, .1, 0]), two = () => aimAt([-24.5, 5.4, 42.5], [-43, 2.4, 29.5], [-.45, 0, -.3]), quiet = () => aimAt([-27.6, 4.2, 33.5], [-37, 2.2, 23.6], [-.06, 0, -.05]), all = () => aimAt([-19, 5.6, 14], [-7.5, 1.6, 27], [-.08, .05, 0]);
export default {
  id: 'story-nadav', prefs: { 'mishkan-place': 'midbar' }, kind: 'Tanach', building: 'mishkan', role: 'yisrael', name: 'Nadav and Avihu', what: 'You stand with all Yisrael in the courtyard, on a day of joy that turns to mourning', from: 'Vayikra 9-10',
  make: () => ({
    title: 'Nadav and Avihu', grave: true, finished: 'All Yisrael cried for them', start: 'story-start', hour: 4, crowd: () => false, place, stage, introSrc: [V(9, 1), V(9, 5), R(1)],
    intro: 'It is the eighth day, after the seven days of the miluim. The Mishkan is standing, and today Aharon and his sons begin their avodah. You are one of Yisrael, and you come to stand before Hashem.',
    steps: [
      hear('stand', 'story-stand', 'Go and stand with all Yisrael', [q('ויהי ביום השמיני קרא משה לאהרן ולבניו ולזקני ישראל', 'On the eighth day Moshe called Aharon and his sons, and the elders of Yisrael', at(9, 1), { view: court }), q('ויקרבו כל העדה ויעמדו לפני ה׳', 'The whole people came near, and stood before Hashem', at(9, 5), { view: all }), ours('Aharon has brought the korbanos of the day.', null, { view: court })], { points: 10, effect0: 'story-set:start', src: [V(9, 1), V(9, 5)] }),
      act('bless', 'story-stand', 'Look at Aharon', 'Aharon turns to the people', [s => s.bless(true), q('וישא אהרן את ידו אל העם ויברכם', 'Aharon lifted his hands toward the people, and blessed them', at(9, 22), { view: near }), s => s.bless(false), s => s.inside(), pause(2.4, ohel), q('ויבא משה ואהרן אל אהל מועד', 'Moshe and Aharon went into the Ohel Moed', at(9, 23), { view: ohel }), s => s.outside(), q('ויצאו ויברכו את העם', 'And they came out, and blessed the people', at(9, 23), { view: ohel })], { aim: 'story-aharon', src: [V(9, 22), V(9, 23)] }),
      hear('fire', 'story-stand', 'Look at the Mizbeach', [s => s.fire(true), pause(1.6, flames), q('ותצא אש מלפני ה׳ ותאכל על המזבח את העלה ואת החלבים', 'Fire came out from before Hashem, and consumed the olah and the chelev on the Mizbeach', at(9, 24), { view: flames })], { src: [V(9, 24)], done: 'What the fire looked like is a guess.' }),
      act('fall', 'story-stand', 'Think', 'Everybody has seen it', [], { aim: 'story-ohel', ask: 'Fire has come out from before Hashem, onto the Mizbeach. What do you do?', choices: [{ text: 'Cry out for joy, and fall on my face', id: null }, { text: 'Go closer, to see it better', mark: ['Go closer'], miss: 'Nobody went closer. The pasuk says that they cried out for joy, and fell on their faces.' }], src: [V(9, 24)] }),
      act('joy', 'story-stand', 'Fall on your face', 'Fall down with all the people', [s => s.fall(), pause(1.2, all), q('וירא כל העם וירנו ויפלו על פניהם', 'All the people saw it, and cried out for joy, and fell on their faces', at(9, 24), { view: all }), pause(1.2)], { aim: 'story-ohel', points: 15, effect: 'story-set:stand', src: [V(9, 24)] }),
      hear('pans', 'story-stand', 'Stand up, and look', [s => s.pans(), q('ויקחו בני אהרן נדב ואביהוא איש מחתתו', 'The sons of Aharon, Nadav and Avihu, each took his pan', at(10, 1), { view: two }), q('ויתנו בהן אש וישימו עליה קטרת', 'They put fire in them, and laid ketores on it', at(10, 1), { view: two }), q('ויקריבו לפני ה׳ אש זרה אשר לא צוה אתם', 'And they brought before Hashem a strange fire, which He had not commanded them', at(10, 1), { view: two }), pause(1.5)], { src: [V(10, 1)] }),
      hear('told', 'story-stand', 'The screen has closed', [dark(s => s.hush?.(), [q('ותצא אש מלפני ה׳', 'Fire came out from before Hashem', at(10, 2)), q('וימתו לפני ה׳', 'And they died before Hashem', at(10, 2)), pause(2.5), ours('The game does not show this.')])], { effect: 'story-set:after', src: [V(10, 2)] }),
      act('aharon', 'story-stand', 'Look at Aharon', 'Moshe speaks to his brother', [q('ויאמר משה אל אהרן הוא אשר דבר ה׳ לאמר בקרבי אקדש', 'Moshe said to Aharon: “This is what Hashem spoke of: through those who are close to Me I will be made holy”', at(10, 3), { view: quiet }), q('עכשיו רואה אני שהם גדולים ממני וממך', '“Now I see that they were greater than I and you”', 'Rashi, Vayikra 10:3', { view: quiet }), q('וידם אהרן', 'And Aharon was silent', at(10, 3), { view: quiet }), pause(4, quiet)], { aim: 'story-aharon', src: [V(10, 3), R(3)], done: 'Rashi: Aharon was rewarded for his silence.' }),
      act('mourn', 'story-stand', 'Think', 'The courtyard is quiet', [], { aim: 'story-aharon', ask: 'Aharon’s two sons have died. You hardly knew them. What do you do?', choices: [{ text: 'Cry for them, together with everybody', id: null }, { text: 'Go home. It is the family’s sorrow, not mine', mark: ['not mine'], miss: 'Moshe said that the whole house of Yisrael should cry for them, and he called all of Yisrael the brothers of Aharon and his sons.' }], src: [V(10, 6)] }),
      act('weep', 'story-stand', 'Cry with them', 'Stand with all Yisrael', [s => s.weep(), q('ואחיכם כל בית ישראל יבכו את השרפה אשר שרף ה׳', '“And your brothers, the whole house of Yisrael, shall cry over the fire that Hashem has burned”', at(10, 6), { view: all }), pause(2, all)], { aim: 'story-ohel', points: 15, effect: 'story-set:weep', src: [V(10, 6)] }),
      hear('law', 'story-stand', 'What was said to Aharon', [q('וידבר ה׳ אל אהרן לאמר', 'And Hashem spoke to Aharon', at(10, 8), { view: quiet }), q('יין ושכר אל תשת אתה ובניך אתך בבאכם אל אהל מועד', '“Do not drink wine or strong drink, you and your sons with you, when you come into the Ohel Moed”', at(10, 9), { view: quiet }), q('שנתיחד עמו הדבור', 'That Hashem spoke to him by himself', 'Rashi, Vayikra 10:3', { view: quiet }), ours('That was his reward for being silent.')], { points: 10, src: [V(10, 8), V(10, 9), R(3), R(2)], done: 'Why did they die? Rashi brings two answers: Rabbi Eliezer says that they decided a halacha in front of Moshe, their rebbi, and Rabbi Yishmael says that they went in after drinking wine.' })] }),
};
