// Shavuos in Bayis Rishon: the two loaves are baked and waved, and the bikkurim are brought. They are the missions of Bayis Sheini with the same step ids, and only the lines that differ are here.
// The guesses: that the sieves, the kneading outside, the oven, and the way up with the bikkurim were as the Mishnah tells about Bayis Sheini. The game says so in the introductions.
import { change, SAME } from '../rishon/change.js';
import { R, M } from '../days/kit.js';
import { bik, mbik, men } from '../days/more.js';
const s = (book, at) => `https://www.sefaria.org/${book}.${at}`;
const TORAH = ['Vayikra 23:16-20', s('Leviticus', '23.16-20')], SHLOMO = ['Divrei Hayamim II 8:12-13', s('II_Chronicles', '8.12-13')], FLOUR = ['Divrei Hayamim I 9:29', s('I_Chronicles', '9.29')], MISHMAROS = ['Divrei Hayamim I 24:1-19', s('I_Chronicles', '24.1-19')], READ = ['Devarim 26:1-11', s('Deuteronomy', '26.1-11')], PEREK30 = ['Tehillim 30:1', s('Psalms', '30.1')];

const bake = d => ({ ...d, introSrc: [TORAH, SHLOMO, R.tem(8, 8), men(11, 1)],
  intro: `Tomorrow is Shavuos, in the time of the Bayis that Shlomo built. The Torah commands a minchah of the new wheat: two loaves, the shtei halechem. They are not baked on Yom Tov itself. So today, there is a lot of flour in your beard. ${SAME}`,
  helpers: d.helpers.map(h => h.id === 'corn' ? { ...h, kind: 'levi', name: 'The Levi with the sacks' } : h),
  steps: change(d.steps, { wheat: { src: [R.tem(8, 2), TORAH, FLOUR], done: 'Some of the Leviim were in charge of the flour. “Everybody wants the new one today,” he says, and hugs his old sack.' } }) });

const wave = d => ({ ...d, introSrc: [TORAH, SHLOMO, R.tem(8, 1), R.tem(8, 11)],
  intro: 'Good Yom Tov! It is Shavuos in the Bayis that Shlomo built, one of the three times in the year that the pasuk counts when it tells of his korbanos. The tamid and the musaf are finished. Now come the two loaves that were baked yesterday. A bull, two rams and seven lambs come with them as olos, and a goat as a chatas. Your part is the last one: two lambs as shelamim, for all Yisrael.',
  steps: change(d.steps, { alive: { src: [TORAH, R.tem(8, 11)] },
    rest: { src: [R.tem(8, 11), M.suk(5, 7), MISHMAROS], done: 'In the days of Dovid the kohanim were divided into twenty-four mishmaros. The loaf must be eaten today, or in the first half of the night. Nobody here is planning to wait that long.' } }) });

const fruits = d => ({ ...d, introSrc: [READ, bik(2, 6), bik(4, 16), mbik(3, 3)],
  intro: `It is summer, in the time of the Bayis that Shlomo built, and Shavuos has passed. Before it, nobody may bring bikkurim, and now the roads are full. You tied a reed around the first fig in your field, and you came up to Yerushalayim with the whole district: an ox with gold on its horns, flutes, and a lot of fruit. The Torah commands the basket and the words. How people went up we know only from the Mishnah, which tells about Bayis Sheini.`,
  helpers: d.helpers.filter(h => h.id !== 'shy'),
  steps: change(d.steps, {
    son: { done: 'He gives it to you with both hands, and stays close behind you.' },
    court: { src: [bik(3, 13), PEREK30], done: 'The Leviim start to sing. This time they are singing for you. It is perek 30 of Tehillim: “A mizmor, a song of the chanukah of the Bayis, by Dovid.”' },
    read: { title: 'Go to the east side of the Mizbeach, and read the pesukim before the Kohen', verb: 'Read the pesukim', src: [READ, bik(3, 11), bik(3, 12), mbik(3, 7)], done: 'The words are in Devarim, perek 26. At first, whoever could read did so by himself. Later beis din decided that they read it out for everybody, so that nobody is ashamed. We did not find when that was.' },
  }, ['shy']) });

export const shavuosRishon = base => [
  { id: 'rishon-shavuos-bake', building: 'rishon', role: 'kohen', name: 'Bake the two loaves', what: 'The day before: new wheat, twelve sieves, and one oven', make: (...a) => bake(base.bake(...a)) },
  { id: 'rishon-shavuos-wave', building: 'rishon', role: 'kohen', name: 'Wave the two loaves', what: 'Two lambs, two loaves, and one pair of arms', make: (...a) => wave(base.wave(...a)) },
  { id: 'rishon-shavuos-bikkurim', building: 'rishon', role: 'yisrael', name: 'Bring your bikkurim', what: 'The first figs of your field, up to the Bayis that Shlomo built', make: (...a) => fruits(base.fruits(...a)) },
];
