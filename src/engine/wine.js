// Where the wine of the nesachim is poured, by the setting `wine` (src/data/shitos.js).
// 'yesod': from his raised hand down onto the yesod (Rambam, Ma'aseh Hakorbanos 2:1). That is the plan as it is, with the two holes in the yesod.
// 'bowls': into the silver bowl on top of the Mizbeach, out through its spout onto the top, and from there through a hole down to the shitin (Raavad there; Rashi, Shemos 29:40 and Sukkah 48b).
// GUESS: the exact place of the bowl and of the hole at that corner. The holes in the yesod stay, since the blood goes down there (Middos 3:2).
const SRC = [['Rashi, Shemos 29:40', 'https://www.sefaria.org/Rashi_on_Exodus.29.40'], ["Raavad, Ma'aseh Hakorbanos 2:1", 'https://www.sefaria.org/Hasagot_HaRaavad_on_Mishneh_Torah%2C_Sacrificial_Procedure.2.1']];
export const GAP = 1.5; // from the bowl of the wine to the bowl of the water, west of it
// `x` and `z` are the west and the south edge of the top.
export function topBowl(p, x, z, y) {
  const c = p.drain.cup = { x: x + 3.1, y, z: z - .7 }; p.drain.roof = { holes: [[c.x - GAP / 2, c.z - .62]], y, floor: p.drain.floor };
  p.guard({ x0: c.x - .5, x1: c.x + .5, z0: c.z - .5, z1: c.z + .5, y0: y, y1: y + .6 });
}
// How a bowl at x, z is turned, so that its spout is over the hole.
export const spoutTurn = (d, x, z) => Math.atan2(d.roof.holes[0][0] - x, d.roof.holes[0][1] - z);
// The sources under the step follow the setting too.
export function wineSources(def, plan) { for (const s of def?.steps || []) if (s.show === 'wine') { const old = s.was ||= s.src || []; s.src = !plan.drain?.cup ? old : [...SRC, ...old.filter(q => !q[1].endsWith('Sacrificial_Procedure.2.1') && !SRC.some(o => o[1] === q[1]))]; } }
