// One button for whoever is lost: "What do I do now?" (Y). It is there in every activity and while the player walks around freely.
// Its page says in a line or two what comes next and how, and can show the way. In a free walk the card at the top also says what the marks over people's heads mean.
import { T } from '../../engine/lang.js';

const touch = () => matchMedia('(pointer:coarse)').matches, visible = id => { const e = document.getElementById(id); return e && !e.hidden && e.style.display !== 'none' ? e : null; };
const STAR = '<svg viewBox="-60 -60 120 120" width="22" height="22" aria-hidden="true"><path d="M0-56 16-18 56-17 25 8 34 47 0 25-34 47-25 8-56-17-16-18Z" fill="#e2a416" stroke="#fff" stroke-width="6"/></svg>', DOT = '<svg viewBox="-60 -60 120 120" width="22" height="22" aria-hidden="true"><circle r="42" fill="#1c5fe0" stroke="#fff" stroke-width="8"/></svg>', RING = '<svg viewBox="-60 -60 120 120" width="22" height="22" aria-hidden="true"><ellipse rx="48" ry="28" fill="#8fb6ff80" stroke="#1c5fe0" stroke-width="11"/></svg>';
const icon = svg => { const i = document.createElement('i'); i.innerHTML = svg; return i; }, mark = (svg, text) => { const p = document.createElement('p'), t = document.createElement('span'); p.className = 'now-mark'; t.textContent = T(text); p.append(icon(svg), t); return p; };
const length = (me, way) => { let n = 0, p = me; for (const q of way) { n += Math.hypot(q.x - p.x, q.z - p.z); p = q; } return Math.round(n); };

// What the page says about the step that the player is at: { title, lines, way } where `way` is true when there is a place to go to.
export function about(w) {
  const m = w.mission, s = m.step, press = touch() ? 'Press the blue button' : 'Press E';
  if (m.open) return { title: 'You chose to find out by yourself', lines: ['Think about what comes next, go to the place where it is done, and look at what you can do there.', m.level === 2 ? 'If you forget something, the game tells you right away.' : m.level === 3 ? 'When a kohen is near you, you can ask him for a hint. It costs 10 points.' : 'On this level you find out at the end what you forgot.', 'For the next korban you can choose more help, on the page before it begins.'] };
  if (s.find) return { title: s.title, lines: ['Finding the way is your task here, so there are no arrows. Look around, and ask the people who are with you.'] };
  if (m.ready(w.me)) return { title: s.title, lines: [`You are in the right place. ${press}: “${T(s.verb)}”.`] };
  const way = m.route(w.me), n = length(w.me, way); if (m.cut) return { title: s.title, back: true, lines: ['You can’t walk to that place from where you are now.'] }; if (!way.length) return { title: s.title, lines: ['Wait here for a moment. It goes on by itself.'] };
  return { title: s.title, way: true, lines: [`The place is ${n} amos from you. Follow the blue arrows on the ground to the blue circle.`, s.verb ? `When you stand in the circle, ${touch() ? 'press the blue button' : 'press E'}: “${T(s.verb)}”.` : 'When you stand in the circle, it goes on by itself.'] };
}
const toward = w => { const q = (w.def.free ? w.lead?.(w.me) || [] : w.mission.route(w.me)).find(p => Math.hypot(p.x - w.me.x, p.z - w.me.z) > 3); if (q) w.turnTo?.(q); };

// He got somewhere from which there is no way on foot, such as out of a window. The arrows are gone then, and he is told once how to go on.
const back = w => { const q = w.plan.spots[w.mission.step.at]; w.put(q.x, q.z, q.yaw); }; let cut = 0;
function lost(w, dt) { if (!w.live || busy(w) || w.def.free || w.mission.busy || !w.mission.cut) { if (!w.mission?.cut) cut = 0; return; } if (cut < 0 || (cut += dt) < 1.2) return; cut = -1; w.ui.say(touch() ? 'You can’t walk back from here. Press “What do I do now?” to go back.' : 'You can’t walk back from here. Press Y to go back.'); }

function page(w, el) {
  const out = [], acts = el('div', 'acts'), add = (text, go, c = '') => { const b = el('button', c, text); b.type = 'button'; b.onclick = () => { w.ui.close(); go?.(); }; acts.append(b); return b; }, crowd = w.pick.waiting?.();
  if (crowd) {
    out.push(el('h2', '', 'You are free to walk around'), el('p', '', crowd.all ? 'Nothing has to be done now. The people with a mark over their heads have something for you to do.' : 'Nothing has to be done now, and nobody is waiting for you here. Pick something from the list.'));
    if (crowd.all) { if (crowd.fresh) out.push(mark(STAR, 'Something you have never done')); if (crowd.old) out.push(mark(DOT, 'Something you did before, or a choice of several things')); out.push(el('p', '', touch() ? 'Walk up to one of them, and tap him to talk.' : 'Walk up to one of them. Press E or click him to talk.')); add(crowd.fresh ? 'Lead me to something new' : 'Lead me to one of them', () => { crowd.lead(); toward(w); }, 'go'); }
    add('Show me the list', () => w.pick.list(), crowd.all ? '' : 'go');
  } else {
    const a = about(w); out.push(el('p', 'note', 'What to do now'), el('h2', '', a.title), ...a.lines.map((t, i) => { if (a.way && !i) return mark(RING, t); return el('p', '', t); }));
    if (a.way) add('Show me the way', () => { w.showWay(); toward(w); }, 'go');
    if (a.back) add('Take me back there', () => back(w), 'go');
    for (const [id, text] of [['watch', 'Watch it done'], ['skip', 'Skip this step']]) if (visible(id) && !w.mission.open) add(text, () => document.getElementById(id).click());
  }
  if (w.map?.can()) add('Show me the map', () => w.map.open());
  const shut = add(acts.children.length ? 'Close' : 'Go on', null, acts.children.length ? '' : 'go'); shut.dataset.esc = ''; [...acts.children].forEach((b, i) => { b.dataset.key = i + 1; }); out.push(acts); return out;
}

// ---- the card at the top of a free walk
let mine = '';
function sign(w) {
  const crowd = w.pick.waiting?.(), g = document.getElementById('goal'), title = document.getElementById('gt'), under = document.getElementById('gh');
  if (!crowd) { if (mine && title.textContent === mine) g.hidden = true; mine = ''; return; }
  const name = T('You are free to walk around'), key = `${name}|${crowd.fresh}|${crowd.old}`; if (!g.hidden && title.textContent === name && under.dataset.now === key) return;
  mine = name; w.ui.banner('You are free to walk around', ''); under.dataset.now = key; const bit = (svg, t) => { const s = document.createElement('span'); s.className = 'now-bit'; s.append(icon(svg), T(t)); return s; };
  under.replaceChildren(...(crowd.all ? [...(crowd.fresh ? [bit(STAR, 'New for you')] : []), ...(crowd.old ? [bit(DOT, 'Done before, or a choice')] : []), Object.assign(document.createElement('span'), { className: 'now-bit', textContent: T(touch() ? 'Walk up to somebody with a mark, and tap him to talk' : 'Walk up to somebody with a mark. Press E or click him to talk') })] : [T('Press the button to see what you can do here')]));
}
const busy = w => !w.mission || !w.pick.waiting?.() && !w.mission.step || document.body.classList.contains('watching');
const open = w => { if (w.def?.guest) return w.ui.modal ? null : w.explore.list(); if (!w.ui.modal && !busy(w)) w.open('now'); };
export default {
  id: 'now',
  screens: { now: (w, el) => page(w, el) },
  systems: [{ id: 'now', start() { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('./now.570e928af9.css', import.meta.url).href; document.head.append(l); }, tick(dt, w) { sign(w); lost(w, dt); },
    keys: { KeyY: ['What do I do now? Says what comes next, and shows the way', open] }, button: { text: w => w.def?.guest ? 'Where to look' : 'What do I do now?', cls: 'now', when: w => !busy(w) || !!w.def?.guest, go: open } }],
};
