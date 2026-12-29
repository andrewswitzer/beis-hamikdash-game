// The Yisrael's side of the korbanos that a Kohen brings for him. The first one is the shelamim, in all three Batei Mikdash. The Mishkan has it too, in its own pack.
import * as THREE from '../../../vendor/three.module.min.js';
import { CARRY, GRIPS } from '../../people/hold.js';
import { eimurim, gift } from '../../people/korban.js';
import { WHERE } from '../../data/strays.js';
import { olahNedavah } from '../../data/missions/yisrael-olah.js';
import { missions as rishon } from '../rishon/missions.js';
import { missions as shlishi } from '../shlishi/missions.js';
import { ease, on, give } from '../days/kit.js';
import { shelamim, helpers, holds, place, intro, introSrc } from './steps.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), { sin, PI } = Math;
WHERE['yisrael-shelamim'] = WHERE['yisrael-olah']; // the same way up, with the same stray thoughts

const base = { id: 'yisrael-shelamim', type: 'shelamim', sheep: 'follow', title: 'Bring your shelamim', finished: 'Your shelamim has been offered', introSrc, helpers, holds: holds() };
const READY = `${intro} You have immersed, and the morning tamid has been offered. Follow the arrows and do each thing you are told.`, CARRIED = { lamb: { source: null, also: null, src: [['Zevachim 5:7', 'https://www.sefaria.org/Mishnah_Zevachim.5.7']], done: 'He takes it into the Azarah for you. You will meet it inside.' } };
const of = (list, id) => list.find(m => m.id === id).make();
const sheini = () => ({ ...base, intro: READY, steps: shelamim(olahNedavah.steps, { by: CARRIED }), place });
const first = () => ({ ...base, intro: `${READY} This is the Bayis that Shlomo built.`, steps: shelamim(of(rishon, 'rishon-olah').steps, { yard: 'your place', by: CARRIED }), place });
function third() {
  const olah = of(shlishi, 'shlishi-yisrael-olah'), steps = shelamim(olah.steps, { yard: 'Yisrael’s part of the court', out: false });
  return { ...base, id: 'shlishi-yisrael-shelamim', intro: `${intro} Follow the arrows, and do each thing you are told.`, steps, place(p, w) { olah.place(p, w); for (const id of ['court', 'out']) { const s = steps.find(q => q.id === id), o = olah.steps.find(q => q.id === id); s.grant = o.grant; s.revoke = o.revoke; } place(p); } }; // which gate is open decides where he goes in
}

// ---- the tenufah of two people: it comes onto his hands, and the hands of the kohen stay underneath
const gifts = () => { const g = new THREE.Group(), e = eimurim(), f = gift(); g.add(e, f); for (const h of e.userData.pieces) if (/kidneys|lobe/.test(h.userData.kind)) h.position.y += .07; return g; }; // on his hands, without a vessel: the fats, then the chest and the thigh, then the kidneys and the lobe (Rambam, Maaseh Hakorbanos 9:8)
CARRY['owner-gifts'] = CARRY.portion; GRIPS['owner-gifts'] = GRIPS.portion;
const his = a => a.c?.partner ? a.c.partner.localToWorld(V(.9, 2.05, 0)) : a.B(1.4, 2.05, 0);
const spot = (a, k) => { const u = Math.max(0, (k - .26) / .72), p = u * PI * 4; return his(a).lerp(a.B(.86 + (u < .5 ? .24 * sin(p) : 0), 2.05 + (u >= .5 ? .4 * sin(p) : 0), 0), ease((k - .04) / .16)); };
const under = (a, k) => { const p = spot(a, k), u = (k - .26) / .72; if (u >= .5) p.y += .2 * sin(u * PI * 4); return p; }; // arms bend less than the point they reach for, so on the way up and down they aim further
const take = give('meat', true);
export const scenes = {
  'owner-tenufah': { len: 9, talk: 1, pose: () => null, shots: [[0, [.9, 3.5, 4.5], [.9, 2.2, 0], { to: [.9, 3.2, 3.7], free: 1 }], [.6, [.4, 2.1, 3.9], [.9, 2.5, 0], { to: [.9, 1.9, 3.7], free: 1 }]], beats: [[.03, 'Onto your hands'], [.17, 'His hands under yours'], [.28, 'Out'], [.4, 'And back'], [.64, 'Up'], [.76, 'And down']],
    hands: (a, c, k) => { const p = under(a, k); return { L: p.clone().add(V(0, -.05, 0)).addScaledVector(a.right, -.17), R: p.add(V(0, -.05, 0)).addScaledVector(a.right, .17), k: on(k, .05, .99, .05) }; },
    partner: (g, k, t, a) => { const p = under(a, k).add(V(0, -.18, 0)); a.reach(g, 'R', p.clone().addScaledVector(a.right, -.16), 1 - ease((k - .97) / .03) * .5); a.reach(g, 'L', p.addScaledVector(a.right, .16), 1 - ease((k - .97) / .03) * .5); } },
  'owner-take': take.scene };
export const shows = { 'owner-tenufah': { run(a, c) { a.hold('owner-gifts', spot(a, c.k), { size: 1.15, grip: false }); } }, 'owner-take': take.show };
const cues = { 'owner-tenufah': [[.3, 'swish'], [.44, 'swish'], [.66, 'swish'], [.8, 'swish']] };

// ---- where the kohanim are follows from the step, so going back in time and skipping both work
let seen = null;
const system = { id: 'owner-kohanim', tick(dt, w) {
  const m = w.mission, d = w.def, dam = w.helper('dam'), k = w.helper('kohen'); if (!m || !d?.holds || !dam || !k || !w.plan.spots['owner-kohenAt']) { seen = null; return; }
  if (seen?.m === m && seen.i === m.i) return; const was = seen; seen = { m, i: m.i }; const at = id => d.steps.findIndex(s => s.id.replace(/^mishkan-/, '') === id), P = w.plan.spots, still = () => seen?.m === m && seen.i === i, i = m.i, t = P['owner-kohenAt'], g = P['owner-giveAt'];
  dam.hide(); dam.pose(null);
  if (i === at('wait')) { const a = P.kohenSide, ne = P.neCorner, sw = P.swCorner, north = [sw.x, Math.min(ne.z, a.z)], fling = () => { dam.pose('reach'); w.sound.fx('swish'); return w.wait(.6).then(() => dam.pose(null)); }; dam.put(a.x, a.z, 0, a.y); dam.show(); dam.go([[ne.x, ne.z]], 6).then(() => still() && fling().then(() => still() && dam.go([north, [sw.x, sw.z]], 9).then(() => still() && fling()))); }
  if (i <= at('wait')) return k.hide();
  if (i === at('tenufah')) { k.put(t.x, t.z, 0, t.y); k.show(); }
  else if (i === at('stand')) { const r = P.rampFoot; if (was?.i !== i - 1) k.put(t.x, t.z, 0, t.y); k.show(); k.go([[t.x, r.z], [r.x, r.z]], 7).then(() => still() && k.hide()); }
  else if (i === at('part')) { k.put(t.x, t.z, 0, t.y); k.show(); k.go([[g.x, g.z]], 5).then(() => k.face(0)); }
  else if (was && !(k.g.visible && was.i === i - 1)) { k.put(g.x, g.z, 0, g.y); k.show(); }
} };

// Where the way up doesn't begin with the bench outside, he has already left his staff, his shoes and his money there: nobody goes up with them (Rambam, Beis HaBechirah 7:2, Berachos 54a).
const bare = { id: 'owner-bare', tick(dt, w) { const d = w.def, k = w.body.userData.kit; if (!k || !w.mission || !/yisrael-(olah|shelamim)$/.test(d?.id || '') || d.steps.some(s => s.id === 'staff')) return; k.staff.visible = k.pouch.visible = false; for (const s of k.shoes) s.visible = false; } };

export default { id: 'owner', props: { 'owner-gifts': gifts }, scenes, shows, cues, systems: [system, bare], missions: [
  { id: 'yisrael-shelamim', key: 'yisrael-shelamim', building: 'sheini', role: 'yisrael', day: 'chol', name: 'Bring your shelamim', what: 'Lean on it, do the tenufah together with a kohen, and take home your meat', make: sheini },
  { id: 'rishon-yisrael-shelamim', key: 'yisrael-shelamim', building: 'rishon', role: 'yisrael', day: 'chol', name: 'Bring your shelamim', what: 'Part for the Mizbeach, part for the kohanim, and the rest for you and your family', make: first },
  { id: 'shlishi-yisrael-shelamim', building: 'shlishi', role: 'yisrael', day: 'chol', name: 'Bring your shelamim', what: 'Your hands, with the hands of a kohen under them', make: third }] };
