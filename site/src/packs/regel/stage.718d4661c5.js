// What happens on the way: who stands where, what one can do there, how time and water go by, and the small panel that tells about them.
// A meeting in days.js is {id, at: [x, z], r, who, verb, when, go, again}. `J` is what it gets to work with.
import * as T from '../../../vendor/three.module.min.js';
import { T as say } from '../../engine/lang.js';
import { person, move, gesture } from '../../engine/actors.js';
import { animal, trot } from '../../people/animals.js';
import { plain } from '../../tone/index.js';
import { sit } from '../stories/cast.js';
import { Party, donkeyShape, kneel, saddle } from './party.js';
import { depth } from './land.js';
import { change, daysLeft, lastDay, toOf } from './trip.js';
import { OWN } from './words.js';
import { ber, nizk, taan } from './refs.js';

export const S = { w: null, trip: null, party: null, folk: new Map(), did: new Set(), mission: null, day: null, hint: 0, more: null }; // `more` is what hard.js adds on the harder ways
export const own = (t, trip = S.trip) => trip && OWN[toOf(trip)]?.[t] || t; // the line as it is told on this way
const here = w => !!w.def?.regel, dist = (p, q) => Math.hypot(p.x - q[0], p.z - q[1]);
const ground = (w, x, z) => w.plan.regel ? w.plan.regel.at(x, z) : w.phys.floor(x, z, 1e5) ?? 0;
const drop = o => { o.removeFromParent(); o.traverse(q => { if (q.geometry && !q.isSprite && !q.geometry.userData.keep) q.geometry.dispose(); q.skeleton?.dispose(); }); };
let safe = null, busy = false, dry = 0, tread = 0, dark = false, last = null, told = new Set(), turn = 0;

export const J = {
  get w() { return S.w; }, get trip() { return S.trip; }, get party() { return S.party; }, is: id => S.did.has(id), mark: id => S.did.add(id), unmark: id => S.did.delete(id), who: id => S.folk.get(id),
  say: (t, src) => S.w.ui.say(own(t), src), score(n, t, src) { S.w.score(n, own(t), src); if (n > 0) S.w.sound.chime(); }, hours(h) { S.w.hour = S.w.hour + h; }, give(d) { change(S.trip, d); show(); },
  // Somebody speaks, and the player picks what to answer. What stands in quotation marks is heard.
  talk(id, line, list, src, note) { list = S.more.mixed(list, id, line).map(o => ({ ...o, text: own(o.text) })); const text = plain(own(line)), f = S.folk.get(id), name = own(f?.name) || 'On the road', spoken = [...text.matchAll(/“([^”]+)”/g)].map(m => m[1]).join(' '); if (f && !f.beast) { gesture(f.g, 'talk'); f.look = true; } if (spoken) S.w.speak(f?.voice || 'man', spoken); S.w.ask(name, text, list.map(o => ({ ...o, go: () => { const q = /^“([^”]+)”$/.exec(o.text); if (q) S.w.answer(q[1]); o.go?.(); } })), note, src); },
  tell(id, text, then, src, end = 'Thank you, and shalom') { J.talk(id, text, [{ text: end, esc: true, go: () => then?.() }], src); },
  // The screen goes dark for a moment, and meanwhile something changes.
  fade(f, then) { if (busy) return; busy = true; const m = S.mission, w = S.w; document.body.classList.add('hush'); setTimeout(() => { busy = false; if (S.mission === m) f(); setTimeout(() => { document.body.classList.remove('hush'); if (S.mission === m) then?.(); }, 420); }, 720); void w; },
  put(x, z, face) { S.w.put(x, z, face); S.party.gather(x, z, face); safe = [x, z]; }, reset() { show(); }, refresh() { party(); },
};

function party() { S.party?.end(); S.party = new Party(S.w, S.trip); S.more.party(); S.day.party?.(J); }
function people() {
  for (const f of S.folk.values()) drop(f.g); S.folk.clear(); const w = S.w;
  for (const m of S.day.meets || []) for (const [i, q] of (m.who || []).entries()) {
    const x = m.at[0] + (q.dx || 0), z = m.at[1] + (q.dz || 0), beast = q.beast, g = beast ? animal(beast, w.scale * (q.size || 1), q.i || 0) : person(q.kind || 'man', q.i ?? 20, w.scale, false, q.look); g.position.set(x, ground(w, x, z), z); g.rotation.y = q.face ?? Math.PI / 2; w.scene.add(g);
    const f = { g, beast, x, z, m, ...q, id: q.id || (i ? `${m.id}${i}` : m.id), turn: g.rotation.y, k: 0 }; if (q.load) { f.pack = saddle(q.load); f.pack.position.set(0, .3, 0); g.userData.bones[0].add(f.pack); } g.visible = !(q.hidden?.(J)); S.folk.set(f.id, f); }
}
function enter(w) {
  leave(); Object.assign(S, { w, mission: w.mission, day: w.def.regel, trip: structuredClone(w.def.trip), hint: 0 }); S.did = new Set(); safe = [w.me.x, w.me.z]; last = { x: w.me.x, z: w.me.z }; busy = dark = false; dry = tread = 0; told = new Set(); if ((w.choice.role.body || 'man') !== 'man') w.wear('man'); /* nobody travels in the clothes of the avodah */ const n = ++turn; document.body.classList.toggle('regel', !S.day.bare);
  donkeyShape().then(() => { if (n === turn && S.mission) { S.more.enter(); people(); party(); S.day.begin?.(J); S.day.load?.(J); } }); show();
}
export function leave() { turn++; if (!S.mission) return; for (const f of S.folk.values()) drop(f.g); S.folk.clear(); S.more.leave(); S.party?.end(); Object.assign(S, { mission: null, party: null, day: null }); document.body.classList.remove('regel'); S.w.offer = null; if (box) box.hidden = true; }

// ---- the panel: how long until the regel, water, food, and how everybody feels
let box = null; const ROWS = [['water', 'Water'], ['food', 'Food'], ['heart', 'Spirits']];
export function show() {
  if (!box) { box = document.createElement('div'); box.id = 'trip'; document.body.append(box); } box.hidden = !S.mission || S.day.bare; if (box.hidden) return; const t = S.trip, b = document.createElement('b'); b.textContent = say(daysLeft(t)); box.replaceChildren(b);
  for (const [k, name] of ROWS) { const r = document.createElement('div'), l = document.createElement('span'), i = document.createElement('i'), v = Math.round(t[k]); l.textContent = say(name); i.style.setProperty('--v', v * 10 + '%'); r.className = v <= 2 ? 'low' : ''; r.append(l, i); r.setAttribute('role', 'img'); r.setAttribute('aria-label', `${say(name)}: ${v}/10`); box.append(r); }
}

// ---- what can be done where he stands
const open = m => !(S.did.has(m.id) && !m.again) && m.when?.(J) !== false;
function offer(w) {
  if (!S.party || busy || S.mission.busy || !w.live) return null; const more = S.more.offer(); if (more) return more; const me = w.me, list = (S.day.meets || []).filter(m => m.go && dist(me, m.at) < (m.r || 4.4) && open(m)).sort((a, b) => dist(me, a.at) - dist(me, b.at)), m = list[0]; if (m) return { verb: typeof m.verb === 'function' ? m.verb(J) : m.verb || 'Talk', fn: () => { if (!m.again) S.did.add(m.id); for (const f of S.folk.values()) if (f.m === m) f.look = true; m.go(J); } };
  const e = S.day.offer?.(J); if (e) return e; if (S.day.prayer && !S.did.has('prayer') && S.day.prayer(me)) return { verb: 'Say tefillas haderech', fn: pray }; return null;
}
// Tefillas haderech is said once one is on the road, in the plural, for everybody (Berachos 29b-30a). Only its request is heard, and none of the Names.
async function pray() { S.did.add('prayer'); const late = S.w.hour > 5; J.score(late ? 5 : 10, 'Said tefillas haderech on the road', ber('29b')); gesture(S.w.body, 'pray'); await S.w.words([{ text: 'שֶׁתּוֹלִיכֵנוּ לְשָׁלוֹם, וְתַצְעִידֵנוּ לְשָׁלוֹם', en: 'Lead us in peace, and let our steps be in peace', who: 'me', lang: 'he', hold: 4 }]); J.give({ heart: 1 }); J.say('You asked for everybody together and not only for yourself. That is how Abaye says to do it.', ber('29b')); }

function lines(id, text, src) { if (told.has(id)) return; told.add(id); S.w.ui.say(text, src); }
function walk(dt, w) { // what a step costs
  const m = w.me, d = Math.hypot(m.x - last.x, m.z - last.z); last = { x: m.x, z: m.z }; if (!d || d > 30 || S.day.rest) return; const run = m.speed > 24, len = S.day.length || 900, cost = S.more.cost();
  w.hour = w.hour + d / len * 8.6 * cost.hours; const t = S.trip; t.water = Math.max(0, t.water - d / len * (S.day.thirst || 6) * (run ? 1.35 : 1) * cost.water); if (run && (S.sprint = (S.sprint || 0) + dt) > 7) lines('run', 'The small ones have to run after you, and running makes everybody thirsty.'); 
  if (t.water <= 0 && (dry += d) > 170) { dry = 0; J.give({ heart: -1 }); S.party.say('son', 'Is there water at the next well? Is there a next well?'); }
  if ((S.shown = (S.shown || 0) + d) > 25) { S.shown = 0; show(); }
}
// There is one day to spare on the way to the well and one after it, so the second time people come out with torches and bring them in. Nobody is left on the road on Shabbos or on Yom Tov.
function fetched(w) { const q = w.plan.spots.lodging; w.ui.outcome({ title: 'Somebody comes to look for you', points: -5, lines: ['You see torches. “There they are!” The other olei regel counted who had come, and counted again, and then they went out to look for you.', `They take the donkey by its rope and bring you all in. ${S.day.before ? 'There is no day left to lose now, because Shabbos is coming.' : S.trip.left > 5 ? 'In the morning the caravan goes on, and nobody may be missing.' : 'There is no day left to lose now, because the regel is coming.'}`], src: [taan('10b')] }, () => J.fade(() => { J.put(q.x, q.z - q.r - 2, Math.PI); J.give({ heart: -1 }); dark = false; w.hour = 11.4; if (lastDay(S.trip) && S.trip.left > 0) { S.trip.left--; w.hour = .3; told.delete('dusk'); } show(); })); }
export const system = {
  id: 'regel', start(w) { S.w = w; const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('./regel.31c9602fd8.css', import.meta.url).href; document.head.append(css); w.on('home', () => { if (S.mission && !here(w)) leave(); }); w.on('build', () => { if (S.mission) { turn++; leave(); } }); },
  button: { text: 'Ask the family', when: w => !!S.mission && !!S.party && !!S.day.hints && !!w.mission?.step?.find && !w.mission.busy && S.more.ask(), go: () => ask() },
  tick(dt, w) {
    if (!here(w) || !w.mission) { if (S.mission) leave(); return; } if (S.mission !== w.mission) enter(w); if (!S.party) return; w.offer = () => offer(w); const me = w.me;
    S.party.show(true); S.party.tick(dt);
    for (const f of S.folk.values()) { const far = w.cam.position.distanceTo(f.g.position); f.g.userData.near(far); if (far > 160 || !f.g.visible) continue; f.each?.(f, dt, J); let k = 0; if (f.goTo) { const p = f.g.position, dx = f.goTo[0] - p.x, dz = f.goTo[1] - p.z, l = Math.hypot(dx, dz), v = Math.min(l, (f.speed || 6) * dt); if (l > .2) { p.x += dx / l * v; p.z += dz / l * v; p.y = ground(w, p.x, p.z); f.turn = Math.atan2(-dz, dx); f.g.userData.walk += v / w.scale * 1.1; k = 1; } else f.goTo = null; }
      const near = Math.hypot(me.x - f.g.position.x, me.z - f.g.position.z) < 9, want = f.look && near && !f.beast ? Math.atan2(-(me.z - f.g.position.z), me.x - f.g.position.x) : f.turn, r = want - f.g.rotation.y; f.g.rotation.y += Math.atan2(Math.sin(r), Math.cos(r)) * Math.min(1, dt * 5); f.k += (k - f.k) * Math.min(1, dt * 7); const t = w.calm ? 0 : S.party.t; if (f.beast) { trot(f.g, f.k, t); if (f.down) kneel(f.g, f.down); } else { move(f.g, f.k * .8, t, f.pose, f.pose ? 1 : 0); if (f.sit) sit(f.g, 1, t); } }
    S.day.tick?.(dt, J); S.more.tick(dt); if (!w.live) { last = { x: me.x, z: me.z }; return; } walk(dt, w);
    for (const q of S.day.water || []) if (depth(q, me.x, me.z) > 3.1) { me.v = 0; J.put(safe[0], safe[1], me.face); J.trip.turns++; J.say('The water is up to your chest, and the donkey stops. It knows something that you don’t: here it is too deep.'); return; } if (!(S.day.water || []).some(q => depth(q, me.x, me.z) > 1.6)) safe = [me.x, me.z];
    { const f = (S.day.fields || []).find(q => q.kind === 'wheat' && !q.cut && me.x > q.x0 && me.x < q.x1 && me.z > q.z0 && me.z < q.z1); if (f && w.plan.regel.road(me.x, me.z) > 6) { if ((tread += dt) > 2.2 && !S.did.has('trod')) { S.did.add('trod'); J.score(-5, 'Walked through somebody’s grain', nizk(5, 1)); J.say('This is somebody’s bread that you are walking on, with a donkey behind you. Go back to the road.', nizk(5, 1)); } } else tread = 0; }
    if (!S.day.rest && J.trip.left <= 0) w.hour = Math.min(w.hour, 12.3); // the last day waits for them, because nobody travels on Yom Tov
    if (!S.day.rest && w.hour >= 11 && !told.has('dusk')) lines('dusk', 'The sun is low. Find the place for the night soon.');
    if (!S.day.rest && w.hour >= 12.4 && !dark) { dark = true; J.score(-5, 'Night fell while you were still on the road', taan('10b')); if (J.trip.lost) { fetched(w); return; } J.trip.lost++; J.trip.left--; w.ui.outcome({ title: 'Night falls on the road', points: -5, lines: ['You can’t see the road any more, so everybody sleeps beside a rock. The rock is not a good pillow, and the donkey snores.', 'It cost you a day. You go on in the morning, from where you are.'], src: [taan('10b')] }, () => J.fade(() => { J.give({ food: -2, heart: -2 }); w.hour = .3; dark = false; told.delete('dusk'); show(); }, () => J.say('Good morning. At least now you know where the sun comes up.'))); }
  },
  save: () => S.mission ? { trip: structuredClone(S.trip), did: [...S.did], dark, told: [...told], safe } : null,
  load(d, w) { if (!d?.trip || !here(w)) return; if (S.mission !== w.mission) enter(w); const was = JSON.stringify([S.trip.items, S.trip.flock, S.trip.joined]); S.trip = structuredClone(d.trip); S.did = new Set(d.did); dark = false; told = new Set(d.told || []); safe = d.safe; last = { x: w.me.x, z: w.me.z }; busy = false; if (S.party) people(); if (S.party && was !== JSON.stringify([S.trip.items, S.trip.flock, S.trip.joined])) party(); else S.party?.gather(w.me.x, w.me.z, w.me.face); S.more.load(); S.day.load?.(J); show(); },
};
// The children see more than one thinks. Each time one asks, somebody says a little more.
function ask() { S.more.asked(); const l = S.day.hints(J); const [who, line] = l[Math.min(S.hint, l.length - 1)], text = plain(own(line)); S.hint = (S.hint + 1) % (l.length + 1) || 0; S.party.say(who, text); S.w.ui.say(`“${text}”`); }
