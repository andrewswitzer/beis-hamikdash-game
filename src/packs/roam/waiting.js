// Who waits for the player while he walks around freely, and what each of them has for him. No drawing here, so that a test can ask it.
const KORBAN = "A Yisrael's korban", AVODAH = 'An avodah of the day', FROM = 0, UNTIL = 8; // a Yisrael comes with his korban after the morning tamid, and while there is still time for one
const draw = seed => { let s = Math.abs(seed | 0) % 2147483646 + 1; const r = () => (s = s * 16807 % 2147483647) / 2147483647; r(); return r; };
const mixed = (l, r) => { const o = [...l]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
export const keyOf = m => m.key || m.id;
// `list` is every mission for the building, role and day, `done(key)` says how often he finished one, and `after` is the one that he has just finished.
// Gives [{ sort, id?, seed, animal?, look }]. What he has never done comes first, and what he has just finished isn't offered again.
export function waiting(list, { seed, role, hour, done, after }) {
  const r = draw(seed), out = [], can = list.filter(m => m.menu !== false && m.id !== after), fresh = l => mixed(l, r).sort((a, b) => Math.min(1, done(keyOf(a))) - Math.min(1, done(keyOf(b)))), look = () => 30 + Math.floor(r() * 400);
  const next = can.filter(m => [m.after || []].flat().includes(after)), korbanos = hour >= FROM && hour < UNTIL ? fresh(can.filter(m => m.group === KORBAN && !next.includes(m))) : [], avodah = can.filter(m => m.group === AVODAH), rest = fresh(can.filter(m => ![KORBAN, AVODAH].includes(m.group) && !next.includes(m)));
  for (const m of next.slice(0, 1)) out.push({ sort: 'other', id: m.id, look: look() });
  for (const m of korbanos.slice(0, 3)) out.push({ sort: 'korban', id: m.id, seed: Math.floor(r() * 1e6), look: look() });
  if (avodah.length) out.push({ sort: 'avodos', look: look() });
  for (const m of rest.slice(0, role === 'kohen' && korbanos.length ? 1 : 3)) out.push({ sort: 'other', id: m.id, look: look() });
  return out;
}
// Something he has never done here, for the nudge: from those who wait if one of them has it, else from the whole list.
export const never = (list, offers, done, seed) => { const l = list.filter(m => m.menu !== false && !done(keyOf(m))), here = l.filter(m => offers.some(o => o.id === m.id)), from = here.length ? here : l; return from.length ? from[Math.abs(seed | 0) % from.length] : null; };
// Outside the Azarah, for the washing of a kohen. Open land has no zone.
const OUT = new Set(['out', 'har', 'cheil', 'nashim', 'city', 'road']);
export const outside = zone => !zone || OUT.has(zone);
// Beyond Har Habayis, such as in the city: whoever goes that far went out to stay, and needs tevilah too (Bias Hamikdash 5:5).
export const away = zone => !zone || ['out', 'city', 'road'].includes(zone);
