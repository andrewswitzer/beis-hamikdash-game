// pages.mjs [phone]: opens every page that the packs bring, from the first screen and in the middle of an activity, in all three languages. A page that throws or stays empty is BAD. Run it before every release.
import { open } from './play.mjs';
// These open only from their own activity, or only while playing.
const OWN = ['mentor-verdict', 'owner-err', 'regel-pack', 'regel-exam', 'regel-bucket', 'now'];
const { b, p } = await open(...(process.argv.includes('phone') ? [390, 800, true] : [1280, 760])); let bad = 0; const say = (ok, t, v = '') => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'BAD ', t, v); }; p.on('pageerror', e => say(false, 'error', e.message));
for (const lang of ['en', 'mixed', 'he']) {
  const got = await p.evaluate(async lang => {
    const { SCREENS } = await import('./src/data/catalog.js'), w = __game.w, ids = Array.isArray(SCREENS) ? SCREENS.map(s => s.id) : Object.keys(SCREENS), out = []; await w.ui.on.lang(lang);
    for (const where of ['home', 'inside']) { if (where === 'home') w.pick.home(); else w.pick.walk('sheini'); for (const id of ids) { try { w.open(id); const s = document.getElementById('sheet'); out.push([where, id, !s.hidden && s.innerText.trim().length > 20 || !s.hidden && !!s.querySelector('canvas,svg,iframe,video') ? '' : 'empty']); } catch (e) { out.push([where, id, e.message]); } w.ui.close(); } } return out; }, lang);
  for (const [where, id, why] of got) if (why && !OWN.includes(id)) say(false, `${lang} ${where} ${id}`, why); say(got.length > 5, `${lang}: opened`, got.length);
}
console.log(bad ? 'BAD' : 'all ok'); await b.close(); process.exit(bad ? 1 : 0);
