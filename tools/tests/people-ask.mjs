// node people-ask.mjs [phone]: the people with a question. Every wrong answer is tried first, and each time the person goes off, comes back and asks again. PICS=1 makes /tmp/people-*.jpg. PORT=82xx as in play.mjs.
import { open } from './play.mjs';
const phone = process.argv[2] === 'phone', E = process.env, { b, p } = await open(phone ? 390 : 900, phone ? 780 : 560, phone); let bad = 0; const no = (...a) => { bad++; console.log('BAD', ...a); };
p.on('pageerror', e => no('error', e.message)); p.on('console', m => { if (m.type() === 'error' && !/ERR_|404/.test(m.text())) no('console', m.text()); });
const snap = async n => { if (!E.PICS) return; await p.evaluate(() => { __game.step(.001); for (let i = 0; i < 40; i++) __game.camera(); __game.render(); }); await p.screenshot({ path: `/tmp/people-${phone ? 'p-' : ''}${n}.jpg`, type: 'jpeg', quality: 80 }); };
const run = (s, until) => p.evaluate(async ([s, until]) => { const G = __game, m = G.mission(); let t = 0; while (t < s) { G.step(1 / 30); t += 1 / 30; await null; await null; await null; if (until === 'back' && !m.away) break; if (until === 'ask' && !document.getElementById('sheet').hidden) break; } return t; }, [s, until]);
// Walks to the person by the arrows, and speaks to him.
const go = () => p.evaluate(async () => { const G = __game, m = G.mission(), k = G.ctl.keys, i = m.i, sheet = document.getElementById('sheet'); let n = 0; while (n++ < 5400 && m.i === i && sheet.hidden) { if (m.ready(G.me)) { k.delete('KeyW'); k.delete('Shift'); n % 60 < 50 ? k.add('KeyE') : k.delete('KeyE'); } else { const q = m.route(G.me)[0]; k.clear(); if (q) { const dx = q.x - G.me.x, dz = q.z - G.me.z; G.ctl.yaw = Math.atan2(-dx, -dz); k.add('KeyW'); if (Math.hypot(dx, dz) > 8) k.add('Shift'); } } G.step(1 / 60); await null; await null; await null; } k.clear(); return m.i !== i ? 'next' : sheet.hidden ? 'stuck' : 'ask'; });
const where = id => p.evaluate(id => { const q = __game.w.helper(id)?.g.position; return q && [q.x, q.y, q.z].map(v => +v.toFixed(1)); }, id);
const want = E.ONLY ? [E.ONLY] : ['people-gate', 'people-nashim', 'people-azarah', 'people-gate-yisrael', 'people-nashim-yisrael'];
for (const id of want) {
  const role = id.endsWith('yisrael') ? 'yisrael' : 'kohen';
  await p.evaluate(([id, role]) => { const G = __game; G.day.on.play(G.make(id, 5), false, null, { day: 'chol', role }); }, [id, role]); await snap(`${id}-intro`); await p.click('button:text-is("Begin")'); await run(1); await snap(`${id}-start`);
  const kind = await p.evaluate(() => __game.w.body.userData.kit ? 'man' : 'kohen'); if (kind !== (id.startsWith('people-gate') || role === 'yisrael' ? 'man' : 'kohen')) no(id, 'he wears', kind);
  for (const [h, y] of await p.evaluate(() => __game.w.helpers.map(h => [h.id, h.g.position.y - (__game.w.phys.floor(h.g.position.x, h.g.position.z, __game.me.y + 1) ?? 0)]))) if (Math.abs(y) > .1) no(id, h, 'does not stand on the floor', y);
  for (let g = 0; g < 20; g++) {
    const s = await p.evaluate(() => { const s = __game.mission().step; return s && { id: s.id, n: s.choices?.length, back: s.choices?.findIndex(c => c.back) }; }); if (!s) break; const how = await go(); if (how === 'next') continue; if (how === 'stuck') { no(id, s.id, 'stuck', await p.evaluate(() => JSON.stringify([__game.me.x, __game.me.z, __game.mission().away]))); break; }
    const at = await where(s.id); await snap(`${id}-${s.id}-${s.n}`); const keys = await p.locator('#sheet [data-key]').count(); if (keys !== s.n) no(id, s.id, 'answers', keys, s.n); const pick = s.back >= 0 ? s.back : 0; await p.click(`#sheet [data-key="${pick + 1}"]`);
    if (s.back >= 0) { await run(4, 'back'); await snap(`${id}-${s.id}-${s.n}-try`); const t = await run(22, 'back'), now = await where(s.id), d = Math.hypot(now[0] - at[0], now[2] - at[2]); console.log(' ', id, s.id, 'came back after', (t + 4).toFixed(1), d.toFixed(1)); if (t > 13) no('he took too long'); if (d > 1) no('he is somewhere else', at, now); }
    else { await run(2); await snap(`${id}-${s.id}-after`); await run(5); await snap(`${id}-${s.id}-later`); }
  }
  await p.waitForTimeout(150); await run(2); const end = await p.evaluate(() => ({ i: __game.mission().i, n: __game.def?.steps?.length ?? __game.w.def.steps.length, score: __game.mission().score })); console.log(id, JSON.stringify(end), (await p.innerText('#sheet').catch(() => '')).replace(/\n+/g, ' / ').slice(0, 200)); if (end.i !== end.n) no(id, 'not finished');
}
console.log(bad ? `${bad} BAD` : 'ALL GOOD'); await b.close(); process.exit(bad ? 1 : 0);
