// node said-source.mjs [phone]: the source under a short message opens by a press or by the key ;, the game waits, and Back goes on with the game
import { open } from './play.mjs';
const ph = process.argv[2] === 'phone', { b, p } = await open(ph ? 390 : 1200, ph ? 780 : 760, ph); let bad = 0;
const ok = (n, v, x) => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, x ?? ''); }; p.on('pageerror', e => ok('error', 0, e.message));
const run = s => p.evaluate(s => { for (let i = 0; i < s * 60; i++) __game.step?.(1 / 60); }, s), sheet = () => p.innerText('#sheet').then(t => t.replace(/\n+/g, ' | ')), shown = id => p.evaluate(id => !document.getElementById(id).hidden, id);
await p.evaluate(() => { const G = __game; G.day.on.play(G.make('avodah-shechitah', 5), true); });
await p.click('button:text-is("Begin")'); await run(.5); await p.evaluate(() => { document.exitPointerLock?.(); __game.mission().finish(); }); await p.waitForTimeout(300);
const btn = '#toast button'; ok('the message has a button', await p.locator(btn).isVisible(), await p.innerText('#toast')); await p.screenshot({ path: `/tmp/said-${ph ? 'phone' : 'pc'}-1.png` });
const box = await p.locator(btn).boundingBox(); ok('it is large enough', box.height >= (ph ? 44 : 30), JSON.stringify(box)); ok('it fits on the screen', box.x >= 0 && box.x + box.width <= (ph ? 390 : 1200));
if (!ph) { await p.hover(btn); await p.waitForTimeout(13000); ok('it waits under the mouse', await shown('toast')); }
await (ph ? p.tap(btn) : p.click(btn)); await p.waitForTimeout(900); let t = await sheet(); ok('the words open', /([א-ת][ְ-ׇ]*){3}/.test(t) && /Back/.test(t), t.slice(0, 300)); ok('with English', await p.locator('#sheet .quotes .en').count() > 0); await p.screenshot({ path: `/tmp/said-${ph ? 'phone' : 'pc'}-2.png` });
const hour = () => p.evaluate(() => __game.w.hour), h = await hour(); await run(60); ok('the game waits', Math.abs(await hour() - h) < 1e-4, `${h} ${await hour()}`);
await p.click('#sheet .acts .go'); ok('Back goes to the game', !await shown('sheet') && await p.evaluate(() => document.body.dataset.mode) === 'play'); await run(60); ok('and the day goes on', await hour() > h, `${h} ${await hour()}`);
await p.evaluate(() => __game.mission().finish()); await p.waitForTimeout(300); await p.keyboard.press(';'); await p.waitForTimeout(400); ok('the key opens it', await shown('sheet') && await p.locator('#sheet .quotes').count() > 0); await p.keyboard.press('Escape'); ok('Escape closes it', !await shown('sheet'));
await p.keyboard.press(';'); ok('the key without a message does nothing', !await shown('sheet'));
console.log(bad ? 'BAD' : 'all ok'); await b.close(); process.exit();
