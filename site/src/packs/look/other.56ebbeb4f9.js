// The same place in another building, for whoever only looks around: from the Kodesh Hakodashim of the Mishkan straight to that of Bayis Rishon.
// Where the other building has no such place in the game, he comes to the closest one, and a line says so.
import { places } from '../map/places.js';

// What takes the place of what, the closest first. The first of a row is the place itself, or its other name.
const LIKE = { 'kodesh': ['kodesh', 'mishkan-kodesh'], 'mishkan-kodesh': ['mishkan-kodesh', 'kodesh'], heichal: ['heichal'], ulam: ['ulam', 'between'], between: ['between'], south: ['south', 'between', 'yisrael'], kohanim: ['kohanim', 'yisrael'], yisrael: ['yisrael', 'kohanim'], nashim: ['nashim', 'har'], cheil: ['cheil', 'har'], har: ['har'], out: ['out', 'har'] };
const SAME = [['kodesh', 'mishkan-kodesh']], OUTSIDE = ['cheil', 'har', 'out'], THINGS = [['Kiyor', 9, ['between', 'south', 'kohanim', 'yisrael']], ['Mizbeach', 46, ['kohanim', 'yisrael']]];
const away = (z, q) => Math.hypot(Math.max(z.x0 - q.x, 0, q.x - z.x1), Math.max(z.z0 - q.z, 0, q.z - z.z1));

// Where he is now, in words that the other building understands. A small room counts as itself, and else as the large place that it is beside, rather one inside the walls.
// `last` is the place that he was brought to: whoever still stands there is looking at that, and not at the Mizbeach beside it.
export function here(w, last) {
  const { me, plan } = w, z = w.phys.zone(me.x, me.z, me.y), all = places(w), far = q => away(q, me) + (OUTSIDE.includes(q.id) ? 20 : 0), main = plan.zones.filter(q => LIKE[q.id]).sort((a, b) => far(a) - far(b) || (a.x1 - a.x0) * (a.z1 - a.z0) - (b.x1 - b.x0) * (b.z1 - b.z0))[0];
  const still = last && Math.hypot(last.x - me.x, last.z - me.z) < 3, thing = still ? THINGS.find(([name]) => name === last.name)?.[0] : THINGS.find(([name, far, zones]) => zones.includes(z?.id) && all.some(p => p.name === name && Math.hypot(p.x - me.x, p.z - me.z) < far))?.[0];
  return { thing, id: z?.id, name: (z?.name || '').split(',')[0], like: LIKE[z?.id] || LIKE[main?.id] || [] };
}
// The place there: { p, same }. `stand` says whether there is floor to stand on.
export function there(w, from, stand) {
  const all = places(w), zone = id => all.filter(p => p.kind === 'zone' && p.zone.id === id).sort((a, b) => (b.name.split(',')[0] === from.name) - (a.name.split(',')[0] === from.name)).find(p => stand(w, p)), thing = from.thing && all.find(p => p.name === from.thing && stand(w, p));
  if (thing) return { p: thing, same: true }; const own = !!from.id && from.id !== 'city' && zone(from.id); if (own) return { p: own, same: true };
  for (const id of from.like) { const p = zone(id); if (p) return { p, same: SAME.some(s => s.includes(id) && s.includes(from.id)) }; } return null;
}
