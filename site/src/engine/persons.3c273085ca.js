// The same hour as somebody else, in the middle of an activity. What belongs together, and when, is in src/data/moments.js.
import { MOMENTS } from '../data/moments.js';
const plain = id => id.replace(/^mishkan-/, ''), span = v => Array.isArray(v) ? v : [v, v];
// When step `i` happens: [begins, ends], or null when nobody can change over there.
function when(steps, table, i) { for (let k = i; k >= 0; k--) { const v = table[plain(steps[k].id)]; if (v !== undefined) return v === null ? null : span(v); } return null; }
export const group = id => MOMENTS.find(g => id in g.missions) || null;
// Where somebody else is at this moment. `now` is {id, def, i}, `list` holds that role's missions here and today, `make(id)` gives the data of one, and `kept` is the place where he was left, {id, i}.
// It gives {id, i, kept: true} for the place where he was left, {id, i} for a step farther on or a new beginning, and null when there is no such person now.
export function there(now, list, make, kept) {
  const g = group(now.id); if (!g || g.flour && now.def.minchah !== 'soles' || g.lamb && (now.def.big || (now.def.beast || 'lamb') !== (g.beast || 'lamb'))) return null; const t = when(now.def.steps, g.missions[now.id], now.i); if (!t) return null;
  // In the order of the day, whatever order the menu has. Somebody who was left goes on from there and never back.
  const ids = Object.keys(g.missions).filter(id => list.includes(id)), from = kept ? ids.indexOf(kept.id) : -1;
  for (let n = Math.max(0, from); n < ids.length; n++) {
    const id = ids[n], steps = make(id)?.steps; if (!steps) continue; const mine = n === from;
    for (let i = mine ? kept.i : 0; i < steps.length; i++) { const q = when(steps, g.missions[id], i); if (q && q[1] >= t[0]) return { id, i, ...(mine && i === kept.i && { kept: true }) }; }
  }
  return null;
}
