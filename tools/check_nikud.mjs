// Finds quoted Hebrew that is shown without nikud, and lines of nikud that fit no quote any more: node tools/check_nikud.mjs
// Give a new quote its nikud in src/data/nikud.js (a mishnah of the pack mishnah: src/packs/mishnah/nikud.js), with the same letters, spaces and punctuation. A pasuk is copied from Tanach, without taamim.
import fs from 'node:fs';
import { bare, pointed } from '../src/data/nikud.js';
import '../src/packs/mishnah/nikud.js';
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(f => f.isDirectory() ? walk(`${d}/${f.name}`) : /\.js$/.test(f.name) ? [`${d}/${f.name}`] : []);
const skip = /^src\/(data\/(he|words|quotes|quotes-en|nikud)\.js|audio\/|packs\/mishnah\/(nikud|.*-film)\.js)/, vowels = /[\u05b0-\u05bc\u05c7]/g, count = (t, r) => (t.match(r) || []).length, texts = new Set();
let missing = 0, seen = 0;
for (const f of walk('src')) { if (skip.test(f)) continue; for (const m of fs.readFileSync(f, 'utf8').matchAll(/(['"`])((?:\\.|(?!\1)[^\\\n])*[\u05d0-\u05ea](?:\\.|(?!\1)[^\\\n])*)\1/g)) {
  const t = m[2].replace(/\\(['"])/g, '$1'), before = m.input.slice(Math.max(0, m.index - 24), m.index), letters = count(t, /[\u05d0-\u05ea]/g); texts.add(bare(t));
  // A quote is what the functions of the stories and the lines of a mishnah hold. Titles, numbers and names stay without nikud.
  if (!/(\bq|\b[Ss]ays?|SAY)\((['\w.]+, *)?$|\bhe: $/.test(before) || count(t, / /g) < 1 || count(t, /[a-z]/gi) > letters) continue;
  seen++; if (count(pointed(t), vowels) < letters * .3) { missing++; console.log(`${f}: ${t}`); }
} }
let stale = 0; for (const f of ['src/data/nikud.js', 'src/packs/mishnah/nikud.js']) for (const m of fs.readFileSync(f, 'utf8').matchAll(/^ {2}(".*"),$/gm)) { const t = JSON.parse(m[1]); if (!texts.has(bare(t))) { stale++; console.log(`fits no quote: ${f}: ${t}`); } }
console.log(`${seen} quotes, ${missing} without nikud, ${stale} lines that fit nothing`); process.exit(missing || stale ? 1 : 0);
