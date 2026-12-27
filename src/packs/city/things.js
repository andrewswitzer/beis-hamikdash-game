// Jars, baskets, sacks, benches, troughs, looms, mills, wool, wood and ladders for the streets and courtyards. Each kind is built once and drawn in one go for all its places.
// The ground under each thing comes from the plan, so it stands right on a stepped street as well.
const PI = Math.PI;
const TAU = PI * 2;

export const KINDS = [
  'jar-storage',
  'jar-amphora',
  'jar-jug',
  'jar-wide',
  'basket-figs',
  'basket-grapes',
  'basket-pomegranates',
  'sack',
  'bench',
  'trough',
  'loom',
  'mill',
  'wool',
  'wood',
  'ladder',
];

// ---- Deterministic PRNG (Mulberry32) so props always build and place identically.
function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

// ---- Ground height resolution: supports stepped streets, courtyards, plazas, and shops.
function streetHigh(s, t) {
  if (s.flat != null) return s.flat;
  const l = s.treads;
  if (!l || !l.length) return 0;
  let i = 0, j = l.length - 1;
  while (i < j) {
    const m = (i + j) >> 1;
    if (t > l[m].b) i = m + 1;
    else j = m;
  }
  return l[i].y;
}

function groundHeight(w, x, z) {
  const walk = w.plan?.walk;
  if (walk) {
    let best = -1e9;
    for (let i = 0; i < walk.length; i++) {
      const r = walk[i];
      if (x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1) {
        if (!r.disc || (x - r.disc.x) ** 2 + (z - r.disc.z) ** 2 <= r.disc.r ** 2) {
          const y = r.at ? r.at(x, z) : (r.y ?? -1e9);
          if (y > best) best = y;
        }
      }
    }
    if (best > -1e8) return best;
  }
  const fy = w.phys?.floor?.(x, z, 1e5);
  if (fy != null) return fy;
  const streets = w.plan?.city?.streets;
  if (streets) {
    for (let i = 0; i < streets.length; i++) {
      const s = streets[i];
      if (!s.market) continue;
      if (s.axis === 'z' && z >= s.z0 && z <= s.z1) {
        if ((x >= s.x0 - 6.5 && x <= s.x0) || (x >= s.x1 && x <= s.x1 + 6.5)) {
          return Math.max(streetHigh(s, z - 3.8), streetHigh(s, z), streetHigh(s, z + 3.8)) + 0.02;
        }
      } else if (s.axis === 'x' && x >= s.x0 && x <= s.x1) {
        if ((z >= s.z0 - 6.5 && z <= s.z0) || (z >= s.z1 && z <= s.z1 + 6.5)) {
          return Math.max(streetHigh(s, x - 3.8), streetHigh(s, x), streetHigh(s, x + 3.8)) + 0.02;
        }
      }
    }
  }
  return w.plan?.levels?.ground ?? 0;
}

// ---- Procedural PBR textures (albedo + tangent-space normal maps, zero external files, zero letters).
function makeCanvas(size) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  return c;
}

function heightToNormal(height, size, strength) {
  const c = makeCanvas(size);
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(size, size);
  const d = img.data;
  const at = (x, y) => height[((y + size) % size) * size + ((x + size) % size)];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * strength;
      const dy = (at(x, y + 1) - at(x, y - 1)) * strength;
      const nx = -dx, ny = -dy, nz = 1.0;
      const inv = 1 / Math.hypot(nx, ny, nz);
      const o = (y * size + x) * 4;
      d[o]     = Math.round((nx * inv * 0.5 + 0.5) * 255);
      d[o + 1] = Math.round((ny * inv * 0.5 + 0.5) * 255);
      d[o + 2] = Math.round((nz * inv * 0.5 + 0.5) * 255);
      d[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

function makeNoiseGrid(size, rng) {
  const g = new Float32Array(size * size);
  for (let i = 0; i < g.length; i++) g[i] = rng();
  return g;
}

function sampleSmooth(g, n, u, v) {
  const x = ((u % 1) + 1) % 1 * n;
  const y = ((v % 1) + 1) % 1 * n;
  const x0 = Math.floor(x) % n, y0 = Math.floor(y) % n;
  const x1 = (x0 + 1) % n, y1 = (y0 + 1) % n;
  const fx = x - Math.floor(x), fy = y - Math.floor(y);
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const a = g[y0 * n + x0], b = g[y0 * n + x1];
  const c = g[y1 * n + x0], d = g[y1 * n + x1];
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}

function buildTextures(THREE, quality) {
  const sz = quality === 2 ? 256 : quality === 1 ? 128 : 64;
  const rng = makeRng(90211);
  const n16 = makeNoiseGrid(16, rng);
  const n32 = makeNoiseGrid(32, rng);
  const n64 = makeNoiseGrid(64, rng);
  const created = [];

  const toTex = (canvas, srgb) => {
    const t = new THREE.CanvasTexture(canvas);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = quality === 2 ? 4 : 1;
    t.needsUpdate = true;
    created.push(t);
    return t;
  };

  // 1. Terracotta: smooth sunlit wheel-thrown Judean clay with delicate horizontal turning ribs.
  const clayC = makeCanvas(sz), clayCtx = clayC.getContext('2d'), clayImg = clayCtx.createImageData(sz, sz);
  const clayH = new Float32Array(sz * sz);
  for (let y = 0; y < sz; y++) {
    const v = y / sz;
    const wheel = Math.sin(v * TAU * 18) * 0.24 + Math.sin(v * TAU * 37 + 0.9) * 0.10;
    for (let x = 0; x < sz; x++) {
      const u = x / sz;
      const mottle = sampleSmooth(n16, 16, u, v) * 0.65 + sampleSmooth(n32, 32, u * 2, v * 2) * 0.35;
      const grit = sampleSmooth(n64, 64, u * 4, v * 4);
      const h = clamp(0.5 + wheel * 0.24 + (mottle - 0.5) * 0.14 + (grit - 0.5) * 0.08, 0, 1);
      clayH[y * sz + x] = h;
      const shade = 0.93 + wheel * 0.03 + (mottle - 0.5) * 0.09 + (grit - 0.5) * 0.04;
      const o = (y * sz + x) * 4;
      clayImg.data[o]     = clamp(Math.round(248 * shade), 0, 255);
      clayImg.data[o + 1] = clamp(Math.round(238 * shade), 0, 255);
      clayImg.data[o + 2] = clamp(Math.round(226 * shade), 0, 255);
      clayImg.data[o + 3] = 255;
    }
  }
  clayCtx.putImageData(clayImg, 0, 0);

  // 2. Wood: warm hand-planed cedar/cypress timber with longitudinal grain fibers & faint rings.
  const woodC = makeCanvas(sz), woodCtx = woodC.getContext('2d'), woodImg = woodCtx.createImageData(sz, sz);
  const woodH = new Float32Array(sz * sz);
  for (let y = 0; y < sz; y++) {
    const v = y / sz;
    for (let x = 0; x < sz; x++) {
      const u = x / sz;
      const warp = sampleSmooth(n16, 16, u * 2, v * 0.5) * 0.12;
      const ring = Math.sin((u * 8 + warp * 7) * TAU) * 0.5 + 0.5;
      const fiber = sampleSmooth(n64, 64, u * 6, v * 0.75);
      const fine = sampleSmooth(n64, 64, u * 12, v * 2);
      const h = clamp(ring * 0.32 + fiber * 0.48 + fine * 0.20, 0, 1);
      woodH[y * sz + x] = h;
      const shade = 0.86 + ring * 0.11 + (fiber - 0.5) * 0.12 + (fine - 0.5) * 0.05;
      const o = (y * sz + x) * 4;
      woodImg.data[o]     = clamp(Math.round(242 * shade), 0, 255);
      woodImg.data[o + 1] = clamp(Math.round(228 * shade), 0, 255);
      woodImg.data[o + 2] = clamp(Math.round(208 * shade), 0, 255);
      woodImg.data[o + 3] = 255;
    }
  }
  woodCtx.putImageData(woodImg, 0, 0);

  // 3. Stone: honest dressed Jerusalem limestone & porous basalt (clean mottled mineral grain, ZERO diagonal stripes!).
  const stoneC = makeCanvas(sz), stoneCtx = stoneC.getContext('2d'), stoneImg = stoneCtx.createImageData(sz, sz);
  const stoneH = new Float32Array(sz * sz);
  for (let y = 0; y < sz; y++) {
    const v = y / sz;
    for (let x = 0; x < sz; x++) {
      const u = x / sz;
      const macro = sampleSmooth(n16, 16, u, v);
      const med = sampleSmooth(n32, 32, u * 2, v * 2);
      const fine = sampleSmooth(n64, 64, u * 4, v * 4);
      const pore = sampleSmooth(n64, 64, u * 7, v * 7);
      const pit = pore < 0.14 ? -0.22 : 0;
      const h = clamp(0.52 + (macro - 0.5) * 0.24 + (med - 0.5) * 0.22 + (fine - 0.5) * 0.18 + pit, 0, 1);
      stoneH[y * sz + x] = h;
      const shade = 0.90 + (macro - 0.5) * 0.11 + (med - 0.5) * 0.09 + (fine - 0.5) * 0.06 + pit * 0.24;
      const o = (y * sz + x) * 4;
      stoneImg.data[o]     = clamp(Math.round(244 * shade), 0, 255);
      stoneImg.data[o + 1] = clamp(Math.round(238 * shade), 0, 255);
      stoneImg.data[o + 2] = clamp(Math.round(226 * shade), 0, 255);
      stoneImg.data[o + 3] = 255;
    }
  }
  stoneCtx.putImageData(stoneImg, 0, 0);

  // 4. Fiber 2-zone atlas:
  //    Top half (v in [0.5, 1.0], canvas y in [0, sz/2)): soft, fine hand-woven linen & wool textile (NO harsh waffle grid!).
  //    Bottom half (v in [0.0, 0.5], canvas y in [sz/2, sz)): sunlit warm coiled reed basketry.
  const fibC = makeCanvas(sz), fibCtx = fibC.getContext('2d'), fibImg = fibCtx.createImageData(sz, sz);
  const fibH = new Float32Array(sz * sz);
  const half = sz >> 1;
  for (let y = 0; y < sz; y++) {
    const v = 1 - y / sz;
    const isCloth = y < half;
    for (let x = 0; x < sz; x++) {
      const u = x / sz;
      const mottle = sampleSmooth(n16, 16, u * 1.5, v * 1.5) * 0.6 + sampleSmooth(n32, 32, u * 3, v * 3) * 0.4;
      let h, shade;
      if (isCloth) {
        // Fine subtle plain-weave linen/wool with gentle natural thread slubbing
        const warp = Math.sin(u * TAU * 64) * 0.5 + 0.5;
        const weft = Math.sin(v * TAU * 64) * 0.5 + 0.5;
        const slub = sampleSmooth(n64, 64, u * 10, v * 2);
        const weave = warp * 0.5 + weft * 0.5;
        h = clamp(0.48 + (weave - 0.5) * 0.12 + (slub - 0.5) * 0.10 + (mottle - 0.5) * 0.08, 0, 1);
        shade = 0.93 + (weave - 0.5) * 0.045 + (mottle - 0.5) * 0.075 + (slub - 0.5) * 0.04;
      } else {
        // Warm coiled reed basketry with rhythmic diagonal lashings
        const localV = (y - half) / half;
        const coilArch = Math.sqrt(Math.max(0, 1 - Math.pow(Math.cos(localV * PI * 9), 2))) * 0.65;
        const stitchPhase = u * TAU * 18 + Math.floor(localV * 9) * 1.15;
        const stitch = Math.sin(stitchPhase) * 0.5 + 0.5;
        const crevice = Math.pow(Math.abs(Math.cos(localV * PI * 9)), 4);
        h = clamp(0.24 + coilArch * 0.52 + stitch * 0.22 - crevice * 0.28, 0, 1);
        shade = 0.84 + coilArch * 0.16 + stitch * 0.09 - crevice * 0.18 + (mottle - 0.5) * 0.06;
      }
      fibH[y * sz + x] = h;
      const o = (y * sz + x) * 4;
      fibImg.data[o]     = clamp(Math.round(246 * shade), 0, 255);
      fibImg.data[o + 1] = clamp(Math.round(240 * shade), 0, 255);
      fibImg.data[o + 2] = clamp(Math.round(228 * shade), 0, 255);
      fibImg.data[o + 3] = 255;
    }
  }
  fibCtx.putImageData(fibImg, 0, 0);

  // 5. Produce: bright organic stippled fruit skin & granular grain micro-texture.
  const prodC = makeCanvas(sz), prodCtx = prodC.getContext('2d'), prodImg = prodCtx.createImageData(sz, sz);
  const prodH = new Float32Array(sz * sz);
  for (let y = 0; y < sz; y++) {
    const v = y / sz;
    for (let x = 0; x < sz; x++) {
      const u = x / sz;
      const g1 = sampleSmooth(n32, 32, u * 3, v * 3);
      const g2 = sampleSmooth(n64, 64, u * 9, v * 9);
      const speck = sampleSmooth(n64, 64, u * 18, v * 18);
      const h = clamp(0.5 + (g1 - 0.5) * 0.24 + (g2 - 0.5) * 0.30 + (speck - 0.5) * 0.20, 0, 1);
      prodH[y * sz + x] = h;
      const shade = 0.94 + (g1 - 0.5) * 0.09 + (g2 - 0.5) * 0.08 + (speck - 0.5) * 0.06;
      const o = (y * sz + x) * 4;
      prodImg.data[o]     = clamp(Math.round(250 * shade), 0, 255);
      prodImg.data[o + 1] = clamp(Math.round(248 * shade), 0, 255);
      prodImg.data[o + 2] = clamp(Math.round(244 * shade), 0, 255);
      prodImg.data[o + 3] = 255;
    }
  }
  prodCtx.putImageData(prodImg, 0, 0);

  // 6. Calm water normal map for limestone trough.
  const watH = new Float32Array(sz * sz);
  for (let y = 0; y < sz; y++) {
    const v = y / sz;
    for (let x = 0; x < sz; x++) {
      const u = x / sz;
      const w1 = Math.sin((u * 3 + v * 2) * TAU) * 0.3;
      const w2 = Math.sin((u * 5 - v * 4) * TAU) * 0.2;
      const w3 = sampleSmooth(n32, 32, u * 2, v * 2) * 0.35;
      watH[y * sz + x] = clamp(0.5 + w1 * 0.35 + w2 * 0.25 + (w3 - 0.175), 0, 1);
    }
  }

  return {
    list: created,
    clayMap: toTex(clayC, true),
    clayNorm: toTex(heightToNormal(clayH, sz, 1.35), false),
    woodMap: toTex(woodC, true),
    woodNorm: toTex(heightToNormal(woodH, sz, 1.85), false),
    stoneMap: toTex(stoneC, true),
    stoneNorm: toTex(heightToNormal(stoneH, sz, 1.45), false),
    fiberMap: toTex(fibC, true),
    fiberNorm: toTex(heightToNormal(fibH, sz, 1.75), false),
    prodMap: toTex(prodC, true),
    prodNorm: toTex(heightToNormal(prodH, sz, 1.65), false),
    waterNorm: toTex(heightToNormal(watH, sz, 0.85), false),
  };
}

// ---- Geometry builder utilities (all geometries are normalized indexed BufferGeometries with pos, norm, uv, color).
function makePartAccumulator(THREE) {
  const buckets = {
    terracotta: [],
    wood: [],
    stone: [],
    fiber: [],
    produce: [],
    water: [],
  };
  const tmpColor = new THREE.Color();

  function add(bucketName, geo, hexOrFn, uvBox) {
    let g = geo.index ? geo : toIndexed(THREE, geo);
    if (g !== geo) geo.dispose();
    const pos = g.getAttribute('position');
    if (!g.getAttribute('normal')) g.computeVertexNormals();
    if (!g.getAttribute('uv')) {
      const uv = new Float32Array(pos.count * 2);
      for (let i = 0; i < pos.count; i++) {
        uv[i * 2] = pos.getX(i) + pos.getZ(i);
        uv[i * 2 + 1] = pos.getY(i);
      }
      g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    }
    if (uvBox) {
      const uv = g.getAttribute('uv');
      const [u0, v0, u1, v1] = uvBox;
      for (let i = 0; i < uv.count; i++) {
        const u = ((uv.getX(i) % 1) + 1) % 1;
        const v = ((uv.getY(i) % 1) + 1) % 1;
        uv.setXY(i, u0 + u * (u1 - u0), v0 + v * (v1 - v0));
      }
      uv.needsUpdate = true;
    }
    const cols = new Float32Array(pos.count * 3);
    if (typeof hexOrFn === 'function') {
      const norm = g.getAttribute('normal');
      for (let i = 0; i < pos.count; i++) {
        hexOrFn(tmpColor, pos.getX(i), pos.getY(i), pos.getZ(i), norm.getX(i), norm.getY(i), norm.getZ(i));
        cols[i * 3] = tmpColor.r;
        cols[i * 3 + 1] = tmpColor.g;
        cols[i * 3 + 2] = tmpColor.b;
      }
    } else {
      tmpColor.set(hexOrFn || '#ffffff');
      for (let i = 0; i < pos.count; i++) {
        cols[i * 3] = tmpColor.r;
        cols[i * 3 + 1] = tmpColor.g;
        cols[i * 3 + 2] = tmpColor.b;
      }
    }
    g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    buckets[bucketName].push(g);
  }

  function finish() {
    const out = {};
    for (const [k, list] of Object.entries(buckets)) {
      if (list.length) out[k] = mergeIndexed(THREE, list);
    }
    return out;
  }

  return { add, finish };
}

function toIndexed(THREE, geo) {
  const pos = geo.getAttribute('position');
  const idx = pos.count > 65535 ? new Uint32Array(pos.count) : new Uint16Array(pos.count);
  for (let i = 0; i < pos.count; i++) idx[i] = i;
  geo.setIndex(new THREE.BufferAttribute(idx, 1));
  return geo;
}

function mergeIndexed(THREE, geos) {
  let totalVerts = 0, totalIdx = 0;
  for (let i = 0; i < geos.length; i++) {
    totalVerts += geos[i].getAttribute('position').count;
    totalIdx += geos[i].getIndex().count;
  }
  const pos = new Float32Array(totalVerts * 3);
  const norm = new Float32Array(totalVerts * 3);
  const uv = new Float32Array(totalVerts * 2);
  const col = new Float32Array(totalVerts * 3);
  const idx = totalVerts > 65535 ? new Uint32Array(totalIdx) : new Uint16Array(totalIdx);

  let vOff = 0, iOff = 0;
  for (let i = 0; i < geos.length; i++) {
    const g = geos[i];
    const gp = g.getAttribute('position').array;
    const gn = g.getAttribute('normal').array;
    const gu = g.getAttribute('uv').array;
    const gc = g.getAttribute('color').array;
    const gi = g.getIndex().array;
    const vc = g.getAttribute('position').count;
    pos.set(gp, vOff * 3);
    norm.set(gn, vOff * 3);
    uv.set(gu, vOff * 2);
    col.set(gc, vOff * 3);
    for (let j = 0; j < gi.length; j++) idx[iOff + j] = gi[j] + vOff;
    vOff += vc;
    iOff += gi.length;
    g.dispose();
  }
  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(norm, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  merged.setAttribute('color', new THREE.BufferAttribute(col, 3));
  merged.setIndex(new THREE.BufferAttribute(idx, 1));
  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  return merged;
}

// Smooth spline-sampled swept handle along control points (eliminates polygonal kinks on pottery handles).
function makeSmoothHandle(THREE, ctrlPts, rx, rz, curveSteps = 9, radialSegs = 6) {
  const curve = new THREE.CatmullRomCurve3(ctrlPts, false, 'centripetal', 0.5);
  const pts = curve.getPoints(curveSteps);
  const n = pts.length;
  const pos = [], uv = [], idx = [];
  const up = new THREE.Vector3(0, 0, 1);
  const tan = new THREE.Vector3(), side = new THREE.Vector3(), binorm = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    if (i === 0) tan.subVectors(pts[1], pts[0]);
    else if (i === n - 1) tan.subVectors(pts[n - 1], pts[n - 2]);
    else tan.subVectors(pts[i + 1], pts[i - 1]);
    tan.normalize();
    side.crossVectors(tan, up);
    if (side.lengthSq() < 1e-4) side.set(1, 0, 0);
    side.normalize();
    binorm.crossVectors(side, tan).normalize();
    for (let j = 0; j <= radialSegs; j++) {
      const a = (j / radialSegs) * TAU;
      const ca = Math.cos(a) * rx, sa = Math.sin(a) * rz;
      pos.push(
        p.x + side.x * ca + binorm.x * sa,
        p.y + side.y * ca + binorm.y * sa,
        p.z + side.z * ca + binorm.z * sa
      );
      uv.push(j / radialSegs, i / (n - 1));
    }
  }
  const stride = radialSegs + 1;
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * stride + j, b = a + 1, c = (i + 1) * stride + j, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// Exact endpoint-to-endpoint timber strut for precision mortise-and-tenon knee-braces.
function makeStrut(THREE, p0, p1, thick) {
  const dir = new THREE.Vector3().subVectors(p1, p0);
  const len = dir.length();
  const g = new THREE.BoxGeometry(thick, len, thick);
  const mid = new THREE.Vector3().addVectors(p0, p1).multiplyScalar(0.5);
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  const mat = new THREE.Matrix4().compose(mid, quat, new THREE.Vector3(1, 1, 1));
  g.applyMatrix4(mat);
  return g;
}

// Softly rounded pillow/slab block for folded cloth & cushioned organic shapes.
function makeRoundedSlab(THREE, w, h, d, segX = 6, segY = 4, segZ = 4) {
  const g = new THREE.BoxGeometry(w, h, d, segX, segY, segZ);
  const p = g.getAttribute('position');
  const hw = w / 2, hh = h / 2, hd = d / 2;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const nx = x / hw, ny = y / hh, nz = z / hd;
    const edge = Math.max(0, (nx * nx + ny * ny + nz * nz - 1.0) * 0.18);
    const s = 1 - edge;
    const crown = (1 - nx * nx * 0.45) * (1 - nz * nz * 0.45) * hh * 0.14 * (ny > 0 ? 1 : -0.35);
    p.setXYZ(i, x * s, y * s + crown, z * s);
  }
  g.computeVertexNormals();
  return g;
}

// ---- Individual Prop Geometry Builders (each built ONCE per quality level) ----
const UV_CLOTH = [0.02, 0.52, 0.98, 0.98];
const UV_REED  = [0.02, 0.02, 0.98, 0.48];

function clayColorFn(baseHex, hMax) {
  return (c, x, y, z, nx, ny) => {
    c.set(baseHex);
    const h = clamp(y / hMax, 0, 1);
    const r = Math.hypot(x, z);
    const insideMouth = h > 0.78 && ny < -0.15 && r < 0.36 ? 0.38 : 1.0;
    const footShade = 0.84 + 0.18 * clamp(h * 3.0, 0, 1);
    const blush = 1.0 + 0.05 * Math.sin(h * PI * 2.4 + x * 2.0);
    c.multiplyScalar(footShade * blush * insideMouth);
  };
}

function buildJarStorage(THREE, q) {
  const acc = makePartAccumulator(THREE);
  const seg = q === 2 ? 16 : q === 1 ? 12 : 8;
  const prof = [
    [0.01, 0.00], [0.22, 0.00], [0.26, 0.05], [0.46, 0.32], [0.56, 0.74],
    [0.54, 1.15], [0.40, 1.46], [0.24, 1.62], [0.23, 1.74], [0.28, 1.82],
    [0.26, 1.86], [0.20, 1.84], [0.18, 1.62], [0.01, 1.54],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  acc.add('terracotta', new THREE.LatheGeometry(prof, seg), clayColorFn('#d2865a', 1.86));
  const steps = q === 2 ? 7 : q === 1 ? 5 : 4;
  const hSeg = q === 2 ? 5 : 4;
  for (const s of [-1, 1]) {
    const pts = [
      new THREE.Vector3(s * 0.48, 1.16, 0),
      new THREE.Vector3(s * 0.60, 1.24, 0),
      new THREE.Vector3(s * 0.59, 1.39, 0),
      new THREE.Vector3(s * 0.45, 1.47, 0),
      new THREE.Vector3(s * 0.34, 1.48, 0),
    ];
    acc.add('terracotta', makeSmoothHandle(THREE, pts, 0.044, 0.058, steps, hSeg), clayColorFn('#c67b50', 1.86));
  }
  return acc.finish();
}

function buildJarAmphora(THREE, q) {
  const acc = makePartAccumulator(THREE);
  const seg = q === 2 ? 16 : q === 1 ? 12 : 8;
  const prof = [
    [0.01, 0.00], [0.16, 0.00], [0.18, 0.07], [0.24, 0.24], [0.36, 0.68],
    [0.42, 1.18], [0.40, 1.42], [0.22, 1.60], [0.16, 1.84], [0.23, 2.02],
    [0.21, 2.08], [0.14, 2.05], [0.12, 1.78], [0.01, 1.70],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  acc.add('terracotta', new THREE.LatheGeometry(prof, seg), clayColorFn('#dda678', 2.08));
  const steps = q === 2 ? 8 : q === 1 ? 5 : 4;
  const hSeg = q === 2 ? 5 : 4;
  for (const s of [-1, 1]) {
    const pts = [
      new THREE.Vector3(s * 0.36, 1.42, 0),
      new THREE.Vector3(s * 0.44, 1.62, 0),
      new THREE.Vector3(s * 0.39, 1.86, 0),
      new THREE.Vector3(s * 0.27, 1.95, 0),
      new THREE.Vector3(s * 0.16, 1.92, 0),
    ];
    acc.add('terracotta', makeSmoothHandle(THREE, pts, 0.036, 0.050, steps, hSeg), clayColorFn('#d19a6c', 2.08));
  }
  return acc.finish();
}

function buildJarJug(THREE, q) {
  const acc = makePartAccumulator(THREE);
  const seg = q === 2 ? 14 : q === 1 ? 10 : 8;
  const prof = [
    [0.01, 0.00], [0.17, 0.00], [0.20, 0.05], [0.32, 0.32], [0.31, 0.58],
    [0.19, 0.78], [0.12, 0.94], [0.13, 1.08], [0.17, 1.16], [0.15, 1.18],
    [0.10, 1.14], [0.09, 0.96], [0.01, 0.90],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const body = new THREE.LatheGeometry(prof, seg);
  const pos = body.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    if (y > 1.02) {
      const f = clamp((y - 1.02) / 0.16, 0, 1);
      if (x > 0) {
        pos.setXYZ(i, x + f * 0.065 * (x / 0.17), y + f * 0.025, z * (1 - f * 0.26));
      }
    }
  }
  body.computeVertexNormals();
  acc.add('terracotta', body, clayColorFn('#d38b5d', 1.18));
  const pts = [
    new THREE.Vector3(-0.27, 0.60, 0),
    new THREE.Vector3(-0.37, 0.78, 0),
    new THREE.Vector3(-0.37, 1.02, 0),
    new THREE.Vector3(-0.26, 1.15, 0),
    new THREE.Vector3(-0.13, 1.11, 0),
  ];
  acc.add('terracotta', makeSmoothHandle(THREE, pts, 0.028, 0.046, q === 2 ? 8 : 5, q === 2 ? 5 : 4), clayColorFn('#c77f52', 1.18));
  return acc.finish();
}

function buildJarWide(THREE, q) {
  const acc = makePartAccumulator(THREE);
  const seg = q === 2 ? 16 : q === 1 ? 12 : 8;
  const prof = [
    [0.01, 0.00], [0.27, 0.00], [0.32, 0.06], [0.47, 0.34], [0.46, 0.62],
    [0.36, 0.84], [0.35, 0.94], [0.41, 1.02], [0.39, 1.05], [0.32, 1.02],
    [0.31, 0.76], [0.01, 0.68],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  acc.add('terracotta', new THREE.LatheGeometry(prof, seg), clayColorFn('#c77a52', 1.05));
  const steps = q === 2 ? 8 : 5;
  const hSeg = q === 2 ? 5 : 4;
  for (const s of [-1, 1]) {
    const pts = [
      new THREE.Vector3(s * 0.42, 0.64, 0),
      new THREE.Vector3(s * 0.53, 0.73, 0),
      new THREE.Vector3(s * 0.51, 0.88, 0),
      new THREE.Vector3(s * 0.37, 0.93, 0),
    ];
    acc.add('terracotta', makeSmoothHandle(THREE, pts, 0.036, 0.048, steps, hSeg), clayColorFn('#bb6e47', 1.05));
  }
  return acc.finish();
}

// Sunlit warm coiled reed basket shell shared by all 5 produce baskets
function addBasketShell(THREE, acc, q, rimTint = '#d2ad70') {
  const seg = q === 2 ? 16 : q === 1 ? 12 : 8;
  const prof = [
    [0.01, 0.00], [0.38, 0.00], [0.45, 0.14], [0.53, 0.38], [0.57, 0.56],
    [0.60, 0.61], [0.57, 0.65], [0.52, 0.62], [0.49, 0.44], [0.36, 0.24], [0.01, 0.22],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const shell = new THREE.LatheGeometry(prof, seg);
  acc.add('fiber', shell, (c, x, y, z, nx, ny) => {
    c.set(rimTint);
    const h = clamp(y / 0.65, 0, 1);
    const inner = ny < 0 && Math.hypot(x, z) < 0.53 ? 0.68 : 1.0;
    const foot = 0.84 + 0.18 * clamp(h * 2.6, 0, 1);
    c.multiplyScalar(foot * inner);
  }, UV_REED);
  const steps = q === 2 ? 7 : 5;
  const hSeg = q === 2 ? 5 : 4;
  for (const s of [-1, 1]) {
    const pts = [
      new THREE.Vector3(s * 0.55, 0.56, -0.10),
      new THREE.Vector3(s * 0.62, 0.66, -0.06),
      new THREE.Vector3(s * 0.63, 0.71,  0.00),
      new THREE.Vector3(s * 0.62, 0.66,  0.06),
      new THREE.Vector3(s * 0.55, 0.56,  0.10),
    ];
    acc.add('fiber', makeSmoothHandle(THREE, pts, 0.025, 0.025, steps, hSeg), '#ba965c', UV_REED);
  }
}

function buildBasketFigs(THREE, q) {
  const acc = makePartAccumulator(THREE);
  addBasketShell(THREE, acc, q, '#d2ad70');
  const rng = makeRng(4101);
  const bed = new THREE.SphereGeometry(0.49, q === 2 ? 12 : 8, 5, 0, TAU, 0, PI * 0.48);
  bed.scale(1, 0.46, 1);
  bed.translate(0, 0.44, 0);
  acc.add('produce', bed, '#583447');

  // Plump teardrop figs in sunlit ripe dusky-violet & honey-olive tones with pale green-gold stem necks
  const figProf = [
    [0.005, 0.00], [0.082, 0.04], [0.106, 0.10], [0.084, 0.17],
    [0.036, 0.23], [0.006, 0.28],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const figSeg = q === 2 ? 6 : 5;
  const palette = ['#7c4462', '#8e5171', '#6b3b55', '#8f7d4c', '#7a4b5d', '#9e8b55'];
  const count = q === 2 ? 18 : q === 1 ? 13 : 9;
  for (let i = 0; i < count; i++) {
    const layer = i < count * 0.62 ? 0 : 1;
    const frac = layer === 0 ? i / (count * 0.62) : (i - count * 0.62) / (count * 0.38);
    const ang = i * 2.39996 + rng() * 0.3;
    const rad = layer === 0 ? 0.16 + 0.27 * Math.sqrt(frac) : 0.04 + 0.18 * Math.sqrt(frac);
    const sc = 0.88 + rng() * 0.26;
    const f = new THREE.LatheGeometry(figProf, figSeg);
    f.scale(sc, sc, sc);
    // Store local height for neck-tip tint before rotating
    const fpos = f.getAttribute('position');
    const localY = new Float32Array(fpos.count);
    for (let v = 0; v < fpos.count; v++) localY[v] = fpos.getY(v) / (0.27 * sc);

    f.rotateZ((0.55 + rng() * 0.85) * (rng() < 0.5 ? 1 : -1));
    f.rotateY(ang + rng() * 0.8);
    f.translate(Math.cos(ang) * rad, (layer === 0 ? 0.55 : 0.68) + rng() * 0.04, Math.sin(ang) * rad);
    const hex = palette[i % palette.length];
    let vi = 0;
    const neckCol = new THREE.Color('#b6a868');
    acc.add('produce', f, (c) => {
      c.set(hex);
      const t = localY[vi++];
      if (t > 0.62) c.lerp(neckCol, clamp((t - 0.62) / 0.35, 0, 1) * 0.72);
    });
  }
  return acc.finish();
}

function buildBasketGrapes(THREE, q) {
  const acc = makePartAccumulator(THREE);
  addBasketShell(THREE, acc, q, '#d6b376');
  const rng = makeRng(4207);
  const bed = new THREE.SphereGeometry(0.49, q === 2 ? 12 : 8, 5, 0, TAU, 0, PI * 0.48);
  bed.scale(1, 0.46, 1);
  bed.translate(0, 0.43, 0);
  acc.add('produce', bed, '#4d2642');

  // 3 distinct grape bunches (2 sunlit amethyst-purple with dusty bloom, 1 bright pale amber-green Judean grapes), zero leaves
  const bunches = [
    { cx: -0.17, cz:  0.14, cy: 0.61, cols: ['#7d3b6c', '#92497e', '#6a2f5b'] },
    { cx:  0.20, cz:  0.10, cy: 0.62, cols: ['#b7c462', '#cad472', '#a0af50'] },
    { cx:  0.00, cz: -0.18, cy: 0.63, cols: ['#874074', '#723361', '#9c5287'] },
  ];
  const perBunch = q === 2 ? 14 : q === 1 ? 10 : 6;
  const bW = q === 2 ? 6 : 5, bH = q === 2 ? 4 : 3;
  for (let b = 0; b < bunches.length; b++) {
    const B = bunches[b];
    const stem = new THREE.CylinderGeometry(0.015, 0.024, 0.18, 5);
    stem.rotateZ(0.35 * (b - 1));
    stem.translate(B.cx, B.cy + 0.18, B.cz);
    acc.add('wood', stem, '#7d5c3d');

    for (let i = 0; i < perBunch; i++) {
      const a = i * 2.39996 + b * 1.3;
      const t = i / perBunch;
      const r = 0.04 + 0.19 * Math.sqrt(t);
      const yOff = (1 - t) * 0.17 - 0.04 + (rng() - 0.5) * 0.03;
      const rx = B.cx + Math.cos(a) * r;
      const rz = B.cz + Math.sin(a) * r;
      const dist = Math.hypot(rx, rz);
      const clampScale = dist > 0.49 ? 0.49 / dist : 1.0;
      const rad = 0.068 + rng() * 0.016;
      const berry = new THREE.SphereGeometry(rad, bW, bH);
      berry.scale(0.95, 1.12, 0.95);
      berry.translate(rx * clampScale, B.cy + yOff, rz * clampScale);
      acc.add('produce', berry, B.cols[i % B.cols.length]);
    }
  }
  return acc.finish();
}

function buildBasketPomegranates(THREE, q) {
  const acc = makePartAccumulator(THREE);
  addBasketShell(THREE, acc, q, '#cfa86c');
  const rng = makeRng(4303);
  const bed = new THREE.SphereGeometry(0.49, q === 2 ? 12 : 8, 5, 0, TAU, 0, PI * 0.46);
  bed.scale(1, 0.44, 1);
  bed.translate(0, 0.42, 0);
  acc.add('produce', bed, '#7d2622');

  // Sunlit crimson-ruby pomegranates with prominent flared 5-point crown calyxes
  const wSeg = q === 2 ? 7 : 6, hSeg = q === 2 ? 5 : 4;
  const cols = ['#cf3d32', '#df523c', '#bc3229', '#e36342', '#d44535'];
  const spots = [
    [ 0.28, 0.57,  0.00], [ 0.20, 0.57,  0.20], [ 0.00, 0.57,  0.28], [-0.20, 0.57,  0.20],
    [-0.28, 0.57,  0.00], [-0.20, 0.57, -0.20], [ 0.00, 0.57, -0.28], [ 0.20, 0.57, -0.20],
    [ 0.14, 0.71,  0.10], [-0.14, 0.71,  0.09], [ 0.01, 0.72, -0.15], [ 0.00, 0.77,  0.02],
  ];
  const useCount = q === 0 ? 8 : spots.length;
  for (let i = 0; i < useCount; i++) {
    const [px, py, pz] = spots[i];
    const r = 0.138 + rng() * 0.016;
    const tiltX = (rng() - 0.5) * 0.75;
    const tiltZ = (rng() - 0.5) * 0.75;
    const rotY = rng() * TAU;

    const fruit = new THREE.SphereGeometry(r, wSeg, hSeg);
    fruit.scale(1.04, 0.92, 1.04);
    fruit.rotateX(tiltX); fruit.rotateZ(tiltZ); fruit.rotateY(rotY);
    fruit.translate(px, py, pz);
    const hex = cols[i % cols.length];
    const blushCol = new THREE.Color('#e8a352');
    acc.add('produce', fruit, (c, x, y) => {
      c.set(hex);
      const lift = clamp((y - py + r) / (2 * r), 0, 1);
      c.multiplyScalar(0.84 + lift * 0.22);
      if (lift > 0.65) c.lerp(blushCol, (lift - 0.65) * 0.45);
    });

    // Crisp flared 5-point pomegranate crown calyx
    const calyx = new THREE.CylinderGeometry(r * 0.48, r * 0.25, r * 0.48, 5, 1, false);
    const cp = calyx.getAttribute('position');
    for (let v = 0; v < cp.count; v++) {
      if (cp.getY(v) > 0) {
        const a = Math.atan2(cp.getZ(v), cp.getX(v));
        const spike = 1 + 0.36 * Math.cos(a * 5);
        cp.setXYZ(v, cp.getX(v) * spike, cp.getY(v) * (0.85 + 0.40 * Math.cos(a * 5)), cp.getZ(v) * spike);
      }
    }
    calyx.computeVertexNormals();
    calyx.translate(0, r * 0.92, 0);
    calyx.rotateX(tiltX); calyx.rotateZ(tiltZ); calyx.rotateY(rotY);
    calyx.translate(px, py, pz);
    acc.add('produce', calyx, '#9b3824');
  }
  return acc.finish();
}

function buildSack(THREE, q) {
  const acc = makePartAccumulator(THREE);
  const seg = q === 2 ? 16 : q === 1 ? 12 : 8;
  const prof = [
    [0.01, 0.00], [0.36, 0.00], [0.46, 0.16], [0.48, 0.48], [0.44, 0.82],
    [0.32, 1.06], [0.15, 1.22], [0.24, 1.40], [0.29, 1.52], [0.21, 1.53],
    [0.12, 1.32], [0.01, 1.24],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const body = new THREE.LatheGeometry(prof, seg);
  const p = body.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const a = Math.atan2(z, x);
    const slumpX = Math.sin(clamp(y / 1.2, 0, 1) * PI) * 0.06;
    const bellyFold = 1 + 0.065 * Math.sin(a * 3 + y * 2.4) * Math.sin(clamp(y / 1.2, 0, 1) * PI);
    const ruffle = y > 1.24 ? 1 + 0.14 * Math.sin(a * 6) * clamp((y - 1.24) / 0.28, 0, 1) : 1;
    x = x * 0.92 * bellyFold * ruffle + slumpX;
    z = z * 1.04 * bellyFold * ruffle;
    p.setXYZ(i, x, y, z);
  }
  body.computeVertexNormals();
  acc.add('fiber', body, (c, x, y, z, nx, ny) => {
    c.set('#cbb692');
    const a = Math.atan2(z, x);
    const crease = 0.92 + 0.08 * Math.sin(a * 5 + y * 3.0);
    const inside = y > 1.24 && ny < -0.1 && Math.hypot(x, z) < 0.22 ? 0.44 : 1.0;
    const groundAO = 0.82 + 0.20 * clamp(y * 2.5, 0, 1);
    c.multiplyScalar(crease * inside * groundAO);
  }, UV_CLOTH);

  const rope = new THREE.TorusGeometry(0.165, 0.032, q === 2 ? 6 : 4, seg);
  rope.rotateX(PI / 2);
  rope.translate(0.02, 1.21, 0);
  acc.add('fiber', rope, '#a28252', UV_REED);
  for (const s of [-1, 1]) {
    const tail = new THREE.CylinderGeometry(0.015, 0.02, 0.22, 4);
    tail.rotateZ(0.28 * s);
    tail.rotateX(0.25);
    tail.translate(0.17, 1.12, 0.05 * s);
    acc.add('fiber', tail, '#9a7a4c', UV_REED);
  }
  return acc.finish();
}

function buildBench(THREE, q) {
  const acc = makePartAccumulator(THREE);
  for (const s of [-1, 1]) {
    const plank = new THREE.BoxGeometry(0.43, 0.13, 3.30, 2, 1, q === 2 ? 4 : 1);
    plank.translate(s * 0.225, 0.955, 0);
    acc.add('wood', plank, (c, x, y, z) => {
      c.set('#b4895b');
      const wear = 1.0 + 0.06 * Math.cos(z * 1.1) - (y < 0.92 ? 0.12 : 0);
      c.multiplyScalar(wear);
    });
  }
  for (const s of [-1, 1]) {
    const zLeg = s * 1.22;
    const leg = new THREE.BoxGeometry(0.84, 0.89, 0.14);
    const lp = leg.getAttribute('position');
    for (let i = 0; i < lp.count; i++) {
      if (lp.getY(i) > 0) lp.setX(i, lp.getX(i) * 0.84);
    }
    leg.computeVertexNormals();
    leg.translate(0, 0.445, zLeg);
    acc.add('wood', leg, (c, x, y) => {
      c.set('#a0774d');
      c.multiplyScalar(0.84 + 0.18 * clamp(y / 0.89, 0, 1));
    });
    const cleat = new THREE.BoxGeometry(0.76, 0.11, 0.22);
    cleat.translate(0, 0.84, zLeg);
    acc.add('wood', cleat, '#926b44');
    const pin = new THREE.BoxGeometry(0.06, 0.18, 0.06);
    pin.rotateX(0.18 * s);
    pin.translate(0, 0.36, zLeg + s * 0.12);
    acc.add('wood', pin, '#86603c');
  }
  const stretcher = new THREE.BoxGeometry(0.11, 0.14, 2.76);
  stretcher.translate(0, 0.36, 0);
  acc.add('wood', stretcher, '#9a7148');
  return acc.finish();
}

function buildTrough(THREE, q) {
  const acc = makePartAccumulator(THREE);
  const stoneColor = (c, x, y, z) => {
    // Warm sunlit pale Jerusalem limestone harmonizing with the city ashlar walls
    c.set('#efe3cc');
    const foot = 0.86 + 0.14 * clamp(y / 0.4, 0, 1);
    const damp = y > 0.86 && y < 1.07 && Math.abs(x) < 0.48 && Math.abs(z) < 1.24 ? 0.85 : 1.0;
    c.multiplyScalar(foot * damp);
  };
  for (const s of [-1, 1]) {
    const foot = new THREE.BoxGeometry(1.06, 0.20, 0.42);
    foot.translate(0, 0.10, s * 0.92);
    acc.add('stone', foot, stoneColor);
  }
  const base = new THREE.BoxGeometry(1.16, 0.26, 2.66);
  base.translate(0, 0.33, 0);
  acc.add('stone', base, stoneColor);
  const makeWall = (w, h, d, tx, ty, tz) => {
    const b = new THREE.BoxGeometry(w, h, d);
    b.translate(tx, ty, tz);
    acc.add('stone', b, stoneColor);
  };
  makeWall(0.22, 0.68, 2.74,  0.49, 0.80, 0);
  makeWall(0.22, 0.68, 2.74, -0.49, 0.80, 0);
  makeWall(0.76, 0.68, 0.22, 0, 0.80,  1.26);
  makeWall(0.76, 0.68, 0.22, 0, 0.80, -1.26);
  makeWall(0.25, 0.08, 2.76,  0.495, 1.10, 0);
  makeWall(0.25, 0.08, 2.76, -0.495, 1.10, 0);
  makeWall(0.74, 0.08, 0.25, 0, 1.10,  1.265);
  makeWall(0.74, 0.08, 0.25, 0, 1.10, -1.265);

  const wSeg = q === 2 ? 4 : 1;
  const water = new THREE.PlaneGeometry(0.78, 2.32, wSeg, wSeg);
  water.rotateX(-PI / 2);
  water.translate(0, 0.96, 0);
  acc.add('water', water, '#4a838a');
  return acc.finish();
}

function buildLoom(THREE, q) {
  const acc = makePartAccumulator(THREE);
  const tilt = 0.085;
  for (const s of [-1, 1]) {
    const zPos = s * 1.18;
    const shoe = new THREE.BoxGeometry(0.76, 0.13, 0.22);
    shoe.translate(0, 0.065, zPos);
    acc.add('wood', shoe, '#966e46');

    const post = new THREE.BoxGeometry(0.14, 3.62, 0.14);
    post.rotateZ(tilt);
    post.translate(-0.08, 1.90, zPos);
    acc.add('wood', post, (c, x, y) => {
      c.set('#ad8255');
      c.multiplyScalar(0.86 + 0.16 * clamp(y / 3.6, 0, 1));
    });

    const arm = new THREE.BoxGeometry(0.42, 0.10, 0.09);
    arm.translate(0.14, 2.18, zPos);
    acc.add('wood', arm, '#9e744a');
  }

  const topBeam = new THREE.CylinderGeometry(0.11, 0.11, 2.68, q === 2 ? 10 : 6);
  topBeam.rotateX(PI / 2);
  topBeam.translate(-0.22, 3.62, 0);
  acc.add('wood', topBeam, '#a2774d');

  const shedRod = new THREE.CylinderGeometry(0.05, 0.05, 2.52, 6);
  shedRod.rotateX(PI / 2);
  shedRod.translate(-0.04, 1.38, 0);
  acc.add('wood', shedRod, '#986f46');

  const heddleRod = new THREE.CylinderGeometry(0.045, 0.045, 2.58, 6);
  heddleRod.rotateX(PI / 2);
  heddleRod.translate(0.28, 2.22, 0);
  acc.add('wood', heddleRod, '#b4895c');

  const roll = new THREE.CylinderGeometry(0.145, 0.145, 1.92, q === 2 ? 10 : 6);
  roll.rotateX(PI / 2);
  roll.translate(-0.22, 3.62, 0);
  acc.add('fiber', roll, '#f3ebd8', UV_CLOTH);

  const cloth = new THREE.PlaneGeometry(1.90, 1.34, q === 2 ? 6 : 2, q === 2 ? 6 : 2);
  cloth.rotateY(PI / 2);
  cloth.rotateZ(tilt * 0.7);
  cloth.translate(-0.16, 2.95, 0);
  acc.add('fiber', cloth, (c, x, y) => {
    if (y > 2.38 && y < 2.48) c.set('#5e778e');
    else if (y > 2.52 && y < 2.58) c.set('#aa6348');
    else c.set('#f5edd9');
    c.multiplyScalar(0.95 + 0.05 * Math.sin(y * 7));
  }, UV_CLOTH);

  const threadCount = q === 2 ? 20 : q === 1 ? 12 : 8;
  for (let i = 0; i < threadCount; i++) {
    const zPos = -0.90 + (1.80 * i) / (threadCount - 1);
    const backRow = i % 2 === 0;
    const xBottom = backRow ? -0.14 : 0.08;
    const thread = new THREE.BoxGeometry(0.015, 1.82, 0.015);
    thread.rotateZ(backRow ? 0.02 : -0.09);
    thread.translate((xBottom - 0.11) * 0.5, 1.42, zPos);
    acc.add('fiber', thread, '#ebe0c8', UV_CLOTH);
  }

  const weightCount = q === 2 ? 14 : q === 1 ? 10 : 6;
  for (let i = 0; i < weightCount; i++) {
    const zPos = -0.88 + (1.76 * i) / (weightCount - 1);
    const backRow = i % 2 === 0;
    const xPos = backRow ? -0.14 : 0.08;
    const yPos = backRow ? 0.44 : 0.50;
    const wt = new THREE.CylinderGeometry(0.032, 0.058, 0.20, 4);
    wt.rotateY(PI / 4);
    wt.translate(xPos, yPos, zPos);
    acc.add('terracotta', wt, backRow ? '#c77c52' : '#d68b60');
  }
  return acc.finish();
}

function buildMill(THREE, q) {
  const acc = makePartAccumulator(THREE);
  const seg = q === 2 ? 18 : q === 1 ? 12 : 8;
  const lower = new THREE.CylinderGeometry(0.54, 0.55, 0.27, seg);
  lower.translate(0, 0.135, 0);
  acc.add('stone', lower, (c, x, y) => {
    c.set('#4c4a47');
    if (y > 0.255) c.lerp(new THREE.Color('#e8dec6'), 0.55);
    else c.multiplyScalar(0.86 + 0.14 * (y / 0.27));
  });

  const upProf = [
    [0.10, 0.27], [0.52, 0.27], [0.53, 0.48], [0.49, 0.54],
    [0.37, 0.54], [0.24, 0.48], [0.11, 0.36], [0.10, 0.27],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const upper = new THREE.LatheGeometry(upProf, seg);
  acc.add('stone', upper, (c, x, y, z) => {
    c.set('#53504d');
    const r = Math.hypot(x, z);
    if (y < 0.295 && r > 0.45) c.lerp(new THREE.Color('#ece2ca'), 0.58);
    else if (r < 0.22 && y < 0.46) c.multiplyScalar(0.56);
    else c.multiplyScalar(0.92 + 0.08 * Math.sin(Math.atan2(z, x) * 8));
  });

  const spindle = new THREE.CylinderGeometry(0.052, 0.058, 0.24, 6);
  spindle.translate(0, 0.44, 0);
  acc.add('wood', spindle, '#987046');

  const handleProf = [
    [0.036, 0.00], [0.044, 0.08], [0.035, 0.22], [0.045, 0.36], [0.033, 0.45], [0.005, 0.47],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const handle = new THREE.LatheGeometry(handleProf, q === 2 ? 8 : 5);
  handle.translate(0.36, 0.49, 0.12);
  acc.add('wood', handle, '#b4885a');
  return acc.finish();
}

function buildWool(THREE, q) {
  const acc = makePartAccumulator(THREE);
  const layers = [
    { w: 0.92, h: 0.19, d: 1.34, y: 0.095, rot:  0.00, col: '#f2ead6' },
    { w: 0.88, h: 0.18, d: 1.28, y: 0.275, rot:  0.04, col: '#e6d8be' },
    { w: 0.86, h: 0.17, d: 1.24, y: 0.445, rot: -0.05, col: '#ad5c49' },
    { w: 0.84, h: 0.17, d: 1.20, y: 0.610, rot:  0.03, col: '#627c90' },
    { w: 0.80, h: 0.16, d: 1.12, y: 0.770, rot: -0.02, col: '#f7f1e3' },
  ];
  const sx = q === 2 ? 4 : 3, sy = 2, sz = q === 2 ? 3 : 2;
  for (let i = 0; i < layers.length; i++) {
    const L = layers[i];
    const slab = makeRoundedSlab(THREE, L.w, L.h, L.d, sx, sy, sz);
    slab.rotateY(L.rot);
    slab.translate(0, L.y, 0);
    acc.add('fiber', slab, (c, x, y) => {
      c.set(L.col);
      const rel = clamp((y - (L.y - L.h / 2)) / L.h, 0, 1);
      c.multiplyScalar(0.86 + 0.16 * rel);
    }, UV_CLOTH);
  }
  // Snug contour-hugging braided hemp binding cords curving neatly over the folded wool stack
  const cordSteps = q === 2 ? 10 : 6;
  for (const s of [-1, 1]) {
    const zBand = s * 0.34;
    const pts = [
      new THREE.Vector3(-0.44, 0.04, zBand),
      new THREE.Vector3(-0.44, 0.46, zBand),
      new THREE.Vector3(-0.37, 0.80, zBand),
      new THREE.Vector3( 0.00, 0.86, zBand),
      new THREE.Vector3( 0.37, 0.80, zBand),
      new THREE.Vector3( 0.44, 0.46, zBand),
      new THREE.Vector3( 0.44, 0.04, zBand),
    ];
    acc.add('fiber', makeSmoothHandle(THREE, pts, 0.018, 0.022, cordSteps, 4), '#a58454', UV_REED);
  }
  return acc.finish();
}

function buildWood(THREE, q) {
  const acc = makePartAccumulator(THREE);
  const rng = makeRng(4703);
  const logs = [
    [-0.32, 0.11], [-0.16, 0.10], [ 0.00, 0.11], [ 0.16, 0.10], [ 0.32, 0.11],
    [-0.25, 0.28], [-0.08, 0.29], [ 0.09, 0.28], [ 0.25, 0.27],
    [-0.17, 0.45], [ 0.00, 0.47], [ 0.17, 0.44],
    [-0.08, 0.61], [ 0.09, 0.60],
  ];
  const radial = q === 2 ? 7 : q === 1 ? 5 : 4;
  // Warm sun-seasoned olive & cedar bark tones so individual sticks read crisply even in shade
  const barkCols = ['#86664a', '#785a3f', '#947354', '#7f6145'];
  const useLogs = q === 0 ? logs.slice(0, 9) : logs;
  for (let i = 0; i < useLogs.length; i++) {
    const [lx, ly] = useLogs[i];
    const r = 0.084 + rng() * 0.025;
    const len = 1.56 + rng() * 0.28;
    const cyl = new THREE.CylinderGeometry(r * (0.88 + rng() * 0.2), r, len, radial, 1);
    cyl.rotateX(PI / 2);
    cyl.rotateY((rng() - 0.5) * 0.07);
    cyl.translate(lx + (rng() - 0.5) * 0.02, ly, (rng() - 0.5) * 0.06);
    const bark = barkCols[i % barkCols.length];
    acc.add('wood', cyl, (c, x, y, z, nx, ny, nz) => {
      if (Math.abs(nz) > 0.7) c.set('#e8d1a8');
      else {
        c.set(bark);
        c.multiplyScalar(0.86 + 0.18 * clamp(y / 0.65, 0, 1));
      }
    });
  }
  const bSeg = q === 2 ? 14 : 10;
  for (const s of [-1, 1]) {
    const loop = new THREE.TorusGeometry(0.36, 0.028, 5, bSeg);
    loop.scale(1.16, 0.88, 1);
    loop.translate(0, 0.34, s * 0.44);
    acc.add('fiber', loop, '#b59460', UV_REED);
  }
  return acc.finish();
}

function buildLadder(THREE, q) {
  const acc = makePartAccumulator(THREE);
  const height = 5.34;
  const lean = 0.172;
  const railLen = height / Math.cos(lean);
  for (const s of [-1, 1]) {
    const rail = new THREE.BoxGeometry(0.11, railLen, 0.085);
    rail.translate(0, railLen / 2, 0);
    rail.rotateZ(lean);
    rail.translate(0.86, 0, s * 0.46);
    acc.add('wood', rail, (c, x, y) => {
      c.set('#b48a5d');
      c.multiplyScalar(0.84 + 0.18 * clamp(y / height, 0, 1));
    });
  }
  const rSeg = q === 2 ? 8 : 5;
  const rungCount = 9;
  for (let i = 0; i < rungCount; i++) {
    const frac = (i + 0.65) / (rungCount + 0.3);
    const along = frac * railLen;
    const rx = 0.86 - Math.sin(lean) * along;
    const ry = Math.cos(lean) * along;
    const rung = new THREE.CylinderGeometry(0.034, 0.036, 1.02, rSeg);
    rung.rotateX(PI / 2);
    rung.translate(rx, ry, 0);
    acc.add('wood', rung, (c, x, y, z) => {
      c.set('#c1976a');
      c.multiplyScalar(0.91 + 0.11 * Math.abs(z) / 0.5);
    });
  }
  return acc.finish();
}

const BUILDERS = {
  'jar-storage':         buildJarStorage,
  'jar-amphora':         buildJarAmphora,
  'jar-jug':             buildJarJug,
  'jar-wide':            buildJarWide,
  'basket-figs':         buildBasketFigs,
  'basket-grapes':       buildBasketGrapes,
  'basket-pomegranates': buildBasketPomegranates,
  'sack':                buildSack,
  'bench':               buildBench,
  'trough':              buildTrough,
  'loom':                buildLoom,
  'mill':                buildMill,
  'wool':                buildWool,
  'wood':                buildWood,
  'ladder':              buildLadder,
};

// ---- Main module entry point ----
export function install(w, options = {}) {
  const THREE = w.THREE;
  const quality = options?.quality != null ? clamp(Number(options.quality) | 0, 0, 2) : 2;
  const baseSeed = options?.seed != null ? (Number(options.seed) | 0) : 3719;

  const root = new THREE.Group();
  root.name = 'b3-street-props';

  // Build procedural PBR textures & 6 shared materials (<= 11 total draw calls including shadows!).
  const tex = buildTextures(THREE, quality);
  const mats = {
    terracotta: new THREE.MeshStandardMaterial({
      map: tex.clayMap, normalMap: tex.clayNorm, normalScale: new THREE.Vector2(0.55, 0.55),
      roughness: 0.85, metalness: 0.0, vertexColors: true,
    }),
    wood: new THREE.MeshStandardMaterial({
      map: tex.woodMap, normalMap: tex.woodNorm, normalScale: new THREE.Vector2(0.75, 0.75),
      roughness: 0.78, metalness: 0.0, vertexColors: true,
    }),
    stone: new THREE.MeshStandardMaterial({
      map: tex.stoneMap, normalMap: tex.stoneNorm, normalScale: new THREE.Vector2(0.62, 0.62),
      roughness: 0.88, metalness: 0.0, vertexColors: true,
    }),
    fiber: new THREE.MeshStandardMaterial({
      map: tex.fiberMap, normalMap: tex.fiberNorm, normalScale: new THREE.Vector2(0.58, 0.58),
      roughness: 0.91, metalness: 0.0, vertexColors: true, side: THREE.DoubleSide,
    }),
    produce: new THREE.MeshStandardMaterial({
      map: tex.prodMap, normalMap: tex.prodNorm, normalScale: new THREE.Vector2(0.55, 0.55),
      roughness: 0.56, metalness: 0.0, vertexColors: true,
    }),
    water: new THREE.MeshStandardMaterial({
      color: '#ffffff', normalMap: tex.waterNorm, normalScale: new THREE.Vector2(0.25, 0.25),
      roughness: 0.08, metalness: 0.12, vertexColors: true,
    }),
  };

  const bucketNames = Object.keys(mats);
  const templates = {};
  const bucketVerts = {};
  const bucketIdx = {};
  for (const b of bucketNames) { bucketVerts[b] = 0; bucketIdx[b] = 0; }

  for (const kind of KINDS) {
    const parts = BUILDERS[kind](THREE, quality);
    templates[kind] = parts;
    for (const [b, geo] of Object.entries(parts)) {
      bucketVerts[b] += geo.getAttribute('position').count;
      bucketIdx[b] += geo.getIndex().count;
    }
  }

  const INITIAL_MAX_INST = 256;
  const batches = {};
  const geoIds = {};
  const activeIds = {};
  for (const kind of KINDS) geoIds[kind] = {};

  for (const b of bucketNames) {
    const vCount = Math.max(16, bucketVerts[b] + 16);
    const iCount = Math.max(24, bucketIdx[b] + 24);
    const bm = new THREE.BatchedMesh(INITIAL_MAX_INST, vCount, iCount, mats[b]);
    bm.name = `b3-batch-${b}`;
    bm.castShadow = quality > 0 && b !== 'water';
    bm.receiveShadow = true;
    bm.frustumCulled = false;
    bm.perObjectFrustumCulled = true;
    bm.visible = false;
    root.add(bm);
    batches[b] = bm;
    activeIds[b] = [];

    for (const kind of KINDS) {
      const g = templates[kind][b];
      if (g) geoIds[kind][b] = bm.addGeometry(g);
    }
    for (const kind of KINDS) {
      const g = templates[kind][b];
      if (g) { g.dispose(); templates[kind][b] = null; }
    }
  }

  const tmpObj = new THREE.Object3D();
  const tmpCol = new THREE.Color();
  let placed = [];
  let removed = false;

  function clear() {
    if (removed) return;
    for (const b of bucketNames) {
      const bm = batches[b];
      const ids = activeIds[b];
      for (let i = 0; i < ids.length; i++) bm.deleteInstance(ids[i]);
      ids.length = 0;
      bm.visible = false;
    }
    placed = [];
  }

  function ensureCapacity(neededPerBucket) {
    for (const b of bucketNames) {
      const bm = batches[b];
      const need = neededPerBucket[b] || 0;
      if (need > bm.maxInstanceCount) {
        bm.setInstanceCount(Math.max(need + 32, bm.maxInstanceCount * 2));
      }
    }
  }

  function place(list) {
    if (removed) return 0;
    clear();
    if (!Array.isArray(list) || !list.length) return 0;

    const need = {};
    for (const b of bucketNames) need[b] = 0;
    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      if (!item || !geoIds[item.kind]) continue;
      for (const b of Object.keys(geoIds[item.kind])) need[b]++;
    }
    ensureCapacity(need);

    const rng = makeRng(baseSeed);
    const out = [];
    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      if (!item) continue;
      const gMap = geoIds[item.kind];
      if (!gMap) continue;
      const x = Number(item.x) || 0;
      const z = Number(item.z) || 0;
      const y = item.y != null ? Number(item.y) : groundHeight(w, x, z);
      const turn = Number(item.turn) || 0;

      const r1 = rng(), r2 = rng();
      const tight = item.kind === 'ladder' || item.kind === 'loom' || item.kind === 'bench' || item.kind === 'trough';
      const sc = tight ? 1.0 : (0.96 + r1 * 0.06);
      const tint = 0.95 + r2 * 0.10;

      tmpObj.position.set(x, y, z);
      tmpObj.rotation.set(0, turn, 0);
      tmpObj.scale.setScalar(sc);
      tmpObj.updateMatrix();
      tmpCol.setRGB(tint, tint * (0.985 + r1 * 0.03), tint * (0.975 + r2 * 0.03));

      for (const b of Object.keys(gMap)) {
        const bm = batches[b];
        const instId = bm.addInstance(gMap[b]);
        bm.setMatrixAt(instId, tmpObj.matrix);
        bm.setColorAt(instId, b === 'water' ? tmpCol.setRGB(1, 1, 1) : tmpCol);
        activeIds[b].push(instId);
        if (b === 'water') tmpCol.setRGB(tint, tint * (0.985 + r1 * 0.03), tint * (0.975 + r2 * 0.03));
      }
      out.push({ kind: item.kind, x, y, z, turn });
    }

    for (const b of bucketNames) {
      const bm = batches[b];
      if (activeIds[b].length > 0) {
        bm.visible = true;
        bm.computeBoundingBox();
        bm.computeBoundingSphere();
      }
    }
    placed = out;
    return out.length;
  }

  place(options.list || []);

  return {
    kinds: KINDS,
    group: root,
    place,
    clear,
    count() { return placed.length; },
    getPlaced() { return placed; },
    tick(dt) {
      if (removed || w.calm || !batches.water.visible) return;
      tex.waterNorm.offset.x = (tex.waterNorm.offset.x + dt * 0.012) % 1;
      tex.waterNorm.offset.y = (tex.waterNorm.offset.y + dt * 0.008) % 1;
    },
    remove() {
      if (removed) return;
      removed = true;
      w.scene.remove(root);
      for (const b of bucketNames) {
        batches[b].dispose();
        mats[b].dispose();
      }
      for (let i = 0; i < tex.list.length; i++) tex.list[i].dispose();
      placed = [];
    },
  };
}
