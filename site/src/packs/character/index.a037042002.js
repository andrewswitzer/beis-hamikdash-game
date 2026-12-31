import { AGES, SKINS, FACES, HAIRS, HAIR_ROW, BEARDS, NONE, CLOTHES, ERAS, VOICES, FIRST, law, load, keep, ageFor, lookOf, rateOf, keyOf } from './look.js';
import { T } from '../../engine/lang.js';
// The player's own figure: his age, his looks, his clothes and his voice. The panel is on the first screen, and the figure stands beside it.
const LINE = 'I know, and I am doing it on that condition'; // a line of the player that is recorded in both languages
let mine = FIRST, trying = null, was = null; // `trying` is the building whose clothes the panel shows him in, and `was` what he had on before
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = T(text); return e; };
const roleOf = w => [w.choice.role.id, w.choice.building.id];
// Somebody whom the player acts in a story (`like`) keeps his own look.
const dress = w => { const u = w.body.userData; if (u.like == null) u.relook?.(w.look(u.looks.kind)); voice(w); };
const voice = w => { w.sound.mine = rateOf(mine, ...roleOf(w)); };
// In the panel he puts on his own clothes of any building. In a role that has clothes of its own he takes those off for as long as the panel is open.
function wearFor(w, era) { trying = era; const u = w.body.userData; if (u.looks.kind !== 'man' || u.like != null && !was) { was ||= u.kind || u.looks.kind; w.wear('man'); const n = w.body.userData; n.kind = was; if (was !== 'man' && n.kit) for (const q of [n.kit.staff, n.kit.pouch, ...n.kit.shoes]) q.visible = false; /* he may be standing in the Azarah */ } else { was ||= 'man'; dress(w); } }
function undress(w) { if (!was) return; const k = was; trying = was = null; w.wear(k); voice(w); }
function change(w, to) { mine = { ...mine, ...to }; keep(mine); dress(w); }

function open(w) {
  const { ui } = w, [role, building] = roleOf(w), who = w.choice.role.name, back = () => { undress(w); w.show(false); ui.on.home(); };
  ui.sheet(s => {
    s.append(el('h2', '', 'Your character'), el('p', 'note', 'This is how you look in the game. The age is his, not yours.'));
    const rows = [], say = el('div', 'ch-why'), refresh = () => { for (const f of rows) f(); };
    // One row of choices. A choice is a word, or a color with a name for whoever can't see it.
    const row = (name, list, now, pick, near = 'face') => { const f = el('fieldset', 'ch-row'); f.append(el('legend', '', name)); const all = list.map(q => { const b = ui.button(q.color ? '' : q.text, () => { w.show(near); pick(q); refresh(); }, q.color ? 'ch-dot' : ''); if (q.color) { b.style.background = q.color; b.setAttribute('aria-label', T(q.text)); b.title = T(q.text); } b.disabled = !!q.off; f.append(b); return b; }); rows.push(() => { const v = now(); all.forEach((b, i) => b.setAttribute('aria-pressed', String(list[i].v === v))); }); s.append(f); return f; };
    const l = law(role, building, mine.age);
    row('Age', AGES.map((a, i) => ({ v: a.id, text: a.name, off: i < l.from || i > l.to })), () => ageFor(mine, role, building).id, q => change(w, { age: q.v })); s.append(say);
    rows.push(() => { const d = law(role, building, mine.age), a = ageFor(mine, role, building), beard = s.querySelector('.ch-beard'); say.replaceChildren(); if (a.id !== mine.age) say.append(el('p', '', `You picked ${AGES.find(q => q.id === mine.age).name}. As a ${who} here he is ${a.name}.`));
      for (const n of d.notes) { const p = el('p', '', n.why), k = el('a', '', n.src[0]); k.href = n.src[1]; k.target = '_blank'; k.rel = 'noopener'; p.append(' ', k); say.append(p); } if (beard) beard.hidden = !!a.young; });
    row('Voice', VOICES.map(([v, text]) => ({ v, text })), () => mine.voice, q => { change(w, { voice: q.v }); w.sound.start(); w.sound.say({ who: 'me', text: LINE }); });
    // his clothes, by building
    let era = ERAS.find(e => e.id === building) || ERAS[2]; const box = el('div', 'ch-eras'), wearing = el('div', 'ch-wear'), about = el('div', 'ch-why'); box.append(el('h3', '', 'His clothes in each building'), el('p', 'note', 'He is the same person everywhere, and his clothes change by themselves with the building you play in.')); s.append(box);
    box.append(row('Building', ERAS.map(e => ({ v: e, text: e.name })), () => era, q => { era = q.v; wearFor(w, era.id); fill(); }, true), wearing, about);
    const own = []; function fill() { for (const f of own.splice(0)) rows.splice(rows.indexOf(f), 1); wearing.replaceChildren(); const e = era, n = rows.length, put = to => { change(w, to); wearFor(w, e.id); };
      wearing.append(row(e.today ? 'Who he is' : 'Clothes', e.list.map(([text], v) => ({ v, text })), () => mine[keyOf(e.id)], q => put({ [keyOf(e.id)]: q.v }), true));
      if (!e.today) wearing.append(row('Color', [{ v: -1, color: '#46607e', text: 'Clothes 1' }, ...CLOTHES.map((c, v) => ({ v, color: c[1], text: `Clothes ${v + 2}` }))], () => mine.cloth, q => put({ cloth: q.v }), true));
      own.push(...rows.slice(n)); const p = el('p', '', e.why); if (e.src) { const k = el('a', '', e.src[0]); k.href = e.src[1]; k.target = '_blank'; k.rel = 'noopener'; p.append(' ', k); } about.replaceChildren(p); if (w.choice.role.body !== 'man' && !e.today) about.append(el('p', '', role === 'levi' ? 'As a Levi he wears white in the Beis Hamikdash, and these are his clothes as a Yisrael.' : 'In the avodah he wears bigdei kehunah, and these are his clothes outside, or as a Yisrael.')); }
    fill();
    row('Skin', SKINS.map((c, v) => ({ v, c })).sort((a, b) => (b.c.r + b.c.g + b.c.b) - (a.c.r + a.c.g + a.c.b)).map(({ v, c }, i) => ({ v, color: `#${c.getHexString()}`, text: `Skin color ${i + 1}` })), () => mine.skin, q => change(w, { skin: q.v }));
    row('Face', FACES.map((_, v) => ({ v, text: String(v + 1) })), () => mine.face, q => change(w, { face: q.v }));
    row('Hair', HAIR_ROW.map(v => ({ v, color: HAIRS[v][1], text: HAIRS[v][0] })), () => mine.hair, q => change(w, { hair: q.v }));
    row('Beard', [NONE, 0, 1, 2].map(v => ({ v, text: BEARDS[v][0] })), () => mine.beard, q => change(w, { beard: q.v })).classList.add('ch-beard');
    const a = el('div', 'acts'), done = ui.button('Done', back, 'go'); done.dataset.esc = ''; const any = n => Math.floor(Math.random() * n);
    a.append(done, ui.button('Surprise me', () => { w.show(true); change(w, { skin: any(SKINS.length), face: any(FACES.length), hair: any(HAIRS.length), beard: any(BEARDS.length), cloth: any(CLOTHES.length + 1) - 1, ...Object.fromEntries(ERAS.map(e => [keyOf(e.id), any(e.list.length)])) }); refresh(); }), ui.button('Reset', () => { w.show(true); change(w, { ...FIRST }); refresh(); })); s.append(a); refresh();
  }, 'side character'); w.show(false); w.show(true); for (const b of document.querySelectorAll('#sheet .ch-row [aria-pressed=true]')) { const f = b.parentElement; f.scrollLeft += b.getBoundingClientRect().left - f.getBoundingClientRect().left - f.clientWidth / 2 + b.offsetWidth / 2; }
}

const system = {
  id: 'character',
  home: { text: 'Your character', what: 'His age, looks, clothes and voice', go: open },
  start(w) {
    const css = el('link'); css.rel = 'stylesheet'; css.href = new URL('./character.e249b92b6a.css', import.meta.url).href; document.head.append(css);
    mine = load(); w.look = kind => lookOf(mine, kind, ...roleOf(w), trying || undefined); const again = () => { mine = load(); dress(w); }; again(); w.on('player', again); w.on('build', () => voice(w));
  },
};
export default { id: 'character', systems: [system] };
