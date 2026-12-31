// While the owner waits, the kohen now and then makes a mistake, and comes to tell him. It is always an honest one: no kohen here has a wrong thought or does something on purpose.
// Then the owner learns what it does to his korban, whether he owes another, and he can bring one. He loses no points by it.
// Not in the midbar: the kohanim there were Aharon and his sons. Not while the player only watches, and never twice in one activity.
// The halachos: Rambam, Pesulei Hamukdashin 1:25-28, 11:1-3 and 19:1, Bias Hamikdash 5:1 and 5:18, Ma'aseh Hakorbanos 1:7 and 14:4-5, Chovel Umazik 7:4, De'os 6:6. What is a choice stands in NOTES.md.
const S = 'https://www.sefaria.org/', R = (name, book) => (c, h) => [`Rambam, ${name} ${c}:${h}`, `${S}Mishneh_Torah%2C_${book}.${c}.${h}`];
const PM = R('Pesulei Hamukdashin', 'Sacrifices_Rendered_Unfit'), BM = R('Bias Hamikdash', 'Admission_into_the_Sanctuary'), MO = R("Ma'aseh Hakorbanos", 'Sacrificial_Procedure'), CH = R('Chovel Umazik', 'One_Who_Injures_a_Person_or_Property'), DE = R("De'os", 'Human_Dispositions');
const KP = R('Korban Pesach', 'Paschal_Offering'), RASHI = ['Rashi, Gittin 53a', `${S}Rashi_on_Gittin.53a.16`], ZV = h => [`Zevachim ${h}`, `${S}Mishnah_Zevachim.${h.replace(':', '.')}`], MN = ['Menachos 1:2', `${S}Mishnah_Menachot.1.2`];
export const CHANCE = .25; // how often it happens, counted over all the times that somebody brings a korban
// `early`: it happens before any blood is thrown. `fine`: the korban is still kasher.
export const ERRS = {
  neck: { of: 'blood', early: true, say: 'I am so sorry. The blood ran onto the floor before I could catch it. Your korban is pasul.', why: 'The blood has to be caught from the neck in a kli shares. When it ran from the neck onto the floor, gathering it up doesn’t help.', src: [PM(1, 25), ZV('2:1')] },
  bowl: { of: 'blood', early: true, fine: true, say: 'I tripped, and the blood spilled out of the bowl. But don’t worry. I gathered it up, and your korban is kasher.', why: 'It had already been caught in a kli shares. When it spills from there onto the floor, it can be gathered up. Only what runs from the neck onto the floor is lost.', src: [PM(1, 25), ZV('3:2')] },
  left: { of: 'blood', say: 'I am so sorry. I caught the blood with my left hand, and I only noticed it after the blood was thrown. Your korban is pasul.', why: 'Every avodah is done with the right hand. What is done with the left hand is pasul. If he had noticed it before that, and there was still lifeblood in the animal, the blood could have been caught again.', src: [BM(5, 18), PM(1, 27), PM(1, 28), ZV('2:1')] },
  kiyor: { of: 'both', say: 'I am so sorry. I forgot to wash my hands and feet at the Kiyor this morning, and I already threw the blood. Your korban is pasul.', flour: 'I am so sorry. I forgot to wash my hands and feet at the Kiyor this morning, and I already took the kometz. Your minchah is pasul.', why: 'A kohen washes his hands and feet at the Kiyor before he does any avodah. Without that, his avodah is pasul.', src: [BM(5, 1), PM(1, 27), PM(1, 28), ZV('2:1')], flourSrc: [BM(5, 1), MN] },
  hand: { of: 'flour', say: 'I am so sorry. I took the kometz with my left hand, and I only noticed it afterward. Your minchah is pasul.', why: 'Every avodah is done with the right hand. When the kometz is taken with the left hand, the minchah is pasul.', src: [BM(5, 18), MN] },
  pebble: { of: 'flour', say: 'I am so sorry. When I took the kometz, a small stone came up in my hand with the flour. Your minchah is pasul.', why: 'A kometz is one full handful of flour. If a small stone, a grain of salt or a grain of levonah came up with it, some of the flour is missing, and it is pasul.', src: [PM(11, 3), MN] } };
// What the owner owes. `ask`: he may have said it in one of two ways, and that decides.
const TYPES = {
  olah: { ask: ['“I said: I will bring an olah.”', '“I said: This lamb is an olah.”'], again: 'semichah', new: 'Another lamb has been brought for you. You begin again with the semichah.' },
  shelamim: { ask: ['“I said: I will bring shelamim.”', '“I said: This lamb is shelamim.”'], again: 'semichah', new: 'Another lamb has been brought for you. You begin again with the semichah.' },
  todah: { neder: true, again: 'bread', new: 'Another lamb has been brought for you, and your brothers have baked forty more breads. You begin again.' },
  minchah: { neder: true, again: 'measure', new: 'You have brought another isaron of flour. You begin again.', flour: true },
  chatas: { again: 'heart', new: 'Another female lamb has been brought for you. You begin again with the semichah.' },
  asham: { again: 'heart', new: 'Another ram has been brought for you. You begin again with the semichah.' } };
const OWES = { neder: ['Yes. You said that you would bring one, so you owe it until you have brought it.', [MO(14, 5), MO(1, 7)]], sin: ['Yes. You still owe it.', [MO(1, 7)]], gift: ['No. You gave this one as a gift, and you don’t owe another. But it is hard for you, because you wanted to give it.', [MO(14, 5), RASHI]] };
const HELPER = { id: 'err', kind: 'kohen', at: 'start', name: 'The kohen', look: 27, face: 0, hidden: true };
const plain = id => id.replace(/^mishkan-/, ''), waits = t => ({ shelamim: 'wait', todah: 'wait', minchah: 'watch' }[t] || 'stand'); // the step in which the kohanim work without him
const typeOf = d => { const m = /^(?:rishon-|shlishi-)?yisrael-(olah|shelamim|todah|minchah|chatas|asham)$/.exec(d?.id || ''); return m && d.steps.some(s => s.id === TYPES[m[1]].again) ? m[1] : null; };
export const SRC = [...Object.values(ERRS).flatMap(e => e.src), ...Object.values(OWES).flatMap(o => o[1]), ...ERRS.kiyor.flourSrc, MO(14, 4), PM(19, 1), PM(12, 16), KP(4, 3), CH(7, 4), DE(6, 6)]; // for tools/quote_urls.mjs
// Gives a mission the kohen who comes with the news.
export const withErrs = d => ({ ...d, helpers: [...(d.helpers || []), HELPER] });

// `drawn` is what will happen in this activity, or null. It is decided at its beginning, and goes along when the player goes back in time or closes the page.
let drawn = null, forced, last = null, run = 0;
export const force = id => { forced = id; }; // for the tests: one of ERRS, 'none', or undefined for chance
export const draw = type => { if (forced !== undefined) return ERRS[forced] ? forced : null; if (Math.random() >= CHANCE) return null; const of = TYPES[type].flour ? 'flour' : 'blood', l = Object.keys(ERRS).filter(k => [of, 'both'].includes(ERRS[k].of) && k !== last); return last = l[Math.floor(Math.random() * l.length)]; };
const ask = (w, title, text, opts, note, src) => new Promise(ok => w.ask(title, text, opts.map(o => ({ text: o.text, go: () => ok(o) })), note, src));
const says = (w, t) => { w.speak('kohen', t); return `“${t}”`; }, answer = async (w, t) => { if (/^“/.test(t)) await w.answer(t.replace(/[“”]/g, '')); };
const Q = 'The kohen comes to you';

async function happen(w, m, type) {
  const t = TYPES[type], E = ERRS[drawn], e = t.flour && E.flour ? { ...E, say: E.flour, src: E.flourSrc } : E, n = ++run, here = () => n === run && w.mission === m && !!m.step, k = w.helper('err'), me = w.me, P = w.plan.spots; drawn = null; m.busy = true;
  // He comes from the side of the Mizbeach, and stops in front of the owner.
  const from = P.tenufah || P.kohenSide || P.meet, l = Math.hypot(from.x - me.x, from.z - me.z) || 1, dx = (from.x - me.x) / l, dz = (from.z - me.z) / l, at = { x: me.x + (dx * .82 - dz * .57) * 2.5 * w.scale, z: me.z + (dz * .82 + dx * .57) * 2.5 * w.scale } /* a little to the side, or the owner stands in front of him */, far = Math.min(l, 13 * w.scale);
  k.put(me.x + dx * far, me.z + dz * far, null, me.y); k.show(); w.turnTo(from); await Promise.race([k.go([[at.x, at.z]], 5), w.wait(5)]); if (!here()) return; k.put(at.x, at.z, null, me.y); k.faceTo(me); await w.wait(.4); if (!here()) return;
  const leave = () => { k.go([[me.x + dx * far, me.z + dz * far]], 5).then(() => n === run && k.hide()); };
  if (e.fine) { const a = await ask(w, Q, says(w, e.say), [{ text: '“Thank you for telling me.”' }], e.why, e.src); await answer(w, a.text); if (!here()) return; leave(); m.busy = false; return; }
  const one = await ask(w, Q, says(w, e.say), [{ text: '“Thank you for telling me the truth.”', kind: 5 }, { text: t.flour ? '“But I mixed it with my own hands!”' : '“But I came all this way with it!”' }], e.why, e.src); await answer(w, one.text); if (!here()) return;
  const sorry = one.kind ? 'You are kind. It hurts me too. Please forgive me.' : 'I know. You are right to be upset. Please forgive me.'; const two = await ask(w, 'The kohen', says(w, sorry), [{ text: '“I forgive you with a full heart.”' }], 'He did it by mistake. The Rambam writes that whoever is asked to forgive has to forgive, and should not be cruel about it.', [DE(6, 6)]); await answer(w, two.text); if (!here()) return;
  if (one.kind && !m.fines.some(f => f.act === 'Answered him kindly')) w.score(one.kind, 'Answered him kindly', [DE(6, 6)]);
  let owes = t.neder ? 'neder' : 'sin';
  if (t.ask) { const q = 'Do you owe another one? That depends on what you said. How did you promise it?', a = await ask(w, 'The kohen', says(w, q), [{ text: t.ask[0], owes: 'neder' }, { text: t.ask[1], owes: 'gift' }], '', [MO(14, 4), MO(14, 5)]); await answer(w, a.text); if (!here()) return; owes = a.owes; }
  const [text, src] = OWES[owes];
  const rows = [[t.flour ? 'Your minchah' : 'Your korban', ['Pasul', []]], [t.flour ? 'The flour' : 'The animal', t.flour ? ['It is burned in the Mikdash.', [PM(19, 1)]] : ['It is left until the next day, and then it is burned in the Mikdash.', [PM(19, 1), KP(4, 3)]]], ...(type === 'todah' ? [['The forty breads', ['They became kodesh when the todah was shechted, so nobody may eat them. They are burned too.', [PM(12, 16), PM(19, 1)]]]] : []), ['Do you have to bring another?', [text, src]], ['Does the kohen have to pay you?', ['When a kohen makes a korban pigul by mistake, he doesn’t have to pay. For a mistake like this one we found no source.', [CH(7, 4)]]]];
  const go = await new Promise(ok => w.open('owner-err', { rows, gift: owes === 'gift', title: t.flour ? 'What happens to your minchah now' : 'What happens to your korban now', ok })); if (!here()) return; m.busy = false; k.hide();
  if (go === 'home') { m.outcome = { stop: true, title: 'Your korban became pasul, and you don’t owe another', points: 0, lines: [], src }; return m.go(m.def.steps.length); }
  document.body.classList.add('hush'); await w.wait(.6); if (n !== run || w.mission !== m) return document.body.classList.remove('hush'); if (t.flour) m.fx.run('carry:minchah'); m.rewind(t.again); document.body.classList.remove('hush'); w.ui.say(t.new);
}
export const screen = (w, el, d) => {
  const t = el('table', 'mentor-verdict'), src = []; for (const [name, [text, from]] of d.rows) { const r = el('tr'); r.append(el('th', '', name), el('td', '', text)); t.append(r); for (const s of from) if (!src.some(q => q[0] === s[0])) src.push(s); }
  const refs = el('p', 'refs'); src.forEach(([x, u], i) => { if (i) refs.append('; '); const a = el('a', '', x); a.href = u; a.target = '_blank'; a.rel = 'noopener'; refs.append(a); });
  const acts = el('div', 'acts'), add = (text, id, cls) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = () => { w.ui.close(); d.ok(id); }; acts.append(b); return b; }; add('Bring another one', 'again', 'go').dataset.esc = ''; if (d.gift) add('Go home', 'home', '');
  return [el('h2', '', d.title), t, refs, acts];
};
export const system = { id: 'owner-errs',
  start(w) { w.on('mission', e => { run++; const t = typeOf(w.def); drawn = t && !e?.going && !w.def.free ? draw(t) : null; }); w.on('rewind', () => { run++; }); w.on('home', () => { run++; }); },
  tick(dt, w) {
    const m = w.mission, s = m?.step; if (!drawn || !w.live || !s || m.busy || w.ui.modal || s.type !== 'watch') return; const e = ERRS[drawn], t = typeOf(w.def); if (!t || plain(s.id) !== waits(t)) return; if (m.fx.watching?.()) { drawn = null; return; }
    if (e.early) { w.helper('dam')?.hide(); w.helper('blood')?.hide(); } // nobody throws blood that was never caught
    if (m.told && m.wait > (e.early ? 3 : s.seconds * .75)) happen(w, m, t).catch(x => { console.error('owner-errs:', x); m.busy = false; });
  },
  save: () => ({ drawn }), load(d) { drawn = d.drawn ?? null; } };
