// B4: Subtle physical string trembling for the kinor (7 strings) and nevel (12 strings).
// Plain ES module, zero external dependencies; takes Three.js from `w.THREE` (or passed `THREE`).
// Standing-wave transverse oscillation pinned cleanly at bridge (v=0) and crossbar (v=1),
// fast natural gut damping, zero per-frame allocations inside tick(dt).

const PI = Math.PI;
const { sin, cos, exp, min, max, abs } = Math;
const TOTAL_SLOTS = 19; // slots 0..6 = kinor (7 strings), slots 7..18 = nevel (12 strings)

// Realistic physical defaults (in amos; 1 amah = 48 cm, so 0.0056 amah ≈ 2.7 mm faint peak tremble).
const PRESETS = {
  kinor: {
    slotOffset: 0,
    count: 7,
    baseAmp: 0.0056,
    maxAmp: 0.0085,
    freqLow: 58,
    freqHigh: 96,
    decayLow: 2.7,
    decayHigh: 4.3,
  },
  nevel: {
    slotOffset: 7,
    count: 12,
    baseAmp: 0.0062,
    maxAmp: 0.0092,
    freqLow: 46,
    freqHigh: 88,
    decayLow: 2.2,
    decayHigh: 3.9,
  },
};

// Create a reusable zero-allocation string rig state for a kinor (7) or nevel (12).
export function createStringRig(kind = 'kinor', overrides = {}) {
  const base = PRESETS[kind] || PRESETS.kinor;
  const count = min(12, overrides.count ?? base.count);
  const slotOffset = overrides.slotOffset ?? base.slotOffset;
  const amp = new Float32Array(count);
  const phase = new Float32Array(count);
  const freq = new Float32Array(count);
  const decay = new Float32Array(count);
  const qDelay = new Float32Array(count);
  const qStrength = new Float32Array(count);
  const qActive = new Uint8Array(count);

  for (let i = 0; i < count; i++) {
    const t = count > 1 ? i / (count - 1) : 0;
    freq[i] = base.freqLow + (base.freqHigh - base.freqLow) * t;
    decay[i] = base.decayLow + (base.decayHigh - base.decayLow) * t;
    phase[i] = i * 1.13;
  }

  return {
    kind,
    slotOffset,
    count,
    baseAmp: overrides.baseAmp ?? base.baseAmp,
    maxAmp: overrides.maxAmp ?? base.maxAmp,
    amp,
    phase,
    freq,
    decay,
    qDelay,
    qStrength,
    qActive,
    lastNote: -1,
    lastHandX: 0,
    hadHand: false,
  };
}

// Excite a single string `index` (0..count-1) with normalized strength (default 1.0).
export function pluck(rig, index, strength = 1.0) {
  if (!rig || index < 0 || index >= rig.count) return;
  const add = rig.baseAmp * max(0.15, min(1.5, strength));
  const next = Math.hypot(rig.amp[index] * 0.65, add);
  rig.amp[index] = min(rig.maxAmp, next);
  rig.phase[index] = (rig.phase[index] % (PI * 2)) * 0.25 + index * 0.37;
}

// Queue a gentle directional strum across all strings (dir: +1 bass->treble, -1 treble->bass).
export function strum(rig, dir = 1, strength = 0.92, spreadSec = 0.085) {
  if (!rig) return;
  const n = rig.count;
  const step = n > 1 ? spreadSec / (n - 1) : 0;
  for (let i = 0; i < n; i++) {
    const order = dir >= 0 ? i : (n - 1 - i);
    rig.qActive[i] = 1;
    rig.qDelay[i] = order * step;
    const accent = 0.82 + 0.24 * sin((i / max(1, n - 1)) * PI);
    rig.qStrength[i] = strength * accent;
  }
}

// Advance standing-wave physics for one rig and mirror into shared GPU uniform arrays (zero allocations).
export function updateStrings(rig, dt, sharedAmp = null, sharedPhase = null) {
  if (!rig || dt < 0) return;
  const stepDt = min(0.05, dt);
  const n = rig.count;
  const off = rig.slotOffset;
  for (let i = 0; i < n; i++) {
    if (stepDt > 0) {
      if (rig.qActive[i]) {
        rig.qDelay[i] -= stepDt;
        if (rig.qDelay[i] <= 0) {
          rig.qActive[i] = 0;
          pluck(rig, i, rig.qStrength[i]);
        }
      }
      const a = rig.amp[i];
      if (a > 1e-6) {
        rig.phase[i] += rig.freq[i] * stepDt;
        if (rig.phase[i] > 6283.185) rig.phase[i] -= 6283.185;
        const next = a * exp(-rig.decay[i] * stepDt);
        rig.amp[i] = next < 2e-5 ? 0 : next;
      } else if (a !== 0) {
        rig.amp[i] = 0;
      }
    }
    if (sharedAmp && off + i < sharedAmp.length) sharedAmp[off + i] = rig.amp[i];
    if (sharedPhase && off + i < sharedPhase.length) sharedPhase[off + i] = rig.phase[i];
  }
}

// Patch a MeshStandardMaterial via onBeforeCompile using shared 19-slot GPU uniform arrays.
export function bindStringMaterial(material, uniforms, cacheKey = 'b4-strings-shared') {
  if (!material || !uniforms || material.userData._b4StringBound) return () => {};
  const prevCompile = material.onBeforeCompile;
  const prevKey = material.customProgramCacheKey;

  material.userData._b4StringBound = true;
  material.onBeforeCompile = (shader, renderer) => {
    if (prevCompile) prevCompile(shader, renderer);
    shader.uniforms.uStrAmp = uniforms.uStrAmp;
    shader.uniforms.uStrPhase = uniforms.uStrPhase;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
attribute vec2 aString;
uniform float uStrAmp[${TOTAL_SLOTS}];
uniform float uStrPhase[${TOTAL_SLOTS}];
varying float vStrShimmer;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
vStrShimmer = 0.0;
if (aString.x >= -0.25) {
  int si = int(clamp(floor(aString.x + 0.5), 0.0, ${TOTAL_SLOTS - 1}.0));
  float sv = clamp(aString.y, 0.0, 1.0);
  float sAmp = uStrAmp[si];
  if (sAmp > 0.00001) {
    float sPh = uStrPhase[si];
    float env1 = sin(3.14159265 * sv);
    float env2 = sin(6.28318530 * sv);
    // Faint standing-wave transverse tremble: exact zero at bridge (0) and crossbar (1)
    transformed.z += sAmp * (env1 * sin(sPh) + 0.22 * env2 * sin(sPh * 2.02 + 0.7));
    transformed.x += sAmp * 0.28 * env1 * cos(sPh * 1.01 + 0.4);
    vStrShimmer = env1 * clamp(sAmp / 0.006, 0.0, 1.0);
  }
}`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vStrShimmer;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
diffuseColor.rgb *= (1.0 + 0.08 * vStrShimmer);`
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
roughnessFactor = clamp(roughnessFactor - 0.10 * vStrShimmer, 0.18, 1.0);`
      );
  };
  material.customProgramCacheKey = () => cacheKey;
  material.needsUpdate = true;

  return () => {
    delete material.userData._b4StringBound;
    material.onBeforeCompile = prevCompile;
    material.customProgramCacheKey = prevKey;
    material.needsUpdate = true;
  };
}

// The strings of all the players tremble with each note of the song. `song` is MUSIC of src/people/instruments.js.
export function install(song) {
  const amp = new Float32Array(TOTAL_SLOTS), phase = new Float32Array(TOTAL_SLOTS);
  const uniforms = { uStrAmp: { value: amp }, uStrPhase: { value: phase } };
  const kinor = createStringRig('kinor'), nevel = createStringRig('nevel');
  let last = song.n;
  return {
    bind(material) { bindStringMaterial(material, uniforms); },
    tick(dt) {
      if (song.song && song.n !== last) {
        const way = song.n % 2 ? 1 : -1;
        strum(kinor, way, 0.95, 0.08);
        strum(nevel, -way, 0.9, 0.11);
      }
      last = song.n;
      updateStrings(kinor, dt, amp, phase);
      updateStrings(nevel, dt, amp, phase);
    },
  };
}
