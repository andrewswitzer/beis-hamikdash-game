// node first-button.mjs: a new player finds Adventure first, whoever picks another role finds the activities first, and after a task Continue comes first with Adventure beside it
import { open } from './play.mjs';
let bad = 0; const ok = (n, v, x) => { if (!v) bad++; console.log(v ? 'ok ' : 'BAD', n, v ? '' : x); };
for (const phone of [false, true]) {
  const { b, p } = await open(phone ? 390 : 1280, 780, phone); p.on('pageerror', e => ok('error', 0, e.message));
  const names = () => p.evaluate(() => [...document.querySelectorAll('#sheet .acts > button')].map(q => (q.className.includes('go') ? '*' : '') + (q.querySelector('b')?.textContent || q.textContent))), press = t => p.evaluate(t => [...document.querySelectorAll('#sheet .acts button')].find(q => (q.querySelector('b') || q).textContent === t).click(), t), wait = () => p.waitForTimeout(500), title = () => p.evaluate(() => document.querySelector('#sheet h2')?.textContent);
  let l = await names(); ok('a new player', l[0] === '*Adventure' && l[1] === 'Pick an activity', l);
  await press('Pick an activity'); await wait(); ok('the list', /What do you want to do/.test(await title()), await title()); await p.keyboard.press('Escape'); await wait();
  await press('Adventure'); await wait(); console.log('    Adventure opens:', await title()); ok('the adventure', await title() && !/What do you want/.test(await title()), await title()); await p.evaluate(() => __game.w.pick.home()); await wait();
  await p.evaluate(() => __game.w.pick.home()); l = await names(); console.log('    after that:', l.slice(0, 4).join(', '));
  if (!phone) { await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForFunction(() => window.__game && document.getElementById('load').hidden); await p.evaluate(() => [...document.querySelectorAll('#sheet fieldset button')].find(q => q.textContent === 'Levi').click()); await wait(); l = await names(); ok('a levi', l[0] === '*Pick an activity' && l[1] === 'Adventure', l); }
  await p.evaluate(() => { const G = __game; G.day.on.play(G.make('korban-olah', 5, { animal: 'any' }), true); }); await wait(); await press('Begin'); await p.evaluate(() => { for (let i = 0; i < 30; i++) __game.step(1 / 30); __game.w.pick.home(); }); await wait(); l = await names(); ok('after a task', l[0] === '*Continue' && l.includes('Adventure') && l.includes('Something new'), l);
  await b.close();
}
console.log(bad ? `${bad} BAD` : 'all ok'); process.exit();
