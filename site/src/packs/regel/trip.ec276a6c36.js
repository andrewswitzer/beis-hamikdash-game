// The state of one journey: how far it is until the regel, what the family has with it, and how they feel. It goes from day to day in the options of the missions, and it is saved with them.
export const HOMES = { galil: { name: 'A village in the Galil', what: 'Five days of walking, with hills, fields and vineyards on the way', days: ['home', 'galil', 'valley', 'well', 'vines', 'hills'], left: 8 }, peras: { name: 'A village by Nehar Peras', what: 'Fifteen days of walking. A river, a desert, and then all the rest', days: ['home', 'river', 'desert', 'well', 'vines', 'hills'], left: 17 } };
export const REGALIM = { pesach: { name: 'Pesach', what: 'In spring, when everything is green' }, shavuos: { name: 'Shavuos', what: 'When the wheat is golden' }, sukkos: { name: 'Sukkos', what: 'After a long dry summer' } };
// What can go on the donkey. Together it carries twelve.
export const ROOM = 12, ITEMS = {
  water: { name: 'Water skins', w: 3, what: 'For everyone, two-legged and four-legged' }, bread: { name: 'Bread, figs and olives', w: 2, what: 'The children are already hungry' }, feed: { name: 'Barley for the animals', w: 2, what: 'They eat before you do' }, blankets: { name: 'Blankets', w: 2, what: 'The nights in the hills are cold' },
  coins: { name: 'A purse of coins', w: 1, what: 'For whatever you will have to buy in Yerushalayim' }, wool: { name: 'Bales of wool', w: 4, what: 'To sell in Yerushalayim, instead of taking coins' }, oil: { name: 'A jar of pure oil', w: 2, what: 'For the menachos, pressed in taharah' }, flute: { name: 'A flute', w: 1, what: 'Your brother plays it. Almost well' }, pot: { name: 'The big iron pot', w: 5, what: 'It belongs to your mother-in-law. She says that you will need it' } };
export const weight = l => l.reduce((a, k) => a + ITEMS[k].w, 0);
export const fresh = (from = 'galil', regel = 'sukkos', seed = 1) => ({ from, regel, seed: Math.abs(seed | 0) % 9973, at: 0, left: HOMES[from].left, water: 10, food: 10, heart: 8, items: [], flock: [], joined: 0, points: 0, turns: 0, lost: 0 });
export const dayOf = t => HOMES[t.from].days[t.at];
const cap = v => Math.max(0, Math.min(10, v));
export const change = (t, d) => { for (const k of ['water', 'food', 'heart']) if (d[k]) t[k] = cap(t[k] + d[k]); if (d.left) t.left += d.left; return t; };
// What a night costs. `inside` is a night at an inn or among friends, and otherwise they sleep beside the road.
export function sleep(t, inside) { t.left--; change(t, { food: -2, heart: (inside ? 1 : -1) + (t.items.includes('blankets') ? 1 : inside ? 0 : -1) + (t.items.includes('flute') ? 1 : 0) - (t.food < 2 ? 2 : 0), water: inside ? 10 : 0 }); return t; }
export const daysLeft = t => t.left > 1 ? `${t.left} days to ${REGALIM[t.regel].name}` : t.left === 1 ? `Tomorrow is ${REGALIM[t.regel].name}` : `Tonight ${REGALIM[t.regel].name} begins`;
