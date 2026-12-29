// Rosh Chodesh in Bayis Rishon: the musaf for a kohen. It is the mission of Bayis Sheini with the same step ids, and only the lines that differ are here.
// The witnesses of the new moon are not offered here: src/data/gaps.js says why.
import { change } from '../rishon/change.js';
import { R, M } from '../days/kit.js';
const s = (book, at) => `https://www.sefaria.org/${book}.${at}`;
const TORAH = ['Bamidbar 28:11-15', s('Numbers', '28.11-15')], PLAN = ['Divrei Hayamim II 2:3', s('II_Chronicles', '2.3')], SHLOMO = ['Divrei Hayamim II 8:12-13', s('II_Chronicles', '8.12-13')], TOOT = ['Bamidbar 10:10', s('Numbers', '10.10')], TABLES = ['Divrei Hayamim I 28:16', s('I_Chronicles', '28.16')];
const musaf = d => ({ ...d, introSrc: [PLAN, SHLOMO, TORAH, R.tem(7, 1), R.tem(6, 3)],
  intro: 'It is Rosh Chodesh in the Bayis that Shlomo built. When he wanted to build it, he already named what for: the olos of every morning and evening, of Shabbos and of Rosh Chodesh. After the morning tamid comes the musaf: two bulls, a ram and seven lambs as olos, and a goat as a chatas. A lot of kohanim are busy with it, and you are one of them.',
  steps: change(d.steps, {
    catch: { src: [TORAH, R.tem(7, 2), M.zev(5, 3)] },
    limbs: { title: 'Take the limbs of the bull from the table', src: [TABLES, M.yoma(2, 7)], done: 'They are heavy. Many kohanim carry one bull. Where the tables stood in this Bayis is a guess.' },
    wine: { src: [TOOT, R.klei(3, 5), R.tem(6, 6), R.tem(6, 10)], done: '“And on your Roshei Chodesh, you shall blow the trumpets over your olos.” The Leviim sing with the wine. By the Rambam, Rosh Chodesh has a song of its own. We did not find when that began.' },
  }) });
export const chodeshRishon = base => [
  { id: 'rishon-chodesh-musaf', building: 'rishon', role: 'kohen', name: 'Bring the musaf', what: 'A goat, two bulls, and limbs that everybody can see', make: (...a) => musaf(base.musaf(...a)) },
];
