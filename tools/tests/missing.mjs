// missing.mjs: files that the server doesn't have yet. The page loads again by itself, twice at most, and then asks.
import { chromium } from 'playwright-core'; import { open } from './play.mjs'; const { b, p } = await open(900, 700), url = p.url(); let bad = 0; const say = (ok, t, v = '') => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'BAD ', t, v); };
for (const [name, file, times] of [['a script is missing once', '**/src/engine/auto.js', 1], ['a style is missing once', '**/style.css', 1], ['a script stays missing', '**/src/engine/auto.js', 99]]) {
  const c = await b.newContext(), q = await c.newPage(); let n = 0, loads = 0; q.on('load', () => loads++); await q.route(file, r => n++ < times ? r.fulfill({ status: 404, body: '' }) : r.continue()); await q.goto(url);
  if (times < 9) { await q.waitForFunction(() => document.getElementById('load').hidden, null, { timeout: 60000 }).catch(() => {}); say(await q.evaluate(() => !!window.__game && document.getElementById("load").hidden) && loads === 2, name, `loads ${loads}, asked ${n}`); }
  else { await q.waitForFunction(() => !document.getElementById('loadb').hidden, null, { timeout: 60000 }).catch(() => {}); const at = loads; await q.waitForTimeout(5000); say(await q.evaluate(() => !document.getElementById('loadb').hidden) && loads === at && at === 3, name, `loads ${loads}: ${await q.evaluate(() => document.getElementById('load').innerText.replace(/\n+/g, ' / '))}`); }
  await c.close(); }
console.log(bad ? `${bad} bad` : 'all ok'); await b.close(); process.exit(bad ? 1 : 0);
