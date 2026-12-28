// Shabbos in Bayis Rishon: the lechem hapanim and the musaf for a kohen, and the shir for a Levi.
// The two of the kohen are the missions of Bayis Sheini with the same step ids, so that a player can change between the buildings in the middle. Only the lines that differ are here.
// The guesses: where the two mishmaros meet and divide the loaves, how the tables of the Ulam looked, and that the lines of the Leviim on Shabbos were already divided as the Gemara tells.
import { SHIR } from '../levi/shir.js';
import { choir } from '../levi/place.js';
import { R, M, act, go, watch } from '../days/kit.js';

const MID = 67.5, s = (book, at) => `https://www.sefaria.org/${book}.${at}`;
const dh1 = (c, v) => [`Divrei Hayamim I ${c}:${v}`, s('I_Chronicles', `${c}.${v}`)], dh2 = (c, v) => [`Divrei Hayamim II ${c}:${v}`, s('II_Chronicles', `${c}.${v}`)];
const MISHMAROS = dh2(23, 8), RADAK = ['Radak on Melachim II 11:5', s('Radak_on_II_Kings', '11.5.1')], MUSAF = ['Bamidbar 28:9-10', s('Numbers', '28.9-10')];
const ONLY_MOSHE = ['Menachos 99a', s('Menachot', '99a.5')], IN_THE_ULAM = ['Menachos 99a', s('Menachot', '99a.8-9')], HAAZINU = ['Rosh Hashanah 31a', s('Rosh_Hashanah', '31a.9-10')], CHANGING = ['Sukkah 56b', s('Sukkah', '56b.3')], WARM = ['Yoma 21a', s('Yoma', '21a.7')];
const change = (steps, by) => steps.map(q => by[q.id] ? { ...q, ...by[q.id] } : q);

const LECHEM = {
  bless: { src: [R.tem(6, 4), MISHMAROS, R.klei(4, 3)], done: 'The pasuk calls them “those who come in on Shabbos” and “those who go out on Shabbos”. Shmuel and Dovid divided the kohanim into twenty-four mishmaros.' },
  loaves: { title: 'Take your six loaves from the silver table in the Ulam', src: [IN_THE_ULAM, dh1(9, 32)], done: 'Rabbi Yosei the son of Rabbi Yehudah finds this table in the pasuk about the tables of Shlomo: silver on the way in, and gold on the way out. In kedushah we go up, and not down.' },
  enter: { title: 'Go into the Heichal, to the north side of the Shulchan that Moshe made', src: [R.tem(5, 4), ONLY_MOSHE] },
  change: { points: 30 },
  share: { src: [WARM, ['Shmuel I 21:7', s('I_Samuel', '21.7')], R.tem(4, 12)], ask: 'A young kohen looks at his piece. “A whole week on the table. It must be as hard as a stone.” What do you tell him?', choices: [
    { text: '“Touch it. It is still warm.”', id: null }, { text: '“Of course. All bread gets hard in a week.”', mark: ['All bread gets hard'], miss: 'Not this bread. Rabbi Yehoshua ben Levi says that a great miracle was done with it: when it was taken away it was like when it was set out.' }],
    done: '“As it was set out, so it was taken away”, warm. Six loaves are for the mishmar that comes in, and six are for the one that leaves. Good Shabbos!' },
};
const ONE = 'Shlomo made ten more tables. The first opinion in the Gemara is that they set bread only on the one of Moshe. You stand in the north and face south.', ALL = 'Shlomo made ten more tables. By the opinion you chose, there is bread on all of them. You change the loaves of the one of Moshe. You stand in the north and face south.';

const lechem = base => () => { const d = base(), place = d.place; return { ...d, introSrc: [R.tem(5, 4), dh2(13, 11), dh1(9, 32), CHANGING],
  intro: 'It is Shabbos in the Bayis that Shlomo built. Your mishmar comes in for its week, and the mishmar of last week goes home. The Leviim of Kehas were in charge of preparing the twelve loaves for every Shabbos. Eight kohanim change them: four bring in the new and four take out the old. You carry one of the two stacks.',
  steps: change(d.steps, LECHEM), place(p) { place(p); const q = this.steps.find(q => q.id === 'enter'); q.done = p.lamps.length > 7 ? ALL : ONE; } }; };

const musaf = base => () => { const d = base(); return { ...d, introSrc: [MUSAF, dh2(8, '12-13'), R.tem(4, 9)],
  intro: 'It is Shabbos in the Bayis that Shlomo built. The morning tamid is finished, and now come the two lambs of the musaf. By the Rambam, whoever did a part of the morning tamid does the same part again. You follow one of the two lambs from the bowl to the wine.',
  steps: change(d.steps, {
    catch: { src: [MUSAF, M.zev(5, 4)] },
    limbs: { src: [dh1(28, 16)], done: 'Carry them to the ramp. Where the tables stood in this Bayis is a guess.' },
    wine: { src: [R.tem(6, 9), R.tem(6, 11), dh2(29, 28)], done: 'With the wine of the musaf the Leviim sing a part of Haazinu. It is divided into six, one part for each Shabbos. We did not find when that order began.' } }) }; };

// ---- Levi: the last morning of his week. He sings at the tamid and at the musaf, and then the next mishmar comes in.
const shir = () => ({
  title: 'Sing the shir of Shabbos', finished: 'Your week in the Beis Hamikdash is over', start: 'leviStart', hour: 1.4, sheep: 'away', stage: next, introSrc: [dh1(23, '30-31'), MISHMAROS, HAAZINU],
  intro: 'You are a Levi in the Bayis that Shlomo built. It is Shabbos, the last morning of your week here. Your mishmar still sings at the morning tamid and at the musaf, and then the next mishmar takes your place. Follow the arrows, and be there before the olah goes up.',
  place(p) {
    const L = p.levels, d = { x: -12, z: MID - 18, r: 2.6, y: L.EY + (L.EK > L.EY ? 1 : 0) }; // as on a weekday, in ../rishon/missions.js
    Object.assign(p.spots, { leviStart: { x: 34, z: MID + 20, r: 4, yaw: Math.PI / 2 }, duchan: d, 'shabbos-in': { x: -4, z: MID - 6, r: 5, y: L.EY }, 'shabbos-pal': { x: d.x + 2.6, z: d.z + 3 }, 'shabbos-nextAt': { x: -3.2, z: MID + 6, y: L.EY }, 'shabbos-next': { x: -6.6, z: MID + 6, r: 1.8, y: L.EY } });
    Object.assign(p.aims, { 'shabbos-pal': { x: d.x + 2.6, y: d.y + 2.6, z: d.z + 3 }, 'shabbos-nextAt': { x: -3.2, y: L.EY + 2.6, z: MID + 6 } }); choir(p, d);
  },
  helpers: [{ id: 'pal', kind: 'levi', at: 'shabbos-pal', face: 200, name: 'Yedidyah the Levi' }, { id: 'next', kind: 'levi', at: 'shabbos-nextAt', face: 180, name: 'A Levi of the next mishmar' }],
  steps: [
    go('in', 'shabbos-in', 'Go up to the inner court', { src: [dh1(23, '30-31')], done: 'Dovid set the Leviim to stand every morning and every evening, and also at the olos of Shabbos.' }),
    go('duchan', 'duchan', 'Take your place with the Leviim, east of the Mizbeach', { points: 10, grant: 'avodah', src: [dh2(5, 12), R.klei(3, 3)], done: 'The Leviim who sing stand east of the Mizbeach. Where exactly is a guess.' }),
    watch('olah', 'duchan', 'Watch the Mizbeach', 7, 'The olah of the morning goes up, and its wine is about to be poured. The shir begins then, and not before.', { aim: 'fire', effect0: 'rishon-trumpets', src: [dh2(29, 27), R.klei(3, 2)], done: '“When the olah began, the shir of Hashem began, and the trumpets.” Now!' }),
    { id: 'shir', type: 'game', points: 40, title: 'Sing the shir of Shabbos', at: 'duchan', verb: 'Sing', hold: 0, game: 'levi-shir:shabbos', pass: .4, src: [...SHIR.shabbos.src, dh2(29, 28)], done: '“Mizmor shir leyom haShabbos”, perek 92 of Tehillim.' },
    act('which', 'duchan', 'The two lambs of the musaf are next, and Yedidyah has a question', 'Answer him', 'shalom', 'shabbos-pal', { with: 'pal', hold: 1, points: 15, ask: '“That was beautiful. Do we sing the same again at the musaf?”', choices: [
      { text: '“No. At the musaf we sing a part of Haazinu.”', id: null }, { text: '“Yes, the same again. It is still Shabbos.”', mark: ['the same again'], miss: 'The musaf of Shabbos has its own shir: Haazinu, divided into six parts, with one part each Shabbos.' }],
      src: [HAAZINU, R.tem(6, 9)], done: '“One part each Shabbos, and after six we begin again,” says Yedidyah. “So I have to remember which week it is.” We did not find when this order began.' }),
    watch('musaf', 'duchan', 'Sing at the musaf', 9, 'The wine of the musaf is poured, and the Leviim sing a part of Haazinu.', { points: 10, aim: 'fire', effect0: 'shabbos-song', src: [MUSAF, dh1(23, 31), R.tem(6, 9)], done: '“For all the olos of Shabbos”: so Dovid told the Leviim.' }),
    act('bow', 'duchan', 'The olah is finished. Bow down', 'Bow down', 'bow', 'west', { hold: 1.2, anim: 'bow', src: [dh2(29, 29), dh2(29, 30)], done: 'So it was in the days of Chizkiyahu: when the olah was finished, everybody bowed.' }),
    act('next', 'shabbos-next', 'The Leviim of the next mishmar are coming in', 'Greet him', 'shalom', 'shabbos-nextAt', { with: 'next', hold: 1, points: 15, effect0: 'shabbos-come', ask: '“Good Shabbos! What is left for us today?”', choices: [
      { text: '“The tamid of the afternoon. That is where your week begins.”', id: null }, { text: '“Nothing. Go home and come back tomorrow.”', mark: ['Go home'], miss: 'The mishmaros change on Shabbos itself. The one that leaves does the morning tamid and the musaf, and the one that comes in does the afternoon tamid.' }],
      src: [CHANGING, RADAK, MISHMAROS], done: 'The Radak says that the mishmaros of the kohanim and of the Leviim changed like this from the days of Dovid and Shmuel. “Go in peace,” he says.' }),
    { id: 'leave', type: 'backout', points: 15, title: 'Leave through the eastern gate walking backward, facing the Heichal', at: 'nikanorOut', src: [R.beis(7, 4)], done: 'Nobody turns his back on the Heichal on the way out.', wrongSay: 'You turned your back on the Heichal on the way out.' },
  ] });
// The Leviim who come in for the new week wait by the gate until the musaf is finished.
function next(w, c) {
  const { EY } = w.plan.levels, all = Array.from({ length: 5 }, (_, i) => c.add('levi', 40 + i, 9 + i * 1.6, MID - 2 + (i % 2) * 2.2, Math.PI)); // GUESS: how many come in together
  return { run: { song() { if (!c.jump) { w.sound.song(); w.sound.fx('trumpets'); } }, come() { all.forEach((f, i) => f.go([[2, MID - 2 + (i % 2) * 2, EY], [-.6 + (i % 2) * 1.7, MID + 3 + i * 1.7, EY, Math.PI]], 5 - i * .3)); } } };
}

export const shabbosRishon = base => [
  { id: 'rishon-shabbos-lechem', building: 'rishon', role: 'kohen', name: 'Change the lechem hapanim', what: 'Ten golden tables from Shlomo, one from Moshe, and bread that is still warm', make: lechem(base.lechem) },
  { id: 'rishon-shabbos-musaf', building: 'rishon', role: 'kohen', name: 'Bring the musaf', what: 'The lambs of Shabbos, from the bowl to the wine', make: musaf(base.musaf) },
  { id: 'rishon-shabbos-shir', building: 'rishon', role: 'levi', name: 'Sing on Shabbos', what: 'The last morning of your week: the tamid, the musaf, and the next mishmar', make: shir },
];
