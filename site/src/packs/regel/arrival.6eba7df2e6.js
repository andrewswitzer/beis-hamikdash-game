// The end of the way: in through the gate of Yerushalayim, a bed for the night, the water, and up to Har Habayis with the smallest one by the hand. The streets are those of the pack `city`.
import { act, go } from '../days/kit.js';
import { gem, bik } from '../days/more.js';
import { WOMEN } from './party.js';
import { S, J } from './stage.js';
import { fresh } from './trip.js';
import { chag, mchag, mber, tmes, mbik, peah, tde, yoma, shmos } from './refs.js';
export const arrival = 'regel-city';
const pure = ['Rambam, Tumas Ochlin 16:10', 'https://www.sefaria.org/Mishneh_Torah%2C_Defilement_of_Foods.16.10'], avos5 = ['Avos 5:5', 'https://www.sefaria.org/Pirkei_Avot.5.5'], basra = gem('Bava Basra', 'Bava_Basra', '93b');
const day = { bare: true, rest: true, meets: [] };
const welcome = t => t.regel === 'shavuos' && t.from === 'galil' ? ['You come in together with the people of your ma’amad', '“Our brothers, people of the Galil, you have come in peace!” The craftsmen leave their work and stand up for those who bring bikkurim.', [mbik(3, 3), bik(4, 16)]] : ['You are at the gate, with your whole family', 'From every road people come in, with every kind of accent and every kind of donkey. Somebody takes your hand and says shalom, and you have never seen him before.', [tde]];
export const city = (seed, o = {}) => {
  const trip = o.trip ? structuredClone(o.trip) : { ...fresh('galil', 'sukkos', Math.floor(seed() * 9000)), items: ['water', 'bread', 'blankets', 'coins'], flock: [{ id: 'a1', kind: 'lamb', coat: 1, sex: 'male' }, { id: 'a2', kind: 'ewe', coat: 4, sex: 'female' }] }, [title, done, src] = welcome(trip);
  return { id: arrival, title: 'Into Yerushalayim', finished: 'You are here', again: 'Come in once more', start: 'regel-in', place(p) { const g = p.spots['city-gate']; p.spots['regel-in'] = { ...g, z: g.z + 5, yaw: 0 }; }, hour: 9, crowd: 1, regel: day, trip, introSrc: src,
    intro: 'So many days, and now there is only a gate between you and Yerushalayim. Here you may look at the arrows again: the city is full, and it would be a pity to lose anybody now.',
    steps: [
      act('gate', 'city-gate', title, 'Go in', null, null, { hold: .6, src, done }),
      go('lower', 'city-lower', 'Go up through the lower market with your family', { src: [avos5], done: 'Nobody ever said that there is no room for him to sleep in Yerushalayim. You will see.' }),
      act('host', 'city-host', 'A cloth hangs over a doorway, so guests are welcome', 'Go in as a guest', null, null, { hold: 0, ask: '“Come in, all of you! Eleven people and a donkey is nothing.” What do you say to him?', choices: [{ text: '“Thank you! The hides of our shelamim are for you.”', id: null }, { text: '“How much is it for each night?”', mark: ['How much is it'], miss: '“Rent? Here?” He is almost insulted. The city belongs to all the shevatim, so nobody takes rent for a house here. The guests leave him the hides of their shelamim.' }], src: [yoma('12a'), basra], done: (WOMEN.shown ? '' : 'Your wife and your daughter are here since yesterday, and they have kept places for everybody. ') + 'The donkey gets the best corner. The children are asleep before anybody says that they should be.' }),
      act('mikveh', 'city-mikveh', 'Before the regel everybody immerses', 'Immerse', null, null, { hold: 1.4, src: [pure, mber(9, 5), ...(trip.from === 'peras' ? [tmes(11, 2)] : [])], done: (trip.from === 'peras' ? 'You came from outside the Land, so after you came in you were sprinkled on the third day and on the seventh. ' : '') + 'Everybody in Yisrael has to be tahor for the regel, because then they go into the Beis Hamikdash and eat from the korbanos. Your staff, your shoes and your purse stay with your host.' }),
      go('up', 'chuldahEast', 'Go up to Har Habayis, with Binyamin holding your hand', { points: 15, src: [chag(2, 3), mchag(1, 1)], done: 'He holds your hand and looks up, and for the first time in many days he doesn’t ask how much farther it is.' }),
      act('here', 'chuldahEast', 'You are here', 'Stop for a moment', null, null, { hold: 0, points: 20, script: 'regel-end', src: [chag(1, 1)] })] };
};
const THEN = { pesach: ['pesach-bring', 'Bring the korban pesach'], shavuos: ['shavuos-bikkurim', 'Bring your bikkurim'], sukkos: ['sukkos-simcha', 'Come to the Simchas Beis Hashoevah'] };
export async function end(w, s, o) {
  const t = S.trip || w.def.trip, m = w.mission, all = t.points + m.score + (s.points || 0), other = t.regel === 'shavuos' && t.from === 'peras' ? ['olah', 'Bring your olah'] : THEN[t.regel];
  // The neighbor of Yerushalmi Peah 3:7, whose thieves saw the family at home the whole time.
  const tale = t.turns % 2 ? 'At home, your house stands empty. Gadya will tell you later that he saw all of you there every evening, going in and out. The Torah promised that nobody would covet your land.' : 'At home the chickens are fine. Gadya will tell you that he counted them every day.', lines = [`${all} points for the whole journey.`, t.left > 0 ? `You came ${t.left === 1 ? 'a day' : `${t.left} days`} early. The children know every street already.` : 'You came just in time, like every year.', ...(t.joined ? ['And next year those who came with you will ask others. That is how it was with Elkana: he took another road every year, so that more people would come.'] : ['Elkana took another road every year, and everywhere he asked people to come along. Maybe next time you will too.']), tale];
  if (t.flock.some(a => a.mum)) lines.splice(2, 0, t.items.includes('coins') ? 'The lamb that broke its foot can’t be a korban. You have coins with you, so you will buy another one here.' : 'The lamb that broke its foot can’t be a korban, and you have no coins for another one. Your host lends you some, and says that next year you should pack the purse first.');
  if (o.fast) return;
  const pick = await new Promise(ok => w.ask('You came up for the regel', 'Three times a year, and it is never the same.', [{ text: other[1], go: () => ok(other[0]) }, { text: 'Go up again, by another road', go: () => ok('again') }, { text: 'Stay here and look around', esc: true, go: () => ok(null) }], lines, [chag(1, 1), tde, peah]));
  if (pick) { const from = t.from === 'galil' ? 'peras' : 'galil'; setTimeout(() => pick === 'again' ? w.places.at('regel-home', 'x', { trip: fresh(from, t.regel, t.seed + 1) }) : w.places.at(pick, 'x'), 30); await new Promise(r => setTimeout(r, 3000)); }
}
void J; void shmos;
