// nov.mjs [phone]: plays "The bread in Nov" to the end, with the terumah first.
import { open } from './play.mjs';
const phone = process.argv.includes('phone'), { b, p } = await open(...(phone ? [390, 800, true] : [1280, 720])); const err = []; p.on('pageerror', e => err.push(e.message));
const base = p.url().split('#')[0]; await p.goto(new URL('privacy.html', base).href); await p.goto(base + '#play=mishkan/mishkan-nov'); await p.waitForFunction(() => globalThis.__game?.w && document.getElementById('load').hidden, null, { timeout: 60000 }); await p.waitForTimeout(1500);
for (let i = 0; i < 6; i++) { const q = await p.$('#sheet:not([hidden]) button.go'); if (!q) break; await q.click(); await p.waitForTimeout(1200); }
const AT = { achi: [-10, 24], basket: [-5, 39], table: [-24, 10.5] };
const go = async (k, n) => { await p.evaluate(([x, z]) => { const m = __game.w.me; m.x = x; m.z = z; m.y = 0; }, AT[k]); await p.waitForTimeout(1500); const q = await p.evaluate(() => { const a = __game.games?.action; a?.fn(); return a?.verb; }); console.log(k, q); await p.waitForTimeout(900); await p.screenshot({ path: `/tmp/nov${phone ? 'p' : ''}-${n}.jpg`, type: 'jpeg' }); };
await go('achi', 1); await go('basket', 2); await go('table', 3); await go('achi', 4); await p.waitForTimeout(6000); await p.screenshot({ path: `/tmp/nov${phone ? 'p' : ''}-5.jpg`, type: 'jpeg' });
const t = await p.evaluate(() => document.getElementById('sheet').innerText); console.log(t.slice(0, 200)); console.log(/David has bread/.test(t) && !err.length ? 'all ok' : 'BAD ' + err.join(' / ')); await b.close(); process.exit();
