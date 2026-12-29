// The owner's side of a korban of which he eats: he leans, says words of praise, waves its parts together with a kohen, and gets his meat.
// `shelamim(steps, o)` makes it out of the steps of his olah in the same building, so the way there and back stays in one place.
// The Torah: Vayikra 3 and 7:28-34. The Rambam: Maaseh Hakorbanos 3:12-15, 5:1-4, 5:18-19, 9:6-11 and 10:4-6. What is a guess stands in NOTES.md.
const S = 'https://www.sefaria.org/', MO = (c, h) => [`Rambam, Ma'aseh Hakorbanos ${c}:${h}`, `${S}Mishneh_Torah%2C_Sacrificial_Procedure.${c}.${h}`], VY = (c, v) => [`Vayikra ${c}:${v}`, `${S}Leviticus.${c}.${v}`], ZV = h => [`Zevachim 5:${h}`, `${S}Mishnah_Zevachim.5.${h}`];
export const intro = 'You promised a lamb as shelamim. Part of it goes up on the Mizbeach, part is for the kohanim, and the rest is for you and your family to eat.';
export const introSrc = [VY(3, '6-11'), VY(7, '28-34'), MO(9, 6)];
// `id` puts the building's own beginning before an id, `at` is where he waits, `yard` the name of that place, and `out` whether he has to go out of the inner part again by himself.
export function shelamim(steps, { id = x => x, at = 'courtYisrael', yard = 'the Ezras Yisrael', out = true, by = {} } = {}) {
  const own = { ...by }, back = out ? { revoke: 'avodah' } : {}, is = (s, x) => s.id === id(x);
  const mine = {
    semichah: { title: 'Stand behind your lamb, and lean on its head with all your strength', source: null, also: null, src: [VY(3, 8), MO(3, 13), MO(3, 15)], done: 'With both hands on its head, and nothing in between. A shelamim may stand anywhere in the Azarah for this.' },
    viduy: { id: id('praise'), title: 'Say words of praise over your shelamim', verb: 'Say them', source: null, src: [MO(3, 15), ['Tehillim 100:4', `${S}Psalms.100.4`]], done: 'Over an olah you say viduy. Over shelamim, the Rambam writes, it seems to him that you don’t, and that you say words of praise. Which words, he doesn’t say. These are from Tehillim.' },
    shechitah: { source: null, also: null, src: [MO(3, 12), MO(5, 1), MO(5, 4), VY(3, 8)], done: 'It is done at once, in the same place. From receiving the blood onward, the avodah is done by the kohanim.' },
  };
  const wait = { id: id('wait'), type: 'watch', quiet: true, points: 5, seconds: 9, title: `Go back to ${yard}, until you are called`, at, aim: 'neCorner', src: [ZV(7), MO(5, 6), MO(5, 18), MO(9, 6)], ...back, effect: 'lambAway', during: 'A kohen throws the blood on two corners of the Mizbeach, and so it is on all four sides. After that the hide comes off, the emurim are taken out, and the chest and the right thigh are cut away.', done: 'They are calling you. For the tenufah, they need your hands.' };
  const tenufah = { id: id('tenufah'), type: 'do', points: 20, title: 'Go to the kohen who is waiting for you, east of the Mizbeach', at: 'tenufah', aim: 'owner-kohen', with: 'kohen', grant: 'avodah', verb: 'Do the tenufah', hold: 0, perform: 9, show: 'owner-tenufah', src: [VY(7, 30), MO(9, 6), MO(9, 7), MO(9, 8)], ask: 'He has the emurim, the chest and the right thigh. How do the two of you do the tenufah?',
    choices: [{ text: 'It all lies on my hands, and he puts his hand under mine', id: null }, { text: 'He does the tenufah by himself, and I look on', mark: ['by himself', 'I look on'], miss: 'The Torah says: “His own hands shall bring it.” It lies on the hands of the owner, and the kohen puts his hand underneath.' }, { text: 'I take the chest and the thigh, and he takes the emurim', mark: ['I take the chest and the thigh', 'he takes the emurim'], miss: 'All of it is waved together: the fats below, the chest and the thigh on them, and the kidneys and the lobe of the liver on top. It lies on the hands of the owner, and the kohen puts his hand underneath.' }],
    done: 'Out and back, up and down. Now he salts the emurim, and takes them up to the fire.' };
  const part = { id: id('part'), type: 'do', points: 15, title: 'The kohen is bringing you your meat', at: 'owner', aim: 'owner-give', with: 'kohen', verb: 'Take it from him', hold: 0, perform: 3.4, show: 'owner-take', effect: 'carry:meat', src: [ZV(7), MO(9, 11), MO(10, 4), MO(10, 5), MO(10, 6), MO(5, 19)], ask: '“All of this is yours. Do you know where to eat it, and until when?”',
    choices: [{ text: '“Anywhere in Yerushalayim, today, tonight and tomorrow, until sunset.”', id: null }, { text: '“Only here in the Azarah, today and tonight, until midnight.”', mark: ['Only here in the Azarah', 'until midnight'], miss: 'So it is with a chatas or an asham. Shelamim are eaten anywhere in Yerushalayim, for two days and the night between them.' }, { text: '“Anywhere you like, even outside Yerushalayim, for as long as it lasts.”', mark: ['even outside Yerushalayim', 'for as long as it lasts'], miss: 'It may not be eaten outside Yerushalayim. When its time is over, what is left of it is burned.' }],
    done: 'You eat it with your family and your guests, and everyone who eats from it must be tahor. The hide is yours too.' };
  return steps.flatMap(s => {
    const k = Object.keys({ ...mine, ...own }).find(x => is(s, x)), q = k ? { ...s, ...mine[k], ...own[k] } : { ...s };
    if (is(s, 'shechitah')) return [q, { ...wait, ...own.wait }, { ...tenufah, ...own.tenufah }];
    if (is(s, 'stand')) return [{ ...q, seconds: 7, title: `Go back to ${yard}, and stand by your korban`, during: 'Stand here while the emurim go up on the Mizbeach.', done: 'The emurim are on the fire. Only now do the chest and the right thigh belong to the kohanim.', source: null, src: [['Taanis 4:2', `${S}Mishnah_Taanit.4.2`], MO(9, 11)], ...own.stand }, { ...part, ...own.part }];
    return [q];
  });
}
// The people who take part in it, and what they hold.
export const helpers = [{ id: 'dam', kind: 'kohen', at: 'kohenSide', name: 'A kohen', look: 41, hidden: true }, { id: 'kohen', kind: 'kohen', at: 'owner-kohenAt', name: 'The kohen', look: 27, face: 0, hidden: true }];
export const holds = (id = x => x) => [{ who: 'dam', kind: 'bowl', from: id('shechitah'), until: id('wait'), with: 1, tune: o => { const l = o.userData.fill; l.visible = true; l.position.y = .17; l.scale.set(.25, 1, .25); } },
  { who: 'kohen', kind: 'owner-gifts', from: id('wait'), until: id('stand'), with: 1, tune: (o, m, w) => { if (w.acts.name === 'owner-tenufah') o.visible = false; } }, { who: 'kohen', kind: 'meat', from: id('stand'), until: id('part'), with: 1 }];
export function place({ spots: S, aims: A, routes, zones }) {
  const t = S.tenufah, m = S.meet; S['owner-kohenAt'] = { x: t.x - 2.7, z: t.z, y: t.y }; A['owner-kohen'] = { ...S['owner-kohenAt'], y: t.y ?? 0 }; S['owner-giveAt'] = { x: m.x, z: m.z, y: m.y }; A['owner-give'] = { ...S['owner-giveAt'], y: m.y ?? 0 }; S.owner = { r: 2.4, y: m.y, ...S.owner };
  const south = zones.find(q => q.id === 'south'); if (south) zones.unshift({ ...south, x0: t.x - 3.6, z1: t.z + 9, needs: 'avodah' }); // the tenufah is done east of the Mizbeach, so for that he may go in there too
  routes.wait = routes.stand; delete routes.stand; // from the lamb he goes around by the north. From the tenufah it is straight back
}
