// "Watch it done": the avodah goes on by itself, at any speed, and the player only looks. He can take over at any moment.
// It walks the same way as the arrows and does each step the way it should be done. What was only watched gives no points and no credit.
// `o` gives {me, ctl, ui, thoughts, mission(), perf(), door(), push(door), changed(on), pass(): do this step at once, talking(): somebody speaks}.
// It begins at the usual speed. Up to LISTEN times that it can be listened to: whoever speaks finishes, and what is written stays long enough to read, before the next thing begins.
export const FAST = [1, 2, 4, 8, 16], LISTEN = 2;
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), LOOK = 3, GIVE_UP = 9, PATIENCE = 45;
const FREE = /^(KeyG|KeyV|KeyB|KeyX|KeyJ|KeyK|KeyL|KeyQ|KeyU|Quote|Semicolon|Page(Up|Down)|Bracket|Equal|Minus|Numpad(Add|Subtract)|Shift|Control|Alt|Meta|Tab|Escape|Enter|F\d)/; // these keys leave it running
export class Auto {
  constructor(o) {
    Object.assign(this, { o, on: false, speed: 1 }); this.reset();
    addEventListener('keydown', e => { if (this.on && !FREE.test(e.code) && !e.ctrlKey && !e.metaKey) this.stop(); }, true);
    for (const id of ['hud', 'main', 'more', 'act', 'skip', 'jump', 'crouch', 'thoughts']) document.getElementById(id).addEventListener('pointerdown', () => this.stop(), true);
  }
  reset() { Object.assign(this, { text: 0, patient: 0, wait: 0, still: 0, at: '', beat: 0, look: 0, best: 1e9, yaw: null, go: null }); }
  start() { const m = this.o.mission(); if (this.on || !m?.step) return; this.on = true; this.reset(); this.o.changed(true); }
  stop() { if (!this.on) return; const m = this.o.mission(); if (m && this.o.perf()) m.aided = m.step; this.on = false; this.go = null; this.o.ctl.btn = false; this.o.changed(false); }
  // A scene that began while he watched counts as watched, also when he takes over before it ends.
  toggle() { this.on ? this.stop() : this.start(); }
  get slow() { return this.speed <= LISTEN; }
  // What came up on the screen, to be read before the next thing happens.
  said(t) { if (this.on && this.slow) this.text = Math.max(this.text, Math.min(9, 1 + String(t || '').length * .05)); }
  // Whoever watches at a speed to listen to has to wait a moment, also with what would begin by itself.
  get waits() { return this.on && this.slow && !!this.held; }
  // Whether the next thing has to wait. A sound that never ends can't hold it up for good.
  hold(dt) { if (!this.slow) return false; const talk = this.o.talking(); this.text = Math.max(0, this.text - dt); if (talk) this.text = Math.max(this.text, .5); if (!talk && !this.text) { this.patient = 0; return false; } return (this.patient += dt) < PATIENCE; }
  // How he moves now, in the terms of the controls: forward and sideways as the view stands.
  read() { return this.go || { f: 0, s: 0, run: false }; }
  // Before every step of the world. The sign on the screen says that it is still going on, also when nothing moves: `ask` is an open question, `wait` a pause.
  tick(dt) {
    if (this.o.ui.reading) return; this.go_(dt); if (!this.on) return; const m = this.o.mission(), rest = this.slow && !this.go && !this.o.perf() && !m?.busy && !this.o.ctl.btn && !this.o.climbing(); this.rest = rest ? (this.rest || 0) + dt : 0;
    this.o.ui.going(this.o.ui.modal ? 'ask' : this.rest > .6 ? 'wait' : 'on');
  }
  go_(dt) {
    if (!this.on) return; const { me, ctl, ui } = this.o, m = this.o.mission(), s = m?.step, p = this.o.perf(), was = this.yaw; this.go = null; this.yaw = null; ctl.btn = false; if (!s) return this.stop();
    if (ctl.stick) return this.stop(); // a thumb on the screen wants to walk
    const hold = this.held = this.hold(dt); if (ui.modal) { if ((this.wait += dt) > this.reading() && !hold) this.answer(m, s); return; } this.wait = 0;
    if (this.at !== s.id + m.i) { this.at = s.id + m.i; this.beat = this.still = 0; this.best = 1e9; }
    if (p) { this.still = 0; if (p.rush > .5) ctl.btn = true; return; } // the blood can't wait
    if (m.away) { this.still = 0; this.best = 1e9; return; } // somebody is on his way to him
    if (m.busy) { if (!hold) this.still += dt; if (this.still > 40) { this.still = 0; this.o.pass(); } return; }
    if (m.ready(me)) { if (hold) { this.beat = this.still = 0; return; }
      if (s.mind && !m.thought) { const c = this.o.thoughts.shown && this.o.thoughts.list?.find(q => q.id === null && !q.stray); if (c && (this.beat += dt) > (this.slow ? 1.6 : .7)) { this.o.thoughts.pick(c); this.beat = 0; } else if (!c && (this.still += dt) > 3) this.o.pass(); return; }
      this.beat += dt; if (this.beat > .6) ctl.btn = this.beat % .6 < .3; if (this.beat > GIVE_UP) { this.beat = 0; this.o.pass(); } return;
    }
    if (m.there(me)) { this.still = 0; return; } // he is there, and waits for the others
    if (s.type === 'game') { if (!hold) this.o.pass(); return; } // a game is for playing
    if (s.type === 'watch' && m.told) { this.still = 0; return; }
    if (this.o.climbing()) { this.still = 0; m.route(me); return; }
    const q = m.route(me)[0]; if (!q) { if (m.cut) this.o.pass(); return; } const dx = q.x - me.x, dz = q.z - me.z, l = Math.hypot(dx, dz), left = m.route(me).reduce((a, w) => { a.d += Math.hypot(w.x - a.x, w.z - a.z); a.x = w.x; a.z = w.z; return a; }, { d: 0, x: me.x, z: me.z }).d, back = s.type === 'backout', want = back ? Math.atan2(dx, dz) : Math.atan2(-dx, -dz);
    if (hold && left < 5 + (m.spots[s.at]?.r || 2)) { this.still = 0; return; } // arriving is what begins the next thing
    // Whoever turns the view himself keeps it for a moment. That counts only while he walks, because at an action the view turns by itself, and then it has to come back behind him at once.
    if (was != null && Math.abs(wrap(ctl.yaw - was)) > .004) this.look = LOOK; this.look = Math.max(0, this.look - dt); if (back) ctl.yaw = want; else if (!this.look) ctl.yaw += wrap(want - ctl.yaw) * Math.min(1, dt * 4); this.yaw = ctl.yaw;
    const by = back || !this.slow ? 0 : this.around(-Math.sin(want), -Math.cos(want), l), a = wrap(want + by - ctl.yaw), way = back ? -1 : 1; this.go = { f: way * Math.cos(a), s: way * -Math.sin(a), run: l > 9 && !back && Math.abs(by) < .6 }; // straight at it, wherever the view looks
    if (left < this.best - .5) { this.best = left; this.still = 0; } else if ((this.still += dt) > 1.5) { const d = this.o.door(); if (d) { this.o.push(d); this.still = 0; } else if (this.still > GIVE_UP) { this.still = 0; this.best = 1e9; this.o.pass(); } }
  }
  // How far to turn aside, so that he goes around the people on his way and not into them. `x, z` is the way, and `l` how far the next turn is.
  around(x, z, l) {
    const { me } = this.o, far = Math.min(l - .4, 3.5 + me.speed * .4), v = Math.max(8, me.speed), folk = far > 1 ? this.o.folk().filter(p => Math.abs(p.y - me.y) < 2.5 && Math.hypot(p.x - me.x, p.z - me.z) < far + 3) : []; if (!folk.length) return this.side = 0;
    const free = by => { const c = Math.cos(by), s = Math.sin(by), dx = x * c + z * s, dz = z * c - x * s; for (let d = .8; d <= far; d += .8) { const px = me.x + dx * d, pz = me.z + dz * d; if (by && this.o.blocked(px, pz)) return false; for (const p of folk) { const n = Math.hypot(p.x + (p.vx || 0) * d / v - px, p.z + (p.vz || 0) * d / v - pz); if (n < 2 && n < Math.hypot(p.x - me.x, p.z - me.z)) return false; } } return true; };
    if (free(0)) return this.side = 0; const one = this.side || 1; for (const by of [.2, .4, .6, .85, 1.1, 1.35]) for (const q of [one, -one]) if (free(by * q)) { this.side = q; return by * q; } return 0;
  }
  // Long enough to read what stands there.
  reading() { return Math.max(1.8, Math.min(this.slow ? 14 : 9, (document.getElementById('sheet').innerText.length || 0) * (this.slow ? .045 : .035))); }
  answer(m, s) {
    const box = document.getElementById('sheet'), keys = [...box.querySelectorAll('[data-key]')], ch = m.busy && !s.mind && s.choices; if (ch && keys.length === ch.length) { const i = ch.findIndex(c => !c.id && !c.rule && !c.miss && !c.back); return this.press(keys[Math.max(0, i)]); }
    this.press(m.busy && s.talk ? keys[0] : box.querySelector('[data-esc]') || box.querySelector('.go') || keys[0]);
  }
  // The button lights up before it is pressed, so that he sees which one it was.
  press(b) { if (b && this.slow && !b.classList.contains('chosen')) { for (const q of document.querySelectorAll('#sheet .chosen')) q.classList.remove('chosen'); b.classList.add('chosen'); b.scrollIntoView({ block: 'nearest' }); this.wait = this.reading() - 1; return; } this.wait = 0; b?.click(); }
}
