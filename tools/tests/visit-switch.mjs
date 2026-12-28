// visit-switch.mjs: an activity that was opened by a link goes on when the player becomes somebody else, sees another building, and comes back.
import { open } from './play.mjs';
const { b, p } = await open(900, 600); let bad = 0; const say = (ok, t, v = '') => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'BAD ', t, v); }; p.on('pageerror', e => say(false, 'error', e.message));
const base = p.url().split('#')[0], now = () => p.evaluate(() => [document.body.dataset.mode, __game.choice.role.id, __game.choice.building.id, __game.def()?.from?.id, __game.w.mission?.i].join(' '));
const press = re => p.evaluate(re => { const q = [...document.querySelectorAll('#sheet button')].filter(q => q.offsetHeight).find(q => new RegExp(re).test(q.innerText)); q?.click(); return !!q; }, re), x = async re => { await p.keyboard.press('x'); await p.waitForTimeout(300); say(await press(re), 'pressed', re); await p.waitForTimeout(1200); };
await p.goto(new URL('privacy.html', base).href); await p.goto(base + '#play=sheini/olah'); await p.waitForFunction(() => globalThis.__game?.w && document.getElementById('load').hidden, null, { timeout: 60000 }); await p.waitForTimeout(600);
await press('^Begin'); await p.waitForTimeout(500); const was = await now(); say(/^play yisrael sheini olah/.test(was), 'opened', was); await p.evaluate(() => { globalThis.same = 1; });
const stays = async (re, t) => { const n = await now(); say(re.test(n) && await p.evaluate(() => globalThis.same === 1), t, n); };
await x('Be the Kohen$'); await stays(/^play kohen sheini korban-olah/, 'the Kohen goes on'); await x('Be the Yisrael'); await stays(/^play yisrael sheini olah/, 'and back');
await x('^Bayis Rishon'); await stays(/^play yisrael rishon/, 'another building'); await x('^Bayis Sheini'); await stays(/^play yisrael sheini olah/, 'and back');
console.log(bad ? 'BAD' : 'all ok'); await b.close(); process.exit(bad ? 1 : 0);
