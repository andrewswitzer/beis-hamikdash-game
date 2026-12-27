// B1: Animals that live — organic life movements and grounded foot-planting kinematics
// Enhances the game's existing 8 animal types (lamb, ewe, ram, goat, bull, cow, calf, dove)
// without altering their meshes, sizes, or materials. Zero allocations inside tick().

const CM = 1 / 51.3;
const PI = Math.PI;
const TAU = PI * 2;
const { sin, cos, abs, max, min, sqrt, hypot, atan2, acos, pow } = Math;

const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const ease = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const wrapPi = a => atan2(sin(a), cos(a));

// Deterministic PRNG (Mulberry32) — fixed seeds, zero allocations
function nextRand(st) {
  let t = (st.seed = (st.seed + 0x6D2B79F5) | 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function seedFrom(val) {
  let h = (Math.floor(val * 10007) ^ 0x9E3779B9) | 0;
  h = Math.imul(h ^ (h >>> 16), 0x85EBCA6B);
  h = Math.imul(h ^ (h >>> 13), 0xC2B2AE35);
  return (h ^ (h >>> 16)) >>> 0 || 1;
}

// Asymmetric physiological breathing waveform in [-1, 1]:
// smooth inhale (~42%), soft peak, relaxed exhale (~42%), calm trough pause (~16%)
function breathWave(phase) {
  const u = phase - Math.floor(phase);
  if (u < 0.42) {
    const s = u / 0.42;
    return -1 + 2 * (s * s * (3 - 2 * s));
  }
  if (u < 0.84) {
    const s = (u - 0.42) / 0.42;
    return 1 - 2 * (s * s * (3 - 2 * s));
  }
  const s = (u - 0.84) / 0.16;
  return -1 + 0.04 * sin(s * PI);
}

// Sculpted hoof-tip horizontal offsets (cm) relative to each lower-leg bone joint (measured from figures/*.js)
// Leg order: 0=FL(3,4), 1=FR(5,6), 2=BL(7,8), 3=BR(9,10)
const FOOT_LOCAL_X_CM = {
  lamb: [1.47, 1.47, 2.64, 2.64],
  goat: [1.47, 1.47, 2.64, 2.64],
  bull: [3.15, 3.15, 8.13, 8.13],
  donkey: [2.2, 2.2, 5.2, 5.2],
};

// 4-beat lateral walk lift order: BL(0.00) -> FL(0.25) -> BR(0.50) -> FR(0.75)
const WALK_OFFSETS = [0.25, 0.75, 0.0, 0.5];
const TROT_OFFSETS = [0.0, 0.5, 0.5, 0.0];
const LEG_BONES = [
  [3, 4, true, -1],   // Front Left
  [5, 6, true, 1],    // Front Right
  [7, 8, false, -1],  // Back Left
  [9, 10, false, 1],  // Back Right
];

// Species-specific life & gait profiles (all 8 required animals + nanny/kid fallback)
const SPECIES = {
  lamb: {
    base: 'lamb', big: false, ruminant: true,
    breathHz: 0.42, breathY: 0.015, breathZ: 0.025,
    headOmega: 4.8, neckOmega: 3.4, headMaxYaw: 0.90, headTiltAmt: 0.16,
    sniffChance: 0.30, sniffDepth: 0.68,
    earBasePerk: 0.04, earSwivelAmt: 0.38, earFlickRate: 0.22,
    tailType: 'wool', tailOmega: 9.0, tailDamp: 3.6, tailSway: 0.18,
    chewHz: 1.38, chewPitch: 0.036, chewRoll: 0.027, chewYaw: 0.016, chewBout: [6.5, 12], chewPause: [3.2, 5.8],
    shiftAmtZ: 1.25, shiftRoll: 0.028, idleStepInterval: [8, 14],
    stepFrac: 0.27, liftFrac: 0.18, dutyWalk: 0.70, trotSpeed: 3.6,
  },
  ewe: {
    base: 'lamb', big: false, ruminant: true,
    breathHz: 0.35, breathY: 0.016, breathZ: 0.025,
    headOmega: 4.1, neckOmega: 2.9, headMaxYaw: 0.82, headTiltAmt: 0.14,
    sniffChance: 0.24, sniffDepth: 0.64,
    earBasePerk: 0.02, earSwivelAmt: 0.36, earFlickRate: 0.18,
    tailType: 'wool', tailOmega: 8.5, tailDamp: 3.8, tailSway: 0.16,
    chewHz: 1.24, chewPitch: 0.034, chewRoll: 0.025, chewYaw: 0.014, chewBout: [7.5, 14], chewPause: [3.0, 5.6],
    shiftAmtZ: 1.35, shiftRoll: 0.026, idleStepInterval: [9, 15],
    stepFrac: 0.26, liftFrac: 0.17, dutyWalk: 0.71, trotSpeed: 3.5,
  },
  ram: {
    base: 'lamb', big: false, ruminant: true,
    breathHz: 0.30, breathY: 0.018, breathZ: 0.027,
    headOmega: 3.1, neckOmega: 2.2, headMaxYaw: 0.76, headTiltAmt: 0.10,
    sniffChance: 0.16, sniffDepth: 0.54,
    earBasePerk: 0.06, earSwivelAmt: 0.32, earFlickRate: 0.16,
    tailType: 'wool', tailOmega: 8.0, tailDamp: 3.8, tailSway: 0.17,
    chewHz: 1.12, chewPitch: 0.032, chewRoll: 0.022, chewYaw: 0.013, chewBout: [8, 13], chewPause: [3.6, 6.8],
    shiftAmtZ: 1.45, shiftRoll: 0.029, idleStepInterval: [10, 17],
    stepFrac: 0.27, liftFrac: 0.17, dutyWalk: 0.71, trotSpeed: 3.8,
  },
  goat: {
    base: 'goat', big: false, ruminant: true,
    breathHz: 0.39, breathY: 0.016, breathZ: 0.024,
    headOmega: 5.8, neckOmega: 4.1, headMaxYaw: 0.94, headTiltAmt: 0.18,
    sniffChance: 0.28, sniffDepth: 0.64,
    earBasePerk: 0.10, earSwivelAmt: 0.44, earFlickRate: 0.25,
    tailType: 'goat', tailOmega: 15.0, tailDamp: 4.5, tailSway: 0.28,
    chewHz: 1.42, chewPitch: 0.036, chewRoll: 0.028, chewYaw: 0.017, chewBout: [6.5, 12], chewPause: [2.8, 5.5],
    shiftAmtZ: 1.15, shiftRoll: 0.026, idleStepInterval: [7.5, 14],
    stepFrac: 0.28, liftFrac: 0.19, dutyWalk: 0.69, trotSpeed: 3.8,
  },
  bull: {
    base: 'bull', big: true, ruminant: true,
    breathHz: 0.24, breathY: 0.017, breathZ: 0.026,
    headOmega: 2.4, neckOmega: 1.75, headMaxYaw: 0.70, headTiltAmt: 0.09,
    sniffChance: 0.14, sniffDepth: 0.44,
    earBasePerk: 0.03, earSwivelAmt: 0.36, earFlickRate: 0.20,
    tailType: 'bull', tailOmega: 6.2, tailDamp: 2.4, tailSway: 0.26,
    chewHz: 0.98, chewPitch: 0.030, chewRoll: 0.023, chewYaw: 0.014, chewBout: [9, 16], chewPause: [3.8, 7.2],
    shiftAmtZ: 2.3, shiftRoll: 0.024, idleStepInterval: [11, 18],
    stepFrac: 0.26, liftFrac: 0.15, dutyWalk: 0.72, trotSpeed: 4.6,
  },
  cow: {
    base: 'bull', big: true, ruminant: true,
    breathHz: 0.27, breathY: 0.017, breathZ: 0.026,
    headOmega: 2.8, neckOmega: 2.0, headMaxYaw: 0.74, headTiltAmt: 0.11,
    sniffChance: 0.18, sniffDepth: 0.48,
    earBasePerk: 0.02, earSwivelAmt: 0.38, earFlickRate: 0.22,
    tailType: 'bull', tailOmega: 6.5, tailDamp: 2.5, tailSway: 0.28,
    chewHz: 1.04, chewPitch: 0.032, chewRoll: 0.024, chewYaw: 0.015, chewBout: [10, 17], chewPause: [3.5, 6.5],
    shiftAmtZ: 2.1, shiftRoll: 0.024, idleStepInterval: [10, 17],
    stepFrac: 0.26, liftFrac: 0.15, dutyWalk: 0.72, trotSpeed: 4.4,
  },
  calf: {
    base: 'bull', big: true, ruminant: true,
    breathHz: 0.45, breathY: 0.018, breathZ: 0.028,
    headOmega: 5.0, neckOmega: 3.6, headMaxYaw: 0.88, headTiltAmt: 0.17,
    sniffChance: 0.26, sniffDepth: 0.56,
    earBasePerk: 0.08, earSwivelAmt: 0.44, earFlickRate: 0.28,
    tailType: 'bull', tailOmega: 9.5, tailDamp: 3.1, tailSway: 0.30,
    chewHz: 1.46, chewPitch: 0.035, chewRoll: 0.026, chewYaw: 0.016, chewBout: [6, 11], chewPause: [2.8, 5.2],
    shiftAmtZ: 1.65, shiftRoll: 0.030, idleStepInterval: [7.5, 13],
    stepFrac: 0.27, liftFrac: 0.18, dutyWalk: 0.69, trotSpeed: 3.4,
  },
  dove: {
    base: 'dove', big: false, ruminant: false,
    breathHz: 0.62, breathY: 0.024, breathZ: 0.030,
  },
};
SPECIES.nanny = SPECIES.goat;
SPECIES.kid = SPECIES.goat;

// Implicit 2nd-order damped spring writing directly into flat Float64Array slots (zero allocations)
function springSlot(arr, idxVal, idxVel, target, omega, zeta, dt) {
  const v0 = arr[idxVal], d0 = arr[idxVel];
  const f = 1 + 2 * dt * zeta * omega;
  const oo = omega * omega;
  const hoo = dt * oo;
  const hhoo = dt * hoo;
  const detInv = 1 / (f + hhoo);
  arr[idxVal] = (f * v0 + dt * d0 + hhoo * target) * detInv;
  arr[idxVel] = (d0 + hoo * (target - v0)) * detInv;
}

// Per-animal state allocated ONCE on registration (never inside tick hot path)
function createAnimalState(g, indexHint) {
  const u = g.userData;
  const sp = SPECIES[u.name] || SPECIES[u.kind] || SPECIES.lamb;
  const seed = seedFrom((u.phase || 0) + (indexHint || 0) * 1.73 + 3.17);
  const st = {
    seed,
    sp,
    kind: u.kind || sp.base,
    name: u.name || u.kind || 'lamb',
    initialized: false,
    stamp: -1,
    t: 0,
    prevX: g.position.x,
    prevY: g.position.y,
    prevZ: g.position.z,
    prevYaw: g.rotation.y,
    vx: 0,
    vz: 0,
    speed: 0,
    smoothSpeed: 0,
    yawRate: 0,
    moveAmt: 0,
    gaitPhase: 0,
    breathPhase: 0,
    // Flat spring buffer (zero GC):
    // 0,1: neckYaw | 2,3: headYaw | 4,5: neckPitch | 6,7: headPitch | 8,9: headRoll
    // 10,11: earLYaw | 12,13: earLPitch | 14,15: earRYaw | 16,17: earRPitch
    // 18,19: tailX | 20,21: tailZ | 22,23: shiftZ | 24,25: bodyDrop | 26,27: bodyPitch
    s: new Float64Array(28),
    gazeYaw: 0,
    gazePitch: 0,
    gazeRoll: 0,
    gazeTimer: 1.5,
    sniffState: 0,
    sniffTimer: 5,
    sniffAmt: 0,
    attAmt: 0,
    attTimer: 0,
    attCooldown: 2.5,
    attYaw: 0,
    attPitch: 0,
    chewOn: 1,
    chewTimer: 7,
    chewPhase: 0,
    chewEnv: 0,
    swallowProg: 0,
    blinkTimer: 2.5,
    blinkProg: 0,
    lickTimer: 9,
    lickProg: 0,
    earTimer0: 1.2, earYawT0: 0, earPitchT0: 0,
    earTimer1: 2.1, earYawT1: 0, earPitchT1: 0,
    flickTimer0: 4.5, flickProg0: 0,
    flickTimer1: 6.2, flickProg1: 0,
    swatTimer: 5.5,
    swatProg: 0,
    swatDir: 1,
    shiftTarget: 0,
    shiftTimer: 4.0,
    idleStepLeg: -1,
    idleStepT: 0,
    idleStepTimer: 7.0,
    idleStepOffX: 0,
    idleStepOffZ: 0,
    // Dove-specific state
    doveYaw: 0, doveYawT: 0,
    dovePitch: 0, dovePitchT: 0,
    doveRoll: 0, doveRollT: 0,
    doveGazeTimer: 0.9,
    dovePeckState: 0,
    dovePeckTimer: 3.0,
    dovePeckAmt: 0,
    dovePeckTapPhase: 0,
    doveWingTimer: 3.5,
    doveWingProg: 0,
    doveBobPhase: 0,
    own: new Float64Array(13),
    legs: null,
    origHigh: u.high,
  };

  // Seed initial timers deterministically so neighboring animals move naturally out of phase
  st.breathPhase = nextRand(st);
  st.gaitPhase = nextRand(st);
  st.gazeTimer = 0.9 + nextRand(st) * 2.1;
  st.gazeYaw = (nextRand(st) - 0.5) * (sp.headMaxYaw || 0.7) * 1.15;
  st.gazeRoll = st.gazeYaw * (sp.headTiltAmt || 0.14);
  st.s[0] = st.gazeYaw * 0.44;
  st.s[2] = st.gazeYaw * 0.56;
  st.s[8] = st.gazeRoll;
  st.sniffTimer = 3.2 + nextRand(st) * 5.2;
  st.attCooldown = 3.0 + nextRand(st) * 4.5;
  st.chewOn = nextRand(st) < 0.75 ? 1 : 0;
  st.chewTimer = 3.5 + nextRand(st) * 6.5;
  st.chewPhase = nextRand(st) * TAU;
  st.chewEnv = st.chewOn ? 0.85 : 0;
  st.blinkTimer = 1.0 + nextRand(st) * 4.0;
  st.lickTimer = 6.0 + nextRand(st) * 11.0;
  st.earTimer0 = 0.6 + nextRand(st) * 2.2;
  st.earTimer1 = 0.9 + nextRand(st) * 2.5;
  st.flickTimer0 = 1.8 + nextRand(st) * 4.5;
  st.flickTimer1 = 2.4 + nextRand(st) * 5.0;
  st.swatTimer = 2.0 + nextRand(st) * 5.0;
  st.swatDir = nextRand(st) < 0.5 ? -1 : 1;
  st.shiftTimer = 2.0 + nextRand(st) * 4.0;
  st.shiftTarget = (nextRand(st) - 0.5) * 1.6;
  st.idleStepTimer = 4.0 + nextRand(st) * 7.0;
  st.doveGazeTimer = 0.4 + nextRand(st) * 1.2;
  st.dovePeckTimer = 1.8 + nextRand(st) * 3.5;
  st.doveWingTimer = 2.0 + nextRand(st) * 4.0;
  st.doveBobPhase = nextRand(st) * TAU;

  if (st.kind !== 'dove' && u.bones && u.bones.length >= 14) {
    const b = u.bones;
    const fxArr = FOOT_LOCAL_X_CM[st.kind] || FOOT_LOCAL_X_CM.lamb;
    const legs = [];
    for (let i = 0; i < 4; i++) {
      const [ui, li, isFront, side] = LEG_BONES[i];
      const bu = b[ui], bl = b[li];
      const kx = bl.position.x, ky = bl.position.y;
      const kneeRestY = u.high + bu.position.y + bl.position.y;
      const fx = fxArr[i] * CM;
      const fy = -kneeRestY;
      const L1 = hypot(kx, ky);
      const L2 = hypot(fx, fy);
      const a1_0 = atan2(ky, kx);
      const a2_0 = atan2(fy, fx);
      const restFootX = bu.position.x + kx + fx;
      const restFootZ = bu.position.z + bl.position.z;
      const restHipY = u.high + bu.position.y;
      legs.push({
        ui, li, isFront, side,
        hipX: bu.position.x, hipY: bu.position.y, hipZ: bu.position.z,
        kx, ky, fx, fy, L1, L2, a1_0, a2_0,
        restFootX, restFootZ, restHipY,
        planted: true,
        inSwing: false,
        swingT: 0,
        swingDur: 0.25,
        stepLift: 0,
        anchorX: 0, anchorY: 0, anchorZ: 0,
        liftX: 0, liftY: 0, liftZ: 0,
        targetX: 0, targetY: 0, targetZ: 0,
        curX: 0, curY: 0, curZ: 0,
        // Per-leg spatial ground height cache (avoids 90 phys.floor queries/frame!)
        flX: 1e9, flZ: 1e9, flY: 0,
      });
    }
    st.legs = legs;
  }

  return st;
}

export function install(w, options = {}) {
  const THREE = w.THREE;
  const quality = options && options.quality != null ? clamp(Number(options.quality), 0, 2) : 2;
  // Pre-allocated scratch math objects (ZERO allocations inside tick!)
  const _m4 = new THREE.Matrix4();
  const _v0 = new THREE.Vector3();
  const _v1 = new THREE.Vector3();

  const states = new WeakMap();
  let known = 0;
  const active = [];
  let frameStamp = 0;
  let globalClock = 0;

  // Raw terrain floor query
  function rawGroundY(x, z, refY, usePhys) {
    if (usePhys && w.phys && typeof w.phys.floor === 'function') {
      const fy = w.phys.floor(x, z, refY + 1.5);
      if (fy != null && abs(fy - refY) < 0.85) return fy;
    }
    return refY;
  }

  // Spatially cached per-leg floor lookup: re-queries w.phys.floor only when foot moves > 0.14 amos
  function legGroundY(leg, x, z, refY, usePhys) {
    if (!usePhys || !w.phys || typeof w.phys.floor !== 'function') return refY;
    const dx = x - leg.flX, dz = z - leg.flZ;
    if (dx * dx + dz * dz < 0.02 && abs(leg.flY - refY) < 0.85) return leg.flY;
    const fy = w.phys.floor(x, z, refY + 1.5);
    const y = (fy != null && abs(fy - refY) < 0.85) ? fy : refY;
    leg.flX = x; leg.flZ = z; leg.flY = y;
    return y;
  }

  function registerAnimal(g, idxHint) {
    let st = states.get(g);
    if (!st) {
      st = createAnimalState(g, idxHint != null ? idxHint : known++);
      states.set(g, st);
    }
    return st;
  }

  function getRestFootWorld(g, leg, out, usePhys) {
    const sc = g.scale.x;
    const lx = leg.restFootX * sc;
    const lz = leg.restFootZ * sc;
    const cy = cos(g.rotation.y), sy = sin(g.rotation.y);
    const wx = g.position.x + cy * lx + sy * lz;
    const wz = g.position.z - sy * lx + cy * lz;
    const wy = legGroundY(leg, wx, wz, g.position.y, usePhys);
    out.set(wx, wy, wz);
    return out;
  }

  function resetAnchors(g, st, usePhys) {
    if (!st.legs) return;
    for (let i = 0; i < 4; i++) {
      const leg = st.legs[i];
      leg.flX = 1e9; // force fresh floor lookup on reset
      getRestFootWorld(g, leg, _v0, usePhys);
      leg.planted = true;
      leg.inSwing = false;
      leg.swingT = 0;
      leg.anchorX = leg.liftX = leg.targetX = leg.curX = _v0.x;
      leg.anchorY = leg.liftY = leg.targetY = leg.curY = _v0.y;
      leg.anchorZ = leg.liftZ = leg.targetZ = leg.curZ = _v0.z;
    }
  }

  // Exact analytical 2-bone IK + lateral abduction roll in b[0] local space
  function solveLegIK(b, invB0, leg, wx, wy, wz) {
    _v1.set(wx, wy, wz).applyMatrix4(invB0);
    const dx = _v1.x - leg.hipX;
    const dy = _v1.y - leg.hipY;
    const dz = _v1.z - leg.hipZ;

    const negDy = dy < -0.02 ? -dy : 0.02;
    const rYZ = hypot(negDy, dz);
    const rx = clamp(atan2(-dz, negDy), -0.42, 0.42);

    const px = dx;
    const py = -rYZ;
    const L1 = leg.L1, L2 = leg.L2;
    const minD = abs(L1 - L2) + 0.02 * (L1 + L2);
    const maxD = (L1 + L2) * 0.9985;
    const dist = clamp(hypot(px, py), minD, maxD);
    const phi = atan2(py, px);

    const cosAlpha = clamp((L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), -1, 1);
    const cosGamma = clamp((L1 * L1 + L2 * L2 - dist * dist) / (2 * L1 * L2), -1, 1);
    const alpha = acos(cosAlpha);
    const bend = PI - acos(cosGamma);

    let a1, a2;
    if (leg.isFront) {
      a1 = phi + alpha;
      a2 = a1 - bend;
    } else {
      a1 = phi - alpha;
      a2 = a1 + bend;
    }

    const theta1 = wrapPi(a1 - leg.a1_0);
    const theta2 = wrapPi((a2 - leg.a2_0) - theta1);

    b[leg.ui].rotation.set(rx, 0, theta1);
    b[leg.li].rotation.set(0, 0, theta2);
  }

  // Calm, brief curiosity toward nearby player/viewer (glances gently, then looks away naturally)
  function updateAttention(g, st, dt, opts) {
    const u = g.userData;
    const sp = st.sp;
    let tx = 0, ty = 0, tz = 0, hasTarget = false, forced = false;

    if (u.watch) {
      tx = u.watch.x; ty = u.watch.y; tz = u.watch.z;
      hasTarget = true; forced = true;
    } else if (opts && opts.attentionTarget) {
      tx = opts.attentionTarget.x; ty = opts.attentionTarget.y; tz = opts.attentionTarget.z;
      hasTarget = true;
    } else {
      const me = w.me;
      const dm = me ? hypot(me.x - g.position.x, me.z - g.position.z) : 999;
      if (dm < 9.0) {
        tx = me.x; ty = (me.eyeY ?? me.y ?? g.position.y) + 2.6 * (w.scale || 1); tz = me.z;
        hasTarget = true;
      } else if (w.cam) {
        const cp = w.cam.position;
        const dc = hypot(cp.x - g.position.x, cp.z - g.position.z);
        if (dc < 6.0) {
          tx = cp.x; ty = cp.y; tz = cp.z;
          hasTarget = true;
        }
      }
    }

    if (hasTarget) {
      const dx = tx - g.position.x, dz = tz - g.position.z;
      const dist = hypot(dx, dz);
      const cy = cos(g.rotation.y), sy = sin(g.rotation.y);
      const lx = cy * dx - sy * dz;
      const lz = sy * dx + cy * dz;
      const yaw = atan2(-lz, lx);
      const headH = g.position.y + (sp.big ? 116 : 72) * CM * g.scale.x;
      const pitch = atan2(ty - headH, max(1.0, dist));

      if (abs(yaw) < 1.85 && dist > 0.6) {
        if (forced) {
          st.attYaw = clamp(yaw, -sp.headMaxYaw, sp.headMaxYaw);
          st.attPitch = clamp(pitch * 0.42, -0.25, 0.25);
          st.attAmt += (0.85 - st.attAmt) * min(1, dt * 3.0);
          return;
        }
        if (st.attTimer > 0) {
          st.attTimer -= dt;
          st.attYaw = clamp(yaw, -sp.headMaxYaw, sp.headMaxYaw);
          st.attPitch = clamp(pitch * 0.38, -0.20, 0.20);
          st.attAmt += (0.68 - st.attAmt) * min(1, dt * 2.5);
        } else {
          st.attAmt += (0 - st.attAmt) * min(1, dt * 2.4);
          if ((st.attCooldown -= dt) <= 0) {
            st.attTimer = 1.7 + nextRand(st) * 1.1;
            st.attCooldown = 7.5 + nextRand(st) * 5.0;
          }
        }
        return;
      }
    }
    st.attAmt += (0 - st.attAmt) * min(1, dt * 2.5);
  }

  // ---- DOVE ANIMATION ----
  function animateDove(g, st, dt, t) {
    const u = g.userData;
    const b = u.bones;
    const sp = st.sp;
    const f = u.fly || 0;
    const fold = 1 - f;
    const sc = g.scale.x;

    const dx = g.position.x - st.prevX;
    const dz = g.position.z - st.prevZ;
    const distMoved = hypot(dx, dz);
    if (!st.initialized || dt > 0.25 || distMoved > 1.2 * sc) {
      st.prevX = g.position.x; st.prevY = g.position.y; st.prevZ = g.position.z;
      st.prevYaw = g.rotation.y;
      st.speed = 0; st.smoothSpeed = 0;
      st.initialized = true;
    } else if (dt > 1e-5) {
      st.speed = distMoved / dt;
      st.smoothSpeed += (st.speed - st.smoothSpeed) * min(1, dt * 10);
      st.prevX = g.position.x; st.prevY = g.position.y; st.prevZ = g.position.z;
      st.prevYaw = g.rotation.y;
    }

    const walkAmt = fold * clamp(max(u.k || 0, st.smoothSpeed / max(0.32, 0.48 * sc)), 0, 1);
    const idleAmt = fold * (1 - walkAmt);

    // Soft chest breathing
    st.breathPhase += dt * sp.breathHz * (1 + 0.25 * walkAmt + 0.5 * f);
    const br = breathWave(st.breathPhase);

    // Crisp avian saccadic gaze snaps & curious sideways head tilts
    if ((st.doveGazeTimer -= dt) <= 0) {
      const r = nextRand(st);
      if (r < 0.26) {
        st.doveYawT = (nextRand(st) - 0.5) * 0.20;
        st.doveRollT = (nextRand(st) - 0.5) * 0.12;
        st.dovePitchT = 0.04 + (nextRand(st) - 0.5) * 0.14;
      } else {
        const side = nextRand(st) < 0.5 ? -1 : 1;
        st.doveYawT = side * (0.32 + nextRand(st) * 0.58);
        st.doveRollT = side * (0.18 + nextRand(st) * 0.24);
        st.dovePitchT = (nextRand(st) - 0.42) * 0.26;
      }
      st.doveGazeTimer = 0.55 + nextRand(st) * 1.55;
    }

    const snap = 1 - Math.exp(-dt * 21);
    st.doveYaw += (st.doveYawT * fold - st.doveYaw) * snap;
    st.doveRoll += (st.doveRollT * idleAmt - st.doveRoll) * snap;
    st.dovePitch += (st.dovePitchT * fold - st.dovePitch) * snap;

    // Calm pecking bouts while perched/standing
    if (idleAmt > 0.5) {
      if ((st.dovePeckTimer -= dt) <= 0) {
        if (st.dovePeckState === 0) {
          st.dovePeckState = 1;
          st.dovePeckTimer = 1.6 + nextRand(st) * 1.5;
          st.dovePeckTapPhase = 0;
        } else {
          st.dovePeckState = 0;
          st.dovePeckTimer = 2.6 + nextRand(st) * 4.2;
        }
      }
    } else {
      st.dovePeckState = 0;
    }
    const wantPeck = st.dovePeckState === 1 && idleAmt > 0.5 ? 1 : 0;
    st.dovePeckAmt += (wantPeck - st.dovePeckAmt) * min(1, dt * 6.5);
    if (st.dovePeckAmt > 0.05) st.dovePeckTapPhase += dt * 7.5;
    const peckTap = st.dovePeckAmt * pow(max(0, sin(st.dovePeckTapPhase)), 2);

    // Subtle folded wing-settle / feather-shrug (flush against upper back, never sticking out!)
    if (idleAmt > 0.45 && st.dovePeckAmt < 0.2) {
      if (st.doveWingProg > 0) {
        st.doveWingProg += dt * 1.4;
        if (st.doveWingProg >= 1) st.doveWingProg = 0;
      } else if ((st.doveWingTimer -= dt) <= 0) {
        st.doveWingProg = 0.001;
        st.doveWingTimer = 3.5 + nextRand(st) * 4.8;
      }
    } else {
      st.doveWingProg = 0;
    }
    const wp = st.doveWingProg;
    const wingShrug = wp > 0
      ? (sin(wp * PI) * 0.65 + sin(wp * PI * 2) * 0.35 * (1 - wp)) * idleAmt
      : 0;

    // Classic avian walking head-bob (thrust forward, hold steady) + gentle waddle
    if (walkAmt > 0.02) {
      const stepStride = 0.16 * sc;
      st.doveBobPhase += (distMoved > 1e-5 ? distMoved / stepStride : dt * 3.2 * walkAmt) * TAU;
    }
    const bobU = (st.doveBobPhase / TAU) - Math.floor(st.doveBobPhase / TAU);
    const headBobX = walkAmt * (bobU < 0.34
      ? -1 + 2 * ease(bobU / 0.34)
      : 1 - 2 * ((bobU - 0.34) / 0.66));
    const waddleRoll = walkAmt * sin(st.doveBobPhase * 0.5) * 0.07;
    const stepBounce = walkAmt * abs(sin(st.doveBobPhase * 0.5)) * 0.010;

    const bodyPitch = -0.34 * st.dovePeckAmt - 0.14 * peckTap + 0.016 * br * idleAmt + 0.16 * f;
    const brY = 1 + br * sp.breathY * fold;
    const brZ = 1 + br * sp.breathZ * fold;

    // Pin dove feet strictly to ground under BOTH bodyPitch AND brY breathing scale
    const fpx = 1.4 * CM, fpy = -10.8 * CM;
    const cP = cos(bodyPitch), sP = sin(bodyPitch);
    const sfy = fpy * brY;
    const pinX = (fpx - (fpx * cP - sfy * sP)) * fold;
    const pinY = (fpy - (fpx * sP + sfy * cP)) * fold;

    b[0].position.set(
      pinX,
      u.high + pinY + stepBounce - f * cos(t * 24) * 0.03,
      0
    );
    b[0].rotation.set(waddleRoll, 0, bodyPitch);
    b[0].scale.set(1, brY, brZ);

    const headYaw = st.doveYaw * (1 - st.dovePeckAmt * 0.85);
    const headRoll = st.doveRoll * (1 - st.dovePeckAmt * 0.9);
    const headPitch = st.dovePitch * (1 - st.dovePeckAmt) - 0.72 * st.dovePeckAmt - 0.42 * peckTap - 0.022 * br * idleAmt;
    b[1].rotation.set(headRoll, headYaw, headPitch);
    b[1].position.set((7.0 + 1.85 * headBobX) * CM, 3.5 * CM, 0);

    // Sleekly folded wings flush against upper flanks; subtle upward feather-settle shrug
    const beat = sin(t * 24 + (u.phase || 0)) * f;
    for (let wi = 0; wi < 2; wi++) {
      const n = wi === 0 ? 2 : 4;
      const side = wi === 0 ? -1 : 1;
      b[n].rotation.order = 'YXZ';
      const liftX = side * (0.42 * fold - 0.13 * wingShrug + (-0.9 * beat + 0.1 * f));
      const tuckY = side * (-1.49 * fold + 0.035 * wingShrug);
      const liftZ = 0.08 * wingShrug - 0.012 * br * idleAmt;
      b[n].rotation.set(liftX, tuckY, liftZ);
      b[n + 1].rotation.set(
        side * (-0.5 * sin(t * 24 + (u.phase || 0) - 1) * f - 0.08 * wingShrug),
        side * (-0.08 * fold - 0.05 * wingShrug),
        0
      );
      b[n].scale.set(1, 1, 1 - 0.46 * fold + 0.035 * wingShrug);
    }

    b[6].rotation.set(
      -waddleRoll * 0.55,
      0,
      -0.12 * st.dovePeckAmt - 0.05 * peckTap - 0.03 * br * idleAmt + 0.08 * wingShrug + 0.2 * f * sin(t * 3)
    );
    b[6].scale.set(1, 1, 1 + 0.8 * f + 0.13 * wingShrug);
  }

  // ---- QUADRUPED ANIMATION (lamb, ewe, ram, goat, bull, cow, calf) ----
  function animateQuadruped(g, st, dt, t, opts) {
    const u = g.userData;
    const b = u.bones;
    const sp = st.sp;
    const s = st.s;
    const sc = g.scale.x;
    const legs = st.legs;
    const legLenLocal = legs[0].L1 + legs[0].L2;
    const legLenWorld = legLenLocal * sc;
    const usePhys = quality >= 2;
    const camDist = w.cam ? w.cam.position.distanceTo(g.position) : 8;
    const useIK = quality === 2 ? camDist < 48 : quality === 1 ? camDist < 28 : (st.moveAmt > 0.05 && camDist < 24);

    // The game has just given the animal its own walk. Keep that pose: people lead animals faster than the foot planting below can follow.
    const own = st.own;
    own[0] = b[0].position.y; own[1] = b[0].position.z;
    own[2] = b[0].rotation.x; own[3] = b[0].rotation.y; own[4] = b[0].rotation.z;
    for (let n = 3; n < 11; n++) own[n + 2] = b[n].rotation.z;

    // 1. Measure real world velocity & detect teleports cleanly
    const dx = g.position.x - st.prevX;
    const dz = g.position.z - st.prevZ;
    const distMoved = hypot(dx, dz);
    const dYaw = wrapPi(g.rotation.y - st.prevYaw);
    const teleportDist = max(0.85 * legLenWorld, 0.72 * sc);

    if (!st.initialized || dt > 0.25 || distMoved > teleportDist) {
      st.prevX = g.position.x; st.prevY = g.position.y; st.prevZ = g.position.z;
      st.prevYaw = g.rotation.y;
      st.vx = 0; st.vz = 0; st.speed = 0; st.smoothSpeed = 0; st.yawRate = 0;
      s[24] = (sp.big ? 1.1 : 0.65) * CM;
      s[25] = 0;
      resetAnchors(g, st, usePhys);
      st.initialized = true;
    } else if (dt > 1e-5) {
      const ivx = dx / dt, ivz = dz / dt;
      st.vx += (ivx - st.vx) * min(1, dt * 14);
      st.vz += (ivz - st.vz) * min(1, dt * 14);
      st.speed = distMoved / dt;
      st.smoothSpeed += (st.speed - st.smoothSpeed) * min(1, dt * 8);
      st.yawRate += (dYaw / dt - st.yawRate) * min(1, dt * 8);
      st.prevX = g.position.x; st.prevY = g.position.y; st.prevZ = g.position.z;
      st.prevYaw = g.rotation.y;
    }

    const moving = st.smoothSpeed > 0.06 * sc || abs(st.yawRate) > 0.14;
    const wantMove = clamp(st.smoothSpeed / max(0.2, 0.55 * sc), 0, 1);
    st.moveAmt += (wantMove - st.moveAmt) * min(1, dt * 6);
    const idleAmt = 1 - st.moveAmt;
    const walk = ease(st.moveAmt * 1.5); // 1: the game's own walk, 0: standing with planted feet
    if (walk > 0.5) resetAnchors(g, st, usePhys);
    const fast = ease((st.smoothSpeed / sc - sp.trotSpeed) / 2.2) * st.moveAmt;

    // 2. Physiological breathing
    st.breathPhase += dt * sp.breathHz * (1 + 0.35 * st.moveAmt + 0.45 * fast);
    const br = breathWave(st.breathPhase);

    // 3. Standing weight shift & calm occasional hoof lift/resettle
    if (idleAmt > 0.7 && st.idleStepLeg < 0) {
      if ((st.shiftTimer -= dt) <= 0) {
        st.shiftTarget = (nextRand(st) - 0.5) * 2.0;
        st.shiftTimer = 3.5 + nextRand(st) * 5.0;
      }
      if ((st.idleStepTimer -= dt) <= 0 && st.sniffAmt < 0.2) {
        st.idleStepLeg = Math.floor(nextRand(st) * 4);
        st.idleStepT = 0;
        st.idleStepOffX = (nextRand(st) - 0.5) * 4.0 * CM * sc;
        st.idleStepOffZ = (nextRand(st) - 0.5) * 2.8 * CM * sc;
        st.idleStepTimer = sp.idleStepInterval[0] + nextRand(st) * (sp.idleStepInterval[1] - sp.idleStepInterval[0]);
      }
    } else if (idleAmt <= 0.5) {
      st.idleStepLeg = -1;
      st.idleStepT = 0;
    }

    let shiftGoal = st.shiftTarget * idleAmt;
    if (st.idleStepLeg >= 0) {
      st.idleStepT += dt / 1.55;
      if (st.idleStepT >= 1) {
        st.idleStepLeg = -1;
        st.idleStepT = 0;
      } else {
        const legSide = legs[st.idleStepLeg].side;
        const unloadEnv = sin(clamp(st.idleStepT / 0.88, 0, 1) * PI);
        shiftGoal = -legSide * 1.15 * unloadEnv;
      }
    }
    springSlot(s, 22, 23, shiftGoal, 1.9, 0.92, dt);
    const shiftNorm = s[22];

    // 4. World-space foot-plant anchoring & 4-beat lateral walk scheduler
    const stepRadius = sp.stepFrac * legLenWorld;
    const duty = sp.dutyWalk - 0.14 * fast;
    const swingFrac = 1 - duty;
    const stepLiftBase = sp.liftFrac * legLenWorld * (1 + 0.35 * fast);

    if (moving) {
      const turnTravel = abs(dYaw) * (sp.big ? 0.55 : 0.28) * sc;
      const travel = distMoved + turnTravel;
      const cycleLen = (2 * stepRadius) / duty;
      st.gaitPhase = (st.gaitPhase + travel / max(0.05, cycleLen)) % 1;
    }

    const cycleSpeed = max(0.35, st.smoothSpeed) * duty / max(0.08, 2 * stepRadius);
    const nominalSwingDur = clamp(swingFrac / max(0.3, cycleSpeed), 0.14, 0.40);

    for (let i = 0; i < 4; i++) {
      const leg = legs[i];
      getRestFootWorld(g, leg, _v0, usePhys);
      const rxW = _v0.x, ryW = _v0.y, rzW = _v0.z;
      const errDist = hypot(leg.anchorX - rxW, leg.anchorZ - rzW);

      if (moving) {
        const off = WALK_OFFSETS[i] * (1 - fast) + TROT_OFFSETS[i] * fast;
        let lp = st.gaitPhase - off;
        if (lp < 0) lp += 1;
        const wantSwing = lp < swingFrac;
        const pairPlanted = legs[i ^ 1].planted;

        if (leg.planted) {
          const enteredSwing = wantSwing && !leg.inSwing;
          const overStretched = (errDist > stepRadius * 1.12 && pairPlanted) || (errDist > stepRadius * 1.32);
          if ((enteredSwing && (pairPlanted || fast > 0.5)) || overStretched) {
            leg.planted = false;
            leg.swingT = 0;
            leg.swingDur = nominalSwingDur;
            leg.stepLift = stepLiftBase;
            leg.liftX = leg.anchorX; leg.liftY = leg.anchorY; leg.liftZ = leg.anchorZ;
          }
          // Planted anchor stays strictly fixed in world space -> 0.00 mm foot slide!
          leg.curX = leg.anchorX;
          leg.curY = leg.anchorY;
          leg.curZ = leg.anchorZ;
        }
        leg.inSwing = wantSwing;

        if (!leg.planted) {
          leg.swingT += dt / max(0.10, leg.swingDur);
          const uT = clamp(leg.swingT, 0, 1);
          const spd = hypot(st.vx, st.vz);
          const leadDist = min(stepRadius * 0.82, spd * (0.48 * duty / max(0.3, cycleSpeed)));
          let ldx = 0, ldz = 0;
          if (spd > 0.05) {
            ldx = (st.vx / spd) * leadDist;
            ldz = (st.vz / spd) * leadDist;
          }
          const remT = (1 - uT) * leg.swingDur;
          const tx = rxW + st.vx * remT * 0.36 + ldx;
          const tz = rzW + st.vz * remT * 0.36 + ldz;
          const ty = legGroundY(leg, tx, tz, g.position.y, usePhys);
          leg.targetX = tx; leg.targetY = ty; leg.targetZ = tz;

          const su = ease(uT);
          const lagU = su * 0.62 + pow(uT, 1.35) * 0.38;
          leg.curX = leg.liftX + (tx - leg.liftX) * lagU;
          leg.curZ = leg.liftZ + (tz - leg.liftZ) * lagU;
          const baseY = leg.liftY + (ty - leg.liftY) * su;
          leg.curY = baseY + sin(PI * pow(uT, 0.84)) * leg.stepLift;

          if (leg.swingT >= 1) {
            leg.planted = true;
            leg.swingT = 0;
            leg.anchorX = leg.curX = tx;
            leg.anchorY = leg.curY = ty;
            leg.anchorZ = leg.curZ = tz;
          }
        }
      } else {
        leg.inSwing = false;
        if (!leg.planted) {
          leg.swingT += dt / max(0.18, leg.swingDur);
          const uT = clamp(leg.swingT, 0, 1);
          const su = ease(uT);
          leg.curX = leg.liftX + (leg.targetX - leg.liftX) * su;
          leg.curZ = leg.liftZ + (leg.targetZ - leg.liftZ) * su;
          leg.curY = leg.liftY + (leg.targetY - leg.liftY) * su + sin(PI * pow(uT, 0.85)) * leg.stepLift;
          if (leg.swingT >= 1) {
            leg.planted = true;
            leg.swingT = 0;
            leg.anchorX = leg.curX = leg.targetX;
            leg.anchorY = leg.curY = leg.targetY;
            leg.anchorZ = leg.curZ = leg.targetZ;
          }
        } else if (errDist > 0.14 * legLenWorld) {
          let anySwing = false;
          for (let j = 0; j < 4; j++) if (!legs[j].planted) anySwing = true;
          if (!anySwing) {
            leg.planted = false;
            leg.swingT = 0;
            leg.swingDur = 0.28;
            leg.stepLift = 0.11 * legLenWorld;
            leg.liftX = leg.anchorX; leg.liftY = leg.anchorY; leg.liftZ = leg.anchorZ;
            leg.targetX = rxW; leg.targetY = ryW; leg.targetZ = rzW;
          }
          leg.curX = leg.anchorX; leg.curY = leg.anchorY; leg.curZ = leg.anchorZ;
        } else if (st.idleStepLeg === i && st.idleStepT > 0.28 && st.idleStepT < 0.82) {
          const uT = clamp((st.idleStepT - 0.28) / 0.54, 0, 1);
          const su = ease(uT);
          const tx = rxW + st.idleStepOffX;
          const tz = rzW + st.idleStepOffZ;
          const ty = legGroundY(leg, tx, tz, g.position.y, usePhys);
          if (uT < 0.08) { leg.liftX = leg.anchorX; leg.liftY = leg.anchorY; leg.liftZ = leg.anchorZ; }
          leg.curX = leg.liftX + (tx - leg.liftX) * su;
          leg.curZ = leg.liftZ + (tz - leg.liftZ) * su;
          leg.curY = leg.liftY + (ty - leg.liftY) * su + sin(PI * uT) * 0.12 * legLenWorld;
          if (uT > 0.94) {
            leg.anchorX = tx; leg.anchorY = ty; leg.anchorZ = tz;
          }
        } else {
          leg.curX = leg.anchorX;
          leg.curY = leg.anchorY;
          leg.curZ = leg.anchorZ;
        }
      }
    }

    // 5. Physically grounded 2-pass body height + exact 2-bone leg IK
    const cy = cos(g.rotation.y), sy = sin(g.rotation.y);
    const brScaleY = 1 + br * sp.breathY;
    const brScaleZ = 1 + br * sp.breathZ;
    const softBase = (sp.big ? 1.15 : 0.65) * CM;
    const maxSafeDrop = 0.13 * legLenLocal;
    let frontDrop = 0, backDrop = 0;

    for (let i = 0; i < 4; i++) {
      const leg = legs[i];
      // Include planted legs AND legs approaching touchdown (smooth seamless weight transfer!)
      const touchW = leg.planted ? 1 : clamp((leg.swingT - 0.72) / 0.28, 0, 1);
      if (touchW <= 0) continue;
      const wdx = leg.curX - g.position.x;
      const wdz = leg.curZ - g.position.z;
      const lx = (cy * wdx - sy * wdz) / sc;
      const lz = (sy * wdx + cy * wdz) / sc;
      const horiz = hypot(lx - leg.hipX, lz - leg.hipZ);
      const maxReach = (leg.L1 + leg.L2) * 0.988;
      const availY = maxReach > horiz ? sqrt(maxReach * maxReach - horiz * horiz) : maxReach * 0.85;
      const floorDelta = (leg.curY - g.position.y) / sc;
      const maxHipAboveBase = availY * brScaleY + floorDelta;
      const neededDrop = clamp(leg.restHipY - maxHipAboveBase, 0, maxSafeDrop) * touchW;
      if (leg.isFront) frontDrop = max(frontDrop, neededDrop);
      else backDrop = max(backDrop, neededDrop);
    }

    const avgDrop = clamp(max(softBase, max(frontDrop, backDrop)), softBase, maxSafeDrop);
    const hipSpan = max(0.3, legs[0].hipX - legs[2].hipX);
    const supportPitch = clamp((backDrop - frontDrop) / hipSpan, -0.055, 0.055);

    springSlot(s, 24, 25, avgDrop, 22.0, 0.95, dt);
    springSlot(s, 26, 27, supportPitch, 12.0, 0.92, dt);

    const gaitRad = st.gaitPhase * TAU;
    const walkRoll = sin(gaitRad) * 0.025 * st.moveAmt;
    const walkYaw = cos(gaitRad) * 0.022 * st.moveAmt;
    const bodyRoll = shiftNorm * sp.shiftRoll * idleAmt + walkRoll;
    const bodyZ = shiftNorm * sp.shiftAmtZ * CM * idleAmt - sin(gaitRad) * (sp.big ? 1.3 : 0.65) * CM * st.moveAmt;
    const breathRise = br * (sp.big ? 0.5 : 0.3) * CM * idleAmt;

    b[0].position.set(0, u.high - s[24] + breathRise, bodyZ);
    b[0].rotation.set(bodyRoll, walkYaw, s[26] + sin(gaitRad * 2) * 0.011 * st.moveAmt);
    b[0].scale.set(1, brScaleY, brScaleZ);

    if (useIK) {
      // Pass 1: exact transform into b[0] space and check planted + approaching-touchdown reach
      b[0].updateWorldMatrix(true, false);
      _m4.copy(b[0].matrixWorld).invert();
      let extraDrop = 0;
      for (let i = 0; i < 4; i++) {
        const leg = legs[i];
        const reachW = leg.planted ? 1 : clamp((leg.swingT - 0.72) / 0.28, 0, 1);
        if (reachW <= 0) continue;
        _v1.set(leg.curX, leg.curY, leg.curZ).applyMatrix4(_m4);
        const ldx = _v1.x - leg.hipX;
        const ldy = _v1.y - leg.hipY;
        const ldz = _v1.z - leg.hipZ;
        const maxR = (leg.L1 + leg.L2) * 0.992;
        const dSq = ldx * ldx + ldy * ldy + ldz * ldz;
        if (dSq > maxR * maxR) {
          const hSq = ldx * ldx + ldz * ldz;
          if (hSq < maxR * maxR - 1e-4) {
            const availNegDy = sqrt(maxR * maxR - hSq);
            const needLocal = ((-ldy) - availNegDy) * reachW;
            if (needLocal > 0) extraDrop = max(extraDrop, needLocal * brScaleY);
          }
        }
      }
      // Pass 2: lower b[0] by exact shortfall so ZERO planted or landing hooves ever clamp!
      if (extraDrop > 1e-5) {
        const capped = min(extraDrop + 0.002, maxSafeDrop);
        b[0].position.y -= capped;
        b[0].updateMatrix();
        b[0].matrixWorld.multiplyMatrices(b[0].parent.matrixWorld, b[0].matrix);
        _m4.copy(b[0].matrixWorld).invert();
      }
      for (let i = 0; i < 4; i++) {
        const leg = legs[i];
        solveLegIK(b, _m4, leg, leg.curX, leg.curY, leg.curZ);
      }
    } else {
      const p = st.gaitPhase * TAU;
      for (let i = 0; i < 4; i++) {
        const leg = legs[i];
        const q = p + WALK_OFFSETS[i] * TAU;
        const sw = max(0, sin(q)) * st.moveAmt;
        const a = cos(q) * 0.30 * st.moveAmt;
        b[leg.ui].rotation.set(0, 0, a + (leg.isFront ? sw * 0.28 : -sw * 0.12));
        b[leg.li].rotation.set(0, 0, (leg.isFront ? -1.0 : 0.8) * sw);
      }
    }

    if (walk > 0) {
      const o = 1 - walk, p = b[0].position, q = b[0].rotation;
      p.y = p.y * o + own[0] * walk; p.z = p.z * o + own[1] * walk;
      q.set(q.x * o + own[2] * walk, q.y * o + own[3] * walk, q.z * o + own[4] * walk);
      for (let n = 3; n < 11; n++) {
        const l = b[n].rotation;
        l.set(l.x * o, l.y * o, l.z * o + own[n + 2] * walk);
      }
    }

    // 6. Organic Head Turns, Player Attention & Gentle Sniffing
    updateAttention(g, st, dt, opts);

    if (idleAmt > 0.55) {
      if ((st.sniffTimer -= dt) <= 0) {
        if (st.sniffState === 0 && st.attAmt < 0.25 && nextRand(st) < sp.sniffChance) {
          st.sniffState = 1;
          st.sniffTimer = 2.4 + nextRand(st) * 2.2;
        } else {
          st.sniffState = 0;
          st.sniffTimer = 4.2 + nextRand(st) * 6.5;
        }
      }
    } else {
      st.sniffState = 0;
    }
    const wantSniff = st.sniffState === 1 && idleAmt > 0.55 && st.attAmt < 0.3 ? 1 : 0;
    st.sniffAmt += (wantSniff - st.sniffAmt) * min(1, dt * 1.9);

    if ((st.gazeTimer -= dt) <= 0) {
      const r = nextRand(st);
      const prevYaw = st.gazeYaw;
      if (r < 0.20 || st.moveAmt > 0.4) {
        st.gazeYaw = (nextRand(st) - 0.5) * 0.26;
        st.gazePitch = (nextRand(st) - 0.5) * 0.10;
        st.gazeRoll = (nextRand(st) - 0.5) * 0.06;
      } else {
        let ny = (nextRand(st) - 0.5) * 2.0 * sp.headMaxYaw;
        if (abs(ny - prevYaw) < 0.28) ny = clamp(-prevYaw * 0.85 + (nextRand(st) - 0.5) * 0.4, -sp.headMaxYaw, sp.headMaxYaw);
        st.gazeYaw = ny;
        st.gazePitch = (nextRand(st) - 0.44) * 0.22;
        st.gazeRoll = st.gazeYaw * sp.headTiltAmt + (nextRand(st) - 0.5) * 0.07;
      }
      if (abs(st.gazeYaw - prevYaw) > 0.32 && st.blinkProg <= 0) st.blinkProg = 0.001;
      st.gazeTimer = 1.9 + nextRand(st) * 3.0;
    }

    const turnLook = clamp(st.yawRate * 0.42, -0.5, 0.5) * st.moveAmt;
    const freeYaw = st.gazeYaw * (1 - st.sniffAmt * 0.7) * (1 - st.moveAmt * 0.65) + turnLook;
    const totalYaw = freeYaw * (1 - st.attAmt) + st.attYaw * st.attAmt;
    const totalPitch = (st.gazePitch * idleAmt) * (1 - st.attAmt) + st.attPitch * st.attAmt;
    const totalRoll = (st.gazeRoll * (1 - st.sniffAmt * 0.8)) * (1 - st.attAmt) + (-st.attYaw * sp.headTiltAmt * 0.85) * st.attAmt;

    const neckPitchGoal = totalPitch * 0.5 - st.sniffAmt * sp.sniffDepth
      - br * (sp.big ? 0.015 : 0.019) * idleAmt
      + sin(gaitRad * 2 + 0.4) * (sp.big ? 0.045 : 0.055) * st.moveAmt;
    const headPitchGoal = totalPitch * 0.5 + st.sniffAmt * (sp.sniffDepth * 0.36 + 0.045 * sin(t * 5.2))
      - 0.03 + br * (sp.big ? 0.011 : 0.015) * idleAmt
      - sin(gaitRad * 2 + 0.4) * (sp.big ? 0.032 : 0.040) * st.moveAmt;

    springSlot(s, 0, 1, totalYaw * 0.44, sp.neckOmega, 0.92, dt);
    springSlot(s, 2, 3, totalYaw * 0.56, sp.headOmega, 0.90, dt);
    springSlot(s, 4, 5, neckPitchGoal, sp.neckOmega * 0.95, 0.94, dt);
    springSlot(s, 6, 7, headPitchGoal, sp.headOmega * 0.95, 0.92, dt);
    springSlot(s, 8, 9, totalRoll, sp.headOmega * 0.85, 0.92, dt);

    // 7. Calm Cud-Chewing (ruminants: rhythmic figure-8 jaw/head micro-motion + swallow pause)
    let chewPitch = 0, chewRoll = 0, chewYaw = 0, swallowDip = 0;
    if (sp.ruminant) {
      const canChew = st.moveAmt < 0.35 && st.sniffAmt < 0.25;
      if ((st.chewTimer -= dt) <= 0) {
        if (st.chewOn) {
          st.chewOn = 0;
          st.swallowProg = 0.001;
          st.chewTimer = sp.chewPause[0] + nextRand(st) * (sp.chewPause[1] - sp.chewPause[0]);
        } else {
          st.chewOn = 1;
          st.chewTimer = sp.chewBout[0] + nextRand(st) * (sp.chewBout[1] - sp.chewBout[0]);
        }
      }
      const wantChew = (st.chewOn && canChew) ? 1 : 0;
      st.chewEnv += (wantChew - st.chewEnv) * min(1, dt * 3.5);
      if (st.chewEnv > 0.01) {
        st.chewPhase += dt * sp.chewHz * TAU;
        const cp = st.chewPhase;
        const stroke = sin(cp) + 0.28 * sin(cp * 2 - 0.5);
        const grind = sin(cp * 0.5 + 0.4);
        chewPitch = stroke * sp.chewPitch * st.chewEnv;
        chewRoll = (sin(cp + 0.9) * 0.7 + grind * 0.3) * sp.chewRoll * st.chewEnv;
        chewYaw = cos(cp + 0.3) * sp.chewYaw * st.chewEnv;
      }
      if (st.swallowProg > 0) {
        st.swallowProg += dt * 0.85;
        if (st.swallowProg >= 1) st.swallowProg = 0;
        else swallowDip = -0.045 * sin(st.swallowProg * PI);
      }
    }

    b[1].rotation.set(-bodyRoll * 0.45, s[0], s[4] + swallowDip - chewPitch * 0.22);
    b[2].rotation.set(s[8] + chewRoll, s[2] + chewYaw, s[6] + chewPitch);

    // 8. Independent Ear Swivels & Fly-Flicks (signed left/right axes)
    if ((st.earTimer0 -= dt) <= 0) {
      st.earYawT0 = (nextRand(st) - 0.45) * sp.earSwivelAmt * 2;
      st.earPitchT0 = (nextRand(st) - 0.5) * 0.26;
      st.earTimer0 = 1.2 + nextRand(st) * 2.8;
    }
    if ((st.earTimer1 -= dt) <= 0) {
      st.earYawT1 = (nextRand(st) - 0.45) * sp.earSwivelAmt * 2;
      st.earPitchT1 = (nextRand(st) - 0.5) * 0.26;
      st.earTimer1 = 1.3 + nextRand(st) * 3.0;
    }
    if (st.flickProg0 > 0) {
      st.flickProg0 += dt * 2.8;
      if (st.flickProg0 >= 1) st.flickProg0 = 0;
    } else if ((st.flickTimer0 -= dt) <= 0) {
      st.flickProg0 = 0.001;
      st.flickTimer0 = (2.2 + nextRand(st) * 5.0) / max(0.1, sp.earFlickRate * 5);
    }
    if (st.flickProg1 > 0) {
      st.flickProg1 += dt * 2.8;
      if (st.flickProg1 >= 1) st.flickProg1 = 0;
    } else if ((st.flickTimer1 -= dt) <= 0) {
      st.flickProg1 = 0.001;
      st.flickTimer1 = (2.5 + nextRand(st) * 5.2) / max(0.1, sp.earFlickRate * 5);
    }

    const attEarPerk = st.attAmt * 0.16;
    const attEarFwd = st.attAmt * 0.28;
    springSlot(s, 10, 11, -st.earYawT0 - attEarFwd, 9.5, 0.85, dt);
    springSlot(s, 12, 13, sp.earBasePerk + st.earPitchT0 + attEarPerk, 9.5, 0.85, dt);
    springSlot(s, 14, 15, st.earYawT1 + attEarFwd, 9.5, 0.85, dt);
    springSlot(s, 16, 17, -(sp.earBasePerk + st.earPitchT1 + attEarPerk), 9.5, 0.85, dt);

    const flick0 = st.flickProg0 > 0 ? sin(st.flickProg0 * PI * 4) * (1 - st.flickProg0) * 0.45 : 0;
    const flick1 = st.flickProg1 > 0 ? sin(st.flickProg1 * PI * 4) * (1 - st.flickProg1) * 0.45 : 0;
    const earBob = sin(gaitRad * 2 + 0.8) * 0.09 * st.moveAmt + chewPitch * 0.45;

    b[12].rotation.set(s[12] + flick0 + earBob - fast * 0.18, s[10] - flick0 * 0.45, 0);
    b[13].rotation.set(s[16] - flick1 - earBob + fast * 0.18, s[14] + flick1 * 0.45, 0);

    // 9. Natural Tail Sway & Fly-Swat
    if (st.swatProg > 0) {
      st.swatProg += dt * (sp.tailType === 'goat' ? 1.8 : sp.tailType === 'bull' ? 0.95 : 1.3);
      if (st.swatProg >= 1) st.swatProg = 0;
    } else if ((st.swatTimer -= dt) <= 0) {
      st.swatProg = 0.001;
      st.swatDir = nextRand(st) < 0.5 ? -1 : 1;
      st.swatTimer = (sp.tailType === 'goat' ? 3.0 : 4.0) + nextRand(st) * 5.8;
    }

    let tailGoalX = -bodyRoll * 1.4 - sin(gaitRad) * 0.14 * st.moveAmt;
    let tailGoalZ = -0.05 * st.moveAmt;
    if (sp.tailType === 'bull') {
      tailGoalX += sin(t * 1.4 + (u.phase || 0)) * 0.10;
      if (st.swatProg > 0) {
        const sw = sin(st.swatProg * PI * 2) * sin(st.swatProg * PI);
        tailGoalX += st.swatDir * sw * 0.60;
        tailGoalZ -= abs(sw) * 0.24;
      }
    } else if (sp.tailType === 'goat') {
      tailGoalX += sin(t * 2.1 + (u.phase || 0)) * 0.09;
      if (st.swatProg > 0) {
        tailGoalX += sin(st.swatProg * PI * 6) * sin(st.swatProg * PI) * 0.48;
        tailGoalZ += 0.14 * sin(st.swatProg * PI);
      }
    } else {
      tailGoalX += sin(t * 1.6 + (u.phase || 0)) * 0.08;
      if (st.swatProg > 0) {
        tailGoalX += sin(st.swatProg * PI * 4) * sin(st.swatProg * PI) * 0.28;
        tailGoalZ -= 0.10 * sin(st.swatProg * PI);
      }
    }

    springSlot(s, 18, 19, tailGoalX, sp.tailOmega, 0.55, dt);
    springSlot(s, 20, 21, tailGoalZ, sp.tailOmega * 0.85, 0.72, dt);
    b[11].rotation.set(s[18], s[18] * (sp.big ? 0.25 : 0.12), s[20]);

    // 10. Natural Eye Blinks & Rare Calm Lip-Licks
    if (st.blinkProg > 0) {
      st.blinkProg += dt * 5.8;
      if (st.blinkProg >= 1) st.blinkProg = 0;
    } else if ((st.blinkTimer -= dt) <= 0) {
      st.blinkProg = 0.001;
      st.blinkTimer = 2.6 + nextRand(st) * 4.5;
    }
    if (st.lickProg > 0) {
      st.lickProg += dt * 1.6;
      if (st.lickProg >= 1) st.lickProg = 0;
    } else if ((st.lickTimer -= dt) <= 0 && idleAmt > 0.5 && st.sniffAmt < 0.1) {
      st.lickProg = 0.001;
      st.lickTimer = 9.0 + nextRand(st) * 14.0;
    }
    const blinkVal = st.blinkProg > 0 ? sin(st.blinkProg * PI) : 0;
    const lickVal = st.lickProg > 0 ? sin(st.lickProg * PI) * 0.85 : 0;
    if (typeof u.face === 'function') u.face(blinkVal, lickVal);
  }

  function animate(g, dt, t, opts) {
    if (!g || !g.userData || !g.userData.bones) return;
    if (abs(g.quaternion.x) > 0.25 || abs(g.quaternion.z) > 0.25) return;
    const d = clamp(dt || 0, 0, 0.1);
    const st = registerAnimal(g);
    st.t = t != null ? t : st.t + d;
    if (st.kind === 'dove') animateDove(g, st, d, st.t);
    else animateQuadruped(g, st, d, st.t, opts);
  }

  function gatherLiveAnimals(busy) {
    active.length = 0;
    if (!busy && w.beast && w.beast.visible && w.beastAt !== 'lying' && w.beast.userData && w.beast.userData.bones) {
      active.push(w.beast);
    }
    const cBeasts = w.crowd && w.crowd.beasts;
    if (cBeasts) {
      for (let i = 0; i < cBeasts.length; i++) {
        const g = cBeasts[i] && cBeasts[i].g;
        if (g && g.visible && g.userData && g.userData.bones) active.push(g);
      }
    }
  }

  // After a scene has moved the animal, its feet are set down where it stands now.
  function reset(g) { const st = g && states.get(g); if (st?.initialized) { st.initialized = false; if (st.kind !== 'dove') g.userData.bones[0].scale.set(1, 1, 1); } }

  function tick(dt, busy) {
    const d = clamp(dt || 0, 0, 0.1);
    globalClock += d;
    frameStamp++;

    if (busy || w.beastAt === 'lying') reset(w.beast);
    gatherLiveAnimals(busy);

    for (let i = 0; i < active.length; i++) {
      const g = active[i];
      const st = registerAnimal(g);
      if (st.stamp === frameStamp) continue;
      st.stamp = frameStamp;
      if (quality === 0 && w.cam && w.cam.position.distanceTo(g.position) > 32 && ((frameStamp + i) & 1)) continue;
      st.t = globalClock;
      if (st.kind === 'dove') animateDove(g, st, d, globalClock);
      else animateQuadruped(g, st, d, globalClock, null);
    }
  }

  return { tick, reset };
}
