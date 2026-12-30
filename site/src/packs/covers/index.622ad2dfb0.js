import { mode, T } from '../../engine/lang.js';
import { MISSIONS } from '../../data/catalog.js';
import { SHEETS } from './list.js';
// A painted picture for the activities: on the button, and at the top of the first screen, where some of them move.
// The pictures were painted by AI (textures/covers/). They show places, animals and things. The people of a story are not shown, or only from behind.
// Which picture belongs where is in list.js. Nothing is loaded before it is needed.
const LONG = 8, FILES = { '*': 'covers.mp4', '+': 'covers2.mp4', '~': 'covers3.mp4' }, PICTURES = new Map(), FILMS = new Map();
{
  const n = { '*': 0, '+': 0, '~': 0 };
  for (const [sheet, lines] of SHEETS) lines.forEach((line, i) => {
    const mark = line.at(-1), moves = mark in n, from = moves ? n[mark]++ * LONG : 0;
    for (const id of (moves ? line.slice(0, -1) : line).split(' ')) { PICTURES.set(id, { sheet, i, rows: Math.ceil(lines.length / 4) }); if (moves) FILMS.set(id, { name: FILES[mark], from }); }
  });
}
const file = name => new URL(`../../../${name.endsWith('.mp4') ? 'films/c-9b445ae207' : 'covers-da8aef3c08'}/${name}`, import.meta.url).href;

function picture(id) {
  const { sheet, i, rows } = PICTURES.get(id), e = document.createElement('i'); e.className = 'cover'; e.setAttribute('aria-hidden', 'true');
  e.style.backgroundImage = `url("${file(sheet)}")`; e.style.backgroundSize = `400% ${rows * 100}%`; e.style.backgroundPosition = `${i % 4 / 3 * 100}% ${Math.floor(i / 4) / (rows - 1) * 100}%`; return e;
}
// The film lies over its picture, plays once, and stays on its last moment. If it can't be loaded, or its place in the file can't be reached, the picture is there.
let playing = null;
function film(id, on) {
  const { name, from } = FILMS.get(id), v = playing = document.createElement('video'), off = () => { v.onerror = null; v.remove(); v.removeAttribute('src'); v.load(); };
  const to = from + LONG - .15, part = `#t=${from + .02},${to}`; // the browser stops at the end of its part. If it runs on, it goes back
  v.ontimeupdate = () => { if (v.currentTime > to + .1) { v.pause(); v.currentTime = to; } };
  // Some servers send only whole files, and then a place in the file can't be reached before all of it is here.
  let all = false; const whole = () => { if (all || !v.isConnected) return off(); all = true; fetch(file(name)).then(r => r.ok ? r.blob() : Promise.reject()).then(b => { if (v.isConnected) v.src = URL.createObjectURL(b) + part; }).catch(off); };
  v.muted = v.playsInline = v.disablePictureInPicture = true; v.preload = 'metadata'; v.tabIndex = -1; v.onerror = off;
  v.onloadedmetadata = () => { v.currentTime = from + .02; };
  v.onseeked = () => { if (v.currentTime < from || v.currentTime > to + .1) return whole(); v.onseeked = null; if (v.src.startsWith('blob:')) URL.revokeObjectURL(v.src.split('#')[0]); v.play().then(() => { v.classList.add('on'); }, off); };
  v.src = file(name) + part; on.append(v);
}
// The names on the buttons are in the player's language, so they are looked up in that language.
let names = null, lang = '';
function idOf(b) {
  if (b.dataset.story) return b.dataset.story; if (lang !== mode() || !names) { lang = mode(); names = new Map(MISSIONS.map(m => [T(m.name), m.id])); }
  return names.get(b.querySelector('b')?.textContent);
}
// A korban can come as a different animal each time, or as flour, so its first screen has no picture. Its button does.
const VARIES = ['kohen-korban', 'yisrael-olah', 'yisrael-shelamim', 'yisrael-todah', 'yisrael-chatas', 'yisrael-asham', 'minchah'];
const idFor = d => d.from?.id && d.from.id !== d.id ? (VARIES.includes(d.id) ? '' : d.from.id) : d.id;
let begins = null; // the mission whose first screen is about to open
function dress(w, sheet) {
  if (playing && !playing.isConnected) { playing.onerror = null; playing.removeAttribute('src'); playing.load(); playing = null; }
  for (const b of sheet.querySelectorAll('.big')) if (!b.querySelector('.cover')) { const id = idOf(b); if (PICTURES.has(id)) { b.classList.add('covered'); b.prepend(picture(id)); } }
  for (const g of sheet.querySelectorAll('.picks')) g.classList.toggle('many', g.querySelectorAll('.covered').length > 8);
  const id = begins && idFor(begins), h = sheet.querySelector(':scope > h2'); begins = null; if (!h || !PICTURES.has(id)) return;
  const e = picture(id); e.classList.add('wide'); h.before(e); if (FILMS.has(id) && e.offsetHeight && !w.calm && !navigator.connection?.saveData) film(id, e);
}
const system = {
  id: 'covers',
  start(w) {
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('./covers.9d0d15db8a.css', import.meta.url).href; document.head.append(css);
    w.on('mission', e => { begins = e.def; });
    const sheet = document.getElementById('sheet'); new MutationObserver(() => dress(w, sheet)).observe(sheet, { childList: true });
  },
};
export default { id: 'covers', systems: [system] };
