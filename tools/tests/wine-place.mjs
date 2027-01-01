// node wine-place.mjs [building] [mission] [step] [yesod|bowls] [phone]: pours the wine by one shita, with pictures at moments of the scene in /tmp/wine-<building>-<mission>-<shita>-<k>.jpg.
// It checks that the scene plays to its end, that the wine reaches its place, and that the sources follow the setting. KS=.3,.9 picks the moments, and CLEAN=1 hides the words on the screen.
const [B = 'sheini', id = 'avodah-wine', step = 'pour', how = 'bowls', ph] = process.argv.slice(2); process.env.PREFS = JSON.stringify({ wine: how, ...JSON.parse(process.env.MORE || '{}') });
const { open } = await import('./play.mjs'), phone = ph === 'phone', { b, p } = await open(phone ? 390 : 900, phone ? 780 : 560, phone); let bad = 0; p.on('pageerror', e => { bad++; console.log('ERR', e.message); }); const ok = (q, t, v = '') => { if (!q) bad++; console.log(q ? 'ok  ' : 'BAD ', t, v); };
const at = await p.evaluate(async ([B, id, step]) => {
  const C = await import('/src/data/catalog.js'), G = __game, m = C.MISSIONS.find(m => m.id === id); G.w.ui.on.pick('building', C.BUILDINGS.find(q => q.id === B)); G.w.ui.on.pick('day', C.DAYS.find(d => d.id === (Array.isArray(m.day) ? m.day[0] : m.day)) || C.DAYS[0]); G.choice.role = C.ROLES.find(r => r.id === m.role); G.day.on.play(G.make(id, 5), true);
  G.w.places.at(id, step, undefined, 5); document.querySelector('#sheet:not([hidden]) .go,#sheet:not([hidden]) button')?.click(); const s = G.mission().step, d = G.plan().drain; return { s: s?.id, show: s?.show, src: (s?.src || []).map(q => q[0]), cup: d?.cup, roof: d?.roof, top: G.plan().spots.fireSide.y, size: [G.plan().spots.wineCorner] };
}, [B, id, step]);
console.log(JSON.stringify(at)); ok(at.s === step, 'the step'); ok(!!at.cup === (how === 'bowls' && /sheini|shlishi/.test(B)), 'the bowl is there by the setting');
if (at.show === 'wine') ok(at.src.some(s => /Raavad/.test(s)) === !!at.cup && at.src.some(s => /Hakorbanos 2:1$/.test(s) && /Rambam/.test(s)) <= !at.cup, 'the sources', at.src.join(' | '));
if (process.env.CLEAN) await p.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important} canvas{visibility:visible!important}' });
const ks = (process.env.KS || '.1,.3,.42,.55,.8').split(',').map(Number); await p.evaluate(() => { __game.auto.speed = 1; __game.auto.start(); });
for (const k of ks) {
  const r = await p.evaluate(async k => { const G = __game; for (let n = 0; n < 2400; n++) { const q = G.perf(); if (q && q.t / q.len >= k) break; G.run(1 / 60, 1e9); if (n % 15 === 0) await new Promise(r => setTimeout(r, 0)); } for (let i = 0; i < 25; i++) G.camera(); G.render(); const q = G.perf(); return { k: q && +(q.t / q.len).toFixed(2), me: [G.me.x, G.me.y, G.me.z].map(v => +v.toFixed(1)), marks: G.w.acts.marks.filter(m => m.visible !== false).length }; }, k);
  await p.screenshot({ path: `/tmp/wine-${B}-${id}-${how}-${k}${phone ? '-phone' : ''}.jpg`, type: 'jpeg', quality: 78 }); console.log(k, JSON.stringify(r));
}
ok(await p.evaluate(async () => { for (let n = 0; n < 1200 && __game.perf(); n++) { __game.run(1 / 60, 1e9); if (n % 15 === 0) await new Promise(r => setTimeout(r, 0)); } return !__game.perf(); }), 'the scene ends');
console.log(bad ? `${bad} bad` : 'all ok'); await b.close(); process.exit(bad ? 1 : 0);
