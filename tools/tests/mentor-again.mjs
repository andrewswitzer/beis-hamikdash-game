// node mentor-again.mjs [phone]: what the mentor says while one player begins 24 activities, one after another. He introduces himself once, greets now and then, and never repeats himself soon.
// SAVE=old begins with a player who has played before: he is not introduced again.
import { open } from './play.mjs'; const ph = process.argv[2] === 'phone', { b, p } = await open(ph ? 390 : 1280, ph ? 780 : 760, ph); let bad = 0; const ok = (n, v, x) => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, x ?? ''); };
p.on('pageerror', e => ok('error', 0, e.message));
if (process.env.SAVE === 'old') await p.evaluate(async () => { const { store } = await import('/src/profiles/store.js'); store.set('log', { 'avodah-deshen': { name: 'x', n: 1, ok: 1, sum: 1, best: 1, of: 1 } }); });
const L = await p.evaluate(async () => { const m = await import('/src/packs/mentor/lines.js'); return { HELLO: m.HELLO, calm: m.AGAIN.calm, light: m.AGAIN.light }; }), heard = [], jobs = ['deshen', 'ash', 'dam', 'menorah', 'ketores', 'soles'];
for (let i = 0; i < 24; i++) {
  if (i === 9) { await p.reload(); await p.waitForFunction(() => window.__game && document.getElementById('load').hidden, null, { timeout: 60000 }); } // it is remembered after the page was closed
  const id = i % 5 === 4 ? 'korban-chatas' : `avodah-${jobs[i % jobs.length]}`; await p.evaluate(id => { const G = __game; G.day.on.play(G.make(id, 5), true); }, id);
  const go = await p.$('button:text-is("Begin")'); if (go && await go.isVisible()) await go.click();
  const said = await p.evaluate(() => { const G = __game, c = document.getElementById('mentor'); for (let i = 0; i < 180; i++) { G.step(1 / 60); if (!c.hidden) return c.querySelector('span span').textContent; } return ''; }); heard.push(said); console.log('    ', i, id, '|', said || '(quiet)');
}
const hi = heard.map((t, i) => [t, i]).filter(([t]) => t), intro = hi.filter(([t]) => L.HELLO.includes(t)); ok('introduces himself', intro.length === (process.env.SAVE === 'old' ? 0 : 1) && intro.every(([, i]) => i === 0), intro.length);
ok('greets now and then', hi.length >= 5 && hi.length <= 7, hi.length); ok('with different words', new Set(hi.map(([t]) => t)).size === hi.length); ok('and calmly beside a chatas', hi.every(([t, i]) => i % 5 !== 4 || L.calm.includes(t)));
console.log(bad ? 'BAD' : 'all ok'); await b.close(); process.exit(bad ? 1 : 0);
