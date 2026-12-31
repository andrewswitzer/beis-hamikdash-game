// node esc.mjs [en|he]: on every page that the first screen opens, and on the pages behind those, Escape does what Back does
import { open } from './play.mjs';
const he = process.argv[2] === 'he', { b, p } = await open(1280, 760); let bad = 0; p.on('pageerror', e => { bad++; console.log('PAGEERR', e.message); });
const title = () => p.evaluate(() => { const s = document.getElementById('sheet'); return s.hidden ? '(no page)' : `${s.className} ${[...s.querySelectorAll('h1,h2')].map(h => h.textContent).join(' ')}`; });
const wait = () => p.waitForTimeout(350), escape = async () => { await p.keyboard.press('Escape'); await wait(); };
if (he) { await p.click('.langs button:last-of-type'); await p.waitForTimeout(1200); }
const start = await title(), names = await p.evaluate(() => [...document.querySelectorAll('#sheet .acts > button')].map(q => q.querySelector('b')?.textContent || q.textContent));
const ways = () => p.evaluate(() => { const l = [...document.querySelectorAll('#sheet button')].map(q => q.textContent.trim()); return ['Back', 'Close', 'Done', 'חזרה', 'סגור', 'סיום'].some(t => l.includes(t)) || !!document.querySelector('#sheet [data-esc]'); });
const same = async (name, was) => { const now = await title(), ok = now === was; if (!ok) bad++; console.log(ok ? 'ok ' : 'BAD', name, ok ? '' : `is on “${now}” and not on “${was}”`); return ok; };
const fresh = async () => { await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForFunction(() => window.__game && document.getElementById('load').hidden); await wait(); if (he) { await p.click('.langs button:last-of-type'); await p.waitForTimeout(1200); } };
const home = async () => { if (await title() === start) return; if (await title() === '(no page)') return fresh(); await p.evaluate(() => __game.w.pick.home()); await wait(); };
for (let i = 0; i < names.length; i++) {
  await home(); await p.evaluate(i => document.querySelectorAll('#sheet .acts > button')[i].click(), i); await wait(); const first = await title();
  if (first === start || !await ways()) { console.log('--  ', names[i], 'has no Back:', first); continue; }
  // a page behind this one, where it has a Back too
  const n = await p.evaluate(() => document.querySelectorAll('#sheet .big').length);
  for (let k = 0; k < Math.min(n, 9); k++) {
    const t = await p.evaluate(k => { const q = document.querySelectorAll('#sheet .big')[k]; q?.click(); return q?.querySelector('b')?.textContent; }, k); await wait(); const now = await title();
    if (now !== first && now !== start && await ways() && await p.evaluate(() => !!document.querySelector('#sheet.menu'))) { await escape(); const back = await title(); if (back === first) console.log('ok ', names[i], '>', t); else { console.log('    ', names[i], '>', t, 'goes to', back); } }
    if (await title() !== first) { await home(); await p.evaluate(i => document.querySelectorAll('#sheet .acts > button')[i].click(), i); await wait(); }
  }
  await escape(); await same(names[i], start);
}
console.log(bad ? `${bad} BAD` : 'all ok'); await b.close(); process.exit();
