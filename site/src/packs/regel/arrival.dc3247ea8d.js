// The end of the way: in through the gate of Yerushalayim, a bed for the night, the water, and up to Har Habayis with the smallest one by the hand. The streets are those of the pack `city`.
import { act, go } from '../days/kit.js';
import { gem, bik } from '../days/more.js';
import { WOMEN } from './party.js';
import { S } from './stage.js';
import { HOMES, fresh, toOf } from './trip.js';
import { atGate } from './roles.js';
import { chag, mchag, mber, tmes, mbik, peah, tde, yoma, shm1, mzev, mmeg, dhy2, yech } from './refs.js';
export const ARRIVE = { sheini: 'regel-city', mishkan: 'regel-shiloh', rishon: 'regel-rishon', shlishi: 'regel-shlishi' };
const pure = ['Rambam, Tumas Ochlin 16:10', 'https://www.sefaria.org/Mishneh_Torah%2C_Defilement_of_Foods.16.10'], avos5 = ['Avos 5:5', 'https://www.sefaria.org/Pirkei_Avot.5.5'], basra = gem('Bava Basra', 'Bava_Basra', '93b');
const day = { bare: true, rest: true, meets: [] };
const welcome = t => t.regel === 'shavuos' && t.from === 'galil' ? ['You come in together with the people of your ma’amad', '“Our brothers, people of the Galil, you have come in peace!” The craftsmen leave their work and stand up for those who bring bikkurim.', [mbik(3, 3), bik(4, 16)]] : ['You are at the gate, with your whole family', 'From every road people come in, with every kind of accent and every kind of donkey. Somebody takes your hand and says shalom, and you have never seen him before.', [tde]];
const come = (from, seed, o) => o.trip ? { who: 'yisrael', ...structuredClone(o.trip) } : { ...fresh(from, 'sukkos', Math.floor(seed() * 9000), ['levi', 'kohen'].find(r => r === S.w?.choice.role.id)), items: ['water', 'bread', 'blankets', 'coins'], flock: [{ id: 'a1', kind: 'lamb', coat: 1, sex: 'male' }, { id: 'a2', kind: 'ewe', coat: 4, sex: 'female' }] };
const city = (seed, o = {}) => {
  const trip = come('galil', seed, o), [title, done, src] = welcome(trip);
  return { id: ARRIVE.sheini, title: 'Into Yerushalayim', finished: 'You are here', again: 'Come in once more', start: 'regel-in', place(p) { const g = p.spots['city-gate']; p.spots['regel-in'] = { ...g, z: g.z + 5, yaw: 0 }; }, hour: 9, crowd: 1, regel: day, trip, introSrc: src,
    intro: 'So many days, and now there is only a gate between you and Yerushalayim. Here you may look at the arrows again: the city is full, and it would be a pity to lose anybody now.',
    steps: [
      act('gate', 'city-gate', title, 'Go in', null, null, { hold: .6, src, done }),
      go('lower', 'city-lower', 'Go up through the lower market with your family', { src: [avos5], done: 'Nobody ever said that there is no room for him to sleep in Yerushalayim. You will see.' }),
      act('host', 'city-host', 'A cloth hangs over a doorway, so guests are welcome', 'Go in as a guest', null, null, { hold: 0, ask: '“Come in, all of you! Eleven people and a donkey is nothing.” What do you say to him?', choices: [{ text: '“Thank you! The hides of our shelamim are for you.”', id: null }, { text: '“How much is it for each night?”', mark: ['How much is it'], miss: '“Rent? Here?” He is almost insulted. The city belongs to all the shevatim, so nobody takes rent for a house here. The guests leave him the hides of their shelamim.' }], src: [yoma('12a'), basra], done: (WOMEN.shown ? '' : 'Your wife and your daughter are here since yesterday, and they have kept places for everybody. ') + 'The donkey gets the best corner. The children are asleep before anybody says that they should be.' }),
      act('mikveh', 'city-mikveh', 'Before the regel everybody immerses', 'Immerse', null, null, { hold: 1.4, src: [pure, mber(9, 5), ...(trip.from === 'peras' ? [tmes(11, 2)] : [])], done: (trip.from === 'peras' ? 'You came from outside the Land, so after you came in you were sprinkled on the third day and on the seventh. ' : '') + 'Everybody in Yisrael has to be tahor for the regel, because then they go into the Beis Hamikdash and eat from the korbanos. Your staff, your shoes and your purse stay with your host.' }),
      go('up', 'chuldahEast', 'Go up to Har Habayis, with Binyamin holding your hand', { points: 15, src: [chag(2, 3), mchag(1, 1)], done: 'He holds your hand and looks up, and for the first time in many days he doesn’t ask how much farther it is.' }),
      ...atGate(trip.who, 'chuldahEast'),
      act('here', 'chuldahEast', 'You are here', 'Stop for a moment', null, null, { hold: 0, points: 20, script: 'regel-end', src: [chag(1, 1)] })] };
};
const HAND = { points: 15, src: [chag(2, 3), mchag(1, 1)], done: 'He holds your hand and looks up, and for the first time in many days he doesn’t ask how much farther it is.' };
const end_ = at => act('here', at, 'You are here', 'Stop for a moment', null, null, { hold: 0, points: 20, script: 'regel-end', src: [chag(1, 1)] });
const base = { finished: 'You are here', again: 'Come in once more', crowd: 1, regel: day, start: 'regel-in', hour: 7, place(p) { p.spots['regel-in'] = { ...p.spots.start, r: 6 }; } };
// Into Shiloh. The Mishkan there stood for 369 years, and shelamim were eaten wherever one could see it (Zevachim 14:6).
const shiloh = (seed, o = {}) => { const trip = come('mishkan', seed, o); return { ...base, id: ARRIVE.mishkan, title: 'Into Shiloh', trip, prefs: { 'mishkan-place': 'shiloh' }, introSrc: [shm1(1, 3), mzev(14, 6)],
  intro: 'So many days, and now only the last few steps are left. All around you there are people from every shevet, and in the middle stands the Mishkan.',
  steps: [
    act('tent', 'regel-in', 'A family from Efrayim makes room for you', 'Put your things down', null, null, { hold: 0, ask: '“Sit down here with us! Where will you eat your shelamim tonight?”', choices: [{ text: '“Here. From here one can see Shiloh.”', id: null }, { text: '“Do we have to stay inside a wall for it?”', mark: ['inside a wall'], miss: 'That is how it will be in Yerushalayim, inside the wall of the city. In Shiloh one eats shelamim wherever one can see it.' }], src: [mmeg(1, 11), mzev(14, 6)], done: 'They have already spread a blanket. Before you go in, everybody immersed at the spring below the town, because one comes to the Mishkan only when one is tahor.' }),
    go('up', 'mishkan-gate', 'Go up to the gate of the court, with Binyamin holding your hand', { points: 15, src: [shm1(1, 3)], done: HAND.done }),
    end_('mishkan-gate')] }; };
// Up to Bayis Rishon. The city itself isn't built in the pack `rishon`, so they come straight to Har Habayis.
const rishon = (seed, o = {}) => { const trip = come('rishon', seed, o); return { ...base, id: ARRIVE.rishon, title: 'Up to Har Habayis', trip, introSrc: [dhy2(11, 16)],
  intro: 'So many days, and guards on the road, and now only the gates of Har Habayis are before you. You are not the only ones from the north: from every shevet some have come.',
  steps: [
    act('host', 'regel-in', 'Somebody has heard how you speak', 'Talk to him', null, null, { hold: 0, ask: '“From the Galil? Past the guards? Come here, let me look at you! What did you tell them?”', choices: [{ text: '“That we are going to press figs.”', id: null }, { text: '“Nothing. We flew over them.”', mark: ['We flew over them'], miss: 'Binyamin tells him the truth right away, with the figs and the pestle and all the rest of it.' }], src: [dhy2(11, 16), pure], done: 'He laughs until he has to sit down, and then he cries a little. You will sleep at his house. Everybody has immersed there already, because one goes up only when one is tahor.' }),
    go('up', 'chuldahEast', 'Go up to Har Habayis, with Binyamin holding your hand', HAND), ...atGate(trip.who, 'chuldahEast'), end_('chuldahEast')] }; };
// To the northern gate of Bayis Shlishi.
const third = (seed, o = {}) => { const trip = come('shlishi', seed, o); return { ...base, id: ARRIVE.shlishi, title: 'Before the northern gate', trip, introSrc: [yech(40, 2), yech(46, 9)],
  intro: 'So many days, and now you stand on the mountain. Whoever comes from the north comes to the northern gate, and so that is where all of you are.',
  steps: [
    act('gate', 'regel-in', 'Your daughter looks at all the people', 'Listen to her', null, null, { hold: 0, ask: '“Abba, so many people are going in here. How will we ever come out again?”', choices: [{ text: '“We come out on the other side, by the southern gate.”', id: null }, { text: '“By this gate, the way we came.”', mark: ['By this gate'], miss: 'Not on a moed. Whoever comes in by the northern gate goes out by the southern one, and nobody goes back by the gate through which he came.' }], src: [yech(46, 9)], done: '“So nobody has to push,” she says. Everybody has immersed, the donkey stands in the shade, and your shoes stand beside it.' }),
    go('up', 's3north', 'Go up to the northern gate, with Binyamin holding your hand', HAND), ...atGate(trip.who, 's3north'), end_('s3north')], place(p) { base.place(p); p.dress = 'today'; } }; };
export const arrivals = [[ARRIVE.sheini, 'sheini', 'Into Yerushalayim', city], [ARRIVE.mishkan, 'mishkan', 'Into Shiloh', shiloh, { 'mishkan-place': 'shiloh' }], [ARRIVE.rishon, 'rishon', 'Up to Har Habayis', rishon], [ARRIVE.shlishi, 'shlishi', 'Before the northern gate', third]].map(([id, building, name, make, prefs]) => ({ id, building, menu: false, name, what: 'The end of the way up', make, ...(prefs && { prefs }) }));

// What he can go on to do there: by the building, by who he is, and by the regel. `*` is for any regel. A `game` is one of the small games.
const THEN = {
  sheini: { yisrael: { pesach: ['pesach-bring', 'Bring the korban pesach'], shavuos: ['shavuos-bikkurim', 'Bring your bikkurim'], sukkos: ['sukkos-simcha', 'Come to the Simchas Beis Hashoevah'] }, levi: { sukkos: ['sukkos-steps', 'Play on the fifteen steps'], '*': ['levi-gates', 'Open the gates'] }, kohen: { pesach: ['pesach-kohen', 'Bring a Yisrael’s korban pesach'], shavuos: ['shavuos-wave', 'Wave the two loaves'], sukkos: ['sukkos-water', 'Pour the water'] } },
  mishkan: { '*': { '*': [{ game: 'mishkan-sight' }, 'Find a place to eat your shelamim'] } },
  rishon: { yisrael: { shavuos: ['rishon-shavuos-bikkurim', 'Bring your bikkurim'], sukkos: ['rishon-sukkos-lulav', 'Take your lulav'], '*': ['rishon-olah', 'Bring your olah'] }, levi: { '*': ['rishon-shir', 'Sing east of the Mizbeach'] }, kohen: { shavuos: ['rishon-shavuos-wave', 'Wave the two loaves'], sukkos: ['rishon-sukkos-water', 'Pour the water'], '*': ['korban-olah', 'Bring a Yisrael’s olah'] } },
  shlishi: { yisrael: { sukkos: ['shlishi-moed', 'Come before Hashem on the moed'], '*': ['shlishi-yisrael-olah', 'Bring your olah'] }, levi: { '*': ['shlishi-gates', 'Keep the gates'] }, kohen: { '*': ['korban-olah', 'Bring a Yisrael’s olah'] } } };
const then = t => { const a = THEN[toOf(t)], q = a[t.who] || a['*']; return t.regel === 'shavuos' && t.from === 'peras' && t.who === 'yisrael' ? ['olah', 'Bring your olah'] : q[t.regel] || q['*']; };
export async function end(w, s, o) {
  const t = S.trip || w.def.trip, m = w.mission, all = t.points + m.score + (s.points || 0), to = toOf(t), other = then(t);
  // The neighbor of Yerushalmi Peah 3:7, whose thieves saw the family at home the whole time.
  const tale = to === 'shlishi' ? 'At home everything is as you left it. Gadya came the easy way, and he will tell you that he was here before you.' : t.turns % 2 ? 'At home, your house stands empty. Gadya will tell you later that he saw all of you there every evening, going in and out. The Torah promised that nobody would covet your land.' : 'At home the chickens are fine. Gadya will tell you that he counted them every day.', lines = [`${all} points for the whole journey.`, t.left > 0 ? `You came ${t.left === 1 ? 'a day' : `${t.left} days`} early. The children know every street already.` : 'You came just in time, like every year.', ...(t.joined ? ['And next year those who came with you will ask others. That is how it was with Elkana: he took another road every year, so that more people would come.'] : ['Elkana took another road every year, and everywhere he asked people to come along. Maybe next time you will too.']), tale];
  if (t.flock.some(a => a.mum)) lines.splice(2, 0, t.items.includes('coins') ? 'The lamb that broke its foot can’t be a korban. You have coins with you, so you will buy another one here.' : 'The lamb that broke its foot can’t be a korban, and you have no coins for another one. Your host lends you some, and says that next year you should pack the purse first.');
  if (o.fast) return;
  const pick = await new Promise(ok => w.ask('You came up for the regel', 'Three times a year, and it is never the same.', [{ text: other[1], go: () => ok(other[0]) }, { text: HOMES[t.from].shabbos ? 'Go up again, by another road' : 'Go up again', go: () => ok('again') }, { text: 'Stay here and look around', esc: true, go: () => ok(null) }], lines, [chag(1, 1), tde, peah]));
  if (pick) { const from = t.from === 'galil' ? 'peras' : t.from === 'peras' ? 'galil' : t.from; setTimeout(() => pick === 'again' ? w.places.at('regel-home', 'x', { trip: fresh(from, t.regel, t.seed + 1, t.who) }) : pick.game ? w.pick.game(pick.game) : w.places.at(pick, 'x'), 30); await new Promise(r => setTimeout(r, 3000)); }
}
