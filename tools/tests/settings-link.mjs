// settings-link.mjs [phone]: links such as #set=humor open Preferences at that setting, the choice is kept, and the link also works while playing.
import { open } from './play.mjs';
const phone = process.argv[2] === 'phone', { b, p } = await open(...(phone ? [390, 780, true] : [1200, 800])); let bad = 0; p.on('pageerror', e => { bad++; console.log('PAGEERR', e.message); });
const say = (ok, t, v = '') => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'BAD ', t, v); }, to = async id => { await p.evaluate(i => { location.hash = `#set=${i}`; }, id); await p.waitForTimeout(400); };
const look = id => p.evaluate(i => { const s = document.getElementById('sheet'), f = s.querySelector(`[data-at=${i}] legend`), tabs = s.querySelector('.tabs'), r = f?.getBoundingClientRect(); return { title: s.querySelector('h2')?.innerText, tab: s.querySelector('.tabs [aria-pressed=true]')?.innerText, seen: r ? r.top >= tabs.getBoundingClientRect().bottom - 2 && r.bottom < innerHeight : null, hash: location.hash }; }, id);
for (const id of ['humor', 'assur', 'levels', 'troublemakers', 'language']) { await to(id); const q = await look(id); say(q.title === 'Preferences' && q.tab === 'Playing' && q.seen && !q.hash, id, JSON.stringify(q)); }
for (const [id, tab] of [['sound', 'Sound and helpers'], ['building', 'The building']]) { await to(id); say((await look(id)).tab === tab, id); }
await to('paroches'); { const q = await look('paroches'); say(q.tab === 'The building' && q.seen && !q.hash, 'a shita of the building', JSON.stringify(q)); }
await to('wine'); { const q = await look('wine'); say(q.tab === 'The building' && q.seen, 'where the wine is poured', JSON.stringify(q)); }
await to('humor'); await p.evaluate(() => { [...document.querySelectorAll('[data-at=humor] button')].find(q => /Gentle/.test(q.innerText)).click(); [...document.querySelectorAll('#sheet button')].find(q => q.innerText === 'Done').click(); });
say(await p.evaluate(() => JSON.parse(localStorage.getItem('beis-hamikdash-players')).list[0].data.prefs.tone) === 2, 'the choice is kept');
await to('parents'); say(/code for parents/.test((await look('x')).title), 'parents');
await p.evaluate(() => __game.w.pick.walk('sheini')); await p.waitForTimeout(800); await to('humor'); say((await look('humor')).seen, 'while playing');
console.log(bad ? `${bad} bad` : 'all ok'); await b.close(); process.exit(bad ? 1 : 0);
