// Going up for the regel: from a home far away, with the family and the animals, to Yerushalayim. Every day of the way is a mission of its own, and the journey goes from one to the next.
// See NOTES.md for what has a source and what is a guess.
import * as T from '../../../vendor/three.module.min.js';
import { day, act, go, watch } from '../days/kit.js';
import { survey, layout, build } from './land.js';
import { DAYS, inside, ready } from './days.js';
import { dayFor } from './ways.js';
import { HOME, MORNING, LAST } from './words.js';
import { atHome } from './roles.js';
import { S, J, own, system, show } from './stage.js';
import { HOMES, REGALIM, ITEMS, ROADS, ROOM, hard, weight, fresh, dayOf, lastDay, toOf, sleep, change, daysLeft } from './trip.js';
import { scenes, props } from './scenes.js';
import { WOMEN } from './party.js';
import { ARRIVE, arrivals, end } from './arrival.js';
import { LEVELS, harder, exam, bucket, load } from './hard.js';
import { R, chag, chg, ber, pes, isur, taan, mtaan, avos, teh, dev, shab, rotz, meruv, eruv, shmos, peah, shof, shm1, mel1, dhy2, yech, yesh, mzev } from './refs.js';
const roads = Object.entries(ROADS).map(([to, id]) => ({ id, name: 'On the way up', aside: to, ready: true, settings: [], defaults: {}, layout: () => layout(survey(DAYS.home(false), 'sukkos')), decorate: (t, mats, plan) => { const g = plan.regel ? build(plan.regel) : new T.Group(); g.userData.doors = []; g.userData.drapes = []; return g; }, land: () => new T.Group() }));

// A step that is done when something has become true, wherever the player stands. The arrows lead to `at`.
const until = (id, at, title, when, o) => ({ id, type: 'reach', points: 0, title, at: `rg-${id}`, to: at, when, direct: 1, ...o });
const place = (spec, trip, steps) => p => { const q = layout(survey(spec, trip.regel)); for (const k of ['walk', 'solid', 'spots', 'aims', 'zones', 'routes', 'bounds', 'home', 'regel', 'boxes']) p[k] = q[k]; p.levels = { ground: 0 }; for (const s of steps) if (s.when) { const to = () => { const t = typeof s.to === 'function' ? s.to(J) : s.to; return typeof t === 'string' ? p.spots[t] : { x: t[0], z: t[1] }; }; p.spots[s.at] = { get x() { return to().x; }, get z() { return to().z; }, get r() { return S.mission && S.party && s.when(J) ? 1e9 : -1; } }; } };
// Where the player is going, and as whom, when no journey is under way yet.
const now = () => { const c = S.w?.choice, to = c?.building.aside || c?.building.id, who = c?.role.id; return { to: ROADS[to] ? to : 'sheini', who: ['levi', 'kohen'].includes(who) ? who : 'yisrael' }; }, firstHome = to => Object.keys(HOMES).find(k => HOMES[k].to === to);
const retold = (q, t) => typeof q === 'string' ? own(q, t) : Array.isArray(q) ? q.map(v => retold(v, t)) : q && Object.getPrototypeOf(q) === Object.prototype ? Object.fromEntries(Object.entries(q).map(([k, v]) => [k, k === 'src' ? v : retold(v, t)])) : q;
const chapter = (key, make) => (seed, o = {}) => {
  let trip = o.trip && { who: 'yisrael', ...o.trip }; if (!trip) { const { to, who } = now(), regel = o.regel || ['pesach', 'shavuos', 'sukkos'][Math.floor(seed() * 3)], from = HOMES[firstHome(to)].days.includes(key) ? firstHome(to) : Object.keys(HOMES).find(k => HOMES[k].days.includes(key)); trip = fresh(from, regel, Math.floor(seed() * 9000), who); trip.at = HOMES[from].days.indexOf(key); if (key !== 'home') trip.items = ['water', 'bread', 'feed', 'blankets', 'coins'], trip.flock = [{ id: 'a1', kind: 'lamb', coat: 1, sex: 'male' }, { id: 'a2', kind: 'ewe', coat: 4, sex: 'female' }]; }
  const spec = dayFor(key, trip), d = retold(make(trip, spec), trip); d.steps = harder(d.steps, trip); const to = toOf(trip); return { ...d, asks: key === 'home' && !o.trip && !!o.regel, site: ROADS[to], regel: spec, trip, start: 'start', hour: (spec.hour ?? 1) + (trip.late || 0), crowd: 0, again: 'Set out again', place(p) { place(spec, trip, d.steps)(p); if (to === 'shlishi') p.dress = 'today'; } };
};

// ---- home
const homeday = chapter('home', (t, spec) => { const more = t.regel === 'pesach', to = toOf(t), gift = atHome(t.who, to); return {
  title: `Set out for ${REGALIM[t.regel].name}`, finished: 'You are on your way', introSrc: { sheini: [dev(16, 16), mtaan(1, 3)], mishkan: [dev(16, 16), shm1(1, 3)], rishon: [dev(16, 16), mel1(12, 28)], shlishi: [dev(16, 16), yech(46, 9)] }[to],
  intro: HOME[to] || `Three times a year everybody goes up. ${t.from === 'peras' ? 'You live by Nehar Peras, and hardly anybody lives farther away: it takes fifteen days to come home from Yerushalayim, and just as long to get there.' : 'You live in the hills of the Galil, and Yerushalayim is days away.'} The children have been awake since the middle of the night. There is no sign on the road, and nobody will show you arrows: you have to find the way yourself.`,
  steps: [
    until('flock', J => { const l = spec.meets.filter(m => /^a\d/.test(m.id) && !J.trip.flock.some(f => f.id === m.id)); if (hard(J.trip)) return (l.find(m => !J.is('seen' + m.id)) || l[0]).at; return (l.find(m => ['a1', 'a2', 'a3'].includes(m.id)) || l[0] || { at: [-29, 61] }).at; }, more ? 'Choose three animals without a mum: for the korban pesach, the olah and the shelamim' : 'Choose two animals without a mum: one for an olah, one for shelamim', J => ready(J.trip), { points: 5, effect: 'regel-flock', src: [chag(1, 1), dev(17, 1), isur(1, 1)] }),
    act('holy', 'pen', 'Your son has a question about the animals', 'Listen to him', null, null, { hold: 0, points: 10, ask: '“Abba, now they are korbanos, right? Should you say it now, that they are holy?”', choices: [{ text: '“Not yet. I will say it when we are there.”', id: null }, { text: '“Yes. From now on they are holy.”', mark: ['From now on they are holy'], miss: 'That is allowed. But then nobody may lean on the lamb or use its wool the whole way, and if it gets a מום it has to be redeemed. Hillel waited until the Azarah.' }], src: [pes('66b')], done: 'They said about Hillel that in all his days nobody ever came to misuse his olah: he brought it to the Azarah as chullin, made it holy there, and leaned his hands on it.' }),
    act('pack', 'pile', 'Load the donkey', 'Pack', null, null, { hold: 0, points: 10, script: 'regel-pack', effect: 'regel-pack', src: [chag(1, 3)], done: 'Everything is tied down.' }),
    ...(gift ? [until('gift', [14, 102], gift.step.title, gift.step.when, { points: 0, effect: 'regel-gift', src: gift.step.src })] : []),
    act('door', 'door', 'Close the door of the house', 'Close the door', 'regel-tie', 'door', { points: 5, src: [shmos, peah], done: 'Nobody stays behind to watch the house. “And nobody will covet your land, when you go up.”' }),
    go('leave', 'gate', 'Go out of the village with the whole family', { points: 5, src: [taan('10b')], done: 'It is light, and that is the time to set out: leave when it is good, and come in when it is good.' }),
    act('go', 'gate', 'Look back once, and go', 'Set out', null, null, { hold: 0, points: 0, script: 'regel-next', effect: 'regel-on', src: [taan('10b')] })] }; });

// ---- a day on the road
const INTRO = {
  galil: t => `The first day. ${t.from === 'peras' ? '' : 'Below you are the hills, and behind them the big valley.'} By evening you want to be at the inn. Roads don’t have signs here, so look at the sun, look at the ground, and ask people. And bring the sun into town with you: whoever travels at night is not clever.`,
  valley: t => `Today you cross the big valley, between fields. ${t.lost ? 'It is Thursday already, and tomorrow' : 'It is Wednesday, and on Friday'} everybody wants to be at the well where the olei regel rest, long before Shabbos comes in.`,
  river: () => 'The first day. The road goes along the river, and somewhere it has to go over it. Nobody has built a bridge.',
  desert: () => 'You have followed the river for a week, and now you leave it. Between you and Eretz Yisrael lies the desert. There is no road in it, and there is little water.',
  vines: () => 'A new week. From here on there are vineyards and gardens on every side, and small towns where nobody has left yet.',
  hills: () => 'The last hills. Tonight you could be in Yerushalayim. More and more people are on the road, and all of them are going the same way.',
  levonah: () => 'The last day. Shiloh has no sign and no tower that one could see from far away. But everybody knows in one sentence where it is, and it is the same sentence that is written in Shoftim.', guards: () => 'Yeravam has said that it is too much for you to go up to Yerushalayim, and he has put guards on the roads. Today you come to them. From all the shevatim there are people who go up all the same.', portions: () => 'Today you cross the land from shevet to shevet, one strip after another. Each strip goes from the east to the sea in the west, and after the land of Yehudah comes the land of the Kohanim, with the Mikdash in it.' };
const LAND = { galil: 'Find the way to the inn in the valley', valley: 'Find the way across the valley', river: 'Find the way over the river, and to the camp', desert: 'Find the way through the desert', vines: 'Find the way to the inn on the hill', hills: 'Find the way to the last hill', levonah: 'Find the turn to Shiloh', guards: 'Find a way past the guards, and to the inn', portions: 'Find the way to the last hill' };
const DAYSRC = { galil: [taan('10b')], valley: [taan('10b'), rotz(13, 1)], river: [taan('10b')], desert: [ber('29b')], vines: [eruv('53b')], hills: [teh(122, 1)], levonah: [shof(21, 19)], guards: [mel1(12, 28), taan('28a'), dhy2(11, 16)], portions: [yech(48, '1–8')] };
// What stands behind the last hill.
const SIGHT = { hills: ['Yerushalayim', 'Nobody says anything. Even the donkey stands still.', '“I was happy when they said to me: we will go to the House of Hashem.”', [teh(122, 1), avos(5, 5)], 'Go down, and up again to the gate', teh(122, 2)],
  levonah: ['Shiloh', 'Nobody says anything. Even the donkey stands still.', 'There it stands: a house of stones below, and the curtains of the Mishkan spread over it, without a roof. “And this man went up from his city, year after year, to bow down and to bring korbanos to Hashem in Shiloh.”', [mzev(14, 6), shm1(1, 3)], 'Go down to the Mishkan', shm1(1, 3)],
  portions: ['The mountain of the House of Hashem', 'Nobody says anything. Even the donkey stands still.', '“The mountain of the House of Hashem will stand firm at the head of the mountains.” What it will look like from here, nobody knows. This is only our guess.', [yesh(2, 2), yech(40, 2)], 'Go up to the northern gate', yech(46, 9)] };
const roadday = key => chapter(key, (t, spec) => ({ title: spec.name, finished: 'The day is over', intro: MORNING[toOf(t)]?.[key] || INTRO[key](t), introSrc: DAYSRC[key], steps: [
  go('out', 'out', 'Leave the houses behind you', { src: [ber('29b')], done: 'The last house is behind you. From here on, you have to find the way.' }),
  go('road', 'lodging', LAND[key], { find: true, points: 25, src: DAYSRC[key], done: 'You found it, and nobody got lost on the way.' }),
  ...(SIGHT[key] ? (([name, during, done, src, down, end]) => [
    go('see', 'crest', 'There is something behind this hill', { points: 10, src: [src[0]], done: '' }),
    { ...watch('sight', 'crest', name, 9, during, { points: 10, src }), effect0: 'regel-sight', done },
    ...(key === 'levonah' ? [act('tent', 'crest', 'Your son has a question about what you see', 'Listen to him', null, null, { hold: 0, points: 10, ask: '“Abba, is it a house or a tent?”', choices: [{ text: '“Both. Below there are stones, and above there are curtains.”', id: null }, { text: '“A house, with a roof of cedar wood.”', mark: ['a roof of cedar wood'], miss: 'There is no roof on it. In Shiloh they built a house of stones, and over it they spread the curtains of the Mishkan. The cedar wood comes only later, when Shlomo builds.' }], src: [mzev(14, 6), R.beis(1, 2)], done: 'And from here on, wherever one can see Shiloh, one may eat the shelamim that one will bring.' })] : []),
    act('down', 'crest', down, 'Go on', null, null, { hold: 0, points: 0, script: 'regel-next', effect: 'regel-on', src: [end] })])(SIGHT[key])
    : [until('feed', 'trough', 'First the animals, then you', J => J.is('fed'), { points: 0, effect: 'regel-fed', src: [ber('40a')] }), act('night', 'inn', 'Sit down with the family, and rest', 'Rest for the night', null, null, { hold: 0, points: 5, script: 'regel-next', effect: 'regel-on', src: [ber('40a')] })])] }));

// ---- Shabbos at the well
const shabbos = chapter('well', () => ({ title: 'Shabbos on the way', finished: 'Shabbos is over', introSrc: [meruv(2, 1), shab(17, 30)],
  intro: 'Olei regel rest here every year. Around the well stand four corner boards with wide open spaces between them, and nobody seems to know why they are so far apart, except for the man who put them there. It is Friday, soon after midday, and everything has to be ready before Shabbos comes in.',
  steps: [
    go('arrive', 'camp', 'Come to the well', { src: [meruv(2, 1)], done: 'Families from everywhere. Somebody has kept a place for you.' }),
    until('unload', 'tent', 'Everything has to be ready before the sun goes down', J => J.is('unloaded'), { effect: 'regel-unload', src: [dev(5, 14), shab(20, 1)] }),
    act('enter', 'tent', 'Shabbos is coming in', 'Rest', null, null, { hold: 0, points: 5, script: 'regel-shabbos', effect: 'regel-morning', src: [shab(17, 30)], done: 'Shabbos morning. The animals are thirsty.' }),
    until('inside', [0, 162], 'Bring the donkey between the boards, with its head and most of its body', J => J.is('in'), { points: 15, effect: 'regel-in', src: [shab(17, 30), eruv('20b')], done: 'Four corners, with the openings between them counted as closed: that makes it a private domain. It was allowed only for the animals of olei regel, and only at a well for everybody.' }),
    act('draw', 'well', 'Draw water for them', 'Draw water', 'regel-pour', 'well', { points: 15, ask: 'The bucket is full. Where do you put the water?', choices: [{ text: 'Into a vessel here, between the boards', id: null }, { text: 'Carry it out to the lamb that is still in the field', mark: ['Carry it out'], miss: 'Out there is outside the boards. On Shabbos one doesn’t carry anything from here to there. Bring the lamb in here instead.' }], src: [shab(17, 32)], done: 'He fills it, and puts it before the animal in a vessel.' }),
    act('eve', 'fire', 'Rest here with the others until three stars are out', 'Sit with them', null, null, { hold: 0, points: 5, script: 'regel-next', effect: 'regel-on', src: [chag(1, 1)] })] }));

// ---- between one day and the next
const wait = s => new Promise(ok => setTimeout(ok, s * 1000));
const NIGHTS = {
  home: t => ['On the road', [...(WOMEN.shown ? [] : ['Your wife and your daughter went ahead yesterday with her sister’s family, and all of you will meet in Yerushalayim.']), t.items.includes('coins') ? 'You feel for the purse with the coins. It is there.' : 'You feel for the purse with the coins. Then you remember that it is lying on the table.', t.items.includes('pot') ? 'Behind you, the iron pot knocks against the donkey with every step.' : 'Behind you, somebody already asks if you are there yet.']],
  galil: () => ['The night at the inn', ['Everybody sleeps in one room, eleven families and a goat. “Up for the regel?” they ask. “Us too.” Nobody asks which way, because tomorrow you will go together, until the first person takes a shortcut.']],
  valley: t => ['The night behind the valley', [HOMES[t.from].shabbos ? 'In the morning you go on together with four other families. On Friday, before midday, you see tents, and smoke, and people who wave with both hands. That is the well.' : 'The hills begin right behind the inn. In the evening somebody tells how it was last year, and somebody else says that it was quite different.']],
  river: () => ['The night by the river', ['In the morning you go on with a caravan, along the river. Five days you walk, and on Shabbos the whole caravan rests. The children learn to count in the language of the camel drivers.']],
  desert: () => ['The night at the edge of the desert', ['The next days are easier. Water every day, and trees. Then one morning somebody bends down and picks up some earth, and says that this is Eretz Yisrael. For a moment nobody walks. On Friday, before midday, you see tents around a well.']],
  well: () => ['After Shabbos', ['They sing, and somebody tells where he comes from, and then everybody tells. The child from the desert and your son have become friends for life. In the morning the donkey is loaded again.']],
  vines: t => ['The night on the hill', [t.joined > 1 ? 'You count, before you fall asleep. You left home with one family, and now people have to lie down in rows.' : 'From the roof of the inn one can see lights far in the south. Nobody is sure what they are, and nobody wants to go to sleep.']],
  guards: () => ['The night in Binyamin', ['The inn is full of people from every shevet. Nobody asks how the others got past the guards, but the whole house smells of figs.']] };
let gone = null; // the mission that has already gone on to the next day
// How things stand when the day is over.
function evening(w) {
  const t = S.trip || w.def.trip, key = dayOf(t), n = structuredClone(t), last = lastDay(t); n.points = t.points + Math.max(0, w.mission.score); n.at++;
  const night = key !== 'home';
  if (!last) { if (night) sleep(n, true); if (key === 'river') n.left -= 6; if (key === 'well') { n.left--; n.lost = 0; } if (HOMES[n.from].shabbos && ['valley', 'desert'].includes(key)) n.left = 5; delete n.checked; delete n.cuts; n.late = t.next; delete n.next; } return { t, n, key, last, next: last ? ARRIVE[toOf(n)] : `regel-${HOMES[n.from].days[n.at]}` };
}
const onto = (w, { n, next }) => { gone = w.mission; const v = w.places.watched(); setTimeout(() => { w.places.at(next, 'x', { trip: n }); if (v) w.places.watch(v); }, 30); };
async function onward(w, step, o) {
  const e = evening(w), { t, n, key, last } = e; n.points += step.points || 0; if (key === 'well' && !o.fast) await new Promise(ok => J.fade(() => { w.hour = 12.7; }, ok));
  const [title, lines] = NIGHTS[key]?.(t) || [LAST[toOf(t)][0], [t.turns ? `You took ${t.turns === 1 ? 'one wrong turn' : `${t.turns} wrong turns`} on the way, and saw things that the others never saw.` : 'You didn’t take one wrong turn on the whole way. The donkey says that it was the donkey.', t.joined ? 'And you didn’t come alone: others came along because of you.' : 'All of you are here, and all of you are dusty.']];
  if (o.fast) await wait(1.5); else await new Promise(ok => w.ask(title, lines[0], [{ text: last ? LAST[toOf(t)][1] : key === 'home' ? 'Start walking' : 'Good night', go: ok }], [...lines.slice(1), `${daysLeft(n)}. ${n.points} points so far.`]));
  onto(w, e); await wait(3);
}
const scripts = {
  'regel-next': onward,
  'regel-end': end,
  async 'regel-pack'(w, s, o) { if (o.fast) return; await new Promise(ok => { S.packed = ok; w.open('regel-pack'); }); },
  async 'regel-shabbos'(w) { await new Promise(ok => { w.hour = 11.6; J.say('The sun goes down behind the tents. Shabbos has come in, and nobody has to go anywhere.'); setTimeout(ok, 3600); }); await new Promise(ok => J.fade(() => { J.give({ water: -3, heart: 2, food: -1 }); w.hour = 1.5; }, ok)); } };
// What goes on the donkey. A press puts a thing on or takes it off again.
function pack(w, el) {
  if (hard(S.trip)) return load(w, el, notes, stock);
  const on = new Set(S.trip.items), out = [el('h2', '', 'What goes on the donkey?'), el('p', '', 'It can carry twelve. It has already looked at the pile, and it isn’t happy.')], bar = el('div', 'scale'), i = el('i'), line = el('p', 'note'), box = el('div', 'pack'), acts = el('div', 'acts'), done = el('button', 'go', 'Tie it down'); bar.append(i); done.type = 'button';
  const draw = () => { const k = weight([...on]); i.style.width = Math.min(100, k / ROOM * 100) + '%'; bar.classList.toggle('over', k > ROOM); line.textContent = ''; line.append(el('span', '', k > ROOM ? 'Too much. The donkey sits down.' : k === ROOM ? 'Full. Not even a fig more.' : `${k} of ${ROOM}`)); done.disabled = k > ROOM || !on.size; for (const b of box.children) b.setAttribute('aria-pressed', String(on.has(b.dataset.id))); };
  for (const [id, q] of Object.entries(ITEMS)) { if (id === 'oil' && S.trip.from !== 'galil') continue; const b = el('button'); b.type = 'button'; b.dataset.id = id; b.append(el('b', '', `${q.name} (${q.w})`), el('small', '', own(q.what))); b.onclick = () => { on.has(id) ? on.delete(id) : on.add(id); draw(); }; box.append(b); }
  done.onclick = () => { S.trip.items = [...on]; stock(S.trip); J.mark('packed'); J.refresh(); show(); w.ui.close(); const n = notes(S.trip); if (n) setTimeout(() => J.say(n[0], n[1]), 60); S.packed?.(); }; acts.append(done); draw(); return [...out, bar, line, box, acts];
}
const stock = t => { t.water = t.items.includes('water') ? 10 : 4; t.food = t.items.includes('bread') ? 10 : 3; change(t, { heart: (t.items.includes('flute') ? 1 : 0) - (t.items.includes('pot') ? 1 : 0) }); };
const notes = t => t.items.includes('oil') ? ['Your neighbor shakes his head at the jar. Between the Galil and Yehudah lies a strip of land where the Kusim live, so nobody can bring oil through it in taharah.', chg('25a')] : !t.items.includes('coins') ? ['No coins? One goes up either with the korban or with money to buy one, and not with goods to sell there.', chag(1, 3)] : !t.items.includes('water') ? ['No water skins. Then you will have to know every well on the way.'] : null;
const flags = { flock() { const t = S.trip; if (ready(t)) return; for (const [id, kind, coat, sex] of [['a1', 'lamb', 1, 'male'], ['a2', 'ewe', 4, 'female'], ['a3', 'goat', 2, 'male']]) if (!ready(t) && !t.flock.some(a => a.id === id)) t.flock.push({ id, kind, coat, sex }); for (const m of ['a1', 'a2', 'a3']) if (t.flock.some(a => a.id === m) && J.who(m)) J.who(m).g.visible = false; if (S.party) J.refresh(); }, pack() { const t = S.trip; if (!t.items.length) { t.items = ['water', 'bread', 'feed', 'blankets', 'coins', 'flute']; stock(t); if (hard(t)) t.sides = { water: 'L', bread: 'L', coins: 'L', feed: 'R', blankets: 'R', flute: 'R' }; if (S.party) J.refresh(); } J.mark('packed'); show(); }, fed: () => J.mark('fed'), gift: () => J.mark('gift'), unload() { J.mark('unloaded'); const d = S.party?.get('donkey'); if (d) d.pack.visible = false; }, morning() { J.mark('morning'); S.w.hour = 1.5; }, in: () => J.mark('in'), sight() { if (S.party) S.w.sound.fx('rise'); } };
const effects = Object.fromEntries(Object.entries(flags).map(([k, f]) => [`regel-${k}`, w => { if (S.mission && S.mission === w.mission) f(); else if (w.def?.regel) S.later = [...(S.later || []), [w.mission, f]]; }])); // a skip can come before the family stands there

// ---- where it begins
const HOW = 'How hard should the way be?', HOWNOTE = 'On the harder ways you can choose wrong, lose things, and bring them back.';
let asked = null; // from the list of activities he comes here before he was asked how hard it should be
function level(w) { const d = w.def, m = w.mission; if (!d?.asks || asked === m || !S.party || S.mission !== m || S.trip.level || !w.live) return; asked = m; if (w.places.watched()) return; w.ask(HOW, HOWNOTE, LEVELS.map(q => ({ text: `${q.name}. ${q.what}.`, go() { if (q.n === 1) S.trip.level = 1; else w.places.at('regel-home', 'x', { trip: { ...structuredClone(d.trip), level: q.n } }); } }))); }
function setup(w) {
  const { to, who } = now(), homes = Object.entries(HOMES).filter(([, q]) => q.to === to), t = { from: homes[0][0], regel: 'sukkos' }, seed = Math.random() * 9000 | 0, start = n => w.places.at('regel-home', 'x', { trip: fresh(t.from, t.regel, seed, who, n) }), how = () => w.ui.menu({ title: HOW, note: HOWNOTE, groups: [], top: LEVELS.map(q => ({ text: q.name, what: q.what, go() { w.ui.close(); start(q.n); } })), back: () => when() });
  const when = () => w.ui.menu({ title: 'Which regel?', note: 'The land looks different each time.', groups: [], top: Object.entries(REGALIM).map(([id, q]) => ({ text: q.name, what: q.what, go() { t.regel = id; how(); } })), back: homes[1] ? where : () => w.pick.home() }), where = () => w.ui.menu({ title: 'Where is your home?', note: 'You go up for the regel with your family and your animals, and you find the way yourselves.', groups: [], top: homes.map(([id, q]) => ({ text: q.name, what: q.what, go() { t.from = id; when(); } })), back: () => w.pick.home() }); homes[1] ? where() : when();
}
system.home = { text: 'Go up for the regel', what: 'From far away, with your family and your animals', go: setup };
{ const tick = system.tick; system.tick = (dt, w) => { tick(dt, w); level(w); if (S.party && S.later?.length) { const l = S.later; S.later = []; for (const [m, f] of l) if (m === S.mission) f(); } if (S.party && S.mission.step?.id === 'inside' && !S.did.has('in') && inside(S.party.get('donkey')) && w.live) J.mark('in'); }; }
const pack_ = day('regel', { missions: [
  { id: 'regel-home', building: [...Object.keys(ROADS), ...Object.values(ROADS)], name: 'Go up for the regel', what: 'From a home far away, with your family and your animals, and you find the way yourself', make: homeday, choose: { title: 'Which regel?', note: 'The land looks different each time.', options: Object.entries(REGALIM).map(([regel, q]) => ({ text: q.name, what: q.what, opts: { regel } })) } },
  ...['galil', 'valley', 'river', 'desert', 'vines', 'hills', 'levonah', 'guards', 'portions'].map(k => ({ id: `regel-${k}`, menu: false, name: DAYS[k].name, what: 'A day on the way up', make: roadday(k) })), { id: 'regel-well', menu: false, name: 'Shabbos on the way', what: 'At the well of the olei regel', make: shabbos }, ...arrivals].map(m => ({ building: Object.values(ROADS), role: ['yisrael', 'levi', 'kohen'], day: 'chol', ...m })) });
effects['regel-on'] = w => { if (gone !== w.mission) onto(w, evening(w)); }; // the last step was skipped
export default { ...pack_, id: 'regel', buildings: roads, systems: [system], scripts, effects, scenes, props, screens: { 'regel-pack': pack, 'regel-exam': exam, 'regel-bucket': bucket } };
