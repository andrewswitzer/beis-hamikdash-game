// node tone-dance.mjs: without pranks nobody can walk into the circle at the Simchas Beis Hashoevah, and with them he can
import { open } from './play.mjs'; const { b, p } = await open(900, 600); let bad = 0; const ok = (n, v, x) => { if (!v) bad++; console.log(v ? 'ok  ' : 'BAD ', n, x ?? ''); }; p.on('pageerror', e => ok('error', 0, e.message));
for (const n of [1, 3, 4]) {
  await p.evaluate(async n => { const G = __game, C = await import('/src/data/catalog.js'); G.day.on.home(); G.day.ui.on.tone(n); if (G.choice.building.id !== 'sheini') G.day.ui.on.pick('building', C.BUILDINGS.find(q => q.id === 'sheini')); G.day.on.play(G.make('sukkos-simcha', 5), true); }, n); await p.click('#sheet .go');
  const r = await p.evaluate(async () => { const G = __game, { DANCE } = await import('/src/packs/sukkos/place.js'), { D } = await import('/src/packs/sukkos/dance.js'), m = G.me, put = d => { m.x = DANCE.x + d; m.z = DANCE.z; m.y = G.floor(m.x, m.z); }; put(12); for (let i = 0; i < 60; i++) G.step(1 / 60); put(1); let near = 99; for (let i = 0; i < 30; i++) { G.step(1 / 60); near = Math.min(near, i ? Math.hypot(m.x - DANCE.x, m.z - DANCE.z) : 99); } return { on: !!D.on, near: +near.toFixed(1), messed: G.history.list.some(e => /dancing|dance/i.test(e.text)), last: G.history.list.map(e => e.text).join() }; });
  ok(`level ${n}`, r.on && (n < 4 ? r.near > 9 && !r.messed : r.near < 9 && r.messed), JSON.stringify(r));
}
await b.close(); process.exit(bad ? 1 : 0);
