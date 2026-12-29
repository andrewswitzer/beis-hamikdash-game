// node before.mjs: the jar of mahn and the staff of Aharon before the Aron, in the Mishkan and in Bayis Rishon, and what a man in the crowd says there when he is bumped into. Pictures go to /tmp/before-*.jpg
import { open } from './play.mjs'; const { b, p } = await open(1100, 700); let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'BAD ', n, x); }; p.on('pageerror', e => ok('no error', 0, e.message));
await p.evaluate(() => { __game.ctl.capture = () => {}; });
for (const [id, zone] of [['mishkan', 'mishkan-kodesh'], ['rishon', 'kodesh']]) {
  await p.evaluate(id => { __game.w.pick.home(); __game.w.explore.ask(id); }, id); await p.evaluate(() => [...document.querySelectorAll('#sheet button')].find(b => /Go straight to the Kodesh/.test(b.textContent))?.click());
  await p.evaluate(() => { for (let i = 0; i < 20; i++) __game.step(1 / 30); for (let i = 0; i < 40; i++) __game.camera(); __game.render(); }); await p.screenshot({ path: `/tmp/before-${id}.jpg`, type: 'jpeg', quality: 88 });
  const at = await p.evaluate(() => { const w = __game.w; return { zone: w.zone, me: [w.me.x, w.me.z], before: w.plan.before || w.plan.rishon?.dvir.before }; }); ok(`${id}: there, with both`, at.zone === zone && at.before?.length === 2, JSON.stringify(at));
  await p.evaluate(id => __game.w.pick.walk(id), id); const said = await p.evaluate(async () => { const { BUMP } = await import('/src/people/words.js'), c = __game.crowd; return BUMP.man.filter(l => c.fits(l, c.people.find(a => c.phys.zone(a.x, a.z)?.id === 'har'))).map(l => l.id); }); ok(`${id}: the mountain`, said.includes('bump-4') === (id !== 'mishkan') && said.length > 2, said.join(' '));
}
console.log(bad ? 'BAD' : 'all ok'); await b.close(); process.exit(bad ? 1 : 0);
