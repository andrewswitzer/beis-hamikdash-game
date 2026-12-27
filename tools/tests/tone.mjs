// node tone.mjs: the funny lines and what stands in their place (src/tone/lines.js), without a browser. Needs acorn, like ../lines.mjs.
//   1. Every funny line is still in the game, word for word.
//   2. At every level each choice still has two different answers, and all of its right ones.
//   3. No plain line is itself a funny one.
import { parse } from 'acorn'; import fs from 'fs'; import path from 'path';
const root = path.resolve(import.meta.dirname, '../..'), kept = new Map();
globalThis.localStorage = { getItem: k => kept.get(k) ?? null, setItem: (k, v) => void kept.set(k, v), removeItem: k => void kept.delete(k) };
globalThis.addEventListener ??= () => {}; globalThis.document ??= { addEventListener() {} };
const { LINES } = await import(path.join(root, 'src/tone/lines.js')), { plain, setLevel, LEVELS } = await import(path.join(root, 'src/tone/index.js'));
const files = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? files(path.join(d, e.name)) : e.name.endsWith('.js') ? [path.join(d, e.name)] : []);
const said = new Set(), asks = []; let bad = 0; const no = (...a) => { bad++; console.log('BAD', ...a); };
const text = n => n?.type === 'Literal' && typeof n.value === 'string' ? n.value : n?.type === 'TemplateLiteral' ? n.quasis.map((q, i) => q.value.cooked + (i < n.expressions.length ? `{${i}}` : '')).join('') : null;
const get = (o, k) => o.properties.find(p => p.key && (p.key.name ?? p.key.value) === k)?.value;
for (const f of files(path.join(root, 'src'))) {
  if (/tone\/|vendor|data\/(he|words)\b/.test(f)) continue; const rel = path.relative(root, f);
  const walk = n => {
    if (!n || typeof n !== 'object') return; const t = text(n); if (t !== null) said.add(t);
    if (n.type === 'ArrayExpression' && n.elements.length > 1) {
      const all = n.elements.filter(e => e?.type === 'ObjectExpression' && text(get(e, 'text')) !== null);
      const said = all.every(e => typeof get(e, 'id')?.value === 'string' && !get(e, 'miss') && !get(e, 'go')); // things that somebody may say, not answers
      if (all.length === n.elements.length && !said) asks.push({ rel, line: n.loc.start.line, all: all.map(e => ({ text: text(get(e, 'text')), right: get(e, 'id')?.type === 'Literal' && get(e, 'id').value === null && !get(e, 'miss') })) });
    }
    for (const k in n) if (k !== 'loc' && n[k] && typeof n[k] === 'object') Array.isArray(n[k]) ? n[k].forEach(walk) : walk(n[k]);
  };
  walk(parse(fs.readFileSync(f, 'utf8'), { ecmaVersion: 'latest', sourceType: 'module', locations: true }));
}
const { FIRST } = await import(path.join(root, 'src/tone/show.js')); for (const [k, l] of Object.entries(FIRST)) for (const t of l) if (!said.has(t) || k !== 'geo' && !(t in LINES[k])) no('an example that is not in the game:', k, t);
let rows = 0; for (const [kind, list] of Object.entries(LINES)) for (const [t, p] of Object.entries(list)) { rows++; if (!said.has(t)) no('no longer in the game:', kind, t); if (p && Object.values(LINES).some(l => p in l)) no('its plain line is a funny one too:', t); }
for (const { n } of LEVELS) { setLevel(n); for (const a of asks) {
  const now = a.all.map(o => ({ ...o, now: plain(o.text) })), left = new Set(now.map(o => o.now).filter(Boolean));
  if (now.some(o => o.now !== o.text) && left.size < 2) no(`level ${n}, one answer left:`, a.rel, a.line, [...left].join(' | '));
  if (left.size < now.filter(o => o.now).length && new Set(a.all.map(o => o.text)).size === a.all.length) no(`level ${n}, two answers the same:`, a.rel, a.line);
  for (const o of now) if (o.right && !o.now) no(`level ${n}, the right answer is gone:`, a.rel, a.line, o.text);
} }
console.log(`${rows} funny lines, ${asks.length} choices, ${bad} problems`); process.exit(bad ? 1 : 0);
