// Yom Kippur in Bayis Rishon, when the Aron stood in the Kodesh Hakodashim: four parts for the Kohen Gadol, and one for a Yisrael in the Azarah.
// They are the missions of Bayis Sheini with the same step ids, so that a player can change between the buildings in the middle. Only the lines that differ are here.
// What differs by the sources: the pan stands between the two poles of the Aron and not on the stone, he sprinkles before the kapores, there is a wall with one paroches and not two curtains, and the lots are of boxwood.
// The guesses: the chamber where he immerses and its place, and that the reading and the signs from the desert were as the Mishnah tells about Bayis Sheini.
import { R, M, G } from '../days/kit.js';
import { bull, blood, goat, end } from './gadol.js';
import { others } from './people.js';
import { dvir } from './kodesh.js';

const Y = R.yk, s = (book, at) => `https://www.sefaria.org/${book}.${at}`;
const torah = v => [`Vayikra 16:${v}`, s('Leviticus', `16.${v}`)], kings = v => [`Melachim I 8:${v}`, s('I_Kings', `8.${v}`)], RASHI = ['Rashi on Yoma 55a', s('Rashi_on_Yoma', '55a.1')];
const change = (steps, by) => { for (const id in by) if (!steps.some(q => q.id === id)) throw Error(`No step ${id}`); return steps.map(q => by[q.id] ? { ...q, ...by[q.id] } : q); };
const IN = 'Go in past the paroches, between the two poles of the Aron', group = 'The avodah of the Kohen Gadol in Bayis Rishon, in four parts';
const SAME = 'Much of this we know only from the Mishnah, which tells how it was in Bayis Sheini.';

const parts = {
  bull: d => ({ ...d, introSrc: [torah('2-4'), Y(1, 2), Y(4, 1)],
    intro: 'It is Yom Kippur in the Bayis that Shlomo built, and the whole avodah is yours. The morning tamid is done, and the bull and the seven lambs of the musaf, in the golden garments. Now begins the avodah of the day itself, and for that you wear only white linen. Today you will stand before the Aron.',
    steps: change(d.steps, {
      wash1: { title: 'Go to the place where you will immerse, and wash your hands and feet from the golden pitcher' },
      tevilah: { src: [torah('4'), torah('24'), Y(2, 2)], done: 'Five immersions and ten washings today, and this is the second immersion. The Torah says that it is in a holy place. We did not find where that was in this Bayis, so the chamber here is a guess.' },
      lots: { src: [Y(3, 1), Y(3, 3), M.yoma(3, 9)], ask: 'Two lots of boxwood lie in the wooden box. How do you take them?', done: 'The two lots are the same size, and of the same wood. The Mishnah says that they were of boxwood, until Ben Gamla made golden ones in the time of Bayis Sheini.' },
      in: { title: 'Carry the coals and the ketores through the Heichal, to the paroches', src: [Y(4, 1), R.beis(4, 2), ['Divrei Hayamim II 3:14', s('II_Chronicles', '3.14')]], done: 'In this Bayis there is a wall between the Heichal and the Kodesh Hakodashim, one amah thick, and one paroches. The hot pan is in your right hand and the kaf in your left, because the pan is heavy.' },
      between: { title: IN, src: [Y(4, 1), R.beis(4, 1), kings('6-9')], done: 'Here is the Aron, and in it are the two luchos that Moshe put there. Over it are the wings of the keruvim that Shlomo made, and before it the jar of mahn and the staff of Aharon.' },
      shesiyah: { src: [Y(4, 1), M.yoma(5, 1)], choices: [{ text: 'Between the two poles, before the Aron', id: null }, { text: 'On the even hashesiyah', mark: ['On the even hashesiyah'], miss: 'That is what he did in Bayis Sheini, when there was no Aron. Here the Aron stands on that stone, and the pan goes between its two poles.' }], done: 'The coals glow between the two poles.' },
      ketores: { game: 'yk-ketores-aron', src: [Y(4, 1), G('Yoma', '49b')], done: 'It is heaped on the far side of the pan, near the Aron and away from your face.' },
      smoke: { show: 'yk-anan', src: [torah('13'), Y(4, 1), G('Yoma', '53a')], done: 'The Torah says that the cloud of the ketores covers the kapores. You can hardly see the Aron any more.' },
      daven: { src: [Y(4, 1), M.yoma(5, 1), kings('20')], done: 'For rain, for the kingship of Yehudah, and for parnassah. In these days a king from the house of Dovid rules in Yerushalayim.' },
    }) }),
  blood: d => ({ ...d, introSrc: [torah('14-19'), Y(3, 5), Y(3, 6)],
    intro: 'The ketores is offered. Now you sprinkle the blood of the bull and of the goat, forty-three times. For every one of them you dip your finger again. Before the kapores, and toward the paroches, you count out loud. A kohen has been stirring the bull’s blood since you gave it to him.',
    steps: change(d.steps, {
      in1: { title: 'Carry it through the Heichal, to the paroches', src: [Y(4, 2), R.beis(4, 2)], done: 'The paroches hangs in the doorway, and the Aron is behind it.' },
      go1: { title: IN, src: [M.yoma(5, 3), Y(3, 5)], done: 'You stand where you stood for the ketores. The pan is still between the two poles.' },
      inside1: { title: 'Sprinkle eight times before the kapores', show: 'yk-kapores', src: [torah('14'), Y(3, 5), ['Yoma 55a', s('Yoma', '55a.1')], RASHI], done: 'Eight. He stands between the poles, within a tefach of the kapores. The Gemara says that he does not sprinkle on top of it, but toward its thickness. The blood doesn’t touch it, and falls on the floor.' },
      in2: { title: 'Carry it in, to the paroches' },
      go2: { title: IN, src: [M.yoma(5, 4), Y(3, 5)] },
      inside2: { title: 'Sprinkle eight times before the kapores', show: 'yk-kapores', src: [torah('15'), Y(3, 5), M.yoma(5, 4)] },
      veil1: { src: [torah('16'), Y(3, 5), M.yoma(5, 4), G('Yoma', '57a')], done: 'Twenty-four. You stand outside, opposite the Aron.' },
      pour: { done: 'That was the last of the blood.' },
    }) }),
  goat: d => ({ ...d, introSrc: [torah('20-22'), Y(3, 7), Y(3, 10)],
    helpers: d.helpers.map(h => ({ chazan: { ...h, name: 'A man with the sefer Torah' }, roshK: { ...h, name: 'A man who passes the sefer on' } }[h.id] || h)), // the chazan and the head of the shul are known from Bayis Sheini only (Mishnah Yoma 7:1)
    intro: `One goat is left, with the red wool on its head. This viduy is for all of Yisrael. Then a man leads the goat out to the desert, and when it gets there, you read the Torah before the whole people. ${SAME}`,
    steps: change(d.steps, {
      viduy3: { src: [torah('21'), Y(2, 6), Y(4, 2), M.yoma(6, 2)] },
      send: { src: [torah('21'), Y(3, 7), M.yoma(6, 3)], done: 'They go out through the eastern gate, and everybody turns to look.' },
      parts: { src: [torah('25'), torah('27'), Y(3, 7)] },
      sefer: { ask: 'The sefer Torah is brought to you with honor, from hand to hand. And you?', done: 'So the Mishnah tells it of Bayis Sheini: four people, one after the other, in honor of the Kohen Gadol.' },
      wait: { title: 'Wait until the goat has reached the desert', during: 'The Mishnah tells how they knew it in Bayis Sheini: men stood on posts along the way, and waved scarves. We did not find how they knew it in this Bayis, so here it is shown the same.' },
      nashim: { title: 'Go out to the outer court' },
    }) }),
  end: d => ({ ...d, introSrc: [torah('23-25'), Y(2, 2), Y(4, 2)],
    steps: change(d.steps, {
      in: { title: 'Go in to the paroches' },
      between: { title: IN, src: [Y(4, 2), M.yoma(7, 4)], done: 'The smoke is gone. The kaf and the pan are still there, between the two poles.' },
      out: { done: 'Behind you the paroches falls closed.' },
      leave: { done: 'You wash, and go to the linen sheet again.' },
      gold2: { src: [torah('23'), Y(2, 2), R.klei(8, 5)] },
      nashim: { title: 'Go home. The people are waiting for you in the outer court' },
    }) }),
};
const NEXT = { bull: 'rishon-yk-blood', blood: 'rishon-yk-goat', goat: 'rishon-yk-end' };
const gadol = (k, make, name, what) => ({ id: `rishon-yk-${k}`, building: 'rishon', role: 'gadol', group, name, what, make: seed => ({ ...parts[k](make(seed)), next: NEXT[k] }) });

const yisrael = seed => { const d = others.find(q => q.id === 'yk-yisrael').make(seed); return { ...d, introSrc: [torah('17'), Y(2, 6), Y(2, 7)],
  intro: `You came early, and you have a place in the Azarah of the Bayis that Shlomo built. People are standing so close together that nobody could fall over if he tried. Between the Ulam and the Mizbeach, the Kohen Gadol goes up to his bull, dressed in white. ${SAME}`,
  steps: change(d.steps, {
    see2: { during: 'Two goats that look exactly the same, and two lots of boxwood.', src: [Y(3, 2), Y(3, 3), M.yoma(3, 9)] },
    in: { during: 'He goes in to the Aron, on the one day of the year when it is allowed. Nobody speaks. You can hear the fire on the Mizbeach.', src: [torah('2'), torah('17'), Y(4, 1)] },
    long: { src: [torah('17'), Y(4, 1), M.yoma(5, 1)] },
    nashim: { title: 'The goat has reached the desert. Go to the outer court to hear him read' },
  }) }; };

export const ykRishon = [
  gadol('bull', bull, '1. The bull, the lots and the ketores', 'White linen, two goats, and the ketores before the Aron'),
  gadol('blood', blood, '2. Forty-three hazayos', 'Before the kapores, toward the paroches, and on the golden Mizbeach'),
  gadol('goat', goat, '3. The goat and the reading', 'One goes to the desert, and you read to everybody'),
  gadol('end', end, '4. The end of the day', 'The rams, the last immersions, and the walk home'),
  { id: 'rishon-yk-yisrael', building: 'rishon', role: 'yisrael', name: 'Stand in the Azarah on Yom Kippur', what: 'Watch, bow, wait, and walk him home', make: yisrael },
];

// The chamber where he immerses, by the southern wall of the Azarah. The Torah says only "in a holy place" (Vayikra 16:24). GUESS: the chamber, its size and its place.
// The Yam isn't used for it, although Rashi and the Radak say that the kohanim immersed in it: that is a question for a rav (src/packs/rishon/NOTES.md).
function bath(p) {
  const y = p.levels.EK, mid = -90, x0 = mid - 7, x1 = mid + 7, front = 124.2, top = y + 9;
  p.wall('x', front, front + 1, x0, x1, y, top, [{ c: mid, w: 5.2, h: 6 }], { plain: 1, src: 'yk-bath' });
  for (const x of [x0, x1 - 1]) p.box('stone', x, x + 1, y, top, front + 1, 135, { solid: 1 });
  p.box('ceiling', x0, x1, top, top + .5, front, 135, { over: 1 }); p.box('cedar', x0 - .5, x1 + .5, top + .5, top + 1.3, front - .5, 135);
  const a = mid - 2.8, b = mid + 2.8, c = 127.4, d = 132.4; for (const [m, M, n, N] of [[a - .5, a, c - .5, d + .5], [b, b + .5, c - .5, d + .5], [a, b, c - .5, c], [a, b, d, d + .5]]) p.box('marble', m, M, y, y + .7, n, N);
  p.box('water', a, b, y, y + .5, c, d); p.guard({ x0: a - .5, x1: b + .5, z0: c - .5, z1: d + .5, y0: y, y1: y + 3 });
  p.bath = { mid, y, o: 1, sheet: { x: mid, y, z: front - .1 }, Z: () => front - 4 };
}
export const inRishon = p => { dvir(p); bath(p); };
export const sources = { 'yk-bath': { ref: 'Vayikra 16:4 and 16:24; Rambam, Avodas Yom Hakippurim 2:3', status: 'read', say: 'On Yom Kippur the Kohen Gadol immerses in a holy place before he changes his garments. In Bayis Sheini that was on the roof of Lishkas HaParvah. Where it was in Bayis Rishon we did not find, so this chamber is a guess.' } };
