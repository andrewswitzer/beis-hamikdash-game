// Writes examples.html: what the educator's guide means by a joke, a prank, praise and so on, in the game's own words.
//   node tools/examples.mjs           writes the page
//   node tools/examples.mjs --check   says whether the page still fits the game (run it after a change to src/tone, the mentor, or the rules below)
// It is a page of its own, made ahead, so that it opens at once and doesn't load the game.
import fs from 'fs';
globalThis.document ||= { documentElement: {}, body: {}, getElementById() {} }; globalThis.localStorage ||= { getItem: () => null }; globalThis.innerWidth ||= 1000; globalThis.innerHeight ||= 800;
const { LINES } = await import('../src/tone/lines.js'), { FIRST } = await import('../src/tone/show.js'), M = await import('../src/packs/mentor/lines.js'), { GEO } = await import('../src/data/people.js'), { ISSURIM } = await import('../src/data/rules.js');
const file = new URL('../examples.html', import.meta.url), esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const ul = l => `<ul>${l.map(t => `<li>${t}</li>`).join('')}</ul>`, said = l => ul(l.map(esc)), see = (to, text) => `<a href="./#play=${to}">${text}</a>`;
const must = (v, what) => { if (!v) throw Error(`Not in the game any more: ${what}`); return v; };
// The first few of a kind with the plain line of Learning only, and all the others folded.
const instead = (kind, t) => LINES[kind][t] ? `<br><small>Learning only: ${esc(LINES[kind][t])}</small>` : '';
const kind = k => { const all = Object.keys(LINES[k]).filter(t => !/\{\w+\}/.test(t) && t.length > 14), rest = all.filter(t => !FIRST[k].includes(t)); return ul(FIRST[k].map(t => esc(t) + instead(k, t))) + (rest.length ? `<details><summary>${rest.length} more</summary>${said(rest)}</details>` : ''); };
// One short talk of Jewish geography, from its beginning to the connection.
const talk = GEO.find(g => g.id === 'donkey'), geo = [['He', talk.start.text.replace('{town}', 'Lod')], ['You', must(talk.start.opts[0], 'the talk about the donkey')[0]], ['He', talk.a.text], ['You', talk.a.opts[1][0]], ['He', talk.d.text], ['You', talk.d.opts[0][0]], ['He', talk.g.text], ['The game', talk.g.link]];
const rule = id => must(ISSURIM[id], id), deed = (id, more = '') => { const r = rule(id); return `${esc(r.act)}: ${Math.abs(r.points)} points off${more}. <small>${r.src.map(([n, u]) => `<a href="${esc(u)}">${esc(n)}</a>`).join('; ')}</small>`; };
const levels = { warm: 'Gentle, Friendly and Lots of fun', joke: 'Friendly and Lots of fun', geo: 'Friendly and Lots of fun', stray: 'Friendly and Lots of fun', tender: 'Lots of fun only', prank: 'Lots of fun only' };
const at = k => `<p class="at">Heard at: ${levels[k]}</p>`;
const parts = [
  ['warm', 'Friendly, light lines', at('warm') + '<p>A smile, and not quite a joke.</p>' + kind('warm')],
  ['jokes', 'Jokes', at('joke') + '<p>People joke about themselves, their families and the road.</p>' + kind('joke')],
  ['geography', 'Jewish geography', at('geo') + '<p>Two people look for somebody they both know. The player picks the answers. One of the talks:</p>' + `<ul>${geo.map(([w, t]) => `<li><b>${w}:</b> ${esc(t)}</li>`).join('')}</ul>`],
  ['silly-thoughts', 'Silly thoughts', at('stray') + '<p>Thoughts that pop up beside the serious ones, at moments when it makes no difference what the player has in mind.</p>' + kind('stray')],
  ['tender', 'Light lines at a serious time', at('tender') + '<p>What people say beside a chatas or an asham, and on Yom Kippur.</p>' + kind('tender')],
  ['pranks', 'Pranks, slapstick and troublemakers', at('prank') + '<p>A prank is a silly thing that the player can choose to do, or that somebody does to the player. The player can:</p>' + ul(['complain that the goral was rigged', 'taunt the others in a race', `break up the dancing at the ${see('sheini/sukkos-simcha', 'Simchas Beis Hashoevah')}`, 'jump into the fire on the Mizbeach, and be pulled out by two kohanim', `clown around facing Shaar Nikanor, which is assur: ${Math.abs(rule('yisrael-05').points)} points off`]) + `<p>These games are also left out at the other levels: ${see('sheini/shortcut-gang', 'the shortcut gang')}, ${see('sheini/runaway-goat', 'the runaway goat')}, ${see('sheini/ravens', 'the ravens')} and ${see('sheini/pickpocket', 'the pickpocket')}.</p><p>What people say:</p>` + kind('prank')],
  ['praise', 'Praise and correction', '<p>Tuvyah, the mentor, says when something was done well and how to do better. He can be turned off. At the levels with less humor, some of his lines are plainer than these.</p><h3>When it went well</h3>' + said([...M.GOOD, M.WELL.kiyor, M.WELL.check, M.LAST.whole]) + '<h3>When it can be better</h3>' + said([...M.BETTER, M.LAST.good]) + '<h3>For comforting somebody</h3>' + said([M.KIND])],
  ['assur', 'Things that are assur', '<p>Unless this is turned off, the player can do them, loses points, and is told what follows by halacha. A punishment is told in words and never shown. The player can go back in time to just before it. Some of them:</p>' + ul([deed('yisrael-02'), deed('yisrael-34', ', and malkus'), deed('yisrael-36', ', and malkus'), deed('kohen-10', ', and malkus')]) + `<p>What the mentor says then: “${esc(M.ASSUR)}”</p>`],
  ['korban', 'How a korban is shown', '<p>The best way to judge is to look. Each link opens that part, and “Watch it done” plays it for you:</p>' + ul([see('sheini/avodah-shechitah', 'the shechitah of the tamid'), see('sheini/avodah-dam', 'the blood of the tamid'), see('sheini/korban-olah', 'a whole olah, with the taking apart')])]];
for (const id of ['yisrael-34', 'yisrael-36', 'kohen-10']) if (!rule(id).codes.includes('malkus')) throw Error(`${id} no longer says malkus`);
const page = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Examples from the Beis Hamikdash game</title><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="For teachers and parents: the jokes, pranks and praise in the game, word for word."><link rel="stylesheet" href="style.css">
<style>html,body{height:auto}body{overflow:auto;background:var(--linen)}main{max-width:660px;margin:0 auto;padding:44px 22px 70px;display:grid;gap:14px}main>*,section>*{min-width:0}section{display:grid;gap:12px;scroll-margin-top:12px}section:target h2{color:var(--tech)}h2{margin-top:20px}h3{margin-top:4px}ul{margin:0;padding-inline-start:22px;display:grid;gap:7px}a{color:var(--tech)}small,.at{color:#5b6172;font-size:15px}summary{cursor:pointer;color:var(--tech);padding:10px 0}</style></head>
<!-- Made by tools/examples.mjs from the game's own lines. Don't edit it by hand. -->
<body><main>
<h1>Examples from the game</h1>
<p>What the <a href="educators.html">educator’s guide</a> means by a joke, a prank or praise, in the game’s own words. The humor level decides which of them a player meets.</p>
${ul(parts.map(([id, t]) => `<a href="#${id}">${t}</a>`))}
${parts.map(([id, t, html]) => `<section id="${id}"><h2>${t}</h2>${html}</section>`).join('\n')}
<p><a href="educators.html"><b>Back to the educator’s guide</b></a> · <a href="./">Play the game</a></p>
</main></body></html>
`;
if (process.argv[2] === '--check') { const same = fs.existsSync(file) && fs.readFileSync(file, 'utf8') === page; console.log(same ? 'examples.html fits the game' : 'examples.html is old: run node tools/examples.mjs'); process.exit(same ? 0 : 1); }
fs.writeFileSync(file, page); console.log(`examples.html, ${Math.round(page.length / 1024)} KB`); process.exit(0);
