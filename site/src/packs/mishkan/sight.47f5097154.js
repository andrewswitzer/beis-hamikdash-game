// A game for a Yisrael, with the Mishkan in Shiloh: he has brought a shelamim and takes his portion out to eat it with his family.
// Kodashim kalim were eaten there "wherever Shiloh can be seen" (Mishnah Zevachim 14:6). Nothing is asked: he walks, looks back, and sits down to eat.
// Three of the family have each found a place. Two of them are pleasant and hidden from Shiloh, behind houses or behind a rise.
// What counts as seeing is discussed on Zevachim 118b (all of it or part of it, standing or sitting, from the bank of a wadi), and two of the questions stay open there.
// The game decides none of it: he may eat only where all of the Mishkan is seen with nothing between, standing and sitting, and the two wrong places are hidden entirely.
// Anywhere between the two he is told to find a clearer place, and it does not count against him.
const SRC = [['Mishnah Zevachim 14:6', 'https://www.sefaria.org/Mishnah_Zevachim.14.6'], ['Zevachim 118a', 'https://www.sefaria.org/Zevachim.118a'], ['Zevachim 118b', 'https://www.sefaria.org/Zevachim.118b']];
export const HOUSES = [[62, 96, 9, 7, 8], [74, 92, 8, 6.5, 9], [86, 99, 10, 7.5, 8], [68, 108, 8, 6, 10], [82, 111, 9, 7, 8], [96, 107, 8, 6.5, 9], [56, 106, 7, 6, 7]]; // x, z, wide, high, deep
export const RISE = { x: 58, z: -52, r: 30, h: 11 };
export const PLACES = [
  { id: 'shade', at: [90, 117], who: 'woman', line: 'Here, in the shade of the houses!', why: 'The houses stand between this place and Shiloh.' },
  { id: 'spring', at: [84, -70], who: 'man', line: 'Over here, behind the rise, out of the wind!', why: 'The rise hides Shiloh from here.' },
  { id: 'open', at: [66, 48], who: 'man', line: 'Here on the open ground!', why: '' },
];
const MARKS = [[-65, 10, 25], [-50, 10, 25], [-80, 10, 25], [0, 4, 0], [0, 4, 50], [-100, 4, 0], [-100, 4, 50]]; // the roof of the Ohel Moed and the corners of the courtyard
const clear = (x, z, eye, [tx, ty, tz]) => { for (let i = 1; i < 240; i++) { const f = i / 240, px = x + (tx - x) * f, py = eye + (ty - eye) * f, pz = z + (tz - z) * f;
  for (const [hx, hz, w, h, d] of HOUSES) if (py < h && Math.abs(px - hx) < w / 2 && Math.abs(pz - hz) < d / 2) return false;
  const q = Math.hypot(px - RISE.x, pz - RISE.z) / RISE.r; if (q < 1 && py < RISE.h * (1 - q * q)) return false; } return true; };
// 'all': every mark is seen, standing and sitting. 'none': no mark is seen either way. Otherwise 'part'.
export function sees(x, z) { let n = 0; for (const eye of [1.6, .8]) for (const m of MARKS) if (clear(x, z, eye, m)) n++; return n === MARKS.length * 2 ? 'all' : n ? 'part' : 'none'; }
export const medal = (wrong, seconds) => !wrong && seconds < 120 ? 'gold' : wrong <= 1 ? 'silver' : 'bronze';
export default {
  id: 'mishkan-sight', name: 'Where Shiloh is seen', what: 'Take your shelamim out and find a place to eat it where Shiloh can be seen', kind: 'skill', role: 'yisrael', building: 'mishkan', prefs: { 'mishkan-place': 'shiloh' }, goal: 'Eat where Shiloh is in sight',
  start(api) {
    const { THREE, me } = api, mat = (c, flat) => new THREE.MeshStandardMaterial({ color: c, roughness: 1, flatShading: !!flat }); let wrong = 0, time = 0, over = false, was = null, px = 24, pz = 25;
    api.crowd?.(false); api.walk?.(true); api.put(24, 25, Math.atan2(-1, 0));
    for (const [x, z, w, h, d] of HOUSES) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat('#d8cdb4')); m.position.set(x, h / 2, z); m.castShadow = m.receiveShadow = true; api.group.add(m); const door = new THREE.Mesh(new THREE.BoxGeometry(1.6, 3.4, .2), mat('#6b5a44')); door.position.set(x, 1.7, z + d / 2 + .05); api.group.add(door); }
    { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2).scale(RISE.r, RISE.h, RISE.r), mat('#a9a070', true)); m.position.set(RISE.x, -.05, RISE.z); m.receiveShadow = true; api.group.add(m); }
    const hand = new THREE.Group(), pot = new THREE.Mesh(new THREE.CylinderGeometry(.3, .24, .34, 14), mat('#9a6a45')), lid = new THREE.Mesh(new THREE.CylinderGeometry(.31, .31, .05, 14), mat('#7a5236')); lid.position.y = .2; hand.add(pot, lid); api.group.add(hand);
    const folk = PLACES.map((p, i) => { const f = api.person?.(p.who, 3 + i * 5, { x: p.at[0], z: p.at[1], face: Math.atan2(-(8 - p.at[0]), -(25 - p.at[1])) }), t = api.tag?.(p.line); if (t) t.position.set(p.at[0], 3.3, p.at[1]); return f; });
    const near = p => Math.hypot(me.x - p[0], me.z - p[1]), close = () => PLACES.some(p => near(p.at) < 16); // he eats with his family, so where one of them calls him
    const eat = () => { const here = PLACES.find(p => near(p.at) < 6);
      const v = sees(me.x, me.z); if (v === 'part') { api.fx('tap'); api.say('From here Shiloh is not seen whole, or not once you sit. Find a place where all of it is in sight with nothing between.', SRC); return; }
      if (v === 'none') { wrong++; api.fx('wrong'); api.say(`Look back: Shiloh cannot be seen from here. ${here?.why || 'Something stands between this place and Shiloh.'} A shelamim is eaten only where Shiloh is in sight.`, SRC); return; }
      over = true; api.button(null); api.arrow?.(null); api.fx('win'); folk.forEach((f, i) => f?.go([[me.x + 1.5 + i * 1.2, me.z + 1.5 - i]], 9));
      api.wait(3.5, () => api.finish({ medal: medal(wrong, time), title: 'You eat your shelamim in sight of Shiloh', lines: [wrong ? `You sat down ${wrong} ${wrong > 1 ? 'times' : 'time'} where Shiloh could not be seen, and got up again.` : 'You chose a place from which Shiloh is seen, the first time.', 'In the midbar kodashim kalim were eaten anywhere in the camp. In Shiloh they were eaten wherever Shiloh could be seen, and so was maaser sheni.', 'In Gilgal they were eaten anywhere, in Nov and Givon in any city of Yisrael, and later, in Yerushalayim, anywhere inside the walls.'], src: [...SRC, ['Mishnah Zevachim 14:4-8', 'https://www.sefaria.org/Mishnah_Zevachim.14.4-8']], score: Math.max(0, 100 - wrong * 30) })); };
    api.say('Your shelamim has been offered, and the kohen has his part. Take yours out and eat it with your family. Three of them call you, each to a place. Before you sit down, look back.', SRC);
    return {
      tick(dt) { if (over) return; time += dt; api.banner('Where Shiloh is seen', 'Find a place to eat');
        for (const [x, z, w, , d] of HOUSES) if (Math.abs(me.x - x) < w / 2 + .5 && Math.abs(me.z - z) < d / 2 + .5) { me.x = px; me.z = pz; } px = me.x; pz = me.z; // nobody walks through a house
        hand.position.set(me.x - Math.sin(me.face) * .6, (me.y || 0) + 1.05, me.z - Math.cos(me.face) * .6);
        const key = close() ? 'eat' : null; if (key !== was) { was = key; api.button(key ? 'Sit down and eat here' : null, key ? eat : null); } },
      end() { over = true; },
    };
  },
};
