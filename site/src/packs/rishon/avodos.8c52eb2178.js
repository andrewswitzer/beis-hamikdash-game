// The avodos of every day in Bayis Rishon: the korbanos of the morning, the ketores and the lamps (Divrei Hayamim II 13:10-11).
// They are the missions of src/data/missions/avodos.js, in the Rambam's order, with the same step ids, so that a player can change between the buildings in the middle.
// What only Bayis Sheini had is left out or said differently: the goralos, the wheel of the Kiyor, the rings, the holes for the wine, the segan's cloth and the cymbal.
// Nothing was found on how the work was given out, so the head of the beis av gives it. That is a guess, and the source card 'rishon-avodah' says so.
import { JOBS, avodah } from '../../data/missions/avodos.js';

const s = (book, at) => `https://www.sefaria.org/${book}.${at}`;
const dh1 = (c, v) => [`Divrei Hayamim I ${c}:${v}`, s('I_Chronicles', `${c}.${v}`)], dh2 = (c, v) => [`Divrei Hayamim II ${c}:${v}`, s('II_Chronicles', `${c}.${v}`)];
const melachim1 = (c, v) => [`Melachim I ${c}:${v}`, s('I_Kings', `${c}.${v}`)], melachim2 = (c, v) => [`Melachim II ${c}:${v}`, s('II_Kings', `${c}.${v}`)];
const temidin = (c, h) => [`Rambam, Temidin Umusafin ${c}:${h}`, s('Mishneh_Torah%2C_Daily_Offerings_and_Additional_Offerings', `${c}.${h}`)];
const klei = (c, h) => [`Rambam, Klei Hamikdash ${c}:${h}`, s('Mishneh_Torah%2C_Vessels_of_the_Sanctuary_and_Those_Who_Serve_Therein', `${c}.${h}`)];
const EVERY_DAY = dh2(13, '10-11'), VESSELS = melachim2(25, 15), TABLES = dh1(28, 16);

const LIMB = { sides: 'the two sides', head: 'the head and the right hind leg', arms: 'the two forelegs', tail: 'the tail end and the left hind leg', chest: 'the chest and the neck', innards: 'the innards' };
const limb = what => ({
  intro: `The tamid has been cut into its pieces, and you bring ${what}. Six kohanim stand in a row with their pieces in their hands. Carry yours to the ramp, and salt it there.`,
  steps: {
    take: { title: `Take ${what} from the tables` },
    set: { choices: JOBS.head.steps.find(q => q.id === 'set').choices.map(c => /^Straight/.test(c.text) ? { ...c, miss: 'Not yet. The limbs are set down on the ramp and salted there, and only afterward they are brought up to the fire.' } : c) } } });

const CHANGED = {
  deshen: {
    intro: 'It is close to dawn. The head of your beis av gave you the first avodah of the day. You have immersed. Be careful not to touch any kli until you have washed.',
    steps: { pan: { src: [temidin(2, 12), VESSELS], done: 'It is kept west of the ramp. This Bayis had pans for coals of gold and of silver.' },
      wood: { src: [temidin(6, 1)], done: 'Two logs are added to the big fire. Here the wood is taken from beside the ramp. That place is a guess.' } } },
  shechitah: {
    intro: 'The head of your beis av gave you the shechitah of the morning tamid. The lamb was checked again by torchlight. It drinks first, and then you wait for the gate of the Heichal.',
    steps: { shechitah: { src: [temidin(1, 10), temidin(1, 11), ['Sotah 48a', s('Sotah', '48a')]], done: 'It is done in the northwest, opposite the sun. Kohanim hold its legs in their hands, and another one receives the blood. The rings in the floor came only later, in Bayis Sheini.' } } },
  dam: {
    intro: 'The head of your beis av gave you the blood. You receive the blood of the tamid and put it on the Mizbeach.',
    steps: {
      catch: { src: [temidin(6, 2), VESSELS], done: 'This Bayis had bowls of gold and of silver. Now carry it to the Mizbeach.' } } },
  ash: {
    intro: 'The head of your beis av gave you the ash of the golden Mizbeach. You go into the Heichal with a golden basket called a teni.',
    steps: { teni: { src: [temidin(3, 4), TABLES], done: 'It holds two and a half kav. Dovid gave silver for silver tables. Where they stood is a guess.' } } },
  menorah: {
    intro: 'The head of your beis av gave you the menorah. Whatever lamp went out, take out its wick and oil, wipe it, and put in a new wick and half a log of oil. You do five lamps, go out, and come back for the last two.',
    steps: { enter: { title: 'Go into the Heichal, to the menorah that Moshe made', src: [temidin(3, 17), ['Menachos 99a', s('Menachot', '99a')]], done: 'Shlomo made ten more menoros. The first opinion in the Gemara is that they lit only the one of Moshe.', all: 'Shlomo made ten more menoros. By the opinion you chose, all of them are lit. You prepare the one of Moshe.' } } },
  ...Object.fromEntries(Object.entries(LIMB).map(([id, what]) => [id, limb(what)])),
  soles: {
    intro: 'The head of your beis av gave you the fine flour that goes with the tamid. It goes up after the limbs.',
    steps: { take: { src: [temidin(6, 5), dh1(23, '28-29')], done: 'It is mixed with oil. Dovid set Leviim to help the kohanim with the fine flour.' } } },
  chavitin: {
    intro: 'The head of your beis av gave you the chavitin. The Kohen Gadol brings them every day, half in the morning and half in the afternoon.' },
  wine: {
    intro: 'The head of your beis av gave you the wine. When it is poured, the Leviim sing.',
    steps: {
      take: { src: [temidin(6, 6), dh2(29, 26)], done: 'The Leviim stand with the instruments of Dovid, and the kohanim with the trumpets.' },
      pour: { effect0: 'rishon-toot', src: [temidin(6, 7), ['Zevachim 61b', s('Zevachim', '61b')], ['Rashi on Zevachim 61b', s('Rashi_on_Zevachim', '61b.10.1')], dh2(29, 28)], done: 'The Leviim sing, the trumpets sound, and the people bow. The wine runs down beside the Mizbeach into a pit. By one opinion in the Gemara, as Rashi explains it, the holes for it were added in Bayis Sheini.' } } },
  ketores: {
    intro: 'The head of your beis av gave you the ketores. Another kohen has already spread the coals on the golden Mizbeach. Everyone leaves, and you are alone in the Heichal.',
    steps: { kaf: { src: [temidin(3, 4), melachim1(7, 50)], done: 'Shlomo made the kapos of this Bayis of gold. The full bazach sits inside the kaf, and a small cloth covers it.' } } },
  toFire: {
    intro: 'The limbs of the tamid are waiting on the ramp. The head of your beis av sends you to bring them up to the fire.' },
};
CHANGED.innards.steps.take.src = [dh2(4, 6), ...JOBS.innards.steps.find(q => q.id === 'take').src]; CHANGED.innards.steps.take.done = 'They were rinsed at one of the ten kiyoros that Shlomo made, and lie in a vessel called a bazach, with the lower legs on top of them.';

// One avodah of the day as it is done here. `given` tells the last page that nobody won it in a goral.
function here(job, seed, o) {
  const d = avodah(job, seed, o), { intro, steps = {} } = CHANGED[job], place = d.place;
  const change = q => q.id === 'kiyor' ? { ...q, source: 'rishon-avodah' } : steps[q.id] ? { ...q, ...steps[q.id] } : q;
  return { ...d, given: true, intro, introSrc: [EVERY_DAY, klei(4, 11), ...d.introSrc.filter(q => !/ 4:/.test(q[0]))] /* perek 4 of Temidin tells of the goralos */, steps: d.steps.filter(q => q.show !== 'muchni').map(change),
    place(plan) { place.call(this, plan); for (const q of this.steps) if (q.all) q.done = plan.lamps.length > 7 ? q.all : steps[q.id].done; } };
}
const kohen = Object.entries(JOBS).map(([job, j]) => ({ id: `rishon-avodah-${job}`, key: job, building: 'rishon', role: 'kohen', day: 'chol', group: 'An avodah of the day', name: j.name, what: j.title, make: (seed, o) => here(job, seed, o) }));

// The Kohen Gadol does any of them whenever he wishes.
const WISH = {
  dam: 'You are the Kohen Gadol, and today you wish to do the zerikah of the tamid. You receive the blood and put it on the Mizbeach.',
  ash: 'You are the Kohen Gadol, and today you wish to clear the golden Mizbeach. You go into the Heichal with a golden basket called a teni.',
  menorah: 'You are the Kohen Gadol, and today you wish to prepare the menorah. When a lamp has gone out, you take out the old wick and oil, wipe it, and put in a new wick and half a log of oil. You do five lamps, go out, and come back for the last two.',
  ketores: 'You are the Kohen Gadol, and today you wish to offer the ketores. The coals are already on the golden Mizbeach. Everyone leaves, and you are alone in the Heichal.',
  soles: 'You are the Kohen Gadol, and today you wish to offer the fine flour of the tamid. It goes up after the limbs.',
  wine: 'You are the Kohen Gadol, and today you wish to pour the wine. When it is poured, the Leviim sing.' };
const gadol = Object.entries(WISH).map(([job, intro]) => ({ id: `rishon-gadol-${job}`, key: `gadol-${job}`, building: 'rishon', role: 'gadol', day: 'chol', group: 'Any avodah you wish', name: JOBS[job].name, what: JOBS[job].title,
  make: seed => ({ ...here(job, seed), id: `gadol-${job}`, given: false, intro, introSrc: [EVERY_DAY, klei(5, 12)], wear: 'gold' }) }));
export const avodos = [...kohen, ...gadol];
