// A game for a Yisrael in the years of Givon, when a private bamah was allowed: he builds one and brings his own shelamim on it.
// Nothing is asked. He does each thing with his hands: the stones, the wood and the fire, the lamb, the blood, the emurim, and the meal.
// The game says at its beginning and at its end that a bamah is assur since the Beis Hamikdash was built. The shechitah is told and not shown.
// What a private bamah lacked: Mishnah Zevachim 14:10, and the baraita on Zevachim 120a. Only an olah or a shelamim is brought on it: Zevachim 117a.
import { makeFire } from '../../engine/fire.js';
import { animal, trot } from '../../people/animals.js';
const S = 'https://www.sefaria.org/', MISHNAH = ['Mishnah Zevachim 14:10', S + 'Mishnah_Zevachim.14.10'], ALLOWED = ['Mishnah Zevachim 14:7', S + 'Mishnah_Zevachim.14.7'], Z = (d, n = d) => ['Zevachim ' + n, S + 'Zevachim.' + d], NOW = [['Mishnah Zevachim 14:8', S + 'Mishnah_Zevachim.14.8'], ['Rambam, Beis HaBechirah 1:3', S + 'Mishneh_Torah%2C_The_Chosen_Temple.1.3']];
export const AT = { bamah: [14, 67], stones: [2, 74], wood: [3, 63], shelamim: [26, 74], chatas: [26, 66], meal: [15, 75] }, STONES = 6;
export const medal = (wrong, seconds) => !wrong && seconds < 240 ? 'gold' : wrong <= 1 ? 'silver' : 'bronze';
export default {
  id: 'mishkan-bamah', name: 'A bamah in Givon', what: 'Build a private bamah, as was allowed then, and bring your shelamim on it', kind: 'skill', role: 'yisrael', building: 'mishkan', prefs: { 'mishkan-place': 'givon' }, goal: 'Bring your shelamim on a bamah',
  start(api) {
    const { THREE, me } = api, mat = c => new THREE.MeshStandardMaterial({ color: c, roughness: 1, flatShading: true }), add = (o, p, y = 0) => { o.position.set(p[0], y, p[1]); api.group.add(o); return o; };
    let wrong = 0, time = 0, over = false, was = null, laid = 0, step = 'stones', held = null, blaze = null, T = 0, led = null, looking = 0;
    api.crowd?.(false); api.walk?.(true); api.put(24, 56, Math.atan2(1, -.6));
    const rock = i => { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(.62, 0).scale(1.15, .72, 1), mat(['#a59d8c', '#978f7f', '#b1a998'][i % 3])); m.rotation.y = i * 1.7; m.castShadow = true; return m; };
    const pile = Array.from({ length: STONES }, (_, i) => add(rock(i), [AT.stones[0] + (i % 3) * 1.3 - 1.3, AT.stones[1] + (i > 2 ? 1.2 : 0)], .4));
    const slots = [[-.65, .4, -.5], [.65, .4, -.5], [-.65, .4, .55], [.65, .4, .55], [0, 1.15, -.3], [.1, 1.15, .45]];
    const log = () => { const g = new THREE.Group(); for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.09, .1, 1.3, 7).rotateZ(Math.PI / 2), mat('#7a5a3c')); m.position.set(0, .1 + (i > 2 ? .17 : 0), (i % 3) * .2 - .2); g.add(m); } return g; };
    const wood = add(log(), AT.wood), bowl = () => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.CylinderGeometry(.3, .2, .24, 16, 1, true), new THREE.MeshStandardMaterial({ color: '#9a6a45', side: THREE.DoubleSide }))); const b = new THREE.Mesh(new THREE.CircleGeometry(.27, 16).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#6e1414', roughness: .4 })); b.position.y = .05; g.add(b); return g; };
    const dish = () => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.CylinderGeometry(.42, .32, .12, 16), mat('#9a6a45'))); for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.15, 8, 6).scale(1.2, .6, 1), mat('#e9dcc0')); m.position.set(i * .22 - .22, .1, 0); g.add(m); } return g; };
    const hand = new THREE.Group(); api.group.add(hand); const hold = o => { hand.clear(); held = o || null; if (o) { o.position.set(0, 0, 0); hand.add(o); } };
    const lambs = ['shelamim', 'chatas'].map((id, i) => { const g = animal('lamb', api.scale || 1, i * 2 + 1); add(g, AT[id]); g.rotation.y = Math.PI; const t = api.tag?.(id === 'chatas' ? 'Your chatas' : 'Your shelamim'); if (t) t.position.set(AT[id][0], 2.6, AT[id][1]); return { id, g, t }; });
    const kin = [0, 1, 2].map(i => api.person?.(i === 1 ? 'woman' : 'man', 11 + i * 4, { x: 20 + i * 1.8, z: 80, face: 0 }));
    const near = (p, r = 2.6) => Math.hypot(me.x - p[0], me.z - p[1]) < r, to = p => api.arrow?.(p ? { x: p[0], z: p[1], r: 2 } : null);
    const next = (s, p, text, src) => { step = s; to(p); api.say(text, src); };
    // What the player can do where he stands, by the step he is at: [key, words on the button, what happens]
    const act = () => {
      const b = near(AT.bamah, 3);
      if (step === 'stones') { if (!held && near(AT.stones, 3)) return ['take', 'Take a stone', () => { const m = pile.pop(); api.group.remove(m); hold(m); api.fx('tick'); to(AT.bamah); }];
        if (held && b) return ['lay', 'Set the stone down', () => { const m = held, q = slots[laid]; hold(null); add(m, [AT.bamah[0] + q[0], AT.bamah[1] + q[2]], q[1]); laid++; api.fx('setdown'); api.score?.(laid * 5);
          if (laid === STONES) next('wood', AT.wood, 'It has no horns, no ramp, no base, and it does not need to be square. A bamah of one person needs none of these. Now bring the wood.', [Z('120a'), Z('108b')]); else to(AT.stones); }]; }
      if (step === 'wood') { if (!held && near(AT.wood)) return ['wood', 'Take the wood', () => { api.group.remove(wood); hold(wood); api.fx('tick'); to(AT.bamah); }];
        if (held && b) return ['light', 'Lay the wood and light it', () => { const m = held; hold(null); add(m, AT.bamah, 1.6); blaze = makeFire({ x: 0, y: -400, z: 0 }, [{ x: 0, y: 0, z: 0 }]); blaze.group.scale.setScalar(.24); add(blaze.group, AT.bamah, 1.75); api.fx('chime'); next('lamb', AT.shelamim, 'The fire burns. Two lambs of yours stand here, one for a chatas and one for a shelamim. Bring the one that may go on a bamah. It must be without a mum, here too.', [Z('117a'), Z('120a')]); to(null); }]; }
      if (step === 'lamb') { if (led) return b ? ['shechitah', 'The shechitah', () => { step = 'wait'; to(null); looking = 1; api.fx('step');
            api.say('The shechitah is needed on a bamah too, but not in the north, and without semichah. It is done now, and it is not shown.', [MISHNAH, Z('120a')]);
            api.wait(5, () => { if (over) return; api.group.remove(led.g); led = null; looking = 0; api.camera(null); add(bowlAt = bowl(), [AT.bamah[0] + 2.1, AT.bamah[1] - .6], .14); add(dishAt = dish(), [AT.bamah[0] + 2.1, AT.bamah[1] + .8], .08);
              next('blood', [AT.bamah[0] + 2.1, AT.bamah[1]], 'The blood is in a plain bowl. A bamah needs no kohen, no bigdei kehunah, no kli shares and no washing of hands and feet, so you do this yourself.', [MISHNAH, Z('118a')]); }); }] : null;
        const l = lambs.find(q => q.g.parent && near([q.g.position.x, q.g.position.z], 2.4)); if (l) return ['lead' + l.id, l.id === 'chatas' ? 'Lead the lamb of the chatas' : 'Lead the lamb of the shelamim', () => {
          if (l.id === 'chatas') { wrong++; api.fx('wrong'); api.say('A chatas is not brought on a bamah of one person. Only an olah or a shelamim is, which a person gives of his own will.', [Z('117a'), Z('117b')]); return; }
          led = l; if (l.t) l.t.visible = false; api.fx('tick'); to(AT.bamah); }]; }
      if (step === 'blood' && b) return !held ? ['bowl', 'Take the plain bowl', () => { api.group.remove(bowlAt); hold(bowlAt); api.fx('tick'); }] : ['throw', 'Throw the blood on the bamah', () => { hold(null); const s = new THREE.Mesh(new THREE.CircleGeometry(.34, 14), new THREE.MeshStandardMaterial({ color: '#6e1414', roughness: .5, side: THREE.DoubleSide })); add(s, [AT.bamah[0] + 1.32, AT.bamah[1]], .6); s.rotation.y = Math.PI / 2; api.fx('step');
        next('emurim', [AT.bamah[0] + 2.1, AT.bamah[1]], 'The blood does not have to go around all the sides, as it does in the Mishkan. It permits the meat, as it does there. Now put the emurim on the fire.', [MISHNAH, Z('120a')]); }];
      if (step === 'emurim' && b) return !held ? ['dish', 'Take the emurim', () => { api.group.remove(dishAt); hold(dishAt); api.fx('tick'); }] : ['burn', 'Put them on the fire', () => { hold(null); api.fx('setdown');
        next('meal', AT.meal, 'They go up on the fire. There is no tenufah here, and the chest and the thigh are not given to a kohen. Go and eat with your family.', [MISHNAH, Z('117b'), Z('120a')]); kin.forEach((f, i) => f?.go([[AT.meal[0] - 1.8 + i * 1.8, AT.meal[1] + 2.2]], 6)); }];
      if (step === 'meal' && near(AT.meal)) return ['eat', 'Sit down and eat', done];
      return null; };
    let bowlAt = null, dishAt = null;
    const done = () => { over = true; api.button(null); to(null); api.fx('win'); api.wait(2.5, () => api.finish({ medal: medal(wrong, time), title: 'You brought your shelamim on a bamah', lines: ['Once the Mishkan was set up, this was allowed only in the years of Gilgal, Nov and Givon.', 'Since the Beis Hamikdash was built in Yerushalayim, every bamah is assur, and it will never be allowed again. Nobody may do this today.', 'Its time is the same as in the Mishkan, and so are nosar, piggul and tumah.'], src: [ALLOWED, ...NOW, MISHNAH], score: Math.max(0, 100 - wrong * 25) })); };
    api.say('These are the years when the Mishkan stood in Givon, and a person could bring his own korban on a bamah. Today it is assur. Build one of stones, away from the Mishkan.', [ALLOWED, ...NOW]); to(AT.stones);
    return {
      tick(dt) { T += dt; blaze?.update(T); for (const l of lambs) { if (l === led) { const dx = me.x - l.g.position.x, dz = me.z - l.g.position.z, d = Math.hypot(dx, dz), v = Math.min(9, Math.max(0, d - 1.8) * 5); if (v > .05) { l.g.position.x += dx / d * v * dt; l.g.position.z += dz / d * v * dt; l.g.rotation.y = Math.atan2(-dz, dx); l.g.userData.walk += v * dt * 1.6; } trot(l.g, Math.min(1, v / 5), T); } else if (l.g.parent) trot(l.g, 0, T); }
        if (over) return; time += dt; if (laid) { const dx = me.x - AT.bamah[0], dz = me.z - AT.bamah[1], d = Math.hypot(dx, dz) || 1; if (d < 1.75) { me.x = AT.bamah[0] + dx / d * 1.75; me.z = AT.bamah[1] + dz / d * 1.75; } } // nobody walks through the stones
        api.banner('A bamah in Givon', { stones: `Build the bamah: ${laid} of ${STONES} stones`, wood: 'Bring the wood', lamb: 'Bring your korban', wait: 'The shechitah', blood: 'The blood', emurim: 'The emurim', meal: 'The meal' }[step]);
        if (looking) api.camera({ pos: [me.x, 5, me.z], look: [-50, 6, 25] }); // the view turns to the Mishkan while the shechitah is done
        if (held) { hand.position.set(me.x - Math.sin(me.face) * .75, (me.y || 0) + 1.1, me.z - Math.cos(me.face) * .75); hand.rotation.y = me.face; }
        const a = act(), key = a?.[0] || null; if (key !== was) { was = key; api.button(a?.[1] || null, a ? () => { api.button(null); was = ''; a[2](); } : null); } },
      end() { over = true; api.camera(null); },
    };
  },
};
