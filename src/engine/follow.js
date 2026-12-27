// The view that follows by itself, for whoever plays with the walking keys alone.
// While he walks it swings behind him, and bends a little toward the way that the arrows show. When he stands, it turns to the next place, or to what he can do right here.
// Whoever turns the view himself, with the mouse, a finger or the arrow keys, always wins: the view stays as he left it, and it follows again only after he left it alone for a while. That while grows each time he steers, so it stays out of the way of someone who plays like that.
const REST = 6, MORE = 6, LONGEST = 45, near = a => Math.atan2(Math.sin(a), Math.cos(a));
export class Follow {
  constructor(ctl) { Object.assign(this, { ctl, wait: 0, times: 0, v: 0, still: 0, swing: false }); }
  // Someone turned the view himself. One movement of the hand counts once.
  steered(now) { if (now > (this.last ?? -9) + 1.5) this.times++; this.last = now; this.wait = now + Math.min(LONGEST, REST + MORE * (this.times - 1)); this.v = 0; this.swing = false; }
  // `o`: now, dt, moving, side (-1 to 1: how much he walks sideways), ahead (0 to 1: how much forward), dir (the yaw he walks in), to (the yaw of the next place, or null), eyes (he looks through his own eyes), calm
  tick(o) {
    const c = this.ctl; if (c.steer) { c.steer = 0; this.steered(o.now); } if (c.look) this.wait = Math.max(this.wait, o.now + REST); if (o.now < this.wait) return; let want = 0;
    const off = o.to == null ? null : near(o.to - c.yaw);
    if (o.moving) { this.still = 0; this.swing = false;
      if (Math.abs(o.side) > .2) { if (!o.eyes && o.ahead > -.3) want = Math.sin(near(o.dir - c.yaw)) * 1.5; } // walking to the side, the view comes around behind him
      else if (off != null && o.ahead > .5 && Math.abs(off) < 1) want = Math.max(-1.6, Math.min(1.6, off * 2)); // on the way there, a small correction. Whoever walks somewhere else is left alone
    } else { this.still += o.dt; /* he stands, or walks against a wall */ if (off != null && this.still > .7) { if (Math.abs(off) > .45) this.swing = true; else if (Math.abs(off) < .04) this.swing = false; if (this.swing) want = Math.max(-1.7, Math.min(1.7, off * 2.2)); } }
    if (o.calm) want *= .5; this.v += (want - this.v) * Math.min(1, o.dt * (want ? 5 : 12)); if (Math.abs(this.v) < .002) return; c.yaw += this.v * o.dt; if (!o.eyes || !o.moving) c.pitch += (.05 - c.pitch) * Math.min(1, o.dt * 1.2);
  }
}
