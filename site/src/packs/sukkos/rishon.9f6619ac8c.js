// Sukkos in Bayis Rishon: the water and the aravos for a kohen, and the lulav for a Yisrael.
// They are the missions of Bayis Sheini with the same step ids, so that a player can change between the buildings in the middle. Only the lines that differ are here.
// What differs by the sources: nobody calls “Raise your hand!” yet, the water runs down beside the Mizbeach, and the gates of Bayis Sheini (Chuldah, Shaar HaMayim) are not named.
// The guesses: that the way up with the water, the cups, the trumpets and the walk around the Mizbeach were as the Mishnah tells about Bayis Sheini. The game says so in the introductions.
import { R, M, G } from '../days/kit.js';
const L = R.lulav, W = R.tem, s = (book, at) => `https://www.sefaria.org/${book}.${at}`;
const CHAG = ['Divrei Hayamim II 7:8-9', s('II_Chronicles', '7.8-9')], THREE = ['Divrei Hayamim II 8:12-13', s('II_Chronicles', '8.12-13')], SHILOACH = ['Yeshayahu 8:6', s('Isaiah', '8.6')], JOY = ['Yeshayahu 12:3', s('Isaiah', '12.3')], PIT = ['Zevachim 61b', s('Zevachim', '61b')], RASHI_PIT = ['Rashi on Zevachim 61b', s('Rashi_on_Zevachim', '61b.10.1')], YAM = ['Divrei Hayamim II 4:6', s('II_Chronicles', '4.6')], SEVEN = ['Vayikra 23:40', s('Leviticus', '23.40')];
const change = (steps, by, out = []) => { for (const id of [...Object.keys(by), ...out]) if (!steps.some(q => q.id === id)) throw Error(`No step ${id}`); return steps.filter(q => !out.includes(q.id)).map(q => by[q.id] ? { ...q, ...by[q.id] } : q); };
const SAME = 'How it was done we know only from the Mishnah, which tells about Bayis Sheini.';
const GARMENTS = 'Here you put on bigdei kehunah. They are not worn outside, in the city.';

const water = d => ({ ...d, introSrc: [W(10, 6), W(10, 7), SHILOACH],
  intro: `It is a morning of Chol Hamoed Sukkos, in the time of the Bayis that Shlomo built. You are at the Shiloach with a golden flask. Together with the wine of the morning tamid, water is poured on the Mizbeach all seven days. That is a halacha that Moshe received at Sinai. ${SAME}`,
  steps: change(d.steps, {
    fill: { src: [W(10, 7), SHILOACH, JOY], done: 'Three lug. “You shall draw water with joy,” says Yeshayahu.' },
    har: { title: 'Go up to Har Habayis with the water', src: [W(10, 7)] },
    gate: { title: 'Go into the Azarah through the southern gate', src: [W(10, 7), G('Yoma', '69a')], done: `In Bayis Sheini a gate was called the water gate. We did not find what this gate was called. ${GARMENTS}` },
    pour: { show: 'sukkos-pourBeside', src: [W(10, 7), M.suk(4, 9), PIT, RASHI_PIT], done: 'Both cups ended at the same moment. In Bayis Sheini the people also called “Raise your hand!” to the kohen. That began after somebody who didn’t believe in this mitzvah poured the water on his own feet.' },
  }, ['raise']) });

const aravos = d => ({ ...d, introSrc: [L(7, 20), L(7, 21), M.suk(4, 5)],
  intro: `It is the seventh day of Sukkos, in the time of the Bayis that Shlomo built. You came down to Motza, where aravos grow. The aravah of the Mikdash is a halacha that Moshe received at Sinai: every day they stand aravos up around the Mizbeach and go around it once, and today they go around it seven times. ${SAME}`,
  steps: change(d.steps, {
    gate: { src: [L(7, 21), G('Yoma', '69a')], done: `It fits through the gate. ${GARMENTS}` },
    yofi: { done: 'So the Mishnah tells it. Beauty to you, Mizbeach.' },
  }) });

const lulav = d => ({ ...d, introSrc: [SEVEN, L(7, 13), CHAG],
  intro: 'It is the second day of Sukkos, in the time of the Bayis that Shlomo built. When it was new, Shlomo kept this chag here for seven days, “and all of Yisrael with him, a very great congregation”. At home people took their lulav yesterday. Here in the Mikdash the mitzvah is all seven days, so you came back this morning with your lulav in your hand.',
  helpers: d.helpers.map(h => h.id === 'out' ? { ...h, name: 'A guest from the north' } : h),
  steps: change(d.steps, {
    take: { title: 'Take the four minim', src: [SEVEN, L(7, 9)] },
    next: { src: [W(10, 7), YAM], ask: '“Look, the water! Did he take it from the Yam?”', choices: [{ text: '“No. The Mishnah says that it is drawn from the Shiloach.”', id: null }, { text: '“Of course. The Yam is right there.”', mark: ['Of course'], miss: 'The Yam is for the kohanim to wash in. The Mishnah says that the water for the Mizbeach is drawn from the Shiloach.' }], done: '“From all the way down there!” he says.' },
    water: { show: 'sukkos-watchHim', during: 'The water and the wine are poured together.', src: [W(10, 6), W(10, 7)], done: 'As the Mishnah tells it, the water went into the western cup, and the wine into the eastern one.' },
    out: { src: [SEVEN, L(7, 13)], ask: '“The first day is over. Why are you still holding a lulav?”', choices: [{ text: '“In the Mikdash the mitzvah is all seven days.”', id: null }, { text: '“You are right. I will leave it here in a corner.”', mark: ['leave it here in a corner'], miss: 'You need it tomorrow. In the Mikdash the lulav is taken on all seven days of Sukkos.' }], done: '“At home it is only the first day,” he says. He goes to get his own.' },
  }) });

export const sukkosRishon = base => [
  { id: 'rishon-sukkos-water', building: 'rishon', role: 'kohen', name: 'Pour the water', what: 'From the Shiloach up to the Mizbeach that Shlomo made', make: (...a) => water(base.water(...a)) },
  { id: 'rishon-sukkos-aravos', building: 'rishon', role: 'kohen', name: 'Stand up the aravos', what: 'Eleven amos of branch, and seven times around', make: (...a) => aravos(base.aravos(...a)) },
  { id: 'rishon-sukkos-lulav', building: 'rishon', role: 'yisrael', name: 'Take your lulav', what: 'The second day of Sukkos, in the Azarah', make: (...a) => lulav(base.lulav(...a)) },
];
