const { open } = await import('./play.mjs'); let bad = 0;
for (const [n, w, h, ph] of [['phone', 390, 780, true], ['small', 360, 640, true]]) { const { b, p } = await open(w, h, ph); p.on('pageerror', e => { bad++; console.log('ERR', e.message); });
 await p.evaluate(() => { const G = __game; G.w.pick.walk('mishkan'); G.w.ui.on.stands(G.w.choice.building.settings.find(q => q.first), 'nov'); G.w.pick.home(); }); await p.waitForTimeout(300); await p.screenshot({ path: `/tmp/hp-${n}.jpg`, type: 'jpeg', quality: 80 });
 console.log(n, 'sideways overflow', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)); await b.close(); } process.exit(bad);
