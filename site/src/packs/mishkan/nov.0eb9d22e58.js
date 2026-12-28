// A game for a kohen in Nov, the city of the kohanim: David comes alone, weak and in danger from hunger, and the only bread is the lechem hapanim that was already taken off the shulchan (Shmuel I 21:2-7).
// The player is a young kohen who helps Achimelech. He never decides the halacha, and what David and Achimelech say is what the pesukim say they said.
// Nobody goes looking for permitted food while a life is in danger: what is at hand is given at once, the lighter issur first (Rambam, Ma'achalos Asuros 14:16). So the game is short, and going out to look is wrong.
// At hand are terumah, the heavier issur, and the lechem hapanim that was taken off (Radak 21:7). That David was in danger is from Menachos 95b-96a and Rashi. The pasuk does not name the day, and the game does not either.
// Doeg is mentioned at the end in one line. What Shaul did to Nov is not shown and not told, only pointed to.
const S = 'https://www.sefaria.org/', P = v => ['Shmuel I 21:' + v, S + 'I_Samuel.21.' + v], RASHI = ['Rashi, Shmuel I 21:6', S + 'Rashi_on_I_Samuel.21.6'], RADAK = ['Radak, Shmuel I 21:7', S + 'Radak_on_I_Samuel.21.7'], GEM = ['Menachos 95b', S + 'Menachot.95b'], RAMBAM = ["Rambam, Ma'achalos Asuros 14:16", S + 'Mishneh_Torah%2C_Forbidden_Foods.14.16'];
export const HOUSES = [[46, 13, 8, 5.5, 7], [62, 22, 9, 6.5, 8], [50, 37, 8, 5.5, 7]], TABLE = [-24, 8], BASKET = [-5, 41], ACHI = [-9, 22], DAVID = [-6, 27]; // houses: x, z, wide, high, deep
export const medal = s => s < 30 ? 'gold' : s < 50 ? 'silver' : 'bronze';
export default {
  id: 'mishkan-nov', name: 'The bread in Nov', what: 'David comes to Nov hungry and alone. Bring him bread at once', kind: 'skill', role: 'kohen', building: 'mishkan', prefs: { 'mishkan-place': 'nov' }, goal: 'Bring bread for David',
  start(api) {
    const { THREE, me } = api, mat = c => new THREE.MeshStandardMaterial({ color: c, roughness: 1 }), box = (w, h, d, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c)); m.castShadow = m.receiveShadow = true; return m; }, add = (o, x, y, z) => { o.position.set(x, y, z); api.group.add(o); return o; };
    let time = 0, over = false, was = '', step = 'listen', out = false;
    api.crowd?.(false); api.walk?.(true); api.put(-12, 25, Math.atan2(-1, 0));
    // A loaf of the lechem hapanim: a flat bottom with its two ends folded up (Rambam, Temidin Umusafin 5:9)
    const loaf = () => { const g = new THREE.Group(), a = box(1.1, .1, .8, '#c99a5b'); g.add(a); for (const s of [-1, 1]) { const w = box(.1, .34, .8, '#c08f50'); w.position.set(s * .5, .17, 0); g.add(w); } return g; };
    const stack = () => { const g = new THREE.Group(); for (let i = 0; i < 2; i++) { const l = loaf(); l.position.y = i * .4; g.add(l); } return g; };
    add(box(3.4, .16, 1.5, '#a9743f'), TABLE[0], 1.4, TABLE[1]); for (const x of [-1.5, 1.5]) for (const z of [-.6, .6]) add(box(.16, 1.4, .16, '#8a5a30'), TABLE[0] + x, .7, TABLE[1] + z);
    const breads = [-.85, .65].map(x => add(stack(), TABLE[0] + x, 1.54, TABLE[1]));
    for (const [x, z, w, h, d] of HOUSES) { add(box(w, h, d, '#d8cdb4'), x, h / 2, z); add(box(.2, 3.4, 1.6, '#6b5a44'), x - w / 2 - .05, 1.7, z); }
    const basket = new THREE.Group(), weave = new THREE.Mesh(new THREE.CylinderGeometry(.55, .42, .5, 14, 1, true), new THREE.MeshStandardMaterial({ color: '#b08a55', roughness: 1, side: THREE.DoubleSide })); weave.position.y = .25; basket.add(weave);
    for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(.24, 10, 7).scale(1, .5, 1), mat('#c08a4c')); l.position.set(i * .24 - .24, .42, (i % 2) * .2 - .1); basket.add(l); }
    add(box(1.6, 1, 1.6, '#a9743f'), BASKET[0], .5, BASKET[1]); add(basket, BASKET[0], 1, BASKET[1]);
    for (const [t, p] of [['Terumah', BASKET], ['Lechem hapanim, taken off the shulchan', TABLE]]) { const g = api.tag?.(t); if (g) g.position.set(p[0], 3.2, p[1]); }
    const achi = api.person?.('kohen', 4, { x: ACHI[0], z: ACHI[1], face: Math.atan2(-(DAVID[0] - ACHI[0]), -(DAVID[1] - ACHI[1])) }), david = api.person?.('man', 9, { x: 4, z: 26, face: Math.atan2(1, 0) });
    const tags = [['Achimelech', achi], ['David', david]].map(([t, w]) => [api.tag?.(t), w]); david?.go([DAVID], 3.2);
    const hand = new THREE.Group(); api.group.add(hand); const near = (p, r = 2.6) => Math.hypot(me.x - p[0], me.z - p[1]) < r, to = p => api.arrow?.(p ? { x: p[0], z: p[1], r: 2 } : null);
    const inHands = who => { if (!who) return; breads[1].position.set(0, 1.15, .75); who.g.add(breads[1]); }; // from hand to hand, never left in the air
    const act = () => {
      if (step === 'listen' && near(ACHI, 4)) return ['listen', 'Listen to Achimelech', () => { step = 'choose'; api.fx('chime'); to(null); api.say('David asks for five loaves, or whatever is found. There is no ordinary bread, only holy bread. David is in danger from hunger, so what is at hand is given at once. Bring him the lighter issur.', [['Shmuel I 21:4-5', S + 'I_Samuel.21.4-5'], GEM, RAMBAM]); }];
      if (step === 'choose' && near(BASKET, 3)) return ['terumah', 'Take the terumah', () => { step = 'fetch'; basket.position.set(0, -.2, 0); hand.add(basket); api.wait(.9, () => { if (!basket.parent || basket.parent !== hand) return; add(basket, me.x - Math.sin(me.face) * .9, me.y || 0, me.z - Math.cos(me.face) * .9); }); to([TABLE[0], TABLE[1] + 2]); api.fx('wrong'); api.say('Nov is a city of kohanim, and its bread is terumah. For a Yisrael that is the heavier issur. Leave it, and take the bread that was taken off the shulchan.', [RADAK]); }];
      if ((step === 'choose' || step === 'fetch') && near(TABLE, 3.2)) return ['bread', 'Take the bread', () => { step = 'give'; api.group.remove(breads[1]); breads[1].position.set(0, 0, 0); hand.add(breads[1]); api.fx('tick'); api.score?.(40); to(ACHI); api.say('Its levonah was already burned on the Mizbeach, so there is no me\'ilah in it any more. For a Yisrael in danger, that makes it a lighter issur than terumah.', [RADAK, RASHI]); }];
      if (step === 'give' && near(ACHI, 4)) return ['give', 'Give it to Achimelech', () => { hand.clear(); inHands(achi); api.camera?.({ pos: [-17, 5, 27], look: [-7.5, 1.6, 24.5] }); achi?.go?.([[DAVID[0] - 1.4, DAVID[1] - 1.6]], 2.2); api.wait(2.6, () => { inHands(david); david?.face?.(Math.atan2(1.4, 1.6)); }); over = true; api.button(null); to(null); api.fx('win'); api.say('Achimelech asks whether they are tahor, and David answers that they are. Achimelech gives him the holy bread.', [P(5), P(6), P(7)]);
        api.wait(5, () => api.finish({ medal: medal(time), title: 'David has bread', lines: ['A life in danger comes before almost every mitzvah of the Torah. Nobody goes looking for permitted food: what is at hand is given at once, and the lighter issur first.', 'One of Shaul\'s men, Doeg, saw it that day. What came of it is in Shmuel I, chapter 22.'], src: [P(7), P(8), RADAK, RAMBAM, ['Yoma 83a', S + 'Yoma.83a']], score: Math.max(20, 160 - Math.round(time)) })); }];
      return null; };
    api.say('Nov is the city of the kohanim, and the Mishkan stands here. David has come alone, and Achimelech comes out to him, afraid. Go and hear what is needed.', [P(2)]); to(ACHI);
    return {
      tick(dt) { for (const [t, w] of tags) if (t && w) t.position.set(w.g.position.x, 3.4, w.g.position.z); if (over) return; if (step !== 'listen') time += dt; api.banner('The bread in Nov', { listen: 'Go to Achimelech', choose: 'Bring the lighter issur, quickly', fetch: 'Bring the bread that was taken off', give: 'Bring it to Achimelech' }[step]);
        for (const [x, z, w, , d] of [...HOUSES, [TABLE[0], TABLE[1], 3.2, 0, 1.4], [BASKET[0], BASKET[1], 1.6, 0, 1.6]]) { const dx = me.x - x, dz = me.z - z, ox = w / 2 + .5 - Math.abs(dx), oz = d / 2 + .5 - Math.abs(dz); if (ox > 0 && oz > 0) { if (ox < oz) me.x += Math.sign(dx || 1) * ox; else me.z += Math.sign(dz || 1) * oz; } } // he slides along a house or the table
        if (!out && step !== 'listen' && me.x > 5) { out = true; api.fx('wrong'); api.say('Nobody goes looking for permitted food: what is at hand is given at once.', [RAMBAM]); }
        hand.position.set(me.x - Math.sin(me.face) * .8, (me.y || 0) + 1.15, me.z - Math.cos(me.face) * .8); hand.rotation.y = me.face;
        const a = act(), key = a?.[0] || null; if (key !== was) { was = key; api.button(a?.[1] || null, a ? () => { api.button(null); was = ''; a[2](); } : null); } },
      end() { over = true; },
    };
  },
};
