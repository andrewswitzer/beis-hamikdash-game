// The owner's side of an asham. It is as quiet as the chatas (chatas.js), and its steps are made out of that one, with a ram.
// What is its own: before he goes up he gives back what he took, and if he took it from a person he also asks him to forgive him. The blood is thrown on two corners, as with an olah.
// The Torah: Vayikra 5:14-26 and 7:1-7. The Rambam: Shegagos 9:1-8, Gezeilah 7:1-10 and 8:13, Me'ilah 1:3-5, Teshuvah 1:1 and 2:9-10, De'os 6:6, Ma'aseh Hakorbanos 3:12-15, 4:11, 5:6, 9:1 and 10:3, Pesulei Hamukdashin 4:22. What is a guess stands in NOTES.md.
import { kohenKorban } from '../../data/missions/kohen-korban.js';
import { asham as which, GEZ, MEI, SHEG } from '../../data/missions/ashamos.js';
import { chatas, helpers as two, place as places, base as grave } from './chatas.js';
import { give } from '../days/kit.js';
const S = 'https://www.sefaria.org/', R = (name, book) => (c, h) => [`Rambam, ${name} ${c}:${h}`, `${S}Mishneh_Torah%2C_${book}.${c}.${h}`], MO = R("Ma'aseh Hakorbanos", 'Sacrificial_Procedure'), TE = R('Teshuvah', 'Repentance'), PM = R('Pesulei Hamukdashin', 'Sacrifices_Rendered_Unfit'), VY = (c, v) => [`Vayikra ${c}:${v}`, `${S}Leviticus.${c}.${v}`], ZV = ['Zevachim 5:5', `${S}Mishnah_Zevachim.5.5`];
export const sinOf = (seed, o = {}, not) => which(kohenKorban(seed, 'asham', { sin: o?.sin, not }).sin);
export const introOf = a => `${a.story} It hurts you, and you want to put it right. So you have brought a ram for an asham.`;
export const srcOf = a => [a.kind === 'money' ? VY(5, '20-26') : VY(5, '14-16'), SHEG(9, a.kind === 'money' ? 7 : 8), a.src, PM(4, 22)];
const ram = v => typeof v === 'string' ? v.replace(/\blamb\b/g, 'ram') : v;

export function asham(steps, { id = x => x, yard, by = {}, sin } = {}) {
  const pay = { type: 'do', at: 'owner-pay', aim: 'owner-payee', with: 'payee', hold: 0 }, theirs = sin.kind === 'money';
  const first = theirs ? [
    { id: id('pay'), ...pay, points: 15, title: 'Before you go up, give back what you took', verb: 'Speak to him', perform: 3.4, show: 'owner-pay', src: [VY(5, '23-24'), GEZ(8, 13), GEZ(7, 8)], ask: '“You came to me by yourself, and you told me the truth. What have you brought me?”',
      choices: [{ text: '“All that I owe you, and the fifth that the Torah adds.”', id: null }, { text: '“Half of it. The rest will come after my korban.”', mark: ['Half of it', 'after my korban'], miss: 'An asham isn’t offered until he has given back what he took. Only the added fifth doesn’t hold it up.' }, { text: '“Nothing yet. First I am bringing my ram.”', mark: ['Nothing yet'], miss: 'First he gives back what he took, and then the asham is offered. If he turned it around, the korban doesn’t count for him.' }],
      done: 'He owes the added fifth only because he admitted it by himself. It comes for kaparah, like the korban.' },
    { id: id('forgive'), ...pay, points: 15, title: 'One thing is still missing', verb: 'Speak to him', perform: .4, src: [TE(2, 9)], ask: '“It is all here. Is there anything else?”',
      choices: [{ text: '“Yes. I hurt you, and I am sorry. Please forgive me.”', id: null }, { text: '“No. I have paid, and now we are even.”', mark: ['now we are even'], miss: 'What is between one person and another isn’t forgiven by paying alone. Even after he gives the money back, he has to make peace with him and ask him for forgiveness.' }],
      done: 'He is quiet for a moment.' },
    { id: id('peace'), ...pay, points: 5, title: 'He wants to answer you', verb: 'Listen to him', src: [R("De'os", 'Human_Dispositions')(6, 6)], talk: { who: sin.to, text: '“I forgive you, with a whole heart. Go up, and go in peace.”', reply: 'Thank you' }, done: 'Whoever is asked for forgiveness has to forgive, and he shouldn’t be cruel.' }]
    : [{ id: id('pay'), ...pay, points: 15, title: 'Before you go up, pay hekdesh what you owe', verb: 'Speak to him', perform: 3.4, show: 'owner-pay', src: [VY(5, 16), MEI(1, 3), MEI(1, 4)], ask: '“You didn’t know that it belonged to hekdesh. So what do you have to give?”',
      choices: [{ text: '“What my use of it was worth, and a fifth more.”', id: null }, { text: '“Nothing. It was only a mistake.”', mark: ['Nothing'], miss: 'It is just for a mistake that the Torah tells him to pay, to add a fifth, and to bring a ram for an asham.' }, { text: '“Only my ram. That is enough.”', mark: ['Only my ram'], miss: 'He needs both for his kaparah, the payment and the asham. Only the added fifth doesn’t hold it up.' }],
      done: 'You have paid what you owed, and a fifth more. Now you can bring your asham.' }];
  const own = { ...by,
    purpose: { src: [ZV, MO(4, 11), TE(2, 5)], choices: [{ text: `“An asham. ${sin.did}${theirs ? ', and I have paid him back' : ', and I have paid for it'}.”`, id: null }, { text: '“An olah. I just wanted to bring something.”', mark: ['An olah'], miss: 'It has to be brought as an asham, for what he did. So the kohen has to know. He doesn’t tell anyone.' }, { text: '“An asham, but I would rather not say for what.”', mark: ['rather not say for what'], miss: 'At the shechitah of an asham one has in mind the aveirah for which it comes. He only needs to know which one, and nothing more.' }] },
    heart: { src: [VY(7, 2), TE(1, 1), MO(3, 14)], choices: [{ text: 'My teshuvah and my viduy, together with the korban', id: null }, { text: 'The korban does it by itself', mark: ['by itself'], miss: 'Whoever brings an asham has no kaparah through his korban until he does teshuvah and says viduy.' }], done: 'The Torah gave the asham the same place as the olah, north of the Mizbeach.' },
    semichah: { ...by.semichah, src: [MO(3, 6), MO(3, 13), TE(2, 2)] },
    viduy: { ...by.viduy, title: 'Say viduy over your asham', src: [TE(1, 1), TE(2, 2), TE(2, 3), MO(3, 14), MO(3, 15)] },
    shechitah: { ...by.shechitah, src: [VY(7, 2), MO(3, 12), MO(5, 1)] },
    stand: { ...by.stand, src: [VY(7, '2-5'), MO(5, 6), MO(9, 1)], during: 'A kohen throws the blood on two corners of the Mizbeach, and so it is on all four sides. Then the fats go up on the fire.' },
    told: { ...by.told, src: [theirs ? VY(5, 26) : VY(5, 16), VY(7, 6), MO(9, 1), MO(10, 3)], ask: '“Your asham has been offered. Do you know who eats the meat?”', choices: [{ text: '“Male kohanim, here in the Azarah.”', id: null }, { text: '“My family and I.”', mark: ['My family and I'], miss: 'So it is with the meat of shelamim. The owner doesn’t eat from his asham. It is for male kohanim, in the Azarah.' }],
      done: theirs ? '“The kohen shall bring kaparah for him before Hashem, and he will be forgiven.”' : '“The kohen shall bring kaparah for him with the ram of the asham, and he will be forgiven.”' } };
  const rest = chatas(steps, { id, yard, by: own, sin }).map(s => ({ ...s, title: ram(s.title), verb: ram(s.verb), done: ram(s.done), during: ram(s.during) })), n = rest[0].id === id('staff') ? 1 : 0; // with his staff already put down, both his hands are free
  return [...rest.slice(0, n), ...first, ...rest.slice(n)];
}
export const helpersOf = a => [...two, { id: 'payee', kind: 'man', look: { 'The man who built your wall': 38, 'The man who lost his pouch': 52, 'The treasurer of hekdesh': 75 }[a.to] || 64, at: 'owner-payAt', face: 0, name: a.to }];
const SIDE = 3;
// He waits a few steps ahead of where the way begins.
export function place(p) {
  places(p); const { spots: S, aims: A } = p, s = S.start, y = s.y, f = { x: -Math.sin(s.yaw), z: -Math.cos(s.yaw) }, at = d => ({ x: s.x + f.x * d - f.z * SIDE, z: s.z + f.z * d + f.x * SIDE, y }); // a little to the right, so that he is seen from the start
  S['owner-pay'] = { ...at(6), r: 2.4 }; S['owner-payAt'] = at(8.6); A['owner-payee'] = { ...at(8.6), y: y ?? 0 };
}
export const base = { ...grave, id: 'yisrael-asham', type: 'asham', beast: 'ram', title: 'Bring your asham', finished: 'Your asham has been offered' };
const pay = give('pouch', false, { w: .16 });
export const scenes = { 'owner-pay': pay.scene }, shows = { 'owner-pay': pay.show };
