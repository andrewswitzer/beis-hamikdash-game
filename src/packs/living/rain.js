// B2: Rain and wet stone
// Plain ES module, no external dependencies, takes Three.js strictly from w.THREE.
//
// Features:
// - Four weather states: strength 0 (clear/dry), 1 (light drops), 2 (steady rain),
//   3 (downpour), transitioning slowly and smoothly via setStrength(n) & tick(dt).
// - Strict roof & indoor exclusion read automatically from w.plan (solid/boxes with
//   over:1, ceiling boxes, overhead architectural slabs/balconies/lintels, Heichal/Ulam
//   and Mishkan Ohel Moed) baked into a GPU roof/floor heightmap + O(1) CPU floor grid.
// - Near velocity-aligned tapered instanced raindrops (GPU-wrapped, natural crosswind
//   slant, soft bright tip + fading tail — zero frozen sticks, zero leaks under roofs).
// - Distant layered atmospheric rain veil cylinders aligned with wind + subtle winter
//   overcast sky dome.
// - Animated level-stone splashes (delicate concentric ripple rings + pinpoint bouncing
//   micro-droplets) placed O(1) on exposed walkable stone only.
// - Razor-thin glistening water streams with falling beads & soft base impact splashes
//   derived automatically from w.plan roof eaves.
// - Realistic porous wet-stone darkening, shallow puddles, micro-ripples & sky/fire
//   specular sheen that stay 100% dry under roofs/indoors and dry back cleanly at strength 0.
// - Halacha (Avos 5:5): Mizbeach fire burns undimmed & undampened, and its smoke rises
//   as a straight vertical column unbroken by wind or downpour.

const ROOF_Y_MIN = -10.0;
const ROOF_Y_RANGE = 160.0;
const FLOOR_Y_MIN = -20.0;
const FLOOR_Y_RANGE = 140.0;

// Deterministic Park-Miller PRNG
function makeRng(seed) {
  let s = (seed >>> 0) % 2147483647;
  if (s <= 0) s = 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function smoothstep(e0, e1, x) {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

// ---------------------------------------------------------------------------
// 1. AUTOMATIC ROOF, FLOOR & EAVE EXTRACTION FROM w.plan
// ---------------------------------------------------------------------------

function extractPlanGeometry(plan) {
  const roofs = [];
  const rawRoofs = [];
  const boxes = Array.isArray(plan?.boxes) ? plan.boxes : [];
  const solids = Array.isArray(plan?.solid) ? plan.solid : [];
  const walks = Array.isArray(plan?.walk) ? plan.walk : [];

  // Highest floor height underneath (x, z) below maxY
  const floorBelow = (x, z, maxY) => {
    let best = -1e9;
    for (let i = 0; i < walks.length; i++) {
      const wk = walks[i];
      if (x < wk.x0 || x > wk.x1 || z < wk.z0 || z > wk.z1) continue;
      if (wk.disc) {
        const dx = x - wk.disc.x;
        const dz = z - wk.disc.z;
        if (dx * dx + dz * dz > wk.disc.r * wk.disc.r) continue;
      }
      const fy = wk.slope
        ? wk.slope.y0 +
          (wk.slope.y1 - wk.slope.y0) *
            clamp((wk.slope.zLow - z) / (wk.slope.zLow - wk.slope.zHigh), 0, 1)
        : wk.at
        ? wk.at(x, z)
        : wk.y ?? 0;
      if (fy <= maxY && fy > best) best = fy;
    }
    return best > -1e8 ? best : 0;
  };

  // True if another architectural box sits solidly right beneath y0 (no walk-under air space)
  const hasSolidSupportBelow = (x, z, y0, skipBox) => {
    for (let i = 0; i < boxes.length; i++) {
      const b = boxes[i];
      if (b === skipBox) continue;
      if (x <= b.x0 + 0.05 || x >= b.x1 - 0.05 || z <= b.z0 + 0.05 || z >= b.z1 - 0.05) continue;
      if (b.y1 >= y0 - 2.2 && b.y0 < y0 - 0.1) return true;
    }
    return false;
  };

  // 1a. Every solid marked over:1 (includes all over:1 boxes, Beis HaMoked dome, Mishkan tent roof)
  for (let i = 0; i < solids.length; i++) {
    const s = solids[i];
    if (!s.over) continue;
    const dx = s.x1 - s.x0;
    const dz = s.z1 - s.z0;
    if (dx < 0.5 || dz < 0.5) continue;
    rawRoofs.push({
      x0: s.x0,
      x1: s.x1,
      z0: s.z0,
      z1: s.z1,
      y0: s.y0,
      y1: s.y1,
      source: 'solid-over',
      walkTop: !!s.walk,
    });
  }

  // 1b. Boxes marked over:1, ceiling material, or elevated overhead slabs with open air beneath
  //     (catches Ezras Nashim cedar balconies, Ulam ceiling & roof, Heichal roof, gate lintels,
  //      and Lishkas HaParvah rooftop slabs automatically without hardcoded coordinates).
  for (let i = 0; i < boxes.length; i++) {
    const b = boxes[i];
    const dx = b.x1 - b.x0;
    const dz = b.z1 - b.z0;
    const dy = b.y1 - b.y0;
    if (dx < 1.0 || dz < 1.0 || dy <= 0) continue;

    if (b.over || b.mat === 'ceiling') {
      rawRoofs.push({
        x0: b.x0,
        x1: b.x1,
        z0: b.z0,
        z1: b.z1,
        y0: b.y0,
        y1: b.y1,
        source: b.over ? 'box-over' : 'box-ceiling',
        walkTop: !!b.walk,
      });
      continue;
    }

    if (dx >= 2.4 && dz >= 2.4 && dy <= 28.0 && b.y0 >= 5.0) {
      const cx = 0.5 * (b.x0 + b.x1);
      const cz = 0.5 * (b.z0 + b.z1);
      const fBelow = floorBelow(cx, cz, b.y0 - 0.5);
      if (b.y0 - fBelow >= 4.5 && !hasSolidSupportBelow(cx, cz, b.y0, b)) {
        const isTallBuildingRoof = b.y0 >= 50.0 && dx >= 12.0 && dz >= 18.0;
        const inset = isTallBuildingRoof ? 0.35 : 0.0;
        rawRoofs.push({
          x0: b.x0 + inset,
          x1: b.x1 - inset,
          z0: b.z0 + inset,
          z1: b.z1 - inset,
          y0: b.y0,
          y1: b.y1,
          source: isTallBuildingRoof ? 'tall-roof' : 'overhead-slab',
          walkTop: !!b.walk,
        });
      }
    }
  }

  // Merge duplicate/coplanar roof boxes
  for (let i = 0; i < rawRoofs.length; i++) {
    const a = rawRoofs[i];
    if (a.x1 <= a.x0 + 0.1 || a.z1 <= a.z0 + 0.1) continue;
    let absorbed = false;
    for (let j = 0; j < roofs.length; j++) {
      const b = roofs[j];
      if (
        Math.abs(a.x0 - b.x0) < 0.35 &&
        Math.abs(a.x1 - b.x1) < 0.35 &&
        Math.abs(a.z0 - b.z0) < 0.35 &&
        Math.abs(a.z1 - b.z1) < 0.35 &&
        Math.abs(a.y0 - b.y0) < 3.0
      ) {
        b.x0 = Math.min(b.x0, a.x0);
        b.x1 = Math.max(b.x1, a.x1);
        b.z0 = Math.min(b.z0, a.z0);
        b.z1 = Math.max(b.z1, a.z1);
        b.y0 = Math.min(b.y0, a.y0);
        b.y1 = Math.max(b.y1, a.y1);
        b.walkTop = b.walkTop || a.walkTop;
        absorbed = true;
        break;
      }
    }
    if (!absorbed) roofs.push({ ...a });
  }

  const roofOver = (x, y, z) => {
    let best = -1e9;
    for (let i = 0; i < roofs.length; i++) {
      const r = roofs[i];
      if (x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1 && y < r.y0 + 0.15) {
        if (r.y0 > best) best = r.y0;
      }
    }
    return best;
  };

  const isUnderRoof = (x, y, z) => roofOver(x, y, z) > -1e8;

  const isInsideWall = (x, y, z, pad = 0.2) => {
    for (let i = 0; i < solids.length; i++) {
      const s = solids[i];
      if (s.over || s.walk || s.slope || s.fire) continue;
      if (s.y1 - s.y0 > 200) continue;
      if (s.round) {
        const dx = x - s.round.x;
        const dz = z - s.round.z;
        const rr = s.round.r + pad;
        if (dx * dx + dz * dz < rr * rr && y >= s.y0 && y <= s.y1) return true;
        continue;
      }
      if (
        x >= s.x0 - pad &&
        x <= s.x1 + pad &&
        z >= s.z0 - pad &&
        z <= s.z1 + pad &&
        y >= s.y0 &&
        y <= s.y1
      ) {
        return true;
      }
    }
    return false;
  };

  // Exact exposed level floor query (used once during grid bake and for public checks)
  const fireSpot = plan?.spots?.altarFire || null;
  const exposedLevelFloorExact = (x, z) => {
    let bestY = -1e9;
    let isSloped = false;
    for (let i = 0; i < walks.length; i++) {
      const wk = walks[i];
      if (x < wk.x0 || x > wk.x1 || z < wk.z0 || z > wk.z1) continue;
      if (wk.disc) {
        const dx = x - wk.disc.x;
        const dz = z - wk.disc.z;
        if (dx * dx + dz * dz > wk.disc.r * wk.disc.r) continue;
      }
      const fy = wk.slope
        ? wk.slope.y0 +
          (wk.slope.y1 - wk.slope.y0) *
            clamp((wk.slope.zLow - z) / (wk.slope.zLow - wk.slope.zHigh), 0, 1)
        : wk.at
        ? wk.at(x, z)
        : wk.y ?? 0;
      if (fy > bestY) {
        bestY = fy;
        isSloped = !!wk.slope;
      }
    }
    if (bestY < -1e8 || isSloped) return null;
    if (isUnderRoof(x, bestY + 0.35, z)) return null;
    if (isInsideWall(x, bestY + 0.65, z, 0.35)) return null;
    if (fireSpot) {
      const dfx = x - fireSpot.x;
      const dfz = z - fireSpot.z;
      if (dfx * dfx + dfz * dfz < 36.0 && bestY >= fireSpot.y - 1.5) return null;
    }
    if (x < -134.0 && z > 52.0 && z < 83.0 && bestY >= 20.0 && bestY < 90.0) return null;
    return bestY;
  };

  // Compute tight world bounds strictly enclosing EVERY extracted roof (never clipped by distant
  // city bounds such as z1=1060 in packs/city/layout.js!). For Bayis Sheini all roofs lie in
  // [-287..213] x [-115..385] -> padded [-303..229] x [-131..401] (~1.04 amah/texel at 512x512).
  let rx0 = 1e9, rx1 = -1e9, rz0 = 1e9, rz1 = -1e9;
  for (let i = 0; i < roofs.length; i++) {
    const r = roofs[i];
    if (r.x0 < rx0) rx0 = r.x0;
    if (r.x1 > rx1) rx1 = r.x1;
    if (r.z0 < rz0) rz0 = r.z0;
    if (r.z1 > rz1) rz1 = r.z1;
  }
  let bx0, bx1, bz0, bz1;
  if (rx0 < rx1 && rz0 < rz1) {
    const pad = 18;
    bx0 = rx0 - pad;
    bx1 = rx1 + pad;
    bz0 = rz0 - pad;
    bz1 = rz1 + pad;
  } else if (plan?.bounds) {
    bx0 = plan.bounds.x0 - 15;
    bx1 = plan.bounds.x1 + 15;
    bz0 = plan.bounds.z0 - 15;
    bz1 = plan.bounds.z1 + 15;
  } else {
    bx0 = -305;
    bx1 = 230;
    bz0 = -130;
    bz1 = 400;
  }
  const mapBounds = { x0: bx0, x1: bx1, z0: bz0, z1: bz1 };

  // Pre-bake O(1) exposed-floor grid (256x256, ~2.1 amah cells) so tick(dt) splash respawn
  // does zero loops over roofs/solids/walks -> < 0.02 ms/frame CPU!
  const gridN = 256;
  const exposedGrid = new Float32Array(gridN * gridN);
  const gdx = (bx1 - bx0) / gridN;
  const gdz = (bz1 - bz0) / gridN;
  for (let iz = 0; iz < gridN; iz++) {
    const wz = bz0 + (iz + 0.5) * gdz;
    const row = iz * gridN;
    for (let ix = 0; ix < gridN; ix++) {
      const wx = bx0 + (ix + 0.5) * gdx;
      const fy = exposedLevelFloorExact(wx, wz);
      exposedGrid[row + ix] = fy != null ? fy : -9999.0;
    }
  }

  const invW = gridN / (bx1 - bx0);
  const invD = gridN / (bz1 - bz0);
  const exposedLevelFloorFast = (x, z) => {
    const ix = Math.floor((x - bx0) * invW);
    const iz = Math.floor((z - bz0) * invD);
    if (ix < 0 || ix >= gridN || iz < 0 || iz >= gridN) return null;
    const y = exposedGrid[iz * gridN + ix];
    if (y < -5000.0) return null;
    // Double-check exact roof edge within the ~2-amah cell so splashes never land inside a roof!
    if (isUnderRoof(x, y + 0.35, z)) return null;
    return y;
  };

  // 1c. Extract real exposed roof eaves for thin roof-edge water streams
  const eaves = [];
  const rng = makeRng(271828);
  const edgeOffset = 0.24;

  for (let ri = 0; ri < roofs.length; ri++) {
    const r = roofs[ri];
    const wX = r.x1 - r.x0;
    const wZ = r.z1 - r.z0;
    if (wX < 3.0 || wZ < 3.0) continue;
    if (r.y0 < 8.0 || r.y0 > 46.0) continue;

    const edges = [
      { ax: 'x', fixed: r.z0, a0: r.x0 + 1.0, a1: r.x1 - 1.0, nx: 0, nz: -1 },
      { ax: 'x', fixed: r.z1, a0: r.x0 + 1.0, a1: r.x1 - 1.0, nx: 0, nz: 1 },
      { ax: 'z', fixed: r.x0, a0: r.z0 + 1.0, a1: r.z1 - 1.0, nx: -1, nz: 0 },
      { ax: 'z', fixed: r.x1, a0: r.z0 + 1.0, a1: r.z1 - 1.0, nx: 1, nz: 0 },
    ];

    // Check for an architectural fascia/cornice beam hanging just beneath this eave edge
    const fasciaBottomAt = (fx, fz, roofY0) => {
      let lowest = roofY0;
      for (let bi = 0; bi < boxes.length; bi++) {
        const b = boxes[bi];
        if (b.y0 < roofY0 - 2.4 || b.y0 >= roofY0 || b.y1 < roofY0 - 0.1) continue;
        if (fx >= b.x0 - 0.55 && fx <= b.x1 + 0.55 && fz >= b.z0 - 0.55 && fz <= b.z1 + 0.55) {
          if (b.y0 < lowest) lowest = b.y0;
        }
      }
      return lowest;
    };

    const baseEaveY = r.y0 + Math.min(0.35, (r.y1 - r.y0) * 0.35);

    for (let ei = 0; ei < edges.length; ei++) {
      const e = edges[ei];
      const len = e.a1 - e.a0;
      if (len < 2.2) continue;
      const step = len > 80 ? 5.6 : 3.8;
      const count = Math.max(1, Math.floor(len / step));
      for (let k = 0; k < count; k++) {
        const u = e.a0 + ((k + 0.2 + rng() * 0.6) / count) * len;
        const px = e.ax === 'x' ? u : e.fixed + e.nx * edgeOffset;
        const pz = e.ax === 'z' ? u : e.fixed + e.nz * edgeOffset;
        const lipX = e.ax === 'x' ? u : e.fixed - e.nx * 0.25;
        const lipZ = e.ax === 'z' ? u : e.fixed - e.nz * 0.25;
        const fasciaY = fasciaBottomAt(lipX, lipZ, r.y0);
        const eaveY = fasciaY < r.y0 - 0.05 ? fasciaY + 0.08 : baseEaveY;

        const testX = px + e.nx * 0.45;
        const testZ = pz + e.nz * 0.45;
        if (isUnderRoof(testX, r.y0 - 0.4, testZ)) continue;
        if (isInsideWall(testX, eaveY - 1.2, testZ, 0.25)) continue;
        if (isInsideWall(testX, eaveY + 1.5, testZ, 0.25)) continue;
        if (testX < -134.0 && testZ > 52.0 && testZ < 83.0 && eaveY > 20.0) continue;

        const landY = floorBelow(testX, testZ, eaveY - 2.0);
        const dropH = eaveY - landY;
        if (dropH < 4.5 || dropH > 36.0) continue;
        if (isInsideWall(testX, landY + 1.0, testZ, 0.35)) continue;
        if (isUnderRoof(testX, landY + 0.5, testZ)) continue;

        eaves.push({
          x: px + e.nx * 0.14,
          yTop: eaveY,
          yBot: landY + 0.02,
          z: pz + e.nz * 0.14,
          nx: e.nx,
          nz: e.nz,
          dropH,
          seed: rng(),
          weight: 0.68 + rng() * 0.55,
        });
      }
    }
  }

  return {
    roofs,
    eaves,
    mapBounds,
    roofOver,
    isUnderRoof,
    exposedLevelFloor: exposedLevelFloorFast,
    floorBelow,
  };
}

// Bake roofs + exposed floor heights + outdoor eave drip lines into an RGBA DataTexture.
// R: roof underside y0 (dilated 2 texels outward so LinearFilter never interpolates height with 0)
// G: roof shelter coverage (1 = under roof, 0 = open sky, ~0.5-amah smooth rain-shadow feather)
// B: outdoor eave drip-zone extra wetness (0..1 just outside roof edges)
// A: highest exposed floor height (so raindrops clip cleanly right at stone surfaces)
function buildRoofTexture(THREE, geom, size = 512) {
  const { roofs, mapBounds, floorBelow } = geom;
  const data = new Uint8Array(size * size * 4);
  const rawY = new Float32Array(size * size);
  const cov = new Float32Array(size * size);
  rawY.fill(-999);

  const dx = (mapBounds.x1 - mapBounds.x0) / size;
  const dz = (mapBounds.z1 - mapBounds.z0) / size;

  for (let ri = 0; ri < roofs.length; ri++) {
    const r = roofs[ri];
    const ix0 = Math.max(0, Math.floor((r.x0 - mapBounds.x0) / dx) - 1);
    const ix1 = Math.min(size - 1, Math.ceil((r.x1 - mapBounds.x0) / dx) + 1);
    const iz0 = Math.max(0, Math.floor((r.z0 - mapBounds.z0) / dz) - 1);
    const iz1 = Math.min(size - 1, Math.ceil((r.z1 - mapBounds.z0) / dz) + 1);

    for (let iz = iz0; iz <= iz1; iz++) {
      const wz = mapBounds.z0 + (iz + 0.5) * dz;
      const cz = clamp(Math.min(wz - r.z0, r.z1 - wz) / 0.5 + 0.5, 0, 1);
      if (cz <= 0) continue;
      for (let ix = ix0; ix <= ix1; ix++) {
        const wx = mapBounds.x0 + (ix + 0.5) * dx;
        const cx = clamp(Math.min(wx - r.x0, r.x1 - wx) / 0.5 + 0.5, 0, 1);
        const c = cx * cz;
        if (c <= 0) continue;
        const idx = iz * size + ix;
        if (c > cov[idx]) cov[idx] = c;
        if (r.y0 > rawY[idx]) rawY[idx] = r.y0;
      }
    }
  }

  // Dilate roofY0 outward by 2 texels and mark outdoor drip-line extra wetness band
  const dilY = new Float32Array(rawY);
  const drip = new Float32Array(size * size);
  for (let pass = 0; pass < 2; pass++) {
    const src = pass === 0 ? rawY : dilY;
    const dst = pass === 0 ? dilY : new Float32Array(dilY);
    for (let iz = 1; iz < size - 1; iz++) {
      const row = iz * size;
      for (let ix = 1; ix < size - 1; ix++) {
        const idx = row + ix;
        if (src[idx] > -500) continue;
        let m = -999;
        const n0 = src[idx - 1];
        const n1 = src[idx + 1];
        const n2 = src[idx - size];
        const n3 = src[idx + size];
        if (n0 > m) m = n0;
        if (n1 > m) m = n1;
        if (n2 > m) m = n2;
        if (n3 > m) m = n3;
        if (m > -500) {
          dst[idx] = m;
          if (cov[idx] < 0.25 && m >= 10.0 && m < 50.0) {
            drip[idx] = Math.max(drip[idx], pass === 0 ? 1.0 : 0.45);
          }
        }
      }
    }
    if (pass === 1) dilY.set(dst);
  }

  for (let iz = 0; iz < size; iz++) {
    const wz = mapBounds.z0 + (iz + 0.5) * dz;
    for (let ix = 0; ix < size; ix++) {
      const wx = mapBounds.x0 + (ix + 0.5) * dx;
      const idx = iz * size + ix;
      const p = idx * 4;
      const ry = dilY[idx] > -500 ? dilY[idx] : ROOF_Y_MIN;
      const fy = floorBelow(wx, wz, 1e5);

      data[p] = Math.round(clamp((ry - ROOF_Y_MIN) / ROOF_Y_RANGE, 0, 1) * 255);
      data[p + 1] = Math.round(clamp(cov[idx], 0, 1) * 255);
      data[p + 2] = Math.round(clamp(drip[idx], 0, 1) * 255);
      data[p + 3] = Math.round(clamp((fy - FLOOR_Y_MIN) / FLOOR_Y_RANGE, 0, 1) * 255);
    }
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat, THREE.UnsignedByteType);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

// ---------------------------------------------------------------------------
// 2. WET-STONE SHADER INJECTION (0 extra draw calls, strict roof exclusion)
// ---------------------------------------------------------------------------

const WET_GLSL_COMMON = /* glsl */ `
  varying vec3 vB2W;
  varying vec3 vB2N;
  uniform sampler2D uB2RoofMap;
  uniform vec4 uB2RoofBounds;
  uniform vec4 uB2FirePos;
  uniform float uB2Wet;
  uniform float uB2Rain;
  uniform float uB2Time;
  uniform float uB2Porosity;
  uniform vec3 uB2SkyReflect;
  uniform vec3 uB2FireTint;

  float b2Hash21(vec2 p) {
    p = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }
  float b2Noise2(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = b2Hash21(i);
    float b = b2Hash21(i + vec2(1.0, 0.0));
    float c = b2Hash21(i + vec2(0.0, 1.0));
    float d = b2Hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }
`;

function makeWetShaderChunks(quality) {
  const highDetail = quality >= 1;
  const rippleDetail = quality === 2;

  const colorChunk = /* glsl */ `
    #include <color_fragment>
    float b2LocalWet = 0.0;
    float b2Puddle = 0.0;
    float b2Up = clamp(normalize(vB2N).y, 0.0, 1.0);
    if (uB2Wet > 0.002) {
      vec2 b2Uv = (vB2W.xz - uB2RoofBounds.xy) * uB2RoofBounds.zw;
      float b2InB = step(0.0, b2Uv.x) * step(b2Uv.x, 1.0) * step(0.0, b2Uv.y) * step(b2Uv.y, 1.0);
      vec4 b2Roof = texture2D(uB2RoofMap, clamp(b2Uv, 0.001, 0.999));
      float b2RoofY = b2Roof.r * ${ROOF_Y_RANGE.toFixed(1)} + (${ROOF_Y_MIN.toFixed(1)});
      // Upward faces on top of a walkable roof (e.g. Parvah rooftop, colonnade top) get wet;
      // ceiling undersides and all floors/walls beneath roofY0 remain 100% dry.
      float b2Thresh = b2Up > 0.5 ? (b2RoofY - 0.18) : (b2RoofY + 0.28);
      float b2Below = step(vB2W.y, b2Thresh);
      float b2Sheltered = b2Roof.g * b2Below * b2InB;
      float b2Exposed = clamp(1.0 - b2Sheltered, 0.0, 1.0);

      // Keep the Mizbeach fire hearth immediately around the woodpile dry and hot (Avos 5:5)
      float b2FireDry = 1.0;
      if (uB2FirePos.w > 0.5 && vB2W.y > uB2FirePos.y - 1.5) {
        float b2Df = length(vB2W.xz - uB2FirePos.xz);
        b2FireDry = smoothstep(4.2, 8.4, b2Df);
      }

      float b2FaceFactor = mix(0.36, 1.0, smoothstep(0.15, 0.78, b2Up));
      float b2DripBoost = b2Roof.b * b2InB * b2Exposed * smoothstep(0.4, 0.85, b2Up);

      ${
        highDetail
          ? `
      float b2Macro = b2Noise2(vB2W.xz * 0.068) * 0.62 + b2Noise2(vB2W.xz * 0.22 + 4.1) * 0.38;
      float b2Micro = b2Noise2(vB2W.xz * 0.82 + 9.3);
      float b2WallStreak = b2Noise2(vec2((vB2W.x + vB2W.z) * 0.62, vB2W.y * 0.08));
      float b2SideMod = mix(0.68 + 0.52 * b2WallStreak, 0.86 + 0.26 * b2Macro, smoothstep(0.25, 0.75, b2Up));
      b2LocalWet = clamp((uB2Wet * b2SideMod + b2DripBoost * 0.28 * uB2Wet) * b2FaceFactor, 0.0, 1.0) * b2Exposed * b2FireDry;
      // Distinct shallow rainwater puddles in low stone depressions (evaporate first when drying!)
      float b2PudField = b2Macro * 0.76 + b2Micro * 0.24;
      float b2PudRaw = smoothstep(0.56 - 0.30 * uB2Wet - 0.18 * b2DripBoost, 0.73 - 0.18 * uB2Wet, b2PudField);
      b2Puddle = b2PudRaw * smoothstep(0.84, 0.98, b2Up) * smoothstep(0.22, 0.78, uB2Wet) * b2Exposed * b2FireDry;
      `
          : `
      b2LocalWet = clamp((uB2Wet + b2DripBoost * 0.24 * uB2Wet) * b2FaceFactor, 0.0, 1.0) * b2Exposed * b2FireDry;
      b2Puddle = smoothstep(0.86, 0.98, b2Up) * smoothstep(0.35, 0.95, uB2Wet) * (0.28 + 0.55 * b2DripBoost) * b2Exposed * b2FireDry;
      `
      }

      // Rich porous darkening: wet Jerusalem limestone becomes deeper warm honey-umber, never muddy grey
      float b2DarkAmt = b2LocalWet * uB2Porosity * (1.0 + 0.16 * b2Puddle);
      vec3 b2Deep = pow(max(diffuseColor.rgb, vec3(0.001)), vec3(1.0 + 0.20 * b2LocalWet * uB2Porosity));
      diffuseColor.rgb = mix(diffuseColor.rgb, b2Deep * (1.0 - 0.48 * b2DarkAmt), clamp(b2LocalWet * 1.15, 0.0, 1.0));
    }
  `;

  const roughnessChunk = /* glsl */ `
    #include <roughnessmap_fragment>
    if (b2LocalWet > 0.002) {
      float b2WetRough = mix(roughnessFactor, min(roughnessFactor, mix(0.36, 0.19, uB2Porosity)), b2LocalWet * mix(0.62, 0.95, b2Up));
      roughnessFactor = clamp(mix(b2WetRough, 0.045, b2Puddle * 0.92), 0.04, 1.0);
    }
  `;

  const lightChunk = /* glsl */ `
    #include <lights_fragment_end>
    if (b2LocalWet > 0.004 && b2Up > 0.2) {
      vec3 b2ViewDir = normalize(cameraPosition - vB2W);
      vec3 b2Nrm = normalize(vB2N);
      ${
        rippleDetail
          ? `
      if (b2Puddle > 0.06 && uB2Rain > 0.03) {
        vec2 b2Cell = floor(vB2W.xz * 1.35);
        vec2 b2F = fract(vB2W.xz * 1.35) - 0.5;
        float b2H = b2Hash21(b2Cell);
        float b2Ph = fract(uB2Time * (1.55 + 0.65 * b2H) + b2H * 6.283);
        float b2Rad = length(b2F);
        float b2Wave = sin((b2Rad - b2Ph * 0.48) * 34.0) * exp(-abs(b2Rad - b2Ph * 0.48) * 14.0) * (1.0 - b2Ph) * smoothstep(0.02, 0.14, b2Ph);
        b2Nrm = normalize(b2Nrm + vec3(b2F.x, 0.0, b2F.y) * (b2Wave * 0.24 * b2Puddle * uB2Rain));
      }
      `
          : ''
      }
      float b2NdotV = clamp(dot(b2Nrm, b2ViewDir), 0.0, 1.0);
      float b2Fres = pow(1.0 - b2NdotV, 3.4);
      float b2SpecMask = (0.14 * b2LocalWet + 0.78 * b2Puddle) * smoothstep(0.45, 0.95, b2Up);
      // Cool overcast sky mirror sheen on puddles & grazing wet stone
      reflectedLight.indirectSpecular += uB2SkyReflect * (0.045 + 0.64 * b2Fres) * b2SpecMask;
      ${
        highDetail
          ? `
      // Warm orange Mizbeach firelight gleaming across wet Azarah flagstones
      if (uB2FirePos.w > 0.5) {
        vec3 b2ToFire = vec3(uB2FirePos.x, uB2FirePos.y + 4.8, uB2FirePos.z) - vB2W;
        float b2Dist2 = dot(b2ToFire, b2ToFire) + 12.0;
        if (b2Dist2 < 5200.0) {
          vec3 b2L = normalize(b2ToFire);
          vec3 b2Hvec = normalize(b2L + b2ViewDir);
          float b2SpecPow = mix(18.0, 82.0, b2Puddle);
          float b2NdotH = max(0.0, dot(b2Nrm, b2Hvec));
          float b2FireSpec = pow(b2NdotH, b2SpecPow) * max(0.0, b2L.y) / (b2Dist2 * 0.017);
          reflectedLight.directSpecular += uB2FireTint * min(b2FireSpec, 0.95) * b2SpecMask * 0.62;
        }
      }
      `
          : ''
      }
    }
  `;

  return { colorChunk, roughnessChunk, lightChunk };
}

// ---------------------------------------------------------------------------
// 3. MAIN MODULE EXPORT: install(w, options)
// ---------------------------------------------------------------------------

export function install(w, options = {}) {
  const { THREE, scene, cam } = w;
  const quality =
    options?.quality == null
      ? 2
      : Math.max(0, Math.min(2, Math.round(Number(options.quality))));
  const initStrength =
    options?.strength == null ? 2 : clamp(Number(options.strength), 0, 3);
  const instantStart =
    options?.instant === true ||
    options?.instant === 1 ||
    options?.instant === '1' ||
    options?.instant === 'true';

  const rng = makeRng(578602);
  const root = new THREE.Group();
  root.name = 'b2-rain-system';
  scene.add(root);

  const geometries = [];
  const materials = [];
  const textures = [];
  const trackGeo = g => {
    geometries.push(g);
    return g;
  };
  const trackMat = m => {
    materials.push(m);
    return m;
  };

  // Shared GPU uniforms updated every frame with zero allocation
  const sharedUniforms = {
    uB2RoofMap: { value: null },
    uB2RoofBounds: { value: new THREE.Vector4(-305, -130, 1 / 535, 1 / 595) },
    uB2FirePos: { value: new THREE.Vector4(-32, 24.833, 76.5, 0) },
    uB2Wet: { value: 0 },
    uB2Rain: { value: 0 },
    uB2Time: { value: 0 },
    uB2SkyReflect: { value: new THREE.Color('#8e9aa6') },
    uB2FireTint: { value: new THREE.Color('#ff9642') },
    uCamPos: { value: new THREE.Vector3() },
    // Natural NW/SW diagonal crosswind so rain visibly slants (~10–13 deg) from ALL Temple views
    uWind: { value: new THREE.Vector2(-2.2, 5.4) },
    uDropIntensity: { value: 0 },
    uDropColor: { value: new THREE.Color('#cdd5dc') },
    uVeilOpacity: { value: 0 },
    uVeilColor: { value: new THREE.Color('#8c96a0') },
    uEaveFlow: { value: 0 },
    uSplashAlpha: { value: 0 },
    uOvercast: { value: 0 },
    uDay: { value: 1 },
    uDusk: { value: 0 },
    uDark: { value: 0 },
  };

  let planGeom = null;
  let roofTex = null;
  const wetChunks = makeWetShaderChunks(quality);
  const patchedMaterials = [];

  const WET_MAT_POROSITY = {
    pave: 0.94,
    court: 0.90,
    stone: 0.90,
    lime: 0.86,
    plaster: 0.84,
    house: 0.90,
    marble: 0.42,
    carved: 0.44,
    heichal: 0.40,
    blue: 0.44,
    red: 0.78,
    redstone: 0.76,
    cedar: 0.72,
    'mishkan-earth': 0.94,
    'mishkan-sand': 0.86,
  };

  function restorePatchedMaterials() {
    for (let i = 0; i < patchedMaterials.length; i++) {
      const rec = patchedMaterials[i];
      rec.mat.onBeforeCompile = rec.prevCompile;
      rec.mat.customProgramCacheKey = rec.prevKey;
      rec.mat.needsUpdate = true;
    }
    patchedMaterials.length = 0;
  }

  function patchSceneMaterials() {
    restorePatchedMaterials();
    const mats = w.mats || {};
    const seen = new Set();

    const compileToPorosity = new Map();
    const mapToPorosity = new Map();
    for (const key in WET_MAT_POROSITY) {
      const m = mats[key];
      if (!m) continue;
      if (m.onBeforeCompile) compileToPorosity.set(m.onBeforeCompile, WET_MAT_POROSITY[key]);
      if (m.map && key === 'cedar') mapToPorosity.set(m.map, WET_MAT_POROSITY[key]);
    }
    const excluded = new Set([
      mats.ceiling,
      mats.goldwall,
      mats.paroches,
      mats.water,
      mats.lattice,
      mats.latticeNew,
      mats.gold,
      mats.bronze,
      mats.silver,
    ]);

    const tryPatch = (m, porosity) => {
      if (!m || !m.isMeshStandardMaterial || seen.has(m) || excluded.has(m)) return;
      if (m.transparent && m.opacity < 0.95) return;
      seen.add(m);
      const prevCompile = m.onBeforeCompile;
      const prevKey = m.customProgramCacheKey;
      const keySuffix = `/b2-wet2-q${quality}-p${Math.round(porosity * 100)}`;

      patchedMaterials.push({ mat: m, prevCompile, prevKey });

      m.onBeforeCompile = (shader, renderer) => {
        if (typeof prevCompile === 'function') prevCompile.call(m, shader, renderer);
        shader.uniforms.uB2RoofMap = sharedUniforms.uB2RoofMap;
        shader.uniforms.uB2RoofBounds = sharedUniforms.uB2RoofBounds;
        shader.uniforms.uB2FirePos = sharedUniforms.uB2FirePos;
        shader.uniforms.uB2Wet = sharedUniforms.uB2Wet;
        shader.uniforms.uB2Rain = sharedUniforms.uB2Rain;
        shader.uniforms.uB2Time = sharedUniforms.uB2Time;
        shader.uniforms.uB2SkyReflect = sharedUniforms.uB2SkyReflect;
        shader.uniforms.uB2FireTint = sharedUniforms.uB2FireTint;
        shader.uniforms.uB2Porosity = { value: porosity };

        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nvarying vec3 vB2W; varying vec3 vB2N;')
          .replace(
            '#include <project_vertex>',
            `#include <project_vertex>
            { vec4 b2q = vec4(transformed, 1.0); vec3 b2nn = objectNormal;
              #ifdef USE_INSTANCING
                b2q = instanceMatrix * b2q;
                b2nn = mat3(instanceMatrix) * b2nn;
              #endif
              vB2W = (modelMatrix * b2q).xyz;
              vB2N = mat3(modelMatrix) * b2nn; }`
          );

        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', '#include <common>\n' + WET_GLSL_COMMON)
          .replace('#include <color_fragment>', wetChunks.colorChunk)
          .replace('#include <roughnessmap_fragment>', wetChunks.roughnessChunk)
          .replace('#include <lights_fragment_end>', wetChunks.lightChunk);
      };
      m.customProgramCacheKey = () =>
        (typeof prevKey === 'function' ? prevKey.call(m) : '') + keySuffix;
      m.needsUpdate = true;
    };

    for (const key in WET_MAT_POROSITY) {
      if (mats[key]) tryPatch(mats[key], WET_MAT_POROSITY[key]);
    }

    scene.traverse(obj => {
      if (!obj.isMesh || !obj.material) return;
      const list = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (let i = 0; i < list.length; i++) {
        const m = list[i];
        if (!m || !m.isMeshStandardMaterial || seen.has(m) || excluded.has(m)) continue;
        if (compileToPorosity.has(m.onBeforeCompile)) {
          tryPatch(m, compileToPorosity.get(m.onBeforeCompile));
          continue;
        }
        const keyStr = typeof m.customProgramCacheKey === 'function' ? m.customProgramCacheKey() : '';
        if (keyStr.includes('marble-')) {
          tryPatch(m, 0.42);
        } else if (keyStr.startsWith('weathered')) {
          tryPatch(m, 0.86);
        } else if (keyStr.includes('yerushalayim-terrain') || keyStr === 'soil') {
          tryPatch(m, 0.88);
        } else if (m.map && mapToPorosity.has(m.map)) {
          tryPatch(m, mapToPorosity.get(m.map));
        } else if (mats.redstone && m.color && m.color.equals(mats.redstone.color) && !m.map) {
          tryPatch(m, 0.76);
        }
      }
    });
  }

  // -------------------------------------------------------------------------
  // A. NEAR VELOCITY-ALIGNED RAINDROPS (1 draw call, 100% GPU wraparound)
  // -------------------------------------------------------------------------
  const dropCount = quality === 2 ? 3200 : quality === 1 ? 2400 : 1200;
  const boxXZ = quality === 2 ? 32.0 : quality === 1 ? 28.0 : 24.0;
  const boxY = quality === 2 ? 23.0 : quality === 1 ? 21.0 : 18.0;

  const dropPlane = new THREE.PlaneGeometry(1, 1);
  const dropGeo = trackGeo(new THREE.InstancedBufferGeometry());
  dropGeo.index = dropPlane.index;
  dropGeo.setAttribute('position', dropPlane.attributes.position);
  dropGeo.setAttribute('uv', dropPlane.attributes.uv);
  dropPlane.dispose();

  const dSeed0 = new Float32Array(dropCount * 4);
  const dSeed1 = new Float32Array(dropCount * 4);
  for (let i = 0; i < dropCount; i++) {
    dSeed0[i * 4] = rng() * boxXZ;
    dSeed0[i * 4 + 1] = rng() * boxY;
    dSeed0[i * 4 + 2] = rng() * boxXZ;
    dSeed0[i * 4 + 3] = 22.0 + rng() * 12.0; // brisk terminal fall speed

    dSeed1[i * 4] = (i + rng() * 0.6) / dropCount;
    dSeed1[i * 4 + 1] = 0.6 + rng() * 0.7; // streak length
    dSeed1[i * 4 + 2] = 0.018 + rng() * 0.016; // drop width
    dSeed1[i * 4 + 3] = rng() * 6.283;
  }
  dropGeo.setAttribute('aSeed0', new THREE.InstancedBufferAttribute(dSeed0, 4));
  dropGeo.setAttribute('aSeed1', new THREE.InstancedBufferAttribute(dSeed1, 4));
  dropGeo.instanceCount = dropCount;

  const dropMat = trackMat(
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.DoubleSide,
      uniforms: {
        uTime: sharedUniforms.uB2Time,
        uCamPos: sharedUniforms.uCamPos,
        uWind: sharedUniforms.uWind,
        uIntensity: sharedUniforms.uDropIntensity,
        uDropColor: sharedUniforms.uDropColor,
        uFireTint: sharedUniforms.uB2FireTint,
        uFirePos: sharedUniforms.uB2FirePos,
        uRoofMap: sharedUniforms.uB2RoofMap,
        uRoofBounds: sharedUniforms.uB2RoofBounds,
        uBoxSize: { value: new THREE.Vector3(boxXZ, boxY, boxXZ) },
      },
      vertexShader: /* glsl */ `
        attribute vec4 aSeed0;
        attribute vec4 aSeed1;
        uniform float uTime;
        uniform vec3 uCamPos;
        uniform vec2 uWind;
        uniform float uIntensity;
        uniform vec4 uFirePos;
        uniform sampler2D uRoofMap;
        uniform vec4 uRoofBounds;
        uniform vec3 uBoxSize;
        varying vec2 vUv;
        varying float vAlpha;
        varying float vFireWarm;

        // Returns 1.0 if world point p is sheltered under ANY w.plan roof (with roof-slab clearance)
        float checkSheltered(vec3 p, out float floorY) {
          vec2 rUv = (p.xz - uRoofBounds.xy) * uRoofBounds.zw;
          float inB = step(0.0, rUv.x) * step(rUv.x, 1.0) * step(0.0, rUv.y) * step(rUv.y, 1.0);
          vec4 rInfo = texture2D(uRoofMap, clamp(rUv, 0.001, 0.999));
          float roofY = rInfo.r * ${ROOF_Y_RANGE.toFixed(1)} + (${ROOF_Y_MIN.toFixed(1)});
          floorY = rInfo.a * ${FLOOR_Y_RANGE.toFixed(1)} + (${FLOOR_Y_MIN.toFixed(1)});
          // +2.8 clearance above roofY0 ensures drops stop on top of the roof slab (never poking through ceilings!)
          float under = step(0.04, rInfo.g) * step(p.y, roofY + 2.8) * inB;
          return max(under, step(p.y, floorY + 0.08) * inB);
        }

        void main() {
          vUv = uv;
          float gate = smoothstep(aSeed1.x, aSeed1.x + 0.14, uIntensity);
          if (gate < 0.005) {
            vAlpha = 0.0;
            vFireWarm = 0.0;
            gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
            return;
          }

          float fallSpd = aSeed0.w * (0.90 + 0.22 * uIntensity);
          vec3 vel = vec3(uWind.x, -fallSpd, uWind.y);
          vec3 fallDir = normalize(vel);
          vec3 halfBox = uBoxSize * 0.5;
          vec3 worldAt = aSeed0.xyz + vel * uTime;
          vec3 rel = mod(worldAt - uCamPos + halfBox, uBoxSize) - halfBox;
          vec3 center = uCamPos + rel;

          // Check BOTH ends of the slanted streak so zero drops leak beneath ceilings or across eaves!
          float floorY = 0.0;
          float floorY2 = 0.0;
          float streakLen = aSeed1.y * (0.82 + 0.45 * uIntensity);
          float shA = checkSheltered(center + fallDir * (streakLen * 0.55), floorY);
          float shB = checkSheltered(center - fallDir * (streakLen * 0.55), floorY2);
          if (shA > 0.5 || shB > 0.5) {
            vAlpha = 0.0;
            vFireWarm = 0.0;
            gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
            return;
          }

          // Exclude drops inside the burning Mizbeach fire core (Avos 5:5)
          float fireFade = 1.0;
          vFireWarm = 0.0;
          if (uFirePos.w > 0.5) {
            float dfXZ = length(center.xz - uFirePos.xz);
            float dfY = center.y - uFirePos.y;
            if (dfXZ < 4.5 && dfY > -0.8 && dfY < 11.0) {
              vAlpha = 0.0;
              gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
              return;
            }
            if (dfY > -1.0 && dfY < 13.0) {
              fireFade = smoothstep(4.4, 6.0, dfXZ);
            }
            float d3 = length(center - vec3(uFirePos.x, uFirePos.y + 4.5, uFirePos.z));
            vFireWarm = exp(-d3 * 0.068) * 1.0;
          }

          vec3 toCam = uCamPos - center;
          float dist = length(toCam);
          float nearFade = smoothstep(1.8, 4.6, dist);
          float edgeXZ = max(abs(rel.x) / halfBox.x, abs(rel.z) / halfBox.z);
          float edgeY = abs(rel.y) / halfBox.y;
          float boxFade = (1.0 - smoothstep(0.65, 0.98, edgeXZ)) * (1.0 - smoothstep(0.70, 0.98, edgeY));

          vec3 camDir = toCam / max(dist, 0.001);
          vec3 side = cross(camDir, fallDir);
          float sLen = length(side);
          side = sLen > 0.001 ? side / sLen : vec3(1.0, 0.0, 0.0);

          streakLen = min(streakLen, max(0.16, (center.y - floorY) * 1.35));
          float width = aSeed1.z * (1.0 + dist * 0.022);
          vec3 wp = center + side * (position.x * width) + fallDir * (-position.y * streakLen);

          float glint = 0.70 + 0.30 * sin(uTime * 11.0 + aSeed1.w + center.y * 0.7);
          vAlpha = gate * nearFade * boxFade * fireFade * glint;
          vAlpha *= mix(1.0, 0.42, clamp((dist - 6.0) / 14.0, 0.0, 1.0));

          gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uDropColor;
        uniform vec3 uFireTint;
        varying vec2 vUv;
        varying float vAlpha;
        varying float vFireWarm;

        void main() {
          if (vAlpha < 0.004) discard;
          float dx = (vUv.x - 0.5) * 2.0;
          float across = exp(-dx * dx * 6.5);
          // Silky tapered motion-blur drop: soft bright leading tip + gossamer fading tail
          float head = smoothstep(0.0, 0.18, vUv.y);
          float tail = pow(clamp(1.0 - max(0.0, vUv.y - 0.16) / 0.84, 0.0, 1.0), 1.85);
          float bead = 1.0 + 0.55 * exp(-pow((vUv.y - 0.19) / 0.10, 2.0));
          float shape = across * head * tail * bead;

          float a = clamp(shape * vAlpha * 0.85, 0.0, 0.8);
          if (a < 0.005) discard;

          vec3 col = mix(uDropColor, uFireTint * 1.15, vFireWarm * 0.78);
          gl_FragColor = vec4(col, a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    })
  );

  const dropMesh = new THREE.Mesh(dropGeo, dropMat);
  dropMesh.frustumCulled = false;
  dropMesh.renderOrder = 7;
  root.add(dropMesh);

  // -------------------------------------------------------------------------
  // B. DISTANT LAYERED RAIN VEIL CYLINDERS (1 merged draw call, renderOrder 2)
  // -------------------------------------------------------------------------
  const veilRadii = quality === 2 ? [20.0, 44.0, 92.0] : quality === 1 ? [24.0, 60.0] : [36.0];
  const veilSegs = quality === 2 ? 32 : quality === 1 ? 24 : 18;
  const veilGeo = (() => {
    const pos = [];
    const uv = [];
    const layerAttr = [];
    const idx = [];
    let off = 0;
    for (let li = 0; li < veilRadii.length; li++) {
      const r = veilRadii[li];
      const h = 84.0 + li * 28.0;
      const g = new THREE.CylinderGeometry(r, r, h, veilSegs, 1, true);
      const p = g.attributes.position.array;
      const u = g.attributes.uv.array;
      const id = g.index.array;
      for (let i = 0; i < p.length; i++) pos.push(p[i]);
      for (let i = 0; i < u.length; i++) uv.push(u[i]);
      const vCount = g.attributes.position.count;
      const lFrac = veilRadii.length > 1 ? li / (veilRadii.length - 1) : 0.5;
      for (let i = 0; i < vCount; i++) layerAttr.push(lFrac);
      for (let i = 0; i < id.length; i++) idx.push(id[i] + off);
      off += vCount;
      g.dispose();
    }
    const merged = new THREE.BufferGeometry();
    merged.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    merged.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    merged.setAttribute('aLayer', new THREE.Float32BufferAttribute(layerAttr, 1));
    merged.setIndex(idx);
    return trackGeo(merged);
  })();

  const veilMat = trackMat(
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.BackSide,
      uniforms: {
        uTime: sharedUniforms.uB2Time,
        uOpacity: sharedUniforms.uVeilOpacity,
        uColor: sharedUniforms.uVeilColor,
        uRoofMap: sharedUniforms.uB2RoofMap,
        uRoofBounds: sharedUniforms.uB2RoofBounds,
        uFirePos: sharedUniforms.uB2FirePos,
        uWind: sharedUniforms.uWind,
      },
      vertexShader: /* glsl */ `
        attribute float aLayer;
        varying vec2 vUv;
        varying vec3 vWorldPos;
        varying float vLayer;
        varying vec3 vLocalDir;
        void main() {
          vUv = uv;
          vLayer = aLayer;
          vLocalDir = normalize(vec3(position.x, 0.0, position.z));
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uOpacity;
        uniform vec3 uColor;
        uniform sampler2D uRoofMap;
        uniform vec4 uRoofBounds;
        uniform vec4 uFirePos;
        uniform vec2 uWind;
        varying vec2 vUv;
        varying vec3 vWorldPos;
        varying float vLayer;
        varying vec3 vLocalDir;

        float h2(vec2 p) {
          p = fract(p * vec2(127.1, 311.7));
          p += dot(p, p + 34.5);
          return fract(p.x * p.y);
        }
        float n2(vec2 p) {
          vec2 i = floor(p), f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y);
        }

        void main() {
          if (uOpacity < 0.005) discard;

          // Strictly exclude veil beneath any w.plan roof or below ground floor
          vec2 rUv = (vWorldPos.xz - uRoofBounds.xy) * uRoofBounds.zw;
          float inB = step(0.0, rUv.x) * step(rUv.x, 1.0) * step(0.0, rUv.y) * step(rUv.y, 1.0);
          vec4 rInfo = texture2D(uRoofMap, clamp(rUv, 0.001, 0.999));
          float roofY = rInfo.r * ${ROOF_Y_RANGE.toFixed(1)} + (${ROOF_Y_MIN.toFixed(1)});
          float floorY = rInfo.a * ${FLOOR_Y_RANGE.toFixed(1)} + (${FLOOR_Y_MIN.toFixed(1)});

          float sheltered = rInfo.g * step(vWorldPos.y, roofY + 1.8) * inB;
          if (sheltered > 0.14) discard;
          float groundMask = inB > 0.5 ? smoothstep(floorY - 0.3, floorY + 2.4, vWorldPos.y) : 1.0;
          float vFade = smoothstep(0.02, 0.20, vUv.y) * smoothstep(0.98, 0.56, vUv.y);

          // Gently part veil immediately around the Mizbeach fire hearth
          float fireClear = 1.0;
          if (uFirePos.w > 0.5 && vWorldPos.y > uFirePos.y - 2.0 && vWorldPos.y < uFirePos.y + 15.0) {
            fireClear = smoothstep(4.2, 11.0, length(vWorldPos.xz - uFirePos.xz));
          }

          // Project real 3D wind onto cylinder tangent so distant rain curtains match near-drop slant!
          vec2 tang = vec2(-vLocalDir.z, vLocalDir.x);
          float windTang = dot(tang, uWind) * 0.0042;
          float slant = vWorldPos.y * windTang;
          float ang = vUv.x * 6.283185;

          vec2 p = vec2(vUv.x * (18.0 + vLayer * 14.0) + slant + uTime * 0.018 * (1.0 - vLayer * 0.35), vWorldPos.y * 0.022 + uTime * (0.58 + vLayer * 0.16));
          float sheetA = n2(p);
          ${
            quality >= 1
              ? `
          float sheetB = n2(vec2(vUv.x * (46.0 + vLayer * 26.0) + slant * 2.5, vWorldPos.y * 0.055 + uTime * 1.45));
          float gust = n2(vec2(ang * 2.6 - uTime * 0.07, vLayer * 3.7));
          float streaks = smoothstep(0.32, 0.78, sheetB);
          float density = (0.36 + 0.64 * sheetA) * (0.58 + 0.52 * streaks) * (0.55 + 0.60 * gust);
          `
              : `
          float density = 0.42 + 0.58 * sheetA;
          `
          }

          float layerWeight = mix(0.72, 1.12, vLayer);
          float a = uOpacity * density * layerWeight * vFade * groundMask * (1.0 - sheltered) * fireClear * ${
            quality === 2 ? '0.24' : quality === 1 ? '0.28' : '0.32'
          };
          if (a < 0.004) discard;

          gl_FragColor = vec4(uColor, clamp(a, 0.0, 0.46));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    })
  );

  const veilMesh = new THREE.Mesh(veilGeo, veilMat);
  veilMesh.frustumCulled = false;
  veilMesh.renderOrder = 2; // Before smoke (3) and fire (4, 5)
  root.add(veilMesh);

  // -------------------------------------------------------------------------
  // C. SUBTLE WINTER OVERCAST CLOUD DOME (q2/q1: 1 draw call; q0: 0 draw calls)
  // -------------------------------------------------------------------------
  let overcastMesh = null;
  {
    const ocGeo = trackGeo(new THREE.SphereGeometry(2100, quality === 2 ? 28 : 18, 14));
    const ocMat = trackMat(
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        depthTest: true,
        fog: false,
        side: THREE.BackSide,
        uniforms: {
          uTime: sharedUniforms.uB2Time,
          uOvercast: sharedUniforms.uOvercast,
          uDay: sharedUniforms.uDay,
          uDusk: sharedUniforms.uDusk,
          uDark: sharedUniforms.uDark,
        },
        vertexShader: /* glsl */ `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            gl_Position.z = gl_Position.w * 0.99998;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform float uOvercast;
          uniform float uDay;
          uniform float uDusk;
          uniform float uDark;
          varying vec3 vDir;

          float h2(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
          float n2(vec2 p) {
            vec2 i = floor(p), f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y);
          }
          float fbm(vec2 p) {
            float s = 0.0, a = 0.52;
            for (int i = 0; i < ${quality === 2 ? 4 : 3}; i++) {
              s += a * n2(p);
              p = p * 2.04 + vec2(5.7, 9.3);
              a *= 0.48;
            }
            return s;
          }

          void main() {
            if (uOvercast < 0.01) discard;
            vec3 v = normalize(vDir);
            float y = max(v.y, 0.0);
            vec2 q = v.xz / (y + 0.22) * 1.15 + vec2(-uTime * 0.008, uTime * 0.004);
            float billow = fbm(q);
            float under = smoothstep(0.28, 0.78, billow);

            vec3 dayLow = vec3(0.45, 0.48, 0.52);
            vec3 dayHigh = vec3(0.68, 0.69, 0.71);
            vec3 dayCol = mix(dayLow, dayHigh, under * 0.75 + (1.0 - pow(y, 0.55)) * 0.25);

            vec3 duskLow = vec3(0.24, 0.20, 0.26);
            vec3 duskHigh = vec3(0.54, 0.36, 0.30);
            vec3 duskCol = mix(duskLow, duskHigh, under * 0.7 + (1.0 - y) * 0.3);

            vec3 nightLow = vec3(0.014, 0.019, 0.034);
            vec3 nightHigh = vec3(0.034, 0.044, 0.068);
            vec3 nightCol = mix(nightLow, nightHigh, under);

            vec3 col = mix(nightCol, dayCol, uDay);
            col = mix(col, duskCol, uDusk * 0.85);
            col *= mix(1.0, 0.76, smoothstep(0.45, 1.0, uOvercast));

            float horizonSoft = smoothstep(-0.04, 0.08, v.y);
            float cloudCover = mix(smoothstep(0.32, 0.74, billow) * 0.85, 0.96, smoothstep(0.22, 0.86, uOvercast));
            float a = clamp(uOvercast * cloudCover * horizonSoft, 0.0, 0.94);
            if (a < 0.004) discard;

            gl_FragColor = vec4(col, a);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,
      })
    );
    overcastMesh = new THREE.Mesh(ocGeo, ocMat);
    overcastMesh.frustumCulled = false;
    overcastMesh.renderOrder = 0;
    root.add(overcastMesh);
  }

  // -------------------------------------------------------------------------
  // D. LEVEL-STONE SPLASHES: DELICATE RIPPLE RINGS + PINPOINT DROPLETS (1 draw call)
  // -------------------------------------------------------------------------
  const splashCount = quality === 2 ? 360 : quality === 1 ? 190 : 40;
  const splashRadius = quality === 2 ? 26.0 : quality === 1 ? 21.0 : 16.0;

  const splashGeo = (() => {
    const pos = [];
    const uv = [];
    const part = [];
    const idx = [];
    const addQuad = (pts, pVal) => {
      const k = pos.length / 3;
      const uvs = [[0, 0], [1, 0], [1, 1], [0, 1]];
      for (let i = 0; i < 4; i++) {
        pos.push(pts[i][0], pts[i][1], pts[i][2]);
        uv.push(uvs[i][0], uvs[i][1]);
        part.push(pVal);
      }
      idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
    };
    // Flat expanding ripple ring disc on level stone (aPart = 0)
    addQuad([[-0.5, 0, -0.5], [0.5, 0, -0.5], [0.5, 0, 0.5], [-0.5, 0, 0.5]], 0.0);
    // Tiny vertical pinpoint bouncing droplets (aPart = 1, zero solid cone/tent shape!)
    if (quality >= 1) {
      addQuad([[-0.22, 0, 0], [0.22, 0, 0], [0.22, 0.26, 0], [-0.22, 0.26, 0]], 1.0);
      addQuad([[0, 0, -0.22], [0, 0, 0.22], [0, 0.26, 0.22], [0, 0.26, -0.22]], 1.0);
    }

    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute('aPart', new THREE.Float32BufferAttribute(part, 1));
    g.setIndex(idx);
    return trackGeo(g);
  })();

  const splashPosData = new Float32Array(splashCount * 4);
  const splashMetaData = new Float32Array(splashCount * 4);
  for (let i = 0; i < splashCount; i++) {
    splashPosData[i * 4] = 0;
    splashPosData[i * 4 + 1] = -999;
    splashPosData[i * 4 + 2] = 0;
    splashPosData[i * 4 + 3] = -rng() * 0.5;
    splashMetaData[i * 4] = 0.38 + rng() * 0.26; // ripple lifetime
    splashMetaData[i * 4 + 1] = 0.54 + rng() * 0.44; // ripple diameter (amos)
    splashMetaData[i * 4 + 2] = (i + rng() * 0.5) / splashCount;
    splashMetaData[i * 4 + 3] = rng() * 6.283;
  }
  const splashPosAttr = new THREE.InstancedBufferAttribute(splashPosData, 4);
  splashPosAttr.setUsage(THREE.DynamicDrawUsage);
  splashGeo.setAttribute('aSplashPos', splashPosAttr);
  splashGeo.setAttribute('aSplashMeta', new THREE.InstancedBufferAttribute(splashMetaData, 4));
  splashGeo.instanceCount = splashCount;

  const splashMat = trackMat(
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -2,
      uniforms: {
        uTime: sharedUniforms.uB2Time,
        uAlpha: sharedUniforms.uSplashAlpha,
        uColor: sharedUniforms.uDropColor,
        uFireTint: sharedUniforms.uB2FireTint,
        uFirePos: sharedUniforms.uB2FirePos,
      },
      vertexShader: /* glsl */ `
        attribute float aPart;
        attribute vec4 aSplashPos;
        attribute vec4 aSplashMeta;
        uniform float uTime;
        uniform float uAlpha;
        uniform vec4 uFirePos;
        varying vec2 vUv;
        varying float vAge;
        varying float vPart;
        varying float vGate;
        varying float vSeed;
        varying float vFireWarm;

        void main() {
          vUv = uv;
          vPart = aPart;
          vSeed = aSplashMeta.w;
          float gate = smoothstep(aSplashMeta.z, aSplashMeta.z + 0.16, uAlpha);
          float age = (uTime - aSplashPos.w) / max(0.1, aSplashMeta.x);
          vAge = age;
          vGate = gate;

          if (gate < 0.005 || aSplashPos.y < -500.0 || age < 0.0 || age > 1.0) {
            vGate = 0.0;
            vFireWarm = 0.0;
            gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
            return;
          }

          vec3 p = position;
          if (aPart < 0.5) {
            float sc = aSplashMeta.y * (0.35 + 0.88 * sqrt(age));
            p.xz *= sc;
            p.y += 0.022;
          } else {
            // Micro-droplets leap briskly within first 55% of life
            if (age > 0.56) {
              vGate = 0.0;
              vFireWarm = 0.0;
              gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
              return;
            }
            p.xz *= aSplashMeta.y * 0.9;
            p.y *= aSplashMeta.y * 0.9;
            float c = cos(aSplashMeta.w), s = sin(aSplashMeta.w);
            p.xz = vec2(p.x * c - p.z * s, p.x * s + p.z * c);
          }

          vec3 wp = aSplashPos.xyz + p;
          float dist = length(cameraPosition - wp);
          vGate *= 1.0 - smoothstep(14.0, 28.0, dist);
          // Fade vertical micro-dots farther out so only clean stone ripples read at medium range
          if (aPart > 0.5) vGate *= 1.0 - smoothstep(7.0, 16.0, dist);
          vFireWarm = uFirePos.w > 0.5 ? exp(-length(wp - vec3(uFirePos.x, uFirePos.y + 3.0, uFirePos.z)) * 0.075) : 0.0;

          gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        uniform vec3 uFireTint;
        varying vec2 vUv;
        varying float vAge;
        varying float vPart;
        varying float vGate;
        varying float vSeed;
        varying float vFireWarm;

        void main() {
          if (vGate < 0.005) discard;
          float a = 0.0;
          if (vPart < 0.5) {
            // Crisp translucent concentric water ripple rings on wet flagstones
            vec2 d = (vUv - 0.5) * 2.0;
            float r = length(d);
            if (r > 1.0) discard;
            float ringR = 0.14 + vAge * 0.80;
            float ring1 = exp(-pow((r - ringR) / 0.060, 2.0));
            float ring2 = exp(-pow((r - ringR * 0.56) / 0.068, 2.0)) * 0.42 * (1.0 - vAge);
            float env = smoothstep(0.0, 0.10, vAge) * pow(1.0 - vAge, 1.45);
            a = (ring1 + ring2) * env * vGate * 0.42;
          } else {
            // Three asymmetric pinpoint bouncing water beads on ballistic arcs
            float t = clamp(vAge / 0.56, 0.0, 1.0);
            float px = (vUv.x - 0.5) * 2.0;
            float py = vUv.y;
            float asym = sin(vSeed * 4.7) * 0.14;
            float dots = 0.0;
            vec2 d0 = vec2(px - (-0.16 - 0.54 * t + asym), py - (2.35 * t * (1.0 - t) * (0.78 + 0.18 * cos(vSeed * 3.1))));
            vec2 d1 = vec2(px - (0.05 * sin(vSeed * 5.0)), py - (2.80 * t * (1.0 - t) * 0.92));
            vec2 d2 = vec2(px - (0.18 + 0.48 * t + asym), py - (2.20 * t * (1.0 - t) * (0.76 + 0.18 * sin(vSeed * 2.3))));
            dots += exp(-dot(d0, d0) * 135.0);
            dots += exp(-dot(d1, d1) * 145.0) * 0.88;
            dots += exp(-dot(d2, d2) * 135.0);
            float env = smoothstep(0.0, 0.14, t) * (1.0 - smoothstep(0.62, 1.0, t));
            a = dots * env * vGate * 0.38;
          }
          if (a < 0.006) discard;
          vec3 col = mix(uColor * 1.04, uFireTint * 1.12, vFireWarm * 0.72);
          gl_FragColor = vec4(col, clamp(a, 0.0, 0.48));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    })
  );

  const splashMesh = new THREE.Mesh(splashGeo, splashMat);
  splashMesh.frustumCulled = false;
  splashMesh.renderOrder = 6;
  root.add(splashMesh);

  // -------------------------------------------------------------------------
  // E. RAZOR-THIN ROOF-EDGE STREAMS + SOFT BASE IMPACT SPLASHES (1 draw call)
  // -------------------------------------------------------------------------
  const maxStreams = quality === 2 ? 250 : quality === 1 ? 145 : 48;
  let streamMesh = null;
  let streamGeo = null;
  let streamCountActual = 0;

  const streamMat = trackMat(
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.DoubleSide,
      uniforms: {
        uTime: sharedUniforms.uB2Time,
        uFlow: sharedUniforms.uEaveFlow,
        uColor: sharedUniforms.uDropColor,
        uFireTint: sharedUniforms.uB2FireTint,
        uFirePos: sharedUniforms.uB2FirePos,
        uWind: sharedUniforms.uWind,
      },
      vertexShader: /* glsl */ `
        attribute float aPart;
        attribute vec4 aStreamTop;   // x, yTop, z, dropH
        attribute vec4 aStreamDir;   // nx, nz, seed, weight
        uniform float uTime;
        uniform float uFlow;
        uniform vec2 uWind;
        uniform vec4 uFirePos;
        varying vec2 vUv;
        varying float vPart;
        varying float vSeed;
        varying float vDropH;
        varying float vAlpha;
        varying float vFireWarm;

        void main() {
          vUv = uv;
          vPart = aPart;
          vSeed = aStreamDir.z;
          vDropH = aStreamTop.w;

          float gate = smoothstep(aStreamDir.z * 0.72, aStreamDir.z * 0.72 + 0.24, uFlow);
          if (gate < 0.005) {
            vAlpha = 0.0;
            vFireWarm = 0.0;
            gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
            return;
          }

          float dropH = aStreamTop.w;
          float tFrac = clamp(1.0 - uv.y, 0.0, 1.0); // 0 at eave top -> 1 at stone
          // Subtle outward spout + realistic gravity wind curve
          vec2 drift = aStreamDir.xy * (0.16 * tFrac + 0.12 * tFrac * tFrac)
                     + uWind * (0.015 * dropH * tFrac * tFrac);

          vec3 wp;
          if (aPart < 0.5) {
            vec3 spine = vec3(
              aStreamTop.x + drift.x,
              aStreamTop.y - tFrac * dropH,
              aStreamTop.z + drift.y
            );
            vec3 toCam = cameraPosition - spine;
            vec3 horiz = vec3(toCam.x, 0.0, toCam.z);
            float hLen = length(horiz);
            vec3 fwd = hLen > 0.001 ? horiz / hLen : vec3(0.0, 0.0, 1.0);
            vec3 side = normalize(cross(vec3(0.0, 1.0, 0.0), fwd));

            float dist = length(toCam);
            // Razor-thin liquid thread (never a stiff pole!)
            float baseW = (0.017 + 0.013 * uFlow) * aStreamDir.w;
            float w = baseW * mix(0.82, 1.28, tFrac) * (1.0 + clamp(dist * 0.008, 0.0, 0.55));
            wp = spine + side * (position.x * w);
          } else {
            vec2 endDrift = aStreamDir.xy * 0.28 + uWind * (0.015 * dropH);
            vec3 baseAt = vec3(aStreamTop.x + endDrift.x, aStreamTop.y - dropH + 0.025, aStreamTop.z + endDrift.y);
            float splashSz = (0.36 + 0.28 * uFlow) * aStreamDir.w;
            wp = baseAt + vec3(position.x * splashSz, 0.0, position.z * splashSz);
          }

          float camDist = length(cameraPosition - wp);
          float nearSoft = smoothstep(1.2, 3.2, camDist);
          float distFade = 1.0 - smoothstep(55.0, 110.0, camDist);
          vAlpha = gate * nearSoft * distFade;
          vFireWarm = uFirePos.w > 0.5 ? exp(-length(wp - vec3(uFirePos.x, uFirePos.y + 4.0, uFirePos.z)) * 0.06) : 0.0;

          gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uFlow;
        uniform vec3 uColor;
        uniform vec3 uFireTint;
        varying vec2 vUv;
        varying float vPart;
        varying float vSeed;
        varying float vDropH;
        varying float vAlpha;
        varying float vFireWarm;

        void main() {
          if (vAlpha < 0.004) discard;
          float a = 0.0;
          if (vPart < 0.5) {
            float dx = (vUv.x - 0.5) * 2.0;
            float core = exp(-dx * dx * 6.8);
            float tFrac = 1.0 - vUv.y;
            // Accelerating falling water beads & broken liquid filaments
            float fallPhase = sqrt(max(0.01, tFrac)) * vDropH * 1.65 - uTime * (18.0 + 6.0 * uFlow);
            float w1 = 0.5 + 0.5 * sin(fallPhase + vSeed * 37.0);
            float w2 = 0.5 + 0.5 * sin(fallPhase * 2.47 - uTime * 6.1 + vSeed * 81.0);
            float beads = smoothstep(0.38, 0.90, w1 * 0.58 + w2 * 0.42);

            // Brief continuous meniscus right at the eave lip, breaking cleanly into shimmering droplets below
            float lipJoin = (1.0 - smoothstep(0.01, 0.14, tFrac)) * smoothstep(0.28, 0.85, uFlow);
            float thread = mix(beads * 0.88, max(beads, 0.62), lipJoin);
            float ends = smoothstep(0.0, 0.025, tFrac) * smoothstep(1.0, 0.92, tFrac);
            float glint = 0.82 + 0.48 * exp(-dx * dx * 18.0) * w2;

            a = core * thread * ends * vAlpha * (0.20 + 0.20 * uFlow) * glint;
          } else {
            // Subtle pulsing concentric splash rings where the eave stream hits wet stone
            vec2 d = (vUv - 0.5) * 2.0;
            float r = length(d);
            if (r > 1.0) discard;
            float ph1 = fract(uTime * 2.6 + vSeed * 5.3);
            float ph2 = fract(uTime * 2.6 + vSeed * 5.3 + 0.5);
            float ring1 = exp(-pow((r - (0.12 + ph1 * 0.84)) / 0.075, 2.0)) * (1.0 - ph1);
            float ring2 = exp(-pow((r - (0.12 + ph2 * 0.84)) / 0.075, 2.0)) * (1.0 - ph2);
            float coreMist = exp(-r * r * 9.0) * (0.36 + 0.22 * sin(uTime * 15.0 + vSeed * 20.0));
            a = (ring1 * 0.72 + ring2 * 0.72 + coreMist * 0.44) * vAlpha * (0.18 + 0.22 * uFlow);
          }

          if (a < 0.005) discard;
          vec3 col = mix(uColor * 1.06, uFireTint * 1.15, vFireWarm * 0.65);
          gl_FragColor = vec4(col, clamp(a, 0.0, 0.44));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    })
  );

  function rebuildStreams(eaves) {
    if (streamMesh) {
      root.remove(streamMesh);
      streamMesh = null;
    }
    if (streamGeo) {
      streamGeo.dispose();
      const idx = geometries.indexOf(streamGeo);
      if (idx >= 0) geometries.splice(idx, 1);
      streamGeo = null;
    }
    if (!eaves.length) {
      streamCountActual = 0;
      return;
    }

    let picked = eaves;
    if (eaves.length > maxStreams) {
      picked = [];
      const stride = eaves.length / maxStreams;
      for (let i = 0; i < maxStreams; i++) {
        picked.push(eaves[Math.floor(i * stride)]);
      }
    }
    streamCountActual = picked.length;

    const segY = quality === 0 ? 4 : 6;
    const pos = [];
    const uv = [];
    const part = [];
    const idx = [];
    for (let j = 0; j <= segY; j++) {
      const v = j / segY;
      pos.push(-0.5, v, 0, 0.5, v, 0);
      uv.push(0, v, 1, v);
      part.push(0, 0);
    }
    for (let j = 0; j < segY; j++) {
      const a = j * 2;
      idx.push(a, a + 1, a + 3, a, a + 3, a + 2);
    }
    const bk = pos.length / 3;
    pos.push(-0.5, 0, -0.5, 0.5, 0, -0.5, 0.5, 0, 0.5, -0.5, 0, 0.5);
    uv.push(0, 0, 1, 0, 1, 1, 0, 1);
    part.push(1, 1, 1, 1);
    idx.push(bk, bk + 1, bk + 2, bk, bk + 2, bk + 3);

    const g = trackGeo(new THREE.InstancedBufferGeometry());
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute('aPart', new THREE.Float32BufferAttribute(part, 1));
    g.setIndex(idx);

    const topArr = new Float32Array(streamCountActual * 4);
    const dirArr = new Float32Array(streamCountActual * 4);
    for (let i = 0; i < streamCountActual; i++) {
      const e = picked[i];
      topArr[i * 4] = e.x;
      topArr[i * 4 + 1] = e.yTop;
      topArr[i * 4 + 2] = e.z;
      topArr[i * 4 + 3] = e.dropH;
      dirArr[i * 4] = e.nx;
      dirArr[i * 4 + 1] = e.nz;
      dirArr[i * 4 + 2] = e.seed;
      dirArr[i * 4 + 3] = e.weight;
    }
    g.setAttribute('aStreamTop', new THREE.InstancedBufferAttribute(topArr, 4));
    g.setAttribute('aStreamDir', new THREE.InstancedBufferAttribute(dirArr, 4));
    g.instanceCount = streamCountActual;

    streamGeo = g;
    streamMesh = new THREE.Mesh(g, streamMat);
    streamMesh.frustumCulled = false;
    streamMesh.renderOrder = 7;
    root.add(streamMesh);
  }

  // -------------------------------------------------------------------------
  // 4. O(1) SPLASH RING-BUFFER PLACEMENT (exposed w.plan stone only!)
  // -------------------------------------------------------------------------
  const splashRng = makeRng(90421);
  let lastSplashCamX = 1e9;
  let lastSplashCamZ = 1e9;

  function placeSplashAt(i, cx, cz, nowTime, stagger = false) {
    if (!planGeom) return;
    let foundY = null;
    let sx = cx;
    let sz = cz;
    for (let tries = 0; tries < 4; tries++) {
      const ang = splashRng() * 6.283185;
      const rad = 1.8 + Math.sqrt(splashRng()) * (splashRadius - 1.8);
      const tx = cx + Math.cos(ang) * rad;
      const tz = cz + Math.sin(ang) * rad;
      const fy = planGeom.exposedLevelFloor(tx, tz);
      if (fy != null) {
        sx = tx;
        sz = tz;
        foundY = fy;
        break;
      }
    }
    const base = i * 4;
    if (foundY != null) {
      splashPosData[base] = sx;
      splashPosData[base + 1] = foundY;
      splashPosData[base + 2] = sz;
      const life = splashMetaData[base];
      splashPosData[base + 3] = stagger ? nowTime - splashRng() * life : nowTime;
    } else {
      splashPosData[base + 1] = -999;
      splashPosData[base + 3] = nowTime;
    }
  }

  function seedAllSplashes(cx, cz, nowTime) {
    for (let i = 0; i < splashCount; i++) {
      placeSplashAt(i, cx, cz, nowTime, true);
    }
    splashPosAttr.needsUpdate = true;
    lastSplashCamX = cx;
    lastSplashCamZ = cz;
  }

  function updateSplashes(cx, cz, nowTime, active) {
    if (!active) return;
    const dxCam = cx - lastSplashCamX;
    const dzCam = cz - lastSplashCamZ;
    if (dxCam * dxCam + dzCam * dzCam > 64.0) {
      seedAllSplashes(cx, cz, nowTime);
      return;
    }
    let dirty = false;
    const maxR2 = (splashRadius + 3.0) * (splashRadius + 3.0);
    for (let i = 0; i < splashCount; i++) {
      const base = i * 4;
      const age = nowTime - splashPosData[base + 3];
      const life = splashMetaData[base];
      const dx = splashPosData[base] - cx;
      const dz = splashPosData[base + 2] - cz;
      if (age >= life || age < 0 || dx * dx + dz * dz > maxR2) {
        placeSplashAt(i, cx, cz, nowTime, false);
        dirty = true;
      }
    }
    if (dirty) splashPosAttr.needsUpdate = true;
  }

  // -------------------------------------------------------------------------
  // 5. ATMOSPHERE / OVERCAST LIGHTING TRACKER (non-destructive, zero fire impact)
  // -------------------------------------------------------------------------
  let sunLight = null;
  let hemiLight = null;
  let skyUniforms = null;

  function findSceneLights() {
    sunLight = null;
    hemiLight = null;
    skyUniforms = null;
    for (let i = 0; i < scene.children.length; i++) {
      const o = scene.children[i];
      if (!sunLight && o.isDirectionalLight) sunLight = o;
      if (!hemiLight && o.isHemisphereLight) hemiLight = o;
      if (!skyUniforms && o.material?.uniforms?.day && o.material?.uniforms?.sunD) {
        skyUniforms = o.material.uniforms;
      }
    }
  }

  const baseState = {
    sunInt: null,
    lastSunInt: null,
    sunCol: new THREE.Color(),
    lastSunCol: new THREE.Color(),
    sunColInit: false,
    hemiInt: null,
    lastHemiInt: null,
    hemiCol: new THREE.Color(),
    lastHemiCol: new THREE.Color(),
    hemiGnd: new THREE.Color(),
    lastHemiGnd: new THREE.Color(),
    hemiColInit: false,
    fogCol: new THREE.Color(),
    lastFogCol: new THREE.Color(),
    fogDen: null,
    lastFogDen: null,
    fogInit: false,
    envInt: null,
    lastEnvInt: null,
    skyDay: null,
    lastSkyDay: null,
  };

  const tmpOvercastSun = new THREE.Color();
  const tmpOvercastTop = new THREE.Color();
  const tmpOvercastGnd = new THREE.Color();
  const tmpOvercastFog = new THREE.Color();

  const COL_OVERCAST_SUN_DAY = new THREE.Color('#c8cfd6');
  const COL_OVERCAST_SUN_DUSK = new THREE.Color('#b89080');
  const COL_OVERCAST_SUN_NIGHT = new THREE.Color('#788cb8');

  const COL_HEMI_TOP_DAY = new THREE.Color('#9ea9b5');
  const COL_HEMI_TOP_DUSK = new THREE.Color('#8a7886');
  const COL_HEMI_TOP_NIGHT = new THREE.Color('#4a5d8a');

  const COL_HEMI_GND_DAY = new THREE.Color('#6b6358');
  const COL_HEMI_GND_DUSK = new THREE.Color('#4e403c');
  const COL_HEMI_GND_NIGHT = new THREE.Color('#262b3e');

  const COL_FOG_DAY = new THREE.Color('#8e969e');
  const COL_FOG_DUSK = new THREE.Color('#746266');
  const COL_FOG_NIGHT = new THREE.Color('#0a101d');

  const COL_DROP_DAY = new THREE.Color('#cfd8e0');
  const COL_DROP_DUSK = new THREE.Color('#c9aba0');
  const COL_DROP_NIGHT = new THREE.Color('#4c5e7d');

  const COL_VEIL_DAY = new THREE.Color('#959fa9');
  const COL_VEIL_DUSK = new THREE.Color('#786568');
  const COL_VEIL_NIGHT = new THREE.Color('#182134');

  const COL_REFLECT_DAY = new THREE.Color('#9eaab6');
  const COL_REFLECT_DUSK = new THREE.Color('#947874');
  const COL_REFLECT_NIGHT = new THREE.Color('#1e2a42');

  const colNear = (a, b) =>
    Math.abs(a.r - b.r) < 1e-4 && Math.abs(a.g - b.g) < 1e-4 && Math.abs(a.b - b.b) < 1e-4;

  function readTimeOfDay() {
    if (skyUniforms) {
      sharedUniforms.uDay.value = skyUniforms.day.value;
      sharedUniforms.uDusk.value = skyUniforms.dusk.value;
      sharedUniforms.uDark.value = skyUniforms.dark.value;
      return;
    }
    const h = w.hour ?? 3;
    const hn = (((h + 6) % 24) + 24) % 24 - 6;
    const elev = Math.cos(((hn - 6) / 6) * (Math.PI * 0.5)) * 0.85;
    const day = smoothstep(-0.03, 0.24, elev);
    const dusk = Math.exp(-Math.pow((elev - 0.015) / 0.13, 2)) * (1 - day * 0.45);
    const dark = 1 - smoothstep(-0.26, -0.07, elev);
    sharedUniforms.uDay.value = day;
    sharedUniforms.uDusk.value = dusk;
    sharedUniforms.uDark.value = dark;
  }

  function applyAtmosphere(overcast) {
    readTimeOfDay();
    const day = sharedUniforms.uDay.value;
    const dusk = sharedUniforms.uDusk.value;
    const dark = sharedUniforms.uDark.value;

    sharedUniforms.uDropColor.value
      .copy(COL_DROP_NIGHT)
      .lerp(COL_DROP_DAY, day)
      .lerp(COL_DROP_DUSK, dusk * 0.72);
    sharedUniforms.uVeilColor.value
      .copy(COL_VEIL_NIGHT)
      .lerp(COL_VEIL_DAY, day)
      .lerp(COL_VEIL_DUSK, dusk * 0.75);
    sharedUniforms.uB2SkyReflect.value
      .copy(COL_REFLECT_NIGHT)
      .lerp(COL_REFLECT_DAY, day)
      .lerp(COL_REFLECT_DUSK, dusk * 0.72)
      .multiplyScalar(lerp(1.0, 0.85, overcast));

    sharedUniforms.uB2FireTint.value
      .setRGB(1.0, 0.54, 0.16)
      .multiplyScalar(1.0 + 1.85 * dark);

    // Non-destructive modulation; Mizbeach altar PointLight is NEVER touched (Avos 5:5)!
    if (sunLight) {
      if (baseState.sunInt === null || Math.abs(sunLight.intensity - baseState.lastSunInt) > 1e-4) {
        baseState.sunInt = sunLight.intensity;
      }
      if (!baseState.sunColInit || !colNear(sunLight.color, baseState.lastSunCol)) {
        baseState.sunCol.copy(sunLight.color);
        baseState.sunColInit = true;
      }
      // Attenuate harsh daytime sun while keeping night moonlight legible on Mizbeach plaster
      const sunDim = lerp(0.66, 0.22, dark);
      sunLight.intensity = baseState.sunInt * (1.0 - sunDim * overcast);
      baseState.lastSunInt = sunLight.intensity;

      tmpOvercastSun
        .copy(COL_OVERCAST_SUN_NIGHT)
        .lerp(COL_OVERCAST_SUN_DAY, day)
        .lerp(COL_OVERCAST_SUN_DUSK, dusk * 0.75);
      sunLight.color.copy(baseState.sunCol).lerp(tmpOvercastSun, overcast * lerp(0.56, 0.35, dark));
      baseState.lastSunCol.copy(sunLight.color);
    }

    if (hemiLight) {
      if (baseState.hemiInt === null || Math.abs(hemiLight.intensity - baseState.lastHemiInt) > 1e-4) {
        baseState.hemiInt = hemiLight.intensity;
      }
      if (
        !baseState.hemiColInit ||
        !colNear(hemiLight.color, baseState.lastHemiCol) ||
        !colNear(hemiLight.groundColor, baseState.lastHemiGnd)
      ) {
        baseState.hemiCol.copy(hemiLight.color);
        baseState.hemiGnd.copy(hemiLight.groundColor);
        baseState.hemiColInit = true;
      }
      const hemiDim = lerp(0.18, 0.04, dark);
      hemiLight.intensity = baseState.hemiInt * (1.0 - hemiDim * overcast);
      baseState.lastHemiInt = hemiLight.intensity;

      tmpOvercastTop
        .copy(COL_HEMI_TOP_NIGHT)
        .lerp(COL_HEMI_TOP_DAY, day)
        .lerp(COL_HEMI_TOP_DUSK, dusk * 0.75);
      tmpOvercastGnd
        .copy(COL_HEMI_GND_NIGHT)
        .lerp(COL_HEMI_GND_DAY, day)
        .lerp(COL_HEMI_GND_DUSK, dusk * 0.75);
      const hemiColMix = lerp(0.68, 0.40, dark);
      hemiLight.color.copy(baseState.hemiCol).lerp(tmpOvercastTop, overcast * hemiColMix);
      hemiLight.groundColor.copy(baseState.hemiGnd).lerp(tmpOvercastGnd, overcast * hemiColMix * 0.92);
      baseState.lastHemiCol.copy(hemiLight.color);
      baseState.lastHemiGnd.copy(hemiLight.groundColor);
    }

    if (scene.fog) {
      if (!baseState.fogInit || !colNear(scene.fog.color, baseState.lastFogCol)) {
        baseState.fogCol.copy(scene.fog.color);
      }
      if (baseState.fogDen === null || Math.abs(scene.fog.density - baseState.lastFogDen) > 1e-7) {
        baseState.fogDen = scene.fog.density;
      }
      baseState.fogInit = true;

      tmpOvercastFog
        .copy(COL_FOG_NIGHT)
        .lerp(COL_FOG_DAY, day)
        .lerp(COL_FOG_DUSK, dusk * 0.78);
      scene.fog.color.copy(baseState.fogCol).lerp(tmpOvercastFog, overcast * 0.78);
      scene.fog.density = baseState.fogDen * (1.0 + 2.0 * overcast);
      baseState.lastFogCol.copy(scene.fog.color);
      baseState.lastFogDen = scene.fog.density;
    }

    if (baseState.envInt === null || Math.abs(scene.environmentIntensity - baseState.lastEnvInt) > 1e-4) {
      baseState.envInt = scene.environmentIntensity;
    }
    scene.environmentIntensity = baseState.envInt * (1.0 - lerp(0.20, 0.05, dark) * overcast);
    baseState.lastEnvInt = scene.environmentIntensity;

    if (!overcastMesh && skyUniforms?.day) {
      if (baseState.skyDay === null || Math.abs(skyUniforms.day.value - baseState.lastSkyDay) > 1e-4) {
        baseState.skyDay = skyUniforms.day.value;
      }
      skyUniforms.day.value = baseState.skyDay * (1.0 - 0.62 * overcast);
      baseState.lastSkyDay = skyUniforms.day.value;
    }
  }

  function restoreAtmosphere() {
    if (sunLight && baseState.sunInt !== null) {
      if (Math.abs(sunLight.intensity - baseState.lastSunInt) < 1e-3) {
        sunLight.intensity = baseState.sunInt;
      }
      if (baseState.sunColInit && colNear(sunLight.color, baseState.lastSunCol)) {
        sunLight.color.copy(baseState.sunCol);
      }
    }
    if (hemiLight && baseState.hemiInt !== null) {
      if (Math.abs(hemiLight.intensity - baseState.lastHemiInt) < 1e-3) {
        hemiLight.intensity = baseState.hemiInt;
      }
      if (baseState.hemiColInit) {
        if (colNear(hemiLight.color, baseState.lastHemiCol)) hemiLight.color.copy(baseState.hemiCol);
        if (colNear(hemiLight.groundColor, baseState.lastHemiGnd)) {
          hemiLight.groundColor.copy(baseState.hemiGnd);
        }
      }
    }
    if (scene.fog && baseState.fogInit) {
      if (colNear(scene.fog.color, baseState.lastFogCol)) scene.fog.color.copy(baseState.fogCol);
      if (baseState.fogDen !== null && Math.abs(scene.fog.density - baseState.lastFogDen) < 1e-5) {
        scene.fog.density = baseState.fogDen;
      }
    }
    if (baseState.envInt !== null && Math.abs(scene.environmentIntensity - baseState.lastEnvInt) < 1e-3) {
      scene.environmentIntensity = baseState.envInt;
    }
    if (!overcastMesh && skyUniforms?.day && baseState.skyDay !== null) {
      if (Math.abs(skyUniforms.day.value - baseState.lastSkyDay) < 1e-3) {
        skyUniforms.day.value = baseState.skyDay;
      }
    }
  }

  // -------------------------------------------------------------------------
  // 6. WEATHER STATE & SMOOTH STRENGTH CURVES (0..3, zero-allocation in tick)
  // -------------------------------------------------------------------------
  function interp4(sc, v0, v1, v2, v3) {
    if (sc <= 1) return lerp(v0, v1, smoothstep(0, 1, sc));
    if (sc <= 2) return lerp(v1, v2, smoothstep(1, 2, sc));
    return lerp(v2, v3, smoothstep(2, 3, sc));
  }

  const curves = {
    dropRate: 0,
    veilOpacity: 0,
    splashRate: 0,
    eaveTarget: 0,
    overcast: 0,
    wetTarget: 0,
    windScale: 0.3,
  };

  function sampleStrengthCurves(s, out = curves) {
    const sc = clamp(s, 0, 3);
    out.dropRate = interp4(sc, 0.0, 0.26, 0.62, 1.0);
    out.veilOpacity = interp4(sc, 0.0, 0.18, 0.54, 0.90);
    out.splashRate = interp4(sc, 0.0, 0.26, 0.64, 1.0);
    out.eaveTarget = interp4(sc, 0.0, 0.22, 0.62, 1.0);
    out.overcast = interp4(sc, 0.0, 0.34, 0.68, 0.92);
    out.wetTarget = interp4(sc, 0.0, 0.45, 0.80, 1.0);
    out.windScale = interp4(sc, 0.30, 0.62, 0.92, 1.24);
    return out;
  }

  let targetStrength = initStrength;
  let currentStrength = instantStart ? initStrength : 0.0;
  sampleStrengthCurves(currentStrength, curves);
  let wetness =
    options?.wetness != null
      ? clamp(Number(options.wetness), 0, 1)
      : instantStart
      ? curves.wetTarget
      : 0.0;
  let eaveFlow = instantStart ? curves.eaveTarget : 0.0;
  let elapsed = 0;
  let removed = false;

  function rebuildForPlan() {
    if (removed || !w.plan) return;
    findSceneLights();
    planGeom = extractPlanGeometry(w.plan);

    if (roofTex) {
      roofTex.dispose();
      const idx = textures.indexOf(roofTex);
      if (idx >= 0) textures.splice(idx, 1);
      roofTex = null;
    }
    const mapRes = quality === 0 ? 256 : 512;
    roofTex = buildRoofTexture(THREE, planGeom, mapRes);
    textures.push(roofTex);

    const b = planGeom.mapBounds;
    sharedUniforms.uB2RoofMap.value = roofTex;
    sharedUniforms.uB2RoofBounds.value.set(b.x0, b.z0, 1 / (b.x1 - b.x0), 1 / (b.z1 - b.z0));

    const fireSpot = w.plan.spots?.altarFire;
    if (fireSpot) {
      sharedUniforms.uB2FirePos.value.set(fireSpot.x, fireSpot.y, fireSpot.z, 1.0);
    } else {
      sharedUniforms.uB2FirePos.value.set(0, -500, 0, 0.0);
    }

    rebuildStreams(planGeom.eaves);
    patchSceneMaterials();
    lastSplashCamX = 1e9;
    lastSplashCamZ = 1e9;
  }

  rebuildForPlan();
  const unsubBuild = typeof w.on === 'function' ? w.on('build', rebuildForPlan) : null;

  function syncCamera(c = cam) {
    if (!c) return;
    const p = c.position;
    sharedUniforms.uCamPos.value.copy(p);
    veilMesh.position.set(p.x, p.y, p.z);
    if (overcastMesh) overcastMesh.position.copy(p);
    if (sharedUniforms.uSplashAlpha.value > 0.01) {
      const dx = p.x - lastSplashCamX;
      const dz = p.z - lastSplashCamZ;
      if (dx * dx + dz * dz > 64.0) {
        seedAllSplashes(p.x, p.z, elapsed);
      }
    }
  }

  function syncUniformsFromState(c = curves) {
    sharedUniforms.uB2Time.value = elapsed;
    sharedUniforms.uB2Wet.value = wetness;
    sharedUniforms.uB2Rain.value = c.dropRate;
    sharedUniforms.uDropIntensity.value = c.dropRate;
    sharedUniforms.uVeilOpacity.value = c.veilOpacity;
    sharedUniforms.uSplashAlpha.value = c.splashRate;
    sharedUniforms.uEaveFlow.value = eaveFlow;
    sharedUniforms.uOvercast.value = c.overcast;

    // Natural diagonal crosswind (~10-13 deg slant visible from east/west AND north/south views)
    const gust = 1.0 + 0.14 * Math.sin(elapsed * 0.27) + 0.08 * Math.sin(elapsed * 0.63 + 1.4);
    sharedUniforms.uWind.value.set(-2.2 * c.windScale * gust, 5.4 * c.windScale * gust);

    dropMesh.visible = c.dropRate > 0.004;
    veilMesh.visible = c.veilOpacity > 0.004;
    splashMesh.visible = c.splashRate > 0.004;
    if (streamMesh) streamMesh.visible = eaveFlow > 0.004;
    if (overcastMesh) overcastMesh.visible = c.overcast > 0.008;

    applyAtmosphere(c.overcast);
  }

  syncUniformsFromState(curves);
  syncCamera(cam);

  function setStrength(n, instant = false) {
    targetStrength = clamp(Number(n) || 0, 0, 3);
    if (instant) {
      currentStrength = targetStrength;
      sampleStrengthCurves(currentStrength, curves);
      wetness = curves.wetTarget;
      eaveFlow = curves.eaveTarget;
      syncUniformsFromState(curves);
      syncCamera(cam);
    }
  }

  function setWetness(v) {
    wetness = clamp(Number(v) || 0, 0, 1);
    sharedUniforms.uB2Wet.value = wetness;
  }

  function tick(dt) {
    if (removed) return;
    const safeDt = Math.min(0.1, Math.max(0, dt || 0));
    elapsed += safeDt;

    if (Math.abs(targetStrength - currentStrength) > 1e-4) {
      const diff = targetStrength - currentStrength;
      const maxStep = safeDt; // three seconds from nothing to a downpour
      currentStrength += Math.sign(diff) * Math.min(Math.abs(diff), maxStep);
    } else {
      currentStrength = targetStrength;
    }

    sampleStrengthCurves(currentStrength, curves);

    const wetGoal = curves.wetTarget;
    if (wetGoal > wetness) {
      const soakRate = 0.075 + 0.095 * curves.dropRate;
      wetness = Math.min(wetGoal, wetness + safeDt * soakRate);
    } else if (wetGoal < wetness) {
      const dryRate = 0.068;
      wetness = Math.max(wetGoal, wetness - safeDt * dryRate);
    }

    const eaveGoal = curves.eaveTarget;
    const eaveRate = eaveGoal > eaveFlow ? 0.16 : 0.12;
    eaveFlow += Math.sign(eaveGoal - eaveFlow) * Math.min(Math.abs(eaveGoal - eaveFlow), safeDt * eaveRate);

    syncUniformsFromState(curves);
    syncCamera(cam);
    updateSplashes(cam.position.x, cam.position.z, elapsed, curves.splashRate > 0.004);
  }

  function getState() {
    return {
      quality,
      targetStrength,
      currentStrength: +currentStrength.toFixed(3),
      wetness: +wetness.toFixed(3),
      eaveFlow: +eaveFlow.toFixed(3),
      roofCount: planGeom ? planGeom.roofs.length : 0,
      eaveStreamCount: streamCountActual,
      patchedMaterialCount: patchedMaterials.length,
      mapBounds: planGeom ? planGeom.mapBounds : null,
      cameraUnderRoof: planGeom
        ? planGeom.isUnderRoof(cam.position.x, cam.position.y, cam.position.z)
        : false,
    };
  }

  function remove() {
    if (removed) return;
    removed = true;
    if (typeof unsubBuild === 'function') unsubBuild();
    restoreAtmosphere();
    restorePatchedMaterials();
    scene.remove(root);
    for (let i = 0; i < geometries.length; i++) geometries[i].dispose();
    for (let i = 0; i < materials.length; i++) materials[i].dispose();
    for (let i = 0; i < textures.length; i++) textures[i].dispose();
    geometries.length = 0;
    materials.length = 0;
    textures.length = 0;
  }

  return {
    tick,
    camera: syncCamera,
    remove,
    setStrength,
    setWetness,
    getState,
    getRoofs: () => (planGeom ? planGeom.roofs : []),
    getEaves: () => (planGeom ? planGeom.eaves : []),
    isUnderRoof: (x, y, z) => (planGeom ? planGeom.isUnderRoof(x, y, z) : false),
  };
}
