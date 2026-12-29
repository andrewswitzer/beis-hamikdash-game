// node folk.mjs: what people say in each building and place (FOLK in src/data/people.js), without a browser. In the Mishkan nobody talks as if he stood in Yerushalayim,
// everybody there comes from a shevet, each side of the camp is that of Bamidbar 2, and every line has its Hebrew. With `list` it prints all of it.
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} }; globalThis.addEventListener ??= () => {}; globalThis.location ??= { hash: '#still', search: '' }; globalThis.document ??= { body: { dir: 'ltr' }, addEventListener() {} };
const D = await import('../../src/data/people.js'), { TANGENTS } = await import('../../src/data/tangents.js'), { People } = await import('../../src/engine/people.js'), { hebrew } = await import('../../src/data/he.js');
let bad = 0; const is = (what, ok, more = '') => { if (!ok) bad++; console.log(ok ? 'ok ' : 'BAD', what, more); }, show = process.argv[2] === 'list';
const LATE = /Yerushalayim|Har Habayis|steps|Lod\b|Tzippori|Yavneh|Usha|Modi|Yericho|Ein Gedi|Ezras Nashim|mountain|inn\b/, CAMP = /olive|town|street|roof|bak|market|oil|\b(the|your) well\b|house|door/;
const ids = new Set([D.LINES, D.QUIET, D.KOHEN, D.LEVI, D.WAY, ...Object.values(D.THANKS), D.GEO, TANGENTS].flat().map(l => l.id));
for (const [k, f] of Object.entries(D.FOLK)) is(`${k}: every id is a line that exists`, (f.only || f.not).every(id => ids.has(id)), (f.only || f.not).filter(id => !ids.has(id)).join(' '));
is('the building picks its people', D.folkOf({ machane: {} }) === D.FOLK.machane && D.folkOf({ measures: { place: 'nov' } }) === D.FOLK.nov && D.folkOf({ rishon: {} }) === D.FOLK.rishon && D.folkOf({ measures: {} }) === D.FOLK.other);
for (const place of Object.keys(D.FOLK)) {
  const said = new Set(), homes = new Set(), opts = {}; let zone = 'har', pick = 0;
  const ui = { ask: (t, x, o, note, src) => { for (const q of [t, x, ...[note].flat(), ...o.map(b => b.text)]) if (q) said.add(q); }, say: t => said.add(t), choose: (t, x, l) => { said.add(t); now = l; for (const b of l) said.add(b.text); } }; let now = [];
  const on = { zone: () => zone, quietly: () => zone !== 'har', allowed: () => false, scene: (s, p, then) => then(), bonus() {}, answer: t => said.add(t), speak: (n, t) => said.add(t), voice: () => undefined };
  const all = g => { for (const q of Object.values(g)) if (q?.text) { said.add(q.text.replaceAll('{town}', homes.values().next().value)); if (q.link) said.add(q.link); for (const o of q.opts || []) said.add(o.text || o[0]); } };
  for (const kind of ['man', 'woman', 'boy', 'levi', 'kohen']) for (let id = 0; id < 24; id++) for (zone of place === 'other' ? ['har', 'out', 'nashim', 'yisrael'] : place === 'rishon' ? ['nashim', 'yisrael', 'har'] : ['har', 'yisrael']) {
    const P = new People(ui, on), p = { userData: { kind, id, folk: D.FOLK[place] } }; P.n = id; if (kind === 'man') homes.add(P.who(p).town); P.menu(p); (opts[kind] ||= new Set()); for (const b of now) opts[kind].add(b.text); for (const b of now) if (b.text !== 'Play Jewish geography') b.go(); else { b.go(); for (const g of P.fit(p, D.GEO)) all(g); for (const g of P.fit(p, TANGENTS)) all(g); }
    if (kind !== 'woman') for (const l of P.lines(p)) said.add(l.text); }
  const g = D.FOLK[place].mourner; is(`${place}: the mourner`, !!g === ['rishon', 'other'].includes(place) && (place !== 'rishon' || !/left/.test(JSON.stringify(g)))); if (g) { const P = new People(ui, on), p = { userData: { kind: 'man', id: 5, folk: D.FOLK[place], grief: g } }; P.comfort(p); for (const l of P.lines(p)) said.add(l.text); for (const t of [g.ask, g.nidui, g.after.text]) said.add(t); }
  void pick; const l = [...said], low = l.filter(t => /\{\w+\}|undefined/.test(t)), late = l.filter(t => LATE.test(t)), noHe = l.filter(t => { const h = hebrew(t); return /[a-z]{3}/.test(h); });
  is(`${place}: nothing is left open in a line`, !low.length, low.join(' | ')); is(`${place}: all of it has Hebrew`, !noHe.length, noHe.join(' | '));
  if (!['other', 'rishon'].includes(place)) { is(`${place}: no Yerushalayim, no later town`, !late.length, late.join(' | ')); is(`${place}: everybody has a shevet`, homes.size === 12, [...homes].join(', ')); }
  else is(`${place}: homes`, place === 'other' || !['Lod', 'Yavneh', 'Tzippori', 'Usha', "Modi'in"].some(t => homes.has(t) || l.some(q => q.includes(t))), [...homes].join(', '));
  if (['midbar', 'machane', 'gilgal'].includes(place)) { const no = l.filter(t => CAMP.test(t)); is(`${place}: no olives, roofs or streets`, !no.length, no.join(' | ')); is(`${place}: the few kohanim only answer`, opts.kohen.size === (place === 'gilgal' ? 2 : 1), [...opts.kohen].join(' | ')); }
  if (show) console.log(`\n${place}\n` + l.map(t => '   ' + t).join('\n') + '\n');
}
const side = D.FOLK.midbar.from.map(q => `${q.town.slice(7)} ${q.side}`).join(', '); is('the camps', side === 'Yehudah east, Yissachar east, Zevulun east, Reuven south, Shimon south, Gad south, Efraim west, Menashe west, Binyamin west, Dan north, Asher north, Naftali north', side);
console.log(bad ? `${bad} problems` : 'all fine'); process.exit(bad ? 1 : 0);
