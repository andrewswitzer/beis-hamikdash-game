// People who need an answer, and do what they are told. Good advice and they go on; bad advice and they try it, it goes wrong, and they come back to the player.
// An answer with `back` runs that effect; while it plays the player waits, and then speaks to the same person again about `ask`. What is a guess stands in NOTES.md.
import { R, M, go, day, mesh, std, metal, lathe, T } from '../days/kit.js';
import { gesture } from '../days/more.js';
import { PROPS } from '../../engine/acts.js';
import { outfit, skinned } from '../../people/figure.js';
const PI = Math.PI, deg = a => a * PI / 180, sef = (n, b, c, h) => [`${n} ${c}:${h}`, `https://www.sefaria.org/${b}.${c}.${h}`], mt = 'Mishneh_Torah%2C_';
const ber = (c, h) => sef('Mishnah Berachos', 'Mishnah_Berakhot', c, h), bik = (c, h) => sef('Mishnah Bikkurim', 'Mishnah_Bikkurim', c, h), shk = (c, h) => sef('Rambam, Shekalim', `${mt}Sheqel_Dues`, c, h), fruit = (c, h) => sef('Rambam, Bikkurim', `${mt}First_Fruits_and_other_Gifts_to_Priests_Outside_the_Sanctuary`, c, h);
const korban = (c, h) => sef('Rambam, Maaseh Hakorbanos', `${mt}Sacrificial_Procedure`, c, h), salt = (c, h) => sef('Rambam, Issurei Mizbeach', `${mt}Things_Forbidden_on_the_Altar`, c, h), error = (c, h) => sef('Rambam, Shegagos', `${mt}Offerings_for_Unintentional_Transgressions`, c, h);

// ---- one talk. `who` is the helper, and the place to stand is `people-<who>`.
const meet = (who, title, o) => ({ id: who, type: 'do', points: 25, title, at: `people-${who}`, verb: 'Talk to him', hold: 0, with: who, effect: `people-${who}`, ...o });
const person = (id, name, o) => ({ id, kind: 'man', at: `people-${id}At`, name, voice: name, ...o }); // one voice for whoever it is, in the talk and in the bubbles
// A spot for a person, and one for the player `side` amos away from him.
const pair = (p, id, x, z, dx, dz, y) => { p.spots[`people-${id}At`] = { x, z, ...(y != null && { y }) }; p.spots[`people-${id}`] = { x: x + dx, z: z + dz, r: 2.6, ...(y != null && { y }) }; };
const clear = (p, list, r = 6) => { p.people = p.people.filter(q => !list.some(([x, z]) => Math.hypot(q[0] - x, q[1] - z) < r)); };

// ---- what every stage needs: walking, which is done at once when the player goes back in time, and looking at whoever talks to them
function stage(w, c) {
  const busy = new Set(), h = id => w.helper(id), s = {
    h,
    walk(id, path, speed, then) { const q = h(id), e = path.at(-1); if (!q) return; if (c.jump) { q.put(e[0], e[1]); return then?.(); } busy.add(id); q.go(path, speed).then(() => { busy.delete(id); then?.(); }); },
    say(id, text, act = 'talk') { if (c.jump) return; h(id)?.say(text); gesture(h(id).g, act); },
    face(id, a) { h(id)?.face(a); }, wait(t, f) { c.after(t, f); },
    back() { if (w.mission) w.mission.away = 0; }, // he is here again, and can be spoken to
    still(id, on = true) { on ? busy.add(id) : busy.delete(id); },
    tick(ids) { for (const id of ids) { const q = h(id); if (q && !busy.has(id) && Math.hypot(q.g.position.x - w.me.x, q.g.position.z - w.me.z) < 7) q.faceTo(w.me); } },
  };
  return s;
}


// ---- at the gate of Har Habayis, and inside it
const GATE = 10; // the eastern one of the two Chuldah gates
const gate = {
  place(p) {
    const z = p.spots.chuldahEast.z + 1; p.chuldahZ = z; pair(p, 'shoes', GATE - 5, z + 15, -1.6, 2.6); pair(p, 'avel', GATE - 14, z - 27, 2.8, 1.2); pair(p, 'boy', GATE + 3, z - 84, -2.6, 1.6);
    Object.assign(p.spots, { 'people-start': { x: -6, z: z + 44, yaw: -.2 }, 'people-leviAt': { x: GATE + 3.4, z: z + 2, y: 0 }, 'people-fatherAt': { x: GATE + 8, z: z - 88 }, 'people-in': { x: GATE, z: z - 9, r: 5 } }); clear(p, [[GATE - 5, z + 15], [GATE - 14, z - 27], [GATE + 3, z - 84]]);
  },
  stage(w, c) {
    const s = stage(w, c), z = w.plan.chuldahZ, man = w.plan.spots['people-shoesAt'], av = w.plan.spots['people-avelAt'], boy = w.plan.spots['people-boyAt'];
    const staff = PROPS.staff(), bag = PROPS.pouch(), shoes = PROPS.shoes(), g = s.h('shoes')?.g, u = g?.userData; let on = null; if (g) { staff.position.set(.02, -.17, 0); u.bones.hR.add(staff); bag.position.set(.26, -.12, .3); u.bones.hips.add(bag); on = skinned(outfit('man', ['shoeL', 'shoeR'])[1], u.mat, null, u.mesh.skeleton, 3.4); u.tilt.add(on); }
    const leave = () => { if (on) on.visible = false; c.thing(shoes, GATE + 11.4, 0, z + 6.6, PI / 2); c.thing(bag, GATE + 12.6, 0, z + 6.4); c.thing(staff, GATE + 13.8, 1.62, z + 5.9); staff.rotation.set(-.2, 0, 0); }, home = [[GATE - 2, z + 8], [man.x, man.z]];
    let bows = 0; s.still('levi'); s.still('father');
    return { run: {
      // He goes in as he is, and the Levi at the gate sends him back.
      'try-in'() { s.walk('shoes', [[GATE, z + 8], [GATE + .4, z + 4.4]], 5, () => { s.say('levi', 'Shalom! Not with the stick. And not with the shoes.'); s.wait(2.6, () => s.walk('shoes', home, 5, s.back)); }); },
      'try-quiet'() { s.walk('shoes', [[GATE, z + 8], [GATE + .4, z + 4.4]], 2.2, () => { s.say('levi', 'Shalom! I can’t hear you, but I can see you.'); s.wait(2.6, () => s.walk('shoes', home, 5, s.back)); }); },
      shoes() { s.walk('shoes', [[GATE + 2, z + 12], [GATE + 12.4, z + 9]], 5, () => { leave(); if (c.jump) return s.h('shoes').put(GATE + 24, z - 20, 0); s.wait(.8, () => s.walk('shoes', [[GATE, z + 11], [GATE, z - 8], [GATE + 24, z - 20], [GATE + 60, z - 24]], 5)); }); },
      comes() { const q = s.h('avel'); if (!q) return; if (c.jump) { q.show(); return q.put(av.x, av.z, 180); } q.put(GATE - 2.4, z + 12, 90); q.show(); w.mission.away = 20; s.walk('avel', [[GATE - 2.4, z - 9], [GATE - 6, z - 20], [av.x, av.z]], 5, () => { q.pose('stoop', .16); s.back(); }); },
      'try-right'() { const q = s.h('avel'); q.pose(null); s.walk('avel', [[av.x + 7, av.z - 2]], 2.6, () => s.wait(1.4, () => s.walk('avel', [[av.x, av.z]], 2.2, () => { q.pose('stoop', .16); s.back(); }))); },
      'try-past'() { const q = s.h('avel'); s.walk('avel', [[av.x - 9, av.z - 1]], 2.2, () => s.wait(1.6, () => s.walk('avel', [[av.x, av.z]], 2.2, s.back))); },
      avel() { s.h('avel')?.pose(null); s.walk('avel', [[av.x - 30, av.z - 4], [av.x - 70, av.z - 6]], 3); },
      'try-seven'() { s.walk('boy', [[boy.x + 4.4, boy.z - 3]], 6, () => { s.say('boy', 'Five, six, seven... eight!', 'show'); s.wait(2.4, () => s.walk('boy', [[boy.x, boy.z]], 6, s.back)); }); },
      'try-ten'() { s.walk('boy', [[boy.x + 4.4, boy.z - 3]], 6, () => { s.say('boy', 'Nine, ten... Abba, stop! I have no more fingers!', 'show'); s.wait(2.8, () => s.walk('boy', [[boy.x, boy.z]], 6, s.back)); }); },
      boy() { bows = -1; const F = [[GATE + 20, z - 88], [GATE + 46, z - 88]]; s.walk('father', F, 3.4); s.h('father')?.pose(null); s.walk('boy', F.map(([x, q]) => [x - 2.4, q + 1.6]), 3.8); },
    }, tick(dt, t) { s.tick(['shoes', 'avel', 'boy']); const f = s.h('father'), b = s.h('boy'); if (b && !b.small) { b.small = true; b.g.scale.multiplyScalar(.68); } if (f && bows >= 0) f.pose('bow', Math.sin(t * .9) > .1 ? 1 : 0); } };
  },
};
const gateOf = role => () => ({
  title: 'Meet the people at the gate', finished: 'You are in, and so are they', again: 'Meet them again', start: 'people-start', hour: .6, crowd: .5, place: gate.place, stage: gate.stage, introSrc: [M.mid(2, 2), R.beis(7, 2)],
  intro: role === 'kohen' ? 'You are a kohen on your way up in the morning. You are still in your ordinary clothes, and the bigdei kehunah are waiting inside. But people see a kohen, and they have questions. They will do just what you tell them, so think before you answer.' : 'You are on your way up to the Beis Hamikdash in the morning. Some of the people at the gate have never been here before, and they will do just what you tell them. So think before you answer.',
  helpers: [person('shoes', 'A man with a stick', { face: -60 }), { id: 'levi', kind: 'levi', at: 'people-leviAt', face: -90, name: 'The Levi at the gate', voice: 'The Levi at the gate' }, person('avel', 'A man who walks alone', { face: 180, hidden: true }), person('boy', 'A boy who counts', { kind: 'youth', face: 0 }), person('father', 'His father', { face: 90 })],
  steps: [
    meet('shoes', 'A man stands outside the gate with his stick and his bag', { src: [ber(9, 5), R.beis(7, 2)], ask: '“I came straight from the road. This is my stick, this is my money belt, and these are my good shoes. Can I go in like this?”', choices: [
      { text: '“Go right in. They will be happy to see you.”', back: 'people-try-in', says: 'He thanks you, and goes straight to the gate.', title: 'He is back. Talk to him again', ask: '“The Levi sent me back,” he says. “He was very friendly, and he sent me back. What did I do?”' },
      { text: '“Leave the stick, the belt and the shoes out here.”', id: null },
      { text: '“Go in, but walk quietly.”', back: 'people-try-quiet', says: 'He goes to the gate on the tips of his toes.', title: 'He is back. Talk to him again', ask: '“I was as quiet as a cat,” he says, “and he still sent me back. What does he want from me?”' }], done: '“My good shoes? Well, where I’m going they can’t come along.” He puts everything down by the wall, and wipes the dust off his feet.' }),
    go('gate', 'people-in', 'Go in, and go around to the right', { src: [M.mid(2, 2)], done: 'Everybody comes in and goes around to the right. Almost everybody.' }),
    meet('avel', 'One man goes around to the left. Ask him why', { verb: 'Ask him why', effect0: 'people-comes', src: [M.mid(2, 2), R.beis(7, 3)], ask: 'You ask him why he goes to the left. He looks at the ground. “Because I am an avel,” he says.', choices: [
      { text: '“May He who dwells in this House comfort you.”', id: null },
      { text: '“The right is that way.”', back: 'people-try-right', says: 'He takes a few steps to the right, and stops.', title: 'He turned around. Talk to him again', ask: '“I know where the right is,” he says quietly. “An avel goes to the left, so that people will see it and ask him.”' },
      { text: 'Nod, and say nothing', back: 'people-try-past', says: 'He goes on alone. Then he stops.', title: 'He is coming back to you. Talk to him again', ask: '“You asked me,” he says, “and then you said nothing. I go this way so that somebody will say something.”' }], done: 'He lifts his head for the first time. “Thank you,” he says. Everyone who meets him today will say it to him too.' }),
    meet('boy', 'A boy by the soreg is counting on his fingers', { src: [M.mid(2, 3), M.shek(6, 1)], ask: '“My father bowed again! How many times do people bow here?”', choices: [
      { text: '“Seven, I think.”', back: 'people-try-seven', says: 'He runs to his father and counts out loud.', title: 'The boy is back. Talk to him again', ask: '“That was eight,” he says. “You said that you think. Can you also know?”' },
      { text: '“Ten. Your fingers are enough.”', back: 'people-try-ten', says: 'He runs to his father and holds up both hands.', title: 'The boy is back. Talk to him again', ask: '“I have no fingers left,” he says, “and my father isn’t finished.”' },
      { text: '“Thirteen. You will need three of my fingers.”', id: null }], done: 'The Greek kings broke through the soreg in thirteen places. They were closed again, and across from each of them people bow. He runs after his father: “Abba! I know how many!”' }),
  ] });

// ---- in the Ezras Nashim, by the thirteen chests
const ROW = { x: 62, z: 88, n: 13, step: 2.2 }, chestX = i => ROW.x + (ROW.n - 1 - i) * ROW.step;
const chest = () => { const g = lathe([[0, 0], [.7, 0], [.74, .12], [.66, .7], [.34, 1.25], [.16, 1.6], [.2, 1.72], [.13, 1.72], [.1, 1.5]], std('#9a7b45', { metalness: .55, roughness: .42, side: T.DoubleSide })); return g; };
const plate = text => { const k = document.createElement('canvas'); k.width = 256; k.height = 64; const x = k.getContext('2d'); x.fillStyle = '#efe3c4'; x.fillRect(0, 0, 256, 64); x.fillStyle = '#2e2212'; x.font = 'bold 38px "Frank Ruhl Libre", "David", serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'; x.fillText(text, 128, 35); const t = new T.CanvasTexture(k); t.colorSpace = T.SRGBColorSpace; return new T.Mesh(new T.PlaneGeometry(1.7, .42), new T.MeshStandardMaterial({ map: t, roughness: .9 })); };
const nashim = {
  place(p) {
    const { EN } = p.levels; pair(p, 'shekel', chestX(1) - 3.4, ROW.z - 5, -2, -2, EN); pair(p, 'apples', 56, 66, 2.6, -1, EN); pair(p, 'poor', 98, 64, -2.6, 1, EN);
    Object.assign(p.spots, { 'people-start': { x: 114, z: 70, yaw: PI / 2, y: EN }, 'people-takerAt': { x: 40, z: 56, y: EN }, 'people-friendAt': { x: 108, z: 78, y: EN } });
    p.guard({ x0: ROW.x - .8, x1: chestX(0) + .8, z0: ROW.z - .8, z1: ROW.z + .8, y0: EN, y1: EN + 3 }); clear(p, [[chestX(1) - 3, ROW.z - 4], [56, 66], [98, 64], [40, 56], [108, 78], [66, 88], [75, 88], [84, 88]]);
  },
  stage(w, c) {
    const s = stage(w, c), { EN } = w.plan.levels, A = id => w.plan.spots[`people-${id}At`], sh = A('shekel'), ap = A('apples'), po = A('poor'), Z = ROW.z - 2.2;
    ['תקלין חדתין', 'תקלין עתיקין', 'קינין', 'גוזלי עולה', 'עצים', 'לבונה', 'זהב לכפורת', ...Array(6).fill('נדבה')].forEach((t, i) => { const g = c.thing(chest(), chestX(i), EN, ROW.z), q = plate(t); q.position.set(0, .5, -.76); q.rotation.y = PI; g.add(q); });
    const basket = new T.Group(); basket.add(lathe([[0, 0], [.42, 0], [.56, .42], [.6, .44], [.5, .42], [.38, .05], [0, .05]], std('#a67c43', { roughness: 1, side: T.DoubleSide }))); for (let i = 0; i < 11; i++) { const a = i * 2.4, r = i ? .14 + .1 * (i % 3) : 0; basket.add(mesh(new T.SphereGeometry(.13, 12, 9), std(i % 3 ? '#b3382b' : '#b9a23a', { roughness: .45 }), Math.cos(a) * r, .4 + (i % 2) * .07, Math.sin(a) * r)); }
    const f = s.h('apples')?.g; if (f) { basket.position.set(.72, 1.72, 0); f.add(basket); s.h('apples').pose('reach', .8); } s.still('taker'); s.still('friend');
    return { run: {
      'try-new'() { s.walk('shekel', [[chestX(0), Z]], 4.6, () => { s.face('shekel', -90); s.say('shekel', 'It says: new shekalim. Of this year!', 'show'); s.wait(2.6, () => s.walk('shekel', [[sh.x, sh.z]], 4.6, s.back)); }); },
      'try-late'() { s.walk('shekel', [[chestX(1), Z], [chestX(1) - 1, Z - .2]], 3, () => { s.face('shekel', -90); s.wait(2.2, () => s.walk('shekel', [[sh.x, sh.z]], 4.6, s.back)); }); },
      shekel() { s.walk('shekel', [[chestX(1), Z + .3]], 4.6, () => { s.still('shekel'); s.face('shekel', -90); if (c.jump) return; s.h('shekel').pose('reach', .9); s.wait(.7, () => { w.sound.coins?.(); s.h('shekel').pose(null); }); s.wait(2.4, () => s.walk('shekel', [[chestX(1), Z - 6], [100, 72], [136, 68]], 5)); }); },
      'try-taker'() { const t = A('taker'); s.walk('apples', [[t.x + 2.6, t.z + 1]], 6, () => { s.say('taker', 'They smell wonderful! Do you grow anything else?'); s.wait(2.8, () => s.walk('apples', [[ap.x, ap.z]], 6, s.back)); }); },
      'try-large'() { const t = A('taker'); s.walk('apples', [[t.x + 2.6, t.z + 1]], 6, () => { s.say('taker', 'So big! Is this a fig?'); s.wait(2.6, () => s.walk('apples', [[ap.x, ap.z]], 6, s.back)); }); },
      apples() { s.walk('apples', [[74, 70], [110, 67], [140, 67.5]], 6); },
      'try-borrow'() { const t = A('friend'); s.walk('poor', [[t.x - 2.2, t.z - 1]], 4.6, () => { s.say('friend', 'Gladly! As soon as my brother pays me back.', 'shrug'); s.wait(2.8, () => s.walk('poor', [[po.x, po.z]], 4, s.back)); }); },
      'try-nothing'() { s.walk('poor', [[po.x + 14, po.z + 1]], 4.6, () => s.wait(1.6, () => s.walk('poor', [[po.x, po.z]], 3.4, s.back))); },
      poor() { s.walk('poor', [[po.x + 12, po.z + 3], [140, 67.5]], 6.4); },
    }, tick() { s.tick(['shekel', 'apples', 'poor']); } };
  },
};
const nashimOf = role => () => ({
  title: 'Answer people in the Ezras Nashim', finished: 'Three people know where to go now', again: 'Answer them again', start: 'people-start', hour: 2.4, crowd: .5, place: nashim.place, stage: nashim.stage, introSrc: [M.shek(6, 5), bik(1, 3)],
  intro: `${role === 'kohen' ? 'You have a free hour between one avodah and the next' : 'You are early today'}, and the Ezras Nashim is full of people who are looking for something. They will do just what you tell them, so think before you answer.`,
  helpers: [person('poor', 'A man who counts his coins twice', { face: 180 }), person('friend', 'His neighbor', { face: 150 }), person('shekel', 'A man with one coin', { face: 90 }), person('apples', 'A farmer with a basket', { face: 20 }), { id: 'taker', kind: 'kohen', at: 'people-takerAt', face: 0, name: 'A kohen', voice: 'A kohen' }],
  steps: [
    meet('poor', 'A man is counting his coins, and then he counts them again', { src: [['Vayikra 5:11', 'https://www.sefaria.org/Leviticus.5.11'], error(10, 4)], ask: '“I was tamei, and I forgot it, and I went into the Mikdash. Now I have to bring a korban. A lamb I can’t buy. Two birds I can’t buy either. Is there nothing for me?”', choices: [
      { text: '“Borrow the money for a lamb.”', back: 'people-try-borrow', says: 'He goes to ask his neighbor.', title: 'He is back. Talk to him again', ask: '“He will lend me the money when his brother pays him,” he says. “His brother never pays. Is there really nothing that a poor man can bring?”' },
      { text: '“Then you don’t have to bring anything.”', back: 'people-try-nothing', says: 'He goes toward the gate, more and more slowly.', title: 'He turned around. Talk to him again', ask: '“I was almost at the gate,” he says. “But I did go in when I was tamei. I want to bring something. What can I bring?”' },
      { text: '“Bring flour. A tenth of an eifah.”', id: null }], done: '“Flour!” he says. “Flour I can buy.” For this chatas the Torah asks of everyone what he can afford: an animal, or two birds, or fine flour.' }),
    meet('shekel', 'A man stands by the thirteen chests with one coin', { src: [M.shek(6, 5), shk(2, 2)], ask: '“I am ashamed to say it,” he says. “I never gave my half shekel last year. There are thirteen chests here! Where does it go?”', choices: [
      { text: '“Into the one that says ‘old shekalim’.”', id: null },
      { text: '“Into the one that says ‘new shekalim’.”', back: 'people-try-new', says: 'He goes up to the first chest, and reads what it says.', title: 'He is back. Talk to him again', ask: '“New ones are of this year,” he says. “Mine is a whole year late. Is there also a place for people like me?”' },
      { text: '“Nowhere. You are too late.”', back: 'people-try-late', says: 'He puts the coin away, and walks slowly past the chests.', title: 'He read something, and is coming back. Talk to him again', ask: '“The second one says ‘old shekalim’,” he says. “Somebody thought of me! So why did you say that I am too late?”' }], done: 'The coin falls in. “A whole year I was afraid to ask,” he says, “and there was a chest for it all the time.”' }),
    meet('apples', 'A farmer lets everybody smell his basket', { src: [bik(1, 3), fruit(2, 2)], ask: '“The first apples of my orchard! Smell them! I am bringing them as bikkurim. Where do I go?”', choices: [
      { text: '“To the kohen over there.”', back: 'people-try-taker', says: 'He carries his basket straight to the kohen.', title: 'The farmer is back. Talk to him again', ask: '“He smelled them, and he gave them back,” he says. “He asked me if I grow anything else. What is wrong with apples?”' },
      { text: '“Bikkurim come only from the seven kinds. Do you have figs?”', id: null },
      { text: '“Bring only the biggest ones.”', back: 'people-try-large', says: 'He puts the biggest ones on top, and runs to the kohen.', title: 'The farmer is back. Talk to him again', ask: '“They were the biggest he ever saw,” he says. “And then he asked me if it is a fig! Does it look like a fig?”' }], done: 'Wheat, barley, grapes, figs, pomegranates, olives and dates. “I have one fig tree,” he says. “The apples are for my children, then. They will be happy that I asked you.”' }),
  ] });

// ---- in the Azarah, with kohanim who are new
const azarah = {
  place(p) {
    const { EK, AZ } = p.levels; pair(p, 'turn', -24, AZ + 70, -2.6, 1, EK); pair(p, 'salt', -45, AZ + 68, 2.6, 1, EK); pair(p, 'cloth', -28, AZ - 13, 2.4, -1.6, EK);
    Object.assign(p.spots, { 'people-oldAt': { x: -35, z: AZ + 74, y: EK }, 'people-memunehAt': { x: -18, z: AZ - 22, y: EK } }); clear(p, [[-24, AZ + 70], [-28, AZ + 60], [-45, AZ + 68], [-28, AZ - 13], [-35, AZ + 74], [-18, AZ - 20]], 7);
  },
  stage(w, c) {
    const s = stage(w, c), { EK, AZ } = w.plan.levels, A = id => w.plan.spots[`people-${id}At`], tu = A('turn'), sa = A('salt'), cl = A('cloth'), me = A('memuneh');
    const cloth = c.thing(mesh(new T.BoxGeometry(2.1, .16, 1.8), std('#6f8fb8', { roughness: 1 }), 0, .08, 0), cl.x, EK, cl.z, .2), limb = PROPS.portion(), g = s.h('salt')?.g; cloth.receiveShadow = true; if (g) { limb.position.set(.72, 1.95, 0); g.add(limb); s.h('salt').pose('reach', .9); }
    const bowl = PROPS.bowl(), b = s.h('cloth')?.g; if (b) { bowl.position.set(.7, 1.95, 0); if (bowl.userData.fill) bowl.userData.fill.visible = false; b.add(bowl); s.h('cloth').pose('reach', .8); } s.still('old'); s.still('memuneh');
    const box = (x, z) => [[x, z - 5], [x + 5, z - 5], [x + 5, z - 11], [x - 5, z - 11], [x - 5, z - 5], [x - 1, z - 5], [x, z]]; // up the ramp, right, all the way around and down on the left. Here it is only the floor
    return { run: {
      'try-left'() { s.walk('turn', [[tu.x, tu.z - 4], [tu.x - 4.6, tu.z - 4], [tu.x - 8.6, tu.z + 2]], 4.6, () => { s.say('old', 'Oho! Young man, everybody goes around to the right!', 'explain'); s.wait(2.8, () => s.walk('turn', [[tu.x, tu.z]], 4.6, s.back)); }); },
      'try-free'() { s.walk('turn', [[tu.x + 4, tu.z - 2], [tu.x - 4, tu.z - 3], [tu.x + 4, tu.z - 4], [tu.x - 3, tu.z - 4], [tu.x, tu.z]], 6.5, s.back); },
      turn() { s.walk('turn', [...box(tu.x, tu.z)], 4.6, () => { if (!c.jump) s.h('turn').pose(null); }); },
      'try-bare'() { s.walk('salt', [[-42, AZ + 63], [-42, AZ + 57]], 4, () => { s.say('old', 'Stop! Where is the salt?', 'show'); s.wait(2.2, () => s.walk('salt', [[-42, AZ + 63], [sa.x, sa.z]], 4.6, s.back)); }); },
      'try-pasul'() { s.walk('salt', [[-38.4, AZ + 72.4]], 4, () => { s.say('old', 'Even one grain is enough, if that was all. But who salts meat like that?', 'laugh'); s.wait(4, () => s.walk('salt', [[sa.x, sa.z]], 4.6, s.back)); }); },
      salt() { s.walk('salt', [[-42, AZ + 63], [-42, AZ + 52]], 4.6, () => s.still('salt')); },
      'try-clean'() { s.walk('memuneh', [[cl.x + 2.6, cl.z + 2.4]], 5, () => { s.h('memuneh').faceTo(cl); s.say('memuneh', 'What are you standing on? Not like that.', 'show'); s.wait(2.6, () => { s.walk('memuneh', [[me.x, me.z]], 5); s.back(); }); }); },
      'try-winter'() { gesture(s.h('cloth').g, 'think'); s.wait(2.4, s.back); },
      cloth() { s.walk('cloth', [[cl.x - .4, cl.z + 2.2]], 3, () => { cloth.position.set(cl.x + 1.4, EK, cl.z - 4.6); if (!c.jump) gesture(s.h('cloth').g, 'shrug'); }); },
    }, tick() { s.tick(['turn', 'salt', 'cloth']); } };
  },
};
const azarahOf = () => ({
  title: 'Help the new kohanim', finished: 'Tomorrow they will help somebody else', again: 'Help them again', start: 'kohenStart', hour: 1.6, crowd: .4, place: azarah.place, stage: azarah.stage, introSrc: [korban(7, 11), R.bias(5, 17)],
  intro: 'A new beis av came this morning, and some of them have never done it before. Nobody likes to ask the memuneh, so they ask you. They will do just what you tell them, so think before you answer.',
  helpers: ['turn', 'salt', 'cloth', 'old', 'memuneh'].map((id, i) => ({ id, kind: 'kohen', at: `people-${id}At`, face: [180, 0, 60, 90, 180][i], name: ['A kohen on his first day', 'A kohen with a limb in his hands', 'A young kohen with cold feet', 'An old kohen', 'The memuneh'][i] })).map(h => ({ ...h, voice: h.name })),
  steps: [
    meet('salt', 'A kohen at the foot of the ramp is looking at his empty hand', { src: [salt(5, 11), salt(5, 12), salt(5, 13)], ask: '“One grain of salt is left,” he says. “One! And I have to bring up this limb.”', choices: [
      { text: '“Then bring it up without salt.”', back: 'people-try-bare', says: 'He starts up the ramp.', title: 'He is back. Talk to him again', ask: '“I didn’t get far,” he says. “No limb goes up without salt. So what do I do with this one grain?”' },
      { text: '“Get more. Salt it well, on every side.”', id: null },
      { text: '“One grain? Then it is pasul.”', back: 'people-try-pasul', says: 'He turns pale, and goes to ask the old kohen.', title: 'He is back. Talk to him again', ask: '“He laughed at me,” he says. “If it was salted with one grain, it is kosher. But that isn’t how we do it, he said. So how do we do it?”' }], done: '“Like meat for roasting,” he says, “on this side and on that side.” He goes up to where the salt is. With one grain it would still be kosher, but the mitzvah is to salt it well.' }),
    meet('turn', 'A young kohen is walking up a ramp that isn’t there', { src: [M.zev(6, 3), korban(7, 11)], ask: '“I am practicing,” he says. “Tomorrow I bring limbs up for the first time. When I am at the top, which way do I turn?”', choices: [
      { text: '“To the right, all the way around, and down on the left.”', id: null },
      { text: '“To the left. It’s shorter.”', back: 'people-try-left', says: 'He tries it out on the floor.', title: 'He is back. Talk to him again', ask: '“I walked straight into the old kohen,” he says. “So if everybody goes around one way, which way is it?”' },
      { text: '“Whichever way is free.”', back: 'people-try-free', says: 'He goes right, then left, and then right again.', title: 'He is back. Talk to him again', ask: '“Now I am dizzy,” he says. “There must be one way for everybody.”' }], done: 'He walks it on the floor until his feet know it. Only three avodos go the other way, he tells you: the water, the wine, and the olah of a bird when there is no room in the east.' }),
    meet('cloth', 'A young kohen is waiting north of the Mizbeach with a bowl', { src: [M.zev(2, 1), R.bias(5, 17)], ask: '“This floor is like ice,” he says. “So I am standing on a folded cloth. When they slaughter the lamb, I will receive the blood just like this. Clever, no?”', choices: [
      { text: '“Very clever, if the cloth is clean.”', back: 'people-try-clean', says: 'The memuneh is coming this way, and he looks at the floor.', title: 'The memuneh is gone. Talk to the young kohen again', ask: '“He said: not like that,” he whispers. “But the cloth is clean! What is wrong with it?”' },
      { text: '“In the winter you may.”', back: 'people-try-winter', says: 'He thinks about it.', title: 'He has thought about it. Talk to him again', ask: '“In the winter yes, and in the summer no?” he says. “That can’t be right. What does the avodah have to do with the weather?”' },
      { text: '“Step off it. You have to stand on the floor itself.”', id: null }], done: '“Oh! Cold!” he says. Nothing may be between the feet of a kohen and the floor. If he had received the blood on that cloth, it would have been pasul.' }),
  ] });

// A kohen who comes up in the morning isn't dressed for the avodah yet.
const clothes = { id: 'people-clothes', body: null,
  start(w) { for (const e of ['mission', 'home']) w.on(e, d => { if (!this.body || e === 'mission' && d.def?.from?.id === 'people-gate') return; const mine = this.body === w.body; this.body = null; if (mine) w.wear(); }); },
  tick(dt, w) { if (w.def?.id === 'people-gate' && w.mission && this.body !== w.body && !w.body?.userData.lie) { w.wear('man'); this.body = w.body; } } };
const at = { building: 'sheini', day: 'chol', group: 'People with a question' }, names = { gate: ['Meet the people at the gate', 'A man with a stick, a man who goes left, and a boy who counts'], nashim: ['Answer people in the Ezras Nashim', 'One coin, one basket of apples, and a man with no money for a lamb'], azarah: ['Help the new kohanim', 'They do just what you tell them, so be careful what you say'] };
const entry = (id, k, role, make) => ({ ...at, id, role, name: names[k][0], what: names[k][1], make });
const tries = ['in', 'quiet', 'right', 'past', 'seven', 'ten', 'new', 'late', 'taker', 'large', 'borrow', 'nothing', 'left', 'free', 'bare', 'pasul', 'clean', 'winter'].map(n => `try-${n}`);
const pack = day('people', { stageEffects: ['shoes', 'comes', 'avel', 'boy', 'shekel', 'apples', 'poor', 'turn', 'salt', 'cloth', ...tries],
  missions: [entry('people-gate', 'gate', 'kohen', gateOf('kohen')), entry('people-nashim', 'nashim', 'kohen', nashimOf('kohen')), entry('people-azarah', 'azarah', 'kohen', azarahOf), entry('people-gate-yisrael', 'gate', 'yisrael', gateOf('yisrael')), entry('people-nashim-yisrael', 'nashim', 'yisrael', nashimOf('yisrael'))] });
pack.systems.push(clothes);
export default pack;
