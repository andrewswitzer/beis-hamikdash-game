// A Yisrael brings a lamb as an olas nedavah in the Mishkan, on an ordinary day in the midbar.
// The steps are the ones that a Yisrael does himself. Each has its source. What is a guess is listed in NOTES.md.
const S = 'https://www.sefaria.org/', MK = n => ['Rambam, Maaseh HaKorbanos 3:' + n, S + 'Mishneh_Torah%2C_Sacrificial_Procedure.3.' + n];
export const olah = {
  id: 'mishkan-yisrael-olah', sheep: 'follow', title: 'Bring your olah to the Mishkan',
  intro: 'You promised a lamb as an olah. The Mishkan stands in the middle of the camp. Follow the arrows and do each thing you are told.',
  introSrc: [['Vayikra 1:2, 1:10', S + 'Leviticus.1.10']],
  steps: [
    { id: 'mishkan-gate', type: 'reach', points: 10, title: 'Bring your lamb to the entrance of the courtyard, in the east', at: 'mishkan-gate', src: [['Shemos 27:13-16', S + 'Exodus.27.13-16']], done: 'The entrance is 20 amos wide, and its screen is woven of techeiles, argaman, tolaas shani and linen.' },
    { id: 'mishkan-court', type: 'reach', points: 10, title: 'Go in to the courtyard', at: 'mishkan-court', src: [['Rambam, Beis HaBechirah 7:11', S + 'Mishneh_Torah%2C_The_Chosen_Temple.7.11']], done: 'From the entrance of the courtyard inward is Machaneh Shechinah.' },
    { id: 'mishkan-semichah', type: 'do', points: 20, title: 'Stand behind your lamb on the north of the Mizbeach, and lean on its head with all your strength', at: 'lambSide', effect0: 'lambNorth', verb: 'Lean with both hands', hold: 3, anim: 'lean', show: 'lean', face: 'west', src: [['Vayikra 1:4, 1:11', S + 'Leviticus.1.4-11'], MK(13), MK(14)], done: 'The lamb stands in the north and faces west. You stand to its east and face west, with both hands between its horns.' },
    { id: 'mishkan-viduy', type: 'do', points: 10, title: 'Say viduy over your olah', at: 'lambSide', verb: 'Say viduy', script: 'viduy', hold: 2.5, anim: 'lean', show: 'viduy', face: 'west', src: [MK(14), MK(15)], done: 'Over an olah you say viduy for an asei you missed, or for a lav that is repaired by an asei.' },
    { id: 'mishkan-shechitah', type: 'do', points: 10, title: 'The shechitah is right here and right away. Call the kohen to do it', at: 'lambSide', verb: 'Call the kohen', hold: 0, perform: 9, show: 'shechitah', aim: 'lamb', face: 'west', effect: 'offered', src: [MK(12), ['Vayikra 1:11', S + 'Leviticus.1.11'], ['Rambam, Maaseh HaKorbanos 5:1', S + 'Mishneh_Torah%2C_Sacrificial_Procedure.5.1']], done: 'The shechitah is done at once, in the place of the semichah. The owner may do it himself, and here a kohen does it. From receiving the blood onward, only the kohanim do the avodah.' },
    { id: 'mishkan-stand', type: 'watch', points: 10, seconds: 8, title: 'Step back and stand by your korban', at: 'mishkan-stand', aim: 'fire', src: [['Taanis 4:2', S + 'Mishnah_Taanit.4.2']], done: 'Your olah has gone up on the Mizbeach.', during: 'Stand here while your korban is offered.' },
    { id: 'mishkan-leave', type: 'reach', points: 10, title: 'Go out by the entrance in the east', at: 'mishkan-leave', src: [['Shemos 27:13-16', S + 'Exodus.27.13-16']], done: 'You are back in the camp.' },
  ],
};

// A Kohen brings a Yisrael's olah on the Mizbeach of copper. The steps and the thoughts are those of the game's own korban, so the halachos stay in one place.
// Changed for the midbar: the names of places, no talk about towns, and no nesachim, because it is a machlokes whether an individual brought nesachim in the midbar (Kiddushin 37b).
import { kohenKorban } from '../../data/missions/kohen-korban.js';
import { shelamim as ownerSteps, todah as todahSteps, sickIntro, todahSrc, helpers, holds, place } from '../owner/steps.js';
import * as flour from '../owner/minchah.js';
import * as sin from '../owner/chatas.js';
import * as debt from '../owner/asham.js';
import { WAGES, FIGS } from '../../data/missions/ashamos.js';
import { PESACH, aveirah } from '../../data/missions/aveiros.js';
import { folkOf } from '../../data/people.js';
import { eatSpots, eatsAt } from '../../data/missions/eating.js';
const WORDS = [['who is waiting in the Ezras Yisrael', 'who is waiting inside the entrance of the courtyard'], ['Take a mizrak from the silver table', 'Take a mizrak from the table'], ['The vessels for the avodah wait on the silver table, west of the ramp.', 'The vessels of the Mizbeach are bowls, shovels, forks and pans of copper.'],
  ['from the marble table', 'from the table'], ['The marble table next to the ramp is for the pieces, and the silver one is for the vessels.', 'Now carry them up the ramp.'], ['outside the Azarah', 'outside the courtyard'], ['outside Yerushalayim', 'outside the camp'], ['the Azarah', 'the courtyard'], ['the marble table', 'the table'], ['anywhere in Yerushalayim', 'anywhere in the camp of Yisrael'], ['Anywhere in Yerushalayim', 'Anywhere in the camp of Yisrael']];
const reword = v => typeof v === 'string' ? WORDS.reduce((t, [a, b]) => t.split(a).join(b), v) : Array.isArray(v) ? v.map(reword) : v && typeof v === 'object' && typeof v !== 'function' ? Object.fromEntries(Object.entries(v).map(([k, q]) => [k, typeof q === 'function' ? q : reword(q)])) : v;
const WORDS2 = [['Go up the ramp, turn right onto the sovev, and put blood on the southeast corner', 'Go up the ramp, turn right, and put blood on the southeast horn'], ['Hang the animal on the iron hooks', 'Hang the animal'], ['Go into the Heichal', 'Go into the Ohel Moed'], ['Leave the Heichal', 'Leave the Ohel Moed'], ['the Heichal', 'the Ohel Moed']];
const reword2 = v => reword(typeof v === 'string' ? WORDS2.reduce((t, [a, b]) => t.split(a).join(b), v) : Array.isArray(v) ? v.map(reword2) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, q]) => [k, typeof q === 'function' ? q : reword2(q)])) : v);
// Where kodashim kalim were eaten while the Mishkan stood in each place (Mishnah Zevachim 14:4-7). The texts above are those of the midbar, "anywhere in the camp of Yisrael".
export const EATEN = { midbar: { at: 4 }, gilgal: { at: 5, where: 'anywhere' }, shiloh: { at: 6, where: 'anywhere that Shiloh can be seen', out: 'where Shiloh is not seen' }, nov: { at: 7, where: 'in any city of Yisrael' }, givon: { at: 7, where: 'in any city of Yisrael' } };
const LONG = 'for as long as it lasts', CAMP = 'anywhere in the camp of Yisrael', cap = t => t[0].toUpperCase() + t.slice(1);
// One choice of a step, for the place where he is. In Shiloh bamos were assur, and kodashim kalim had a border.
// In Gilgal, Nov and Givon a private bamah was allowed outside, and no source was found on whether a thought of doing it outside makes a korban pasul there. So those thoughts become one about time, which is the same everywhere (Mishnah Zevachim 14:10).
// A chatas and an asham were eaten only inside the hangings in every place, so for them the thought is about eating outside.
const LATE = { olah: ['time_burn', 'I will burn its meat tomorrow, after dawn', 'tomorrow, after dawn'], light: ['time_eat', 'I will eat of it after its time is over', 'after its time is over'], inside: ['place_eat', 'I will eat of it outside the courtyard', 'outside the courtyard'] };
function eatenIn(e, c, type) {
  if (!e.where) return c;
  const out = 'outside the camp', swap = (id, text, mark) => ({ ...c, id, text: c.text.replace(/I will [^.]*\.”$/, `${text}.”`), mark: [mark] });
  if (c.id?.startsWith('place_')) return !e.out ? swap(...LATE[type === 'olah' ? 'olah' : eatsAt(type) === 'home' ? 'light' : 'inside']) : c.text.includes(out) ? type === 'olah' ? swap('place_eat', 'I will eat of it outside the courtyard', 'outside the courtyard') : swap('place_eat', `I will eat of it ${e.out}`, e.out) : c;
  if (c.text.includes('even outside the camp')) return e.out ? { ...c, text: `“Anywhere you like, even ${e.out}, ${LONG}.”`, mark: [`even ${e.out}`, LONG], miss: `It may not be eaten ${e.out}. When its time is over, what is left of it is burned.` } : { ...c, text: `“${cap(e.where)}, ${LONG}.”`, mark: [LONG], miss: 'The place is right, but it has a time. When its time is over, what is left of it is burned.' };
  return { ...c, text: c.text.replace(cap(CAMP), cap(e.where)), ...(c.miss && { miss: c.miss.replace(CAMP, e.where) }) };
}
// Any of the game's korbanos of a Yisrael, brought by a Kohen in the Mishkan.
export function kohenHere(seed, type = 'olah', o = {}) {
  const d = kohenKorban(seed, type, { ...o, not: [PESACH, WAGES, FIGS] }), steps = d.steps.filter(s => !['jug', 'nesachim'].includes(s.id)).map(s => { s = reword2(s); if (s.talk) { s.talk = { ...s.talk, geo: false }; delete s.talk.town; } if (s.id === 'mizrak' || s.id === 'emurim') s.src = [['Shemos 27:3', S + 'Exodus.27.3']]; return s; });
  if (type !== 'chatas') steps.splice(steps.findIndex(s => s.id === 'salt'), 0, { id: 'mishkan-ramp', type: 'reach', points: 5, title: 'Go around to the foot of the ramp, on the south', at: 'mishkan-rampOn', src: [['Rashi, Shemos 27:5', S + 'Rashi_on_Exodus.27.5']], done: 'The ramp is smooth, without steps, and its foot comes close to the southern hangings.' });
  const first = steps.map(s => ({ choices: s.choices, done: s.done, src: s.src })), light = eatsAt(type) === 'home'; // as in the midbar, so that a change of place always starts from here
  const eaten = place => { const e = EATEN[place] || EATEN.midbar; steps.forEach((s, i) => { const f = first[i]; if (f.choices) s.choices = f.choices.map(c => eatenIn(e, c, type)).filter((c, n, l) => !c.id || l.findIndex(q => q.id === c.id) === n);
    if (s.id === 'give' && light) { s.src = [['Zevachim 14:' + e.at, S + 'Mishnah_Zevachim.14.' + e.at], ...f.src]; s.done = e.where ? f.done.replace(CAMP, e.where) : f.done; } }); };
  return { ...d, steps, place(plan) { eatSpots(plan); eaten(plan.measures?.place); const m = steps.find(s => s.id === 'meet'); if (m && ['camp', 'gilgal'].includes(folkOf(plan).talks)) { m.talk = { ...m.talk, text: m.talk.text.replace('I came home safely from a journey at sea', 'I was sick, and I am well again') }; } // there was no sea to cross in the camp. Whoever was sick and got well brings a todah too (Rambam, Berachos 10:8)
     if (!plan.hooks) for (const id of ['hang', 'flay', 'open']) { const i = steps.findIndex(s => s.id === id); if (i >= 0) steps.splice(i, 1); } }, intro: reword2(d.intro), settle: picks => reword2(d.settle(picks)) };
}
export const kohenOlah = (seed, o) => kohenHere(seed, 'olah', o);

// The avodos of every day that the Torah itself places in the Ohel Moed and on the Mizbeach of the midbar. The acts are the game's own; the words about the Mikdash are taken out.
import { avodah } from '../../data/missions/avodos.js';
const P = (name, ref) => [name, S + ref], AT = { rampTable: ['wineTable', 'bowlTable'] };
const fit = (d, o) => { const steps = d.steps.filter(s => !o.drop?.includes(s.id)).map(s => { s = reword2({ ...s, ...(o.steps?.[s.id] || {}) }); if (AT[s.at]) s = { ...s, at: AT[s.at][0], aim: AT[s.aim] ? AT[s.aim][1] : s.aim }; return s; }); return { ...d, ...o.def, steps, introSrc: o.def?.src || d.introSrc }; };
export const lamps = (seed, o, aharon) => fit(avodah('menorah', seed, o), { drop: ['out', 'again', 'two'], def: { title: 'Prepare the lamps of the menorah', src: [P('Shemos 27:20-21', 'Exodus.27.20-21'), P('Shemos 30:7', 'Exodus.30.7'), P('Vayikra 24:1-4', 'Leviticus.24.1-4')],
  intro: aharon ? 'Every morning you prepare the lamps of the menorah, and then you offer the ketores. Whatever lamp went out, take out its wick and oil, wipe it, and put in a new wick and oil.' : 'Aharon and his sons set the lamps in order, from evening to morning. This morning it is yours. Whatever lamp went out, take out its wick and oil, wipe it, and put in a new wick and oil.' },
  steps: { kuz: { title: 'Take the jug for the old wicks and oil', src: [P('Shemos 25:38', 'Exodus.25.38'), P('Rambam, Temidin Umusafin 3:12', 'Mishneh_Torah%2C_Daily_Offerings_and_Additional_Offerings.3.12')], done: 'The menorah has its own tongs and pans, of pure gold.' },
    enter: { title: 'Go into the Ohel Moed, to the menorah in the south', src: [P('Shemos 26:35', 'Exodus.26.35')], done: 'The menorah stands on the south side, opposite the shulchan.' },
    five: { title: 'Prepare the lamps', points: 35, hold: 7, aim: 'mishkan-lamps', src: [P('Shemos 30:7', 'Exodus.30.7'), P('Rambam, Temidin Umusafin 3:12', 'Mishneh_Torah%2C_Daily_Offerings_and_Additional_Offerings.3.12')], done: 'In the Mikdash this work was split in two, five lamps and then two (Tamid 3:9). Here it is shown as one.' },
    bow: { effect: 'carry:none' } } });
export const ketores = (seed, o) => fit(avodah('ketores', seed, o), { drop: ['wait'], def: { title: 'Offer the ketores', src: [P('Shemos 30:1-8', 'Exodus.30.1-8')],
  intro: 'Aharon offers the ketores on the golden Mizbeach every morning, when he prepares the lamps, and again toward evening. The coals are already on the Mizbeach.' },
  steps: { kaf: { src: [P('Bamidbar 7:14', 'Numbers.7.14')], done: 'A kaf of gold, full of ketores.' },
    enter: { title: 'Go into the Ohel Moed, to the golden Mizbeach', src: [P('Shemos 30:6', 'Exodus.30.6')], done: 'It stands before the paroches.' } } });
export const limbs = (seed, o) => fit(avodah('toFire', seed, o), { def: { title: 'Bring the limbs of the tamid up to the fire', src: [P('Shemos 29:38-42', 'Exodus.29.38-42'), P('Vayikra 1:12-13', 'Leviticus.1.12-13')],
  intro: 'One lamb is offered every morning and one toward evening, at the entrance of the Ohel Moed. The limbs of the morning tamid are waiting on the ramp. Bring them up to the fire.' },
  steps: { burn: { done: 'It goes up on the Mizbeach, a fire that is never put out (Vayikra 6:6).' } } });

// A Yisrael brings a shelamim. It may be slaughtered anywhere in the courtyard, he does not say viduy, and he waves the chest and the thigh with the kohen. The steps are those of the Batei Mikdash (src/packs/owner/steps.js), in the words of the Mishkan.
const semichah = { src: [['Vayikra 3:8', S + 'Leviticus.3.8'], MK(13), MK(15), ['Zevachim 5:7', S + 'Mishnah_Zevachim.5.7']], title: 'Stand by your lamb in the courtyard, and lean on its head with all your strength', done: 'With both hands on its head, and nothing in between. A shelamim may stand anywhere in the courtyard for this.' };
export const shelamim = {
  id: 'mishkan-yisrael-shelamim', type: 'shelamim', sheep: 'follow', title: 'Bring a shelamim to the Mishkan', finished: 'Your shelamim has been offered', helpers, holds: holds(x => `mishkan-${x}`), place,
  intro: 'You are bringing a lamb as a shelamim. Part of it goes up on the Mizbeach, part is for the kohanim, and the rest you eat with your family in the camp.',
  introSrc: [['Vayikra 3:6-11', S + 'Leviticus.3.6-11'], ['Vayikra 7:28-34', S + 'Leviticus.7.28-34']],
  steps: reword(ownerSteps(olah.steps, { id: x => `mishkan-${x}`, at: 'mishkan-stand', yard: 'your place', out: false, by: { semichah,
    stand: { title: 'Step back and stand by your korban' },
    leave: { title: 'Take your part out by the entrance in the east', src: [['Zevachim 14:4', S + 'Mishnah_Zevachim.14.4'], ['Zevachim 5:7', S + 'Mishnah_Zevachim.5.7'], ['Vayikra 7:16-18', S + 'Leviticus.7.16-18']], done: 'Kodashim kalim are eaten anywhere in the camp of Yisrael, for two days and the night between them. What is left on the third day is burned.' } } })),
};
// His minchah of flour.
export const minchah = { id: 'mishkan-yisrael-minchah', type: 'minchah', minchah: 'soles', owns: true, sheep: 'away', title: 'Bring a minchah to the Mishkan', finished: 'Your minchah has been offered', helpers: flour.helpers, holds: flour.holds, place: flour.place, intro: `${flour.intro} The Mishkan stands in the middle of the camp.`, introSrc: flour.introSrc,
  steps: reword(flour.minchah([{ ...olah.steps[0], title: 'Bring your flour to the entrance of the courtyard, in the east' }, ...olah.steps.slice(1)], { yard: 'your place', inside: 'From the entrance of the courtyard inward is Machaneh Shechinah. Here you can prepare your minchah.' })) };
// His chatas. He picks from aveiros that need no word about how they ate meat in the midbar, which is a machlokes. When he comes over from the Kohen's side, it can also be one of the others.
export const NOT_HERE = [PESACH, 'eating chelev', 'eating blood'];
export function chatas(seed, o = {}) {
  const a = sin.sinOf(seed, o, aveirah(o?.sin) ? [PESACH] : NOT_HERE), x = q => `mishkan-${q}`;
  return { ...sin.base, id: 'mishkan-yisrael-chatas', sin: a.id, title: 'Bring a chatas to the Mishkan', holds: sin.holds(x), place: sin.place, intro: `${sin.introOf(a)} The Mishkan stands in the middle of the camp.`, introSrc: sin.srcOf(a), steps: reword(sin.chatas(olah.steps, { id: x, yard: 'your place', sin: a, by: { stand: { title: 'Step back to your place, and wait' } } })) };
}
// His asham. In the midbar he doesn't pay a worker for a wall, and nobody works for hekdesh there and eats figs.
export const NO_ASHAM = [WAGES, FIGS];
export function asham(seed, o = {}) {
  const a = debt.sinOf(seed, o, NO_ASHAM), x = q => `mishkan-${q}`;
  return { ...debt.base, id: 'mishkan-yisrael-asham', sin: a.id, title: 'Bring an asham to the Mishkan', helpers: debt.helpersOf(a), holds: sin.holds(x), place: debt.place, intro: `${debt.introOf(a)} The Mishkan stands in the middle of the camp.`, introSrc: debt.srcOf(a), steps: reword(debt.asham(olah.steps, { id: x, yard: 'your place', sin: a, by: { stand: { title: 'Step back to your place, and wait' } } })) };
}
// His todah, with the breads. In the midbar there was no sea to cross, so he was sick and got well (Rambam, Berachos 10:8).
export const todah = { ...shelamim, id: 'mishkan-yisrael-todah', type: 'todah', title: 'Bring a todah to the Mishkan', finished: 'Your todah has been offered', intro: `${sickIntro} You will eat it with your family and your guests in the camp.`, introSrc: todahSrc,
  steps: reword(todahSteps(olah.steps, { id: x => `mishkan-${x}`, at: 'mishkan-stand', yard: 'your place', out: false, by: { semichah: { ...semichah, done: 'With both hands on its head, and nothing in between. A todah may stand anywhere in the courtyard for this.', src: [...semichah.src.slice(0, 3), ['Zevachim 5:6', S + 'Mishnah_Zevachim.5.6']] },
    stand: { title: 'Step back and stand by your korban' },
    leave: { title: 'Take your part out by the entrance in the east', src: [['Zevachim 14:4', S + 'Mishnah_Zevachim.14.4'], ['Zevachim 5:6', S + 'Mishnah_Zevachim.5.6'], ['Vayikra 7:15', S + 'Leviticus.7.15']], done: 'Kodashim kalim are eaten anywhere in the camp of Yisrael. A todah has only this day and the night after it.' } } })) };
