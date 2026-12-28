// bamah.mjs [phone]: plays "A bamah in Givon" to the end, with one wrong try.
import { open } from './play.mjs';
const phone = process.argv.includes('phone'), { b, p } = await open(...(phone ? [390, 800, true] : [1280, 720])); const err = []; p.on('pageerror', e => err.push(e.message));
const base = p.url().split('#')[0]; await p.goto(new URL('privacy.html', base).href); await p.goto(base + '#play=mishkan/mishkan-bamah'); await p.waitForFunction(() => globalThis.__game?.w && document.getElementById('load').hidden, null, { timeout: 60000 }); await p.waitForTimeout(1500);
for (let i = 0; i < 6; i++) { const q = await p.$('#sheet:not([hidden]) button.go'); if (!q) break; console.log('press', await q.innerText()); await q.click(); await p.waitForTimeout(1200); }
const AT = { bamah: [14, 69], stones: [2, 74], wood: [3, 63], shelamim: [26, 74], chatas: [26, 66], blood: [16.2, 67.5], meal: [15, 75] };
const go = async (k, n) => { await p.evaluate(([x, z]) => { const m = __game.w.me; m.x = x; m.z = z; m.y = 0; }, AT[k]); await p.waitForTimeout(1500); const q = await p.evaluate(() => { const a = __game.games?.action; a?.fn(); return a?.verb; }); console.log(k, q); await p.waitForTimeout(900); if (n) await p.screenshot({ path: `/tmp/ba${phone ? 'p' : ''}-${n}.jpg`, type: 'jpeg' }); };
await p.screenshot({ path: `/tmp/ba${phone ? 'p' : ''}-0.jpg`, type: 'jpeg' });
for (let i = 0; i < 6; i++) { await go('stones'); await go('bamah', i === 3 && 1); } await go('wood'); await go('bamah', 2); await go('chatas', 3); await go('shelamim'); await go('bamah'); await p.waitForTimeout(2000); await p.screenshot({ path: `/tmp/ba${phone ? 'p' : ''}-4.jpg`, type: 'jpeg' }); await p.waitForTimeout(6000);
for (let i = 0; i < 2; i++) await go('blood'); await p.waitForTimeout(400); for (let i = 0; i < 2; i++) await go('blood', i && 5); await go('meal'); await p.waitForTimeout(5000); await p.screenshot({ path: `/tmp/ba${phone ? 'p' : ''}-6.jpg`, type: 'jpeg' });
const t = await p.evaluate(() => document.getElementById('sheet').innerText); console.log(t.slice(0, 200)); console.log(/on a bamah/.test(t) && !err.length ? 'all ok' : 'BAD ' + err.join(' / ')); await b.close(); process.exit();
