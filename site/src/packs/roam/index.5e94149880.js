// Between one activity and the next the player walks around freely, in the same place and at the same hour. People stand waiting, each with something to do, and he goes up to the one he wants.
// A list inside the game (from the button "What do I do now?", Y, in src/packs/now/) holds everything that he can do there, and there he can also become somebody else.
import * as THREE from '../../../vendor/three.module.min.js';
import { MISSIONS, missionsFor } from '../../data/catalog.js';
import { store } from '../../profiles/store.js';
import { person, animal, move, still, trot, gesture } from '../../engine/actors.js';
import { T } from '../../engine/lang.js';
import { turns } from '../clock/index.js';
import { waiting, never, outside, away, keyOf } from './waiting.js';

const WASH = [['Rambam, Bias Hamikdash 5:3', 'https://www.sefaria.org/Mishneh_Torah%2C_Admission_into_the_Sanctuary.5.3'], ['Rambam, Bias Hamikdash 5:5', 'https://www.sefaria.org/Mishneh_Torah%2C_Admission_into_the_Sanctuary.5.5']];
const BODY = { yisrael: 'man', levi: 'levi', kohen: 'kohen', gadol: 'kohen' }, NEAR = 7, CALL = 30, FAR = 26; // E works from NEAR, a click or a tap on him from CALL
// `washed`: roles that washed at the Kiyor today and have stayed in the Azarah since. It is kept with the running mission, so going back in time brings it back too.
const s = { why: '', tell: null, washed: [], offers: [], at: '', after: '', people: [], def: null, to: null, way: null, first: true };
const done = k => store.get('log')?.[k]?.ok || 0, get = id => MISSIONS.find(m => m.id === id), roaming = w => !!w.def?.free && !w.def.guest && w.def.from?.id === 'walk' && !!w.mission && document.body.dataset.mode === 'play', here = w => `${w.choice.building.id}/${w.choice.day.id}/${w.choice.role.id}`;

// ---- a mark over the head: gold for what he has never done, blue for the rest
const marks = {}; const mark = fresh => marks[fresh] ||= (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.translate(64, 64); g.beginPath();
  if (fresh) for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 27 : 58; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } else g.arc(0, 0, 40, 0, 7); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 10; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = fresh ? '#e2a416' : '#1c5fe0'; g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.SpriteMaterial({ map: t, depthTest: false, depthWrite: false, toneMapped: false, fog: false }); })();
const isNew = o => o.id ? !done(keyOf(get(o.id))) : false;

// ---- where they stand: free floor around a place, all in one zone, and not on top of each other
function free(w, at, n, from, taken, room = 1.8) {
  const { phys, plan } = w, y = phys.floor(at.x, at.z, 1e5), zone = phys.zone(at.x, at.z, y)?.id, out = []; if (y == null) return out;
  const clear = (x, z) => { const f = phys.floor(x, z, y + .5); return f != null && Math.abs(f - y) < .3 && phys.zone(x, z, f)?.id === zone && !phys.hit(x, z, f, room) && [...taken, ...out].every(q => Math.hypot(q.x - x, q.z - z) > 5.5) && !(plan.people || []).some(q => Math.hypot((q.x ?? q[0]) - x, (q.z ?? q[1]) - z) < 2.5); };
  for (let r = from; r < 46 && out.length < n; r += 3) for (let i = 0, m = Math.max(1, Math.round(r * 1.1)); i < m && out.length < n; i++) { const a = i / m * Math.PI * 2 + r, x = at.x + Math.cos(a) * r, z = at.z + Math.sin(a) * r; if (clear(x, z)) out.push({ x, z, y }); }
  return out;
}
function drop(w) { for (const p of s.people) for (const g of [p.g, p.beast]) if (g) { w.scene.remove(g); g.traverse(o => { if (o.geometry && !o.isSprite && !o.geometry.userData.keep) o.geometry.dispose(); o.skeleton?.dispose(); }); } s.people = []; s.to = s.way = null; }
function gather(w) {
  drop(w); s.def = w.def; const list = missionsFor(w.choice), at = here(w), seed = w.def.from.seed ?? 1; if (s.at !== at || !s.offers.length || s.seed !== seed) { s.offers = waiting(list, { seed, role: w.choice.role.id, hour: w.hour, done, after: s.after }); s.at = at; s.seed = seed; }
  const { plan, me } = w, role = w.choice.role, home = plan.spots[role.start] || plan.spots[role.id === 'kohen' || role.id === 'gadol' ? 'kohenStart' : 'start'] || plan.spots.start, taken = [{ x: me.x, z: me.z }], zone = w.zone, near = ['har', 'cheil', 'nashim', 'yisrael', 'kohanim', 'south'].includes(zone) && !plan.holy.includes(zone) ? me : home;
  for (const o of s.offers) {
    const m = o.id && get(o.id); if (o.id && !m) continue; const korban = o.sort === 'korban', base = korban ? plan.spots.owner : o.sort === 'avodos' ? home : near; if (!base) continue;
    const q = free(w, base, 1, korban ? 0 : 9, taken)[0]; if (!q) continue; taken.push(q);
    const g = person(korban ? 'man' : BODY[role.id] || 'man', o.look, w.scale); g.position.set(q.x, q.y, q.z); g.rotation.y = o.look; w.scene.add(g); const p = { o, m, g, q, beast: null, fresh: isNew(o), hail: 4 + s.people.length * 5 };
    if (korban) { const kind = /^(bird|minchah)/.test(o.id) ? null : w.pick.look(o.id, o.seed)?.beast; if (kind !== null) { const b = p.beast = animal(kind || 'lamb', w.scale), a = g.rotation.y + 1.9; b.position.set(q.x + Math.cos(a) * 2.1, q.y, q.z - Math.sin(a) * 2.1); b.rotation.y = g.rotation.y + .4; w.scene.add(b); } }
    p.sign = new THREE.Sprite(mark(p.fresh)); p.sign.renderOrder = 9; g.add(p.sign); s.people.push(p);
  }
}
// ---- going up to one of them
function talk(w, p) {
  const { o, m } = p, back = { text: 'Not now', esc: true, go() { p.asked = true; } }; s.to = s.way = null; gesture(p.g, 'greet'); w.talker = p.g;
  if (o.sort === 'avodos') return w.ui.ask('The memuneh, who is in charge of the avodos', '“There is avodah to do. Which one will you take?”', [{ text: 'Show me the avodos of the day', go: () => list(w, 'An avodah of the day') }, back], 'For the avodos of every day a goral decided who does which. Here you may pick.', [['Yoma 2:1-2', 'https://www.sefaria.org/Mishnah_Yoma.2.1-2']]);
  w.ui.ask(o.sort === 'korban' ? 'A Yisrael with a korban' : m.name, o.sort === 'korban' ? '“Shalom. Can you help me with my korban?”' : m.what, [{ text: o.sort === 'korban' ? 'Yes, I will bring it for you' : 'Yes, let’s go', go: () => begin(w, m, o) }, back], [...(o.sort === 'korban' ? [`${T(m.name)}. ${T(m.what)}`] : []), ...(p.fresh ? ['You have never done this one.'] : [])]);
  if (o.sort === 'korban') w.speak('man', 'Shalom. Can you help me with my korban?');
}
const washed = w => s.washed.includes(w.choice.role.id) && (!s.role || s.role === w.choice.role.id);
// Why a kohen who has already washed washes again.
const AGAIN = { away: ['You went out of the Azarah for a while, so you immerse, and wash your hands and feet again.', WASH], day: ['It is a new day, so you wash your hands and feet again.', [['Rambam, Bias Hamikdash 5:8', 'https://www.sefaria.org/Mishneh_Torah%2C_Admission_into_the_Sanctuary.5.8']]], out: ['You went out of the Azarah, so you wash your hands and feet again.', WASH], mind: ['You took your mind off the avodah, so you wash your hands and feet again.', WASH.slice(0, 1)] };
const spot = w => `${w.choice.building.id}/${w.choice.day.id}`, dirty = why => { if (s.washed.length) s.why = why; s.washed = []; };
// Asked just before anything that begins with washing. It also keeps what the player is told when he gets there.
function ask(w, def) { if (s.place && s.place !== spot(w)) dirty(''); if (s.role && s.role !== w.choice.role.id) { dirty('mind'); s.role = w.choice.role.id; } if (washed(w) && turns(w, def)) dirty('day'); const yes = washed(w); s.tell = yes ? ['You washed your hands and feet earlier today, and you stayed in the Azarah.', WASH.slice(0, 1)] : AGAIN[s.why] || null; return yes; }
function begin(w, m, o = {}) { s.after = ''; w.pick.begin(m, { seed: o.seed, look: o.sort === 'korban' ? o.look : undefined, back: () => list(w) }); }

// ---- the list
export function list(w, only) {
  if (s.def !== w.def) gather(w);
  const all = missionsFor(w.choice).filter(m => m.menu !== false), n = all.filter(m => done(keyOf(m))).length, fresh = never(all, s.offers, done, s.seed || 1), groups = new Map(), close = () => w.ui.close(), add = (g, x) => { if (!groups.has(g)) groups.set(g, []); groups.get(g).push(x); };
  const item = m => ({ text: m.name, what: m.what, done: done(keyOf(m)), go: () => begin(w, m) });
  if (only) return w.ui.menu({ title: only, top: [], groups: [{ name: '', items: all.filter(m => m.group === only).map(item) }], back: () => list(w) });
  for (const p of s.people) add('They are waiting for you', { text: p.m ? p.m.name : 'The memuneh, who is in charge of the avodos', what: p.m ? p.m.what : 'He lets you pick an avodah of the day', done: p.m ? done(keyOf(p.m)) : 0, go: () => p.m ? begin(w, p.m, p.o) : list(w, 'An avodah of the day') });
  for (const r of w.pick.roles()) add('Be somebody else', { text: r.name, what: r.now ? 'This is who you are now' : 'You go on from here as him', go: () => r.now ? close() : w.pick.roam({ role: r.id }) });
  for (const m of all) add(m.group || 'Around the building', item(m)); for (const q of w.pick.more()) add('See more', q);
  // What another role can do after the one that he finished, such as the meal of the owner after his korban.
  const after = s.after && MISSIONS.filter(m => [m.after || []].flat().includes(s.after) && !all.includes(m)).flatMap(m => { const r = w.pick.roles().find(q => [m.role].flat().includes(q.id)); return r ? [{ text: m.name, what: T(`As a ${r.name}`), done: done(keyOf(m)), go: () => begin(w, m) }] : []; }) || [];
  const last = w.pick.last(); w.ui.menu({ title: 'What do you want to do now?', note: all.length ? `You have done ${n} of the ${all.length} things for a ${w.choice.role.name} here.` : '', top: [...(fresh ? [{ text: fresh.name, what: `${T('You have never done this one.')} ${T(fresh.what || '')}`, lead: true, go: () => begin(w, fresh, s.people.find(q => q.o.id === fresh.id)?.o) }] : []), ...after, ...(last ? [{ text: 'Back to the last page', what: last.name, go: last.go }] : [])], groups: [...groups].map(([name, items], i) => ({ name, items, open: i < (s.people.length ? 2 : 1) })), back: close });
}

// ---- the arrows: to the one that he picked, and otherwise to somebody who has something new for him, until he was asked. Whoever chose to walk around without a task, or turned the arrows off, sees them only when he asks for them.
function next(w, me) {
  if (!w.def.from.opts?.on || !document.getElementById('way').hidden) return null; const l = s.people.filter(p => !p.asked), far = p => Math.hypot(p.q.x - me.x, p.q.z - me.z), by = l.find(p => far(p) < NEAR); if (by) return s.next = by; /* he stands with somebody already */
  if (l.includes(s.next)) return s.next; return s.next = l.sort((a, b) => b.fresh - a.fresh || far(a) - far(b))[0] || null;
}
function lead(w, me) { if (!roaming(w)) return []; const p = s.to || next(w, me); if (!p) return []; if (s.way && s.way.p !== p) s.way = null; const q = p.q, d = Math.hypot(q.x - me.x, q.z - me.z); if (d < NEAR) { s.to = s.way = null; return []; } const c = s.way; if (!c || Math.hypot(c.x - me.x, c.z - me.z) > 1.5) s.way = { p, x: me.x, z: me.z, pts: w.pick.path(me, q) }; while (s.way.pts.length && Math.hypot(s.way.pts[0].x - me.x, s.way.pts[0].z - me.z) < 1.2) s.way.pts.shift(); return [...s.way.pts, q]; }
let t = 0; const offer = w => { let p = null, best = NEAR; for (const q of s.people) { const d = Math.hypot(q.q.x - w.me.x, q.q.z - w.me.z); if (d < best && Math.abs(q.q.y - w.me.y) < 2) { best = d; p = q; } } return p && { p, verb: 'Talk to him', fn: () => talk(w, p) }; };

// ---- talking to him with a click or a tap, and the sign over his head that says so
const v = new THREE.Vector3(), touch = () => matchMedia('(pointer:coarse)').matches;
function onScreen(w, p) { w.cam.updateMatrixWorld(); const at = y => { v.set(p.q.x, y, p.q.z).project(w.cam); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight, z: v.z }; }, foot = at(p.q.y), top = at(p.q.y + 4.6 * w.scale); return foot.z > 1 ? null : { x: foot.x, top: top.y, foot: foot.y, half: Math.max(26, (foot.y - top.y) * .24), d: Math.hypot(p.q.x - w.me.x, p.q.z - w.me.z) }; }
function under(w, x, y) { let best = null; for (const p of s.people) { const q = onScreen(w, p); if (q && Math.abs(q.x - x) < q.half && y > q.top - 24 && y < q.foot + 12 && (!best || q.d < best.d)) best = { p, d: q.d }; } return best; }
// With the mouse taken there is no pointer. A click then means whoever stands before him.
function ahead(w) { let best = null; for (const p of s.people) { const q = onScreen(w, p); if (q && q.d < CALL && Math.abs(q.x - innerWidth / 2) < Math.max(q.half * 1.5, q.d < NEAR * 1.6 ? innerWidth * .3 : 0) && (!best || q.d < best.d)) best = { p, d: q.d }; } return best; }
// From far away, or with a wall between them, the arrows lead to him first.
function call(w, { p, d }) { let n = 0, a = w.me; for (const b of [...w.pick.path(w.me, p.q), p.q]) { n += Math.hypot(b.x - a.x, b.z - a.z); a = b; } if (d < CALL && n < d * 1.5 + 6 && Math.abs(p.q.y - w.me.y) < 4) return talk(w, p); s.to = p; w.ui.say('Follow the arrows to him'); w.sound.fx?.('chime'); }
function pointers(w, dom) {
  let tap = null; const able = e => e.target === dom && w.live && roaming(w);
  addEventListener('pointerdown', e => { tap = null; if (!able(e)) return; if (e.pointerType === 'touch') { tap = { id: e.pointerId, x: e.clientX, y: e.clientY, at: e.timeStamp }; return; } if (e.button !== 0) return; const hit = document.pointerLockElement === dom ? ahead(w) : under(w, e.clientX, e.clientY); if (hit) { e.stopPropagation(); e.preventDefault(); call(w, hit); } }, true);
  addEventListener('pointerup', e => { const q = tap; tap = null; if (!q || q.id !== e.pointerId || !able(e) || e.timeStamp - q.at > 350 || Math.hypot(e.clientX - q.x, e.clientY - q.y) > 12) return; const hit = under(w, q.x, q.y); if (hit) setTimeout(() => w.live && call(w, hit)); }, true);
}
let label = null; function sign(w, p) {
  if (!label) { label = document.createElement('button'); label.type = 'button'; label.id = 'hail'; label.append(document.createElement('kbd'), document.createElement('span')); label.firstChild.textContent = 'E'; label.onclick = () => label.who && w.live && talk(w, label.who); document.body.append(label); }
  label.who = p; const q = p && onScreen(w, p); label.hidden = !q; if (!q) return; const text = T('Talk to him'); if (label.lastChild.textContent !== text) label.lastChild.textContent = text; label.firstChild.hidden = touch();
  const a = label.offsetWidth / 2 + 8, b = label.offsetHeight, side = 0; label.style.transform = `translate(${Math.round(Math.max(a + side, Math.min(innerWidth - a, q.x)) - a + 8)}px,${Math.round(Math.max(innerHeight * .2, Math.min(innerHeight * .62, q.top + (q.foot - q.top) * .34)) - b / 2)}px)`;
}

const system = {
  id: 'roam',
  start(w) {
    w.on('step', ({ step }) => { if (step.id === 'kiyor' && step.show === 'kiyor') { s.why = ''; if (!washed(w)) s.washed = [...s.washed, w.choice.role.id]; } });
    w.pick.washed = def => ask(w, def); w.on('newday', () => dirty('day')); w.on('sleep', () => dirty('day')); w.on('player', () => { dirty(''); s.offers = []; });
    // Whoever goes out of the Azarah washes again when he comes back.
    w.on('zone', ({ id }) => { if (s.why === 'out' && away(id)) s.why = 'away'; if (!washed(w) || !outside(id)) return; dirty(away(id) ? 'away' : 'out'); if (roaming(w)) w.ui.say('You went out of the Azarah. Whoever went out to stay immerses, and then washes his hands and feet again.', WASH); });
    w.on('build', () => { if (s.place && s.place !== `${w.choice.building.id}/${w.choice.day.id}`) dirty(''); s.place = `${w.choice.building.id}/${w.choice.day.id}`; });
    w.on('end', ({ mission }) => { s.after = mission.outcome?.stop ? '' : mission.def.from?.id || ''; if (mission.def.from?.id === 'moked-night') dirty('day'); }); // he slept there
    { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('./roam.a699e75e87.css', import.meta.url).href; document.head.append(l); } pointers(w, document.getElementById('view'));
    w.lead = me => lead(w, me); w.pick.list = () => list(w); w.pick.waiting = () => roaming(w) ? { all: s.people.length, fresh: s.people.filter(p => p.fresh).length, old: s.people.filter(p => !p.fresh).length, people: s.people.map(p => ({ x: p.q.x, z: p.q.z, fresh: p.fresh, name: p.m ? p.m.name : 'The memuneh, who is in charge of the avodos', lead() { s.to = p; } })), lead() { const near = l => l.sort((a, b) => Math.hypot(a.q.x - w.me.x, a.q.z - w.me.z) - Math.hypot(b.q.x - w.me.x, b.q.z - w.me.z))[0]; s.to = near(s.people.filter(p => p.fresh)) || near([...s.people]) || null; w.sound.fx?.('chime'); } } : null; w.on('home', () => { s.to = s.tell = null; });
  },
  tick(dt, w) {
    if (s.role !== w.choice.role.id) { if (s.role) dirty('mind'); s.role = w.choice.role.id; } // whoever was somebody else in between took his mind off it
    if (!roaming(w)) { if (label) sign(w, null); if (s.people.length) drop(w); s.def = null; if (w.offer?.roam) w.offer = null; if (w.def?.id === 'game') dirty('mind'); if (s.tell && w.live && w.mission?.step && document.getElementById('toast').hidden) { if (!w.mission.open || s.tell[0].startsWith('You washed')) w.ui.say(...s.tell); s.tell = null; } // on the harder levels he has to know by himself that he must wash
      return; }
    if (s.def !== w.def) { gather(w); const o = () => offer(w); o.roam = true; w.offer = o; if (w.def.from.opts?.on) { const n = s.people.length; w.ui.say(n ? s.people.some(p => p.fresh) ? 'You are free to walk around. The people with a mark over their heads are waiting for you, and a gold star is something you have never done.' : 'You are free to walk around. The people with a mark over their heads are waiting for you.' : 'You are free to walk around. The list shows what you can do here.'); } }
    sign(w, w.live ? offer(w)?.p : null); t += dt; for (const p of s.people) {
      const d = Math.hypot(p.q.x - w.me.x, p.q.z - w.me.z), g = p.g; g.userData.near(w.cam.position.distanceTo(g.position)); if (d < FAR) { const r = Math.atan2(-(w.me.z - p.q.z), w.me.x - p.q.x) - g.rotation.y; g.rotation.y += Math.atan2(Math.sin(r), Math.cos(r)) * Math.min(1, dt * 4); }
      if (w.live && d < FAR && d > 5 && (p.hail -= dt) < 0) { p.hail = 9 + p.o.look % 7; gesture(g, 'wave'); } move(g, 0, w.calm ? 0 : t); if (p.beast) { still(p.beast); trot(p.beast, 0, w.calm ? 0 : t); }
      if (d < 1.7 && d > .05) { const x = p.q.x + (w.me.x - p.q.x) / d * 1.7, z = p.q.z + (w.me.z - p.q.z) / d * 1.7; if (!w.phys.hit(x, z, w.me.y)) { w.me.x = x; w.me.z = z; } } // nobody stands inside him
      const k = Math.max(.5, w.cam.position.distanceTo(g.position) * .028) * 1.6 / g.scale.y; p.sign.scale.set(k, k, 1); p.sign.position.y = (3.75 * w.scale + (w.calm ? 0 : Math.sin(t * 2.4) * .1)) / g.scale.y + k * .5; p.sign.visible = w.live;
    }
  },
  save: () => ({ washed: s.washed, why: s.why, offers: s.offers, at: s.at, seed: s.seed, after: s.after, role: s.role }), load(d, w) { if (!d) return; Object.assign(s, structuredClone(d)); },
};
export default { id: 'roam', systems: [system] };
