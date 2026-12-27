// B4: Instruments of the Leviim — fine procedural 3D instruments of exact game scale & grip points.
// Plain ES module, zero external dependencies; Three.js is always taken from `w.THREE` (or passed `THREE`).
// No letters, no figures, no stars, no crowns anywhere in geometry or procedural textures.
// Exact historical shapes of Temple instruments are open (FACTS.md / Rambam KM 3:3-5); kept plain & noble.

const PI = Math.PI;
const TAU = PI * 2;
const { sin, cos, sqrt, abs, max, min, floor, pow } = Math;

export const KINDS = ['kinor', 'nevel', 'chatzotzrah', 'tziltzal'];

// Shared gut-string shader slot ranges (single shared gut material supports both kinor 0..6 and nevel 7..18).
export const STRING_LAYOUTS = {
  kinor: {
    slotOffset: 0,
    count: 7,
    z0: -0.18,
    zStep: 0.06,
    bottomX: 0.074,
    bottomY: 0.064,
    topX: 0.036,
    topY: 0.860,
    rBass: 0.0066,
    rTreble: 0.0044,
  },
  nevel: {
    slotOffset: 7,
    count: 12,
    z0: -0.253,
    zStep: 0.046,
    bottomX: 0.182, // rests cleanly atop the arched bridge seated over the parchment belly
    bottomY: 0.146,
    topX: 0.042,
    topY: 1.180,
    rBass: 0.0066,
    rTreble: 0.0042,
  },
};

// ---- Deterministic PRNG & seamless tiled value noise ----
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash2(ix, iy, seed) {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function tileNoise(u, v, px, py, seed) {
  const x = u * px, y = v * py;
  const x0 = floor(x), y0 = floor(y);
  const fx = x - x0, fy = y - y0;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const i0 = ((x0 % px) + px) % px, i1 = (i0 + 1) % px;
  const j0 = ((y0 % py) + py) % py, j1 = (j0 + 1) % py;
  const a = hash2(i0, j0, seed), b = hash2(i1, j0, seed);
  const c = hash2(i0, j1, seed), d = hash2(i1, j1, seed);
  return (a + (b - a) * sx) + ((c + (d - c) * sx) - (a + (b - a) * sx)) * sy;
}

function fbmTile(u, v, px, py, octaves, seed) {
  let sum = 0, amp = 0.5, norm = 0;
  for (let o = 0; o < octaves; o++) {
    sum += amp * tileNoise(u, v, px << o, py << o, seed + o * 31);
    norm += amp;
    amp *= 0.5;
  }
  return sum / norm;
}

function clampByte(v) { return v < 0 ? 0 : v > 255 ? 255 : (v | 0); }

function heightToNormalData(height, size, strength) {
  const data = new Uint8Array(size * size * 4);
  const mask = size - 1;
  for (let y = 0; y < size; y++) {
    const ym = (y - 1) & mask, yp = (y + 1) & mask;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1) & mask, xp = (x + 1) & mask;
      const hL = height[y * size + xm], hR = height[y * size + xp];
      const hD = height[ym * size + x], hU = height[yp * size + x];
      const dx = (hL - hR) * strength;
      const dy = (hD - hU) * strength;
      const inv = 1 / sqrt(dx * dx + dy * dy + 1);
      const idx = (y * size + x) * 4;
      data[idx] = clampByte((dx * inv * 0.5 + 0.5) * 255 + 0.5);
      data[idx + 1] = clampByte((dy * inv * 0.5 + 0.5) * 255 + 0.5);
      data[idx + 2] = clampByte((inv * 0.5 + 0.5) * 255 + 0.5);
      data[idx + 3] = 255;
    }
  }
  return data;
}

function makeDataTex(THREE, data, size, isColor, repX = 1, repY = 1) {
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repX, repY);
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

// ---- Procedural PBR textures (compact 7-material palette keeps draw calls <= 18 everywhere) ----
// 1. Warm carved cedar / olivewood grain (fine natural fibers, gentle authentic cathedral rings)
function synthWood(THREE, size, seed, wantRough) {
  const col = new Uint8Array(size * size * 4);
  const hgt = new Float32Array(size * size);
  const rgh = wantRough ? new Uint8Array(size * size * 4) : null;
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const warp = (fbmTile(u, v, 4, 2, 3, seed) - 0.5) * 0.22 + (fbmTile(u, v, 8, 4, 2, seed + 9) - 0.5) * 0.06;
      const ringCoord = u * 14 + warp * 5.8 + sin(v * TAU) * 0.22;
      const ringSharp = pow(0.5 + 0.5 * sin(ringCoord * TAU), 1.35);
      const fiber = fbmTile(u, v, 48, 4, 3, seed + 41);
      const pores = tileNoise(u, v, 64, 16, seed + 77);
      const poreDip = pores < 0.13 ? (0.13 - pores) / 0.13 : 0;
      const t = max(0, min(1, 0.38 * ringSharp + 0.48 * fiber + 0.14 - 0.24 * poreDip));
      const micro = 0.95 + 0.10 * tileNoise(u, v, 24, 8, seed + 101);
      const idx = (y * size + x) * 4;
      // Rich warm golden-honey cedar base (gentle contrast reads cleanly on both soundboxes & table planks)
      col[idx] = clampByte((132 + 66 * t) * micro);
      col[idx + 1] = clampByte((84 + 50 * t) * micro);
      col[idx + 2] = clampByte((46 + 34 * t) * micro);
      col[idx + 3] = 255;
      hgt[y * size + x] = 0.30 * ringSharp + 0.48 * fiber - 0.46 * poreDip;
      if (rgh) {
        const rv = clampByte((0.54 + (1 - ringSharp) * 0.12 + poreDip * 0.20 + (1 - fiber) * 0.08) * 255);
        rgh[idx] = rgh[idx + 1] = rgh[idx + 2] = rv;
        rgh[idx + 3] = 255;
      }
    }
  }
  return {
    map: makeDataTex(THREE, col, size, true),
    normalMap: makeDataTex(THREE, heightToNormalData(hgt, size, 2.5), size, false),
    roughnessMap: rgh ? makeDataTex(THREE, rgh, size, false) : null,
  };
}

// 2. Organic calfskin / parchment & cured hide (vertex color tints cream belly vs warm ochre gourd back)
function synthHide(THREE, size, seed, wantRough) {
  const col = new Uint8Array(size * size * 4);
  const hgt = new Float32Array(size * size);
  const rgh = wantRough ? new Uint8Array(size * size * 4) : null;
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const mottle = fbmTile(u, v, 4, 4, 4, seed);
      const grain = fbmTile(u, v, 28, 28, 2, seed + 53);
      const crease = abs(fbmTile(u, v, 8, 8, 3, seed + 97) - 0.5) * 2;
      const t = max(0, min(1, mottle * 0.62 + grain * 0.26 + crease * 0.14));
      const idx = (y * size + x) * 4;
      // Bright neutral warm parchment white-cream so vertex color cleanly shifts to ochre gourd or ivory vellum
      col[idx] = clampByte(206 + 44 * t);
      col[idx + 1] = clampByte(192 + 48 * t);
      col[idx + 2] = clampByte(164 + 54 * t);
      col[idx + 3] = 255;
      hgt[y * size + x] = grain * 0.62 + mottle * 0.26 + crease * 0.18;
      if (rgh) {
        const rv = clampByte((0.58 + (1 - mottle) * 0.15 + (1 - grain) * 0.10) * 255);
        rgh[idx] = rgh[idx + 1] = rgh[idx + 2] = rv;
        rgh[idx + 3] = 255;
      }
    }
  }
  return {
    map: makeDataTex(THREE, col, size, true),
    normalMap: makeDataTex(THREE, heightToNormalData(hgt, size, 2.5), size, false),
    roughnessMap: rgh ? makeDataTex(THREE, rgh, size, false) : null,
  };
}

// 3. Dark braided / wrapped rawhide leather
function synthLeather(THREE, size, seed, wantRough) {
  const col = new Uint8Array(size * size * 4);
  const hgt = new Float32Array(size * size);
  const rgh = wantRough ? new Uint8Array(size * size * 4) : null;
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const cord = pow(0.5 + 0.5 * sin((u * 4 + v * 14) * TAU), 0.72);
      const pebble = fbmTile(u, v, 16, 16, 3, seed);
      const t = max(0, min(1, cord * 0.68 + pebble * 0.32));
      const idx = (y * size + x) * 4;
      col[idx] = clampByte(62 + t * 52);
      col[idx + 1] = clampByte(36 + t * 32);
      col[idx + 2] = clampByte(20 + t * 18);
      col[idx + 3] = 255;
      hgt[y * size + x] = cord * 0.78 + pebble * 0.22;
      if (rgh) {
        const rv = clampByte((0.54 + (1 - cord) * 0.24 + (1 - pebble) * 0.10) * 255);
        rgh[idx] = rgh[idx + 1] = rgh[idx + 2] = rv;
        rgh[idx + 3] = 255;
      }
    }
  }
  return {
    map: makeDataTex(THREE, col, size, true),
    normalMap: makeDataTex(THREE, heightToNormalData(hgt, size, 4.2), size, false),
    roughnessMap: rgh ? makeDataTex(THREE, rgh, size, false) : null,
  };
}

// 4. Helically twisted natural sheep-gut string
function synthGut(THREE, size, seed) {
  const col = new Uint8Array(size * size * 4);
  const hgt = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const groove = pow(0.5 + 0.5 * sin((u * 2 + v * 10) * TAU), 0.65);
      const fine = fbmTile(u, v, 16, 8, 2, seed);
      const t = 0.30 + 0.70 * groove;
      const idx = (y * size + x) * 4;
      col[idx] = clampByte((192 + 54 * t) * (0.94 + 0.10 * fine));
      col[idx + 1] = clampByte((172 + 58 * t) * (0.94 + 0.10 * fine));
      col[idx + 2] = clampByte((126 + 64 * t) * (0.94 + 0.10 * fine));
      col[idx + 3] = 255;
      hgt[y * size + x] = groove * 0.85 + fine * 0.15;
    }
  }
  return {
    map: makeDataTex(THREE, col, size, true, 1, 8),
    normalMap: makeDataTex(THREE, heightToNormalData(hgt, size, 4.8), size, false, 1, 8),
    roughnessMap: null,
  };
}

// 6 & 7. Voronoi hand-hammered metal (fine planishing silver facets OR turned+hammered bronze)
function synthHammeredMetal(THREE, size, opts, wantRough) {
  const {
    cellX, cellY, seed,
    hiR, hiG, hiB, loR, loG, loB,
    concentric = 0,
    normalGain = 3.8,
    dishDepth = 0.56,
    roughBase = 0.18, roughVar = 0.15,
  } = opts;
  const rand = mulberry32(seed);
  const ptsX = new Float32Array(cellX * cellY);
  const ptsY = new Float32Array(cellX * cellY);
  const ptsD = new Float32Array(cellX * cellY);
  for (let j = 0; j < cellY; j++) {
    for (let i = 0; i < cellX; i++) {
      const k = j * cellX + i;
      ptsX[k] = i + 0.18 + rand() * 0.64;
      ptsY[k] = j + 0.18 + rand() * 0.64;
      ptsD[k] = 0.76 + rand() * 0.48;
    }
  }

  const col = new Uint8Array(size * size * 4);
  const hgt = new Float32Array(size * size);
  const rgh = wantRough ? new Uint8Array(size * size * 4) : null;

  for (let y = 0; y < size; y++) {
    const v = y / size;
    const fy = v * cellY;
    const cy = floor(fy);
    const latheRing = concentric > 0
      ? (0.5 + 0.5 * sin(v * concentric * TAU)) * 0.56 + (0.5 + 0.5 * sin(v * concentric * 2.3 * TAU + 1.1)) * 0.24
      : 0;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const fx = u * cellX;
      const cx = floor(fx);
      let d1 = 99, d2 = 99, depth = 1;
      for (let oy = -1; oy <= 1; oy++) {
        const ny = ((cy + oy) % cellY + cellY) % cellY;
        const wy = cy + oy - ny;
        for (let ox = -1; ox <= 1; ox++) {
          const nx = ((cx + ox) % cellX + cellX) % cellX;
          const wx = cx + ox - nx;
          const k = ny * cellX + nx;
          const dx = (ptsX[k] + wx) - fx;
          const dy = (ptsY[k] + wy) - fy;
          const dist2 = dx * dx + dy * dy;
          if (dist2 < d1) {
            d2 = d1; d1 = dist2; depth = ptsD[k];
          } else if (dist2 < d2) {
            d2 = dist2;
          }
        }
      }
      const r1 = sqrt(d1);
      const ridge = max(0, min(1, (sqrt(d2) - r1) * 2.2));
      const dish = max(0, 1 - r1 * r1 * 2.05) * depth;
      const dimpleH = (1.0 - dish * dishDepth) * 0.80 + (1.0 - ridge) * 0.20;
      const micro = fbmTile(u, v, 16, 16, 2, seed + 303);
      const h = dimpleH * (concentric > 0 ? 0.68 : 0.88) + latheRing * (concentric > 0 ? 0.28 : 0) + micro * 0.12;
      hgt[y * size + x] = h;

      const tone = max(0, min(1, 0.32 + h * 0.68));
      const idx = (y * size + x) * 4;
      col[idx] = clampByte(loR + (hiR - loR) * tone);
      col[idx + 1] = clampByte(loG + (hiG - loG) * tone);
      col[idx + 2] = clampByte(loB + (hiB - loB) * tone);
      col[idx + 3] = 255;

      if (rgh) {
        const rv = clampByte((roughBase + (1 - tone) * roughVar + (1 - micro) * 0.05) * 255);
        rgh[idx] = rgh[idx + 1] = rgh[idx + 2] = rv;
        rgh[idx + 3] = 255;
      }
    }
  }
  return {
    map: makeDataTex(THREE, col, size, true),
    normalMap: makeDataTex(THREE, heightToNormalData(hgt, size, normalGain), size, false),
    roughnessMap: rgh ? makeDataTex(THREE, rgh, size, false) : null,
  };
}

// Create compact 7-material PBR palette (sized by quality 0/1/2) with clean dispose().
export function createPalette(THREE, quality = 2) {
  const q = quality === 0 ? 0 : quality === 1 ? 1 : 2;
  const texSize = q === 2 ? 512 : q === 1 ? 256 : 128;
  const smallSize = q === 2 ? 256 : 128;
  const wantRough = q > 0;
  const textures = [];
  const materials = [];
  const regTex = pack => {
    if (pack.map) textures.push(pack.map);
    if (pack.normalMap) textures.push(pack.normalMap);
    if (pack.roughnessMap) textures.push(pack.roughnessMap);
    return pack;
  };
  const makeMat = (pack, extra) => {
    const m = new THREE.MeshStandardMaterial({
      map: pack.map,
      normalMap: pack.normalMap,
      normalScale: new THREE.Vector2(extra.ns ?? 0.65, extra.ns ?? 0.65),
      roughnessMap: pack.roughnessMap || null,
      vertexColors: true,
      roughness: extra.roughness ?? 0.65,
      metalness: extra.metalness ?? 0.0,
      side: extra.side ?? THREE.FrontSide,
    });
    if (extra.tag) m.userData.b4Tag = extra.tag;
    materials.push(m);
    return m;
  };

  const tWood = regTex(synthWood(THREE, texSize, 101, wantRough));
  const tHide = regTex(synthHide(THREE, texSize, 419, wantRough));
  const tLeather = regTex(synthLeather(THREE, smallSize, 523, wantRough));
  const tGut = regTex(synthGut(THREE, smallSize, 631));
  // Fine hand-planished silver: smaller, shallower, realistic overlapping silversmith hammer facets
  const tSilver = regTex(synthHammeredMetal(THREE, texSize, {
    cellX: 22, cellY: 36, seed: 853,
    hiR: 244, hiG: 246, hiB: 250, loR: 204, loG: 209, loB: 217,
    concentric: 0, normalGain: 3.6, dishDepth: 0.44, roughBase: 0.16, roughVar: 0.16,
  }, wantRough));
  // Hand-hammered + concentrically turned warm antique copper-bronze
  const tBronze = regTex(synthHammeredMetal(THREE, texSize, {
    cellX: 30, cellY: 16, seed: 967,
    hiR: 228, hiG: 162, hiB: 88, loR: 162, loG: 100, loB: 46,
    concentric: 46, normalGain: 4.5, dishDepth: 0.50, roughBase: 0.22, roughVar: 0.18,
  }, wantRough));

  const mats = {
    wood: makeMat(tWood, { roughness: wantRough ? 0.96 : 0.62, ns: 0.68, tag: 'wood' }),
    hide: makeMat(tHide, { roughness: wantRough ? 0.96 : 0.72, ns: 0.54, tag: 'hide' }),
    leather: makeMat(tLeather, { roughness: wantRough ? 0.96 : 0.70, ns: 0.88, tag: 'leather' }),
    gut: makeMat(tGut, { roughness: 0.46, ns: 0.85, tag: 'gut' }),
    silver: makeMat(tSilver, { roughness: wantRough ? 0.96 : 0.24, metalness: 0.92, ns: 0.58, tag: 'silver' }),
    bronze: makeMat(tBronze, { roughness: wantRough ? 0.96 : 0.28, metalness: 0.84, ns: 0.74, tag: 'bronze' }),
  };

  mats.gut.userData.b4Strings = {
    shared: true,
    kinor: STRING_LAYOUTS.kinor,
    nevel: STRING_LAYOUTS.nevel,
  };

  return {
    quality: q,
    mats,
    textures,
    materials,
    dispose() {
      for (const m of materials) m.dispose();
      for (const t of textures) t.dispose();
      materials.length = 0;
      textures.length = 0;
    },
  };
}

// ---- Geometry utilities ----
function tintColors(THREE, geo, rgb) {
  const n = geo.attributes.position.count;
  const col = new Float32Array(n * 3);
  const r = Array.isArray(rgb) ? rgb[0] : rgb;
  const g = Array.isArray(rgb) ? rgb[1] : rgb;
  const b = Array.isArray(rgb) ? rgb[2] : rgb;
  if (geo.attributes.color) {
    const src = geo.attributes.color;
    for (let i = 0; i < n; i++) {
      col[i * 3] = src.getX(i) * r;
      col[i * 3 + 1] = src.getY(i) * g;
      col[i * 3 + 2] = src.getZ(i) * b;
    }
  } else {
    for (let i = 0; i < n; i++) {
      col[i * 3] = r; col[i * 3 + 1] = g; col[i * 3 + 2] = b;
    }
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return geo;
}

function ensureAttrs(THREE, geo, tint = 1, stringSlot = -1, vAlongFn = null) {
  if (!geo.attributes.normal) geo.computeVertexNormals();
  const pos = geo.attributes.position;
  const n = pos.count;
  if (!geo.attributes.uv) {
    const uvs = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      uvs[i * 2] = pos.getX(i) * 2;
      uvs[i * 2 + 1] = pos.getY(i) * 2;
    }
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  }
  if (!geo.attributes.color || tint !== 1) tintColors(THREE, geo, tint);
  if (!geo.attributes.aString) {
    const as = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      as[i * 2] = stringSlot;
      as[i * 2 + 1] = vAlongFn ? vAlongFn(i, pos) : 0;
    }
    geo.setAttribute('aString', new THREE.BufferAttribute(as, 2));
  }
  return geo;
}

// World-scaled planar box UVs so wooden planks & tables never show stretched stripes!
function boxWorldUV(THREE, sx, sy, sz, uvScale = 1.6) {
  const g = new THREE.BoxGeometry(sx, sy, sz);
  const p = g.attributes.position;
  const nr = g.attributes.normal;
  const u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const nx = abs(nr.getX(i)), ny = abs(nr.getY(i));
    // Align wood grain (v) along the longest axis of the plank
    if (ny > 0.5) u.setXY(i, x * uvScale, z * uvScale * 0.45);
    else if (nx > 0.5) u.setXY(i, y * uvScale, z * uvScale * 0.45);
    else u.setXY(i, x * uvScale, y * uvScale);
  }
  return g;
}

function mergeByMaterial(THREE, parts) {
  const matList = [];
  const buckets = new Map();
  for (const p of parts) {
    let idx = buckets.get(p.mat);
    if (idx === undefined) {
      idx = matList.length;
      matList.push(p.mat);
      buckets.set(p.mat, idx);
    }
  }
  const grouped = matList.map(() => []);
  for (const p of parts) grouped[buckets.get(p.mat)].push(p.geo);

  let totalVerts = 0, totalIdx = 0;
  for (const list of grouped) {
    for (const g of list) {
      totalVerts += g.attributes.position.count;
      totalIdx += g.index ? g.index.count : g.attributes.position.count;
    }
  }

  const pos = new Float32Array(totalVerts * 3);
  const nor = new Float32Array(totalVerts * 3);
  const uv = new Float32Array(totalVerts * 2);
  const col = new Float32Array(totalVerts * 3);
  const aStr = new Float32Array(totalVerts * 2);
  const indices = totalVerts > 65535 ? new Uint32Array(totalIdx) : new Uint16Array(totalIdx);

  const merged = new THREE.BufferGeometry();
  let vOff = 0, iOff = 0;
  for (let m = 0; m < grouped.length; m++) {
    const start = iOff;
    for (const g of grouped[m]) {
      const n = g.attributes.position.count;
      pos.set(g.attributes.position.array, vOff * 3);
      nor.set(g.attributes.normal.array, vOff * 3);
      uv.set(g.attributes.uv.array, vOff * 2);
      col.set(g.attributes.color.array, vOff * 3);
      aStr.set(g.attributes.aString.array, vOff * 2);
      if (g.index) {
        const arr = g.index.array;
        for (let k = 0; k < arr.length; k++) indices[iOff++] = arr[k] + vOff;
      } else {
        for (let k = 0; k < n; k++) indices[iOff++] = vOff + k;
      }
      vOff += n;
      g.dispose();
    }
    if (iOff > start) merged.addGroup(start, iOff - start, m);
  }
  merged.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  merged.setAttribute('color', new THREE.BufferAttribute(col, 3));
  merged.setAttribute('aString', new THREE.BufferAttribute(aStr, 2));
  merged.setIndex(new THREE.BufferAttribute(indices, 1));
  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  return { geometry: merged, materials: matList };
}

function taperedCurveTube(THREE, pts, radii, lenSegs, radSegs, ovalX = 1.0, uvScaleV = 2.0, tint = 1) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2])));
  const frames = curve.computeFrenetFrames(lenSegs, false);
  const p = new THREE.Vector3(), n = new THREE.Vector3(), b = new THREE.Vector3(), v = new THREE.Vector3();
  const ring = radSegs + 1;
  const vertCount = (lenSegs + 1) * ring;
  const pos = new Float32Array(vertCount * 3);
  const uv = new Float32Array(vertCount * 2);
  const idx = [];

  for (let i = 0; i <= lenSegs; i++) {
    const t = i / lenSegs;
    curve.getPointAt(t, p);
    const rf = t * (radii.length - 1);
    const r0 = floor(rf), r1 = min(radii.length - 1, r0 + 1);
    const rad = radii[r0] + (radii[r1] - radii[r0]) * (rf - r0);
    const tan = frames.tangents[i];
    n.set(1, 0, 0).addScaledVector(tan, -tan.x).normalize();
    b.crossVectors(tan, n).normalize();
    for (let j = 0; j <= radSegs; j++) {
      const a = (j / radSegs) * TAU;
      v.copy(p).addScaledVector(n, cos(a) * rad * ovalX).addScaledVector(b, sin(a) * rad);
      const k = i * ring + j;
      pos[k * 3] = v.x; pos[k * 3 + 1] = v.y; pos[k * 3 + 2] = v.z;
      uv[k * 2] = j / radSegs;
      uv[k * 2 + 1] = t * uvScaleV;
    }
  }
  // Outward-facing winding: for right-handed (tan, n, b) with b = tan x n, (a+1 - a) x (b0 - a) = b x tan = +n (outward!)
  for (let i = 0; i < lenSegs; i++) {
    for (let j = 0; j < radSegs; j++) {
      const a = i * ring + j, b0 = a + ring;
      idx.push(a, a + 1, b0, b0, a + 1, b0 + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return ensureAttrs(THREE, g, tint);
}

function sculptedLathe(THREE, profile, radSegs, uvRepeats = [1, 1], dimple = null, tint = 1) {
  const nP = profile.length;
  const ring = radSegs + 1;
  const vertCount = nP * ring;
  const pos = new Float32Array(vertCount * 3);
  const uv = new Float32Array(vertCount * 2);
  const col = new Float32Array(vertCount * 3);
  const idx = [];

  const arc = new Float32Array(nP);
  for (let i = 1; i < nP; i++) {
    arc[i] = arc[i - 1] + Math.hypot(profile[i][0] - profile[i - 1][0], profile[i][1] - profile[i - 1][1]);
  }
  const totalArc = arc[nP - 1] || 1;
  const tr = Array.isArray(tint) ? tint[0] : tint;
  const tg = Array.isArray(tint) ? tint[1] : tint;
  const tb = Array.isArray(tint) ? tint[2] : tint;

  for (let i = 0; i < nP; i++) {
    const rBase = profile[i][0], yBase = profile[i][1], shade = profile[i][2] ?? 1.0;
    const vCoord = (arc[i] / totalArc) * uvRepeats[1];
    for (let j = 0; j <= radSegs; j++) {
      const uFrac = j / radSegs;
      const ang = uFrac * TAU;
      let r = rBase, y = yBase;
      if (dimple && rBase > 0.015) {
        const d = dimple(rBase, yBase, uFrac);
        r += d.dr; y += d.dy;
      }
      const k = i * ring + j;
      pos[k * 3] = r * sin(ang);
      pos[k * 3 + 1] = y;
      pos[k * 3 + 2] = r * cos(ang);
      uv[k * 2] = uFrac * uvRepeats[0];
      uv[k * 2 + 1] = vCoord;
      col[k * 3] = shade * tr; col[k * 3 + 1] = shade * tg; col[k * 3 + 2] = shade * tb;
    }
  }
  for (let i = 0; i < nP - 1; i++) {
    for (let j = 0; j < radSegs; j++) {
      const a = i * ring + j, b = a + ring;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return ensureAttrs(THREE, g);
}

function buildGutString(THREE, stringSlot, x0, y0, x1, y1, z, r, lenSegs, radSegs) {
  const dx = x1 - x0, dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const nx = dy / len, ny = -dx / len;
  const ring = radSegs + 1;
  const vertCount = (lenSegs + 1) * ring;
  const pos = new Float32Array(vertCount * 3);
  const nor = new Float32Array(vertCount * 3);
  const uv = new Float32Array(vertCount * 2);
  const col = new Float32Array(vertCount * 3);
  const aStr = new Float32Array(vertCount * 2);
  const idx = [];

  for (let i = 0; i <= lenSegs; i++) {
    const v = i / lenSegs;
    const cx = x0 + dx * v, cy = y0 + dy * v;
    const endShade = 0.85 + 0.15 * sin(min(1, v * 7) * PI * 0.5) * sin(min(1, (1 - v) * 7) * PI * 0.5);
    for (let j = 0; j <= radSegs; j++) {
      const a = (j / radSegs) * TAU;
      const ca = cos(a), sa = sin(a);
      const vx = nx * ca, vy = ny * ca, vz = sa;
      const k = i * ring + j;
      pos[k * 3] = cx + vx * r;
      pos[k * 3 + 1] = cy + vy * r;
      pos[k * 3 + 2] = z + vz * r;
      nor[k * 3] = vx; nor[k * 3 + 1] = vy; nor[k * 3 + 2] = vz;
      uv[k * 2] = j / radSegs;
      uv[k * 2 + 1] = v * 3.0;
      col[k * 3] = endShade; col[k * 3 + 1] = endShade; col[k * 3 + 2] = endShade;
      aStr[k * 2] = stringSlot;
      aStr[k * 2 + 1] = v;
    }
  }
  for (let i = 0; i < lenSegs; i++) {
    for (let j = 0; j < radSegs; j++) {
      const a = i * ring + j, b = a + ring;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('aString', new THREE.BufferAttribute(aStr, 2));
  g.setIndex(idx);
  return g;
}

// Consistent warm wood tints (shared wood material cuts draw calls while keeping rich wood contrast)
const TINT_CEDAR = [1.0, 0.96, 0.90];
const TINT_WALNUT = [0.62, 0.54, 0.46];
const TINT_DARK_HOLE = [0.10, 0.08, 0.06];
const TINT_GOURD = [0.76, 0.50, 0.30];
const TINT_PARCHMENT = [1.00, 0.93, 0.80];

// ---- 1. KINOR (7 gut strings, carved beveled wooden soundbox, tapered arms, crossbar with wraps & pegs) ----
function collectKinorParts(THREE, mats, q) {
  const parts = [];
  const add = (geo, mat) => parts.push({ geo, mat });
  const armLen = q === 2 ? 16 : q === 1 ? 10 : 6;
  const armRad = q === 2 ? 9 : q === 1 ? 7 : 5;
  const barRad = q === 2 ? 12 : q === 1 ? 8 : 6;
  const strLen = q === 2 ? 10 : q === 1 ? 6 : 4;
  const strRad = q === 2 ? 5 : q === 1 ? 4 : 3;

  // Sculpted beveled trapezoidal wooden soundbox (grain running vertically along soundboard)
  {
    const layers = [
      [-0.100, 0.165, 0.044, 0.002, 0.80],
      [-0.088, 0.190, 0.058, 0.005, 0.90],
      [-0.045, 0.205, 0.062, 0.007, 0.98],
      [0.025, 0.215, 0.063, 0.008, 1.00],
      [0.095, 0.222, 0.061, 0.006, 0.98],
      [0.128, 0.214, 0.056, 0.003, 0.92],
      [0.140, 0.196, 0.042, 0.001, 0.86],
    ];
    const perimN = q === 2 ? 20 : q === 1 ? 14 : 10;
    const ring = perimN + 1;
    const nL = layers.length;
    const vCount = nL * ring + 2;
    const pos = new Float32Array(vCount * 3);
    const uv = new Float32Array(vCount * 2);
    const col = new Float32Array(vCount * 3);
    const idx = [];
    for (let i = 0; i < nL; i++) {
      const [y, hz, hx, arch, sh] = layers[i];
      for (let j = 0; j <= perimN; j++) {
        const a = (j / perimN) * TAU;
        const ca = cos(a), sa = sin(a);
        const rx = (ca < 0 ? -1 : 1) * pow(abs(ca), 0.55);
        const rz = (sa < 0 ? -1 : 1) * pow(abs(sa), 0.55);
        const bulge = (1 - rz * rz) * arch * (ca > 0 ? 1.25 : -0.75);
        const x = rx * hx + bulge, z = rz * hz;
        const k = i * ring + j;
        pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z;
        uv[k * 2] = (z + 0.23) * 2.4 + abs(x) * 1.1;
        uv[k * 2 + 1] = (y + 0.10) * 3.2;
        col[k * 3] = sh * TINT_CEDAR[0];
        col[k * 3 + 1] = sh * TINT_CEDAR[1];
        col[k * 3 + 2] = sh * TINT_CEDAR[2];
      }
    }
    const botC = nL * ring, topC = botC + 1;
    pos[botC * 3] = 0; pos[botC * 3 + 1] = layers[0][0]; pos[botC * 3 + 2] = 0;
    uv[botC * 2] = 0.5; uv[botC * 2 + 1] = 0;
    col[botC * 3] = 0.72; col[botC * 3 + 1] = 0.68; col[botC * 3 + 2] = 0.64;
    pos[topC * 3] = 0; pos[topC * 3 + 1] = layers[nL - 1][0]; pos[topC * 3 + 2] = 0;
    uv[topC * 2] = 0.5; uv[topC * 2 + 1] = 1;
    col[topC * 3] = 0.86; col[topC * 3 + 1] = 0.82; col[topC * 3 + 2] = 0.78;
    for (let i = 0; i < nL - 1; i++) {
      for (let j = 0; j < perimN; j++) {
        const a = i * ring + j, b = a + ring;
        idx.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
    for (let j = 0; j < perimN; j++) {
      idx.push(botC, j + 1, j);
      const t0 = (nL - 1) * ring + j;
      idx.push(topC, t0, t0 + 1);
    }
    const boxGeo = new THREE.BufferGeometry();
    boxGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    boxGeo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    boxGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    boxGeo.setIndex(idx);
    boxGeo.computeVertexNormals();
    add(ensureAttrs(THREE, boxGeo), mats.wood);
  }

  // Carved dark shoulder ledge molding & two plain round recessed acoustic soundholes (no rosettes/stars)
  const ledge = boxWorldUV(THREE, 0.118, 0.018, 0.422, 3.0);
  ledge.translate(0, 0.138, 0);
  add(ensureAttrs(THREE, ledge, TINT_WALNUT), mats.wood);

  if (q > 0) {
    const holeSegs = q === 2 ? 16 : 10;
    for (const s of [-1, 1]) {
      // Sleek flush-beveled carved soundhole collar (flat chamfered ring, never bulky donut) + recessed dark interior
      const rim = new THREE.RingGeometry(0.023, 0.030, holeSegs);
      rim.rotateY(PI / 2);
      rim.translate(0.0685, 0.004, s * 0.125);
      add(ensureAttrs(THREE, rim, TINT_WALNUT), mats.wood);
      const cavity = new THREE.CircleGeometry(0.0235, holeSegs);
      cavity.rotateY(PI / 2);
      cavity.translate(0.0680, 0.004, s * 0.125);
      add(ensureAttrs(THREE, cavity, TINT_DARK_HOLE), mats.wood);
    }
  }

  // Sculpted lower bridge bar, saddle crest, and tailpiece anchor spanning all 7 strings
  {
    const bridge = boxWorldUV(THREE, 0.024, 0.032, 0.405, 3.2);
    bridge.translate(0.068, 0.064, 0);
    add(ensureAttrs(THREE, bridge, TINT_WALNUT), mats.wood);
    const saddle = new THREE.CylinderGeometry(0.0055, 0.007, 0.395, 6);
    saddle.rotateX(PI / 2);
    saddle.translate(0.077, 0.065, 0);
    add(ensureAttrs(THREE, saddle, TINT_CEDAR), mats.wood);
    const tail = boxWorldUV(THREE, 0.018, 0.024, 0.375, 3.2);
    tail.translate(0.064, -0.055, 0);
    add(ensureAttrs(THREE, tail, TINT_WALNUT), mats.wood);
  }

  // Two gracefully tapered curved wooden arms matching exact left-hand grip [-0.01, 0.40, -0.335]
  for (const s of [-1, 1]) {
    const pts = [
      [0, 0.08, s * 0.175],
      [0, 0.24, s * 0.292],
      [0, 0.40, s * 0.305], // outer -z edge at z = -0.335
      [0, 0.62, s * 0.282],
      [0, 0.84, s * 0.344],
      [0, 0.915, s * 0.362],
    ];
    const radii = [0.035, 0.032, 0.030, 0.027, 0.025, 0.020];
    add(taperedCurveTube(THREE, pts, radii, armLen, armRad, 0.86, 2.4, TINT_CEDAR), mats.wood);

    const colBase = new THREE.CylinderGeometry(0.039, 0.043, 0.034, q === 0 ? 6 : 10);
    colBase.rotateX(s * -0.45);
    colBase.translate(0, 0.125, s * 0.205);
    add(ensureAttrs(THREE, colBase, TINT_WALNUT), mats.wood);

    const tip = new THREE.SphereGeometry(0.022, q === 0 ? 5 : 8, q === 0 ? 4 : 6);
    tip.scale(0.9, 1.15, 0.9);
    tip.translate(0, 0.922, s * 0.364);
    add(ensureAttrs(THREE, tip, TINT_WALNUT), mats.wood);

    if (q > 0) {
      const lash = new THREE.TorusGeometry(0.033, 0.008, 5, q === 2 ? 10 : 7);
      lash.rotateY(PI / 4 * s);
      lash.translate(0, 0.86, s * 0.348);
      add(ensureAttrs(THREE, lash, 0.95), mats.leather);
    }
  }

  // Turned dark hardwood crossbar (y = 0.86, z in [-0.425, +0.425]) with plain turned finials
  {
    const barProfile = [
      [0.001, -0.432, 0.82], [0.016, -0.426, 0.90], [0.024, -0.412, 0.96],
      [0.019, -0.395, 0.86], [0.026, -0.375, 0.95], [0.028, -0.260, 1.00],
      [0.028, 0.260, 1.00], [0.026, 0.375, 0.95], [0.019, 0.395, 0.86],
      [0.024, 0.412, 0.96], [0.016, 0.426, 0.90], [0.001, 0.432, 0.82],
    ];
    const bar = sculptedLathe(THREE, barProfile, barRad, [1, 3.2], null, TINT_WALNUT);
    bar.rotateX(PI / 2);
    bar.translate(0, 0.86, 0);
    add(bar, mats.wood);
  }

  // 7 leather tension wraps, 7 tapered wooden tuning pegs, and 7 twisted gut strings
  const L = STRING_LAYOUTS.kinor;
  const wrapSeg = q === 2 ? 8 : q === 1 ? 6 : 5;
  for (let i = 0; i < L.count; i++) {
    const z = L.z0 + i * L.zStep;
    const t = i / (L.count - 1);
    const r = L.rBass + (L.rTreble - L.rBass) * t;

    const wrap = new THREE.CylinderGeometry(0.0345, 0.0345, 0.034, wrapSeg);
    wrap.rotateX(PI / 2);
    wrap.translate(0, 0.86, z);
    add(ensureAttrs(THREE, wrap, 0.96), mats.leather);

    if (q > 0) {
      const peg = new THREE.CylinderGeometry(0.0055, 0.0095, 0.088, q === 2 ? 6 : 5);
      peg.rotateZ(0.42);
      peg.translate(-0.022, 0.892, z);
      add(ensureAttrs(THREE, peg, TINT_CEDAR), mats.wood);
      // Static lower string tail from tailpiece to bridge
      add(buildGutString(THREE, -1, 0.068, -0.052, L.bottomX, L.bottomY, z, r * 0.95, 1, 3), mats.gut);
    }
    add(buildGutString(THREE, L.slotOffset + i, L.bottomX, L.bottomY, L.topX, L.topY, z, r, strLen, strRad), mats.gut);
  }

  return parts;
}

// ---- 2. NEVEL (12 gut strings, skin-bottle resonator, stretched parchment belly, arched bridge seated cleanly) ----
function collectNevelParts(THREE, mats, q) {
  const parts = [];
  const add = (geo, mat) => parts.push({ geo, mat });
  const armLen = q === 2 ? 14 : q === 1 ? 9 : 6;
  const armRad = q === 2 ? 8 : q === 1 ? 6 : 5;
  const barRad = q === 2 ? 10 : q === 1 ? 7 : 5;
  const strLen = q === 2 ? 9 : q === 1 ? 6 : 3;
  const strRad = q === 2 ? 4 : q === 1 ? 3 : 3;

  // Skin-bottle / gourd resonator back shell (x in [-0.215, +0.145], y in [-0.14, +0.38], z in [-0.30, +0.30])
  {
    const uSeg = q === 2 ? 16 : q === 1 ? 11 : 7;
    const vSeg = q === 2 ? 11 : q === 1 ? 8 : 5;
    const shell = new THREE.SphereGeometry(0.30, uSeg, vSeg, 0, TAU, 0, PI);
    const p = shell.attributes.position;
    const col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const ny = y / 0.30;
      const bottle = 1.0 + 0.06 * sin((ny + 0.35) * PI) - 0.08 * max(0, ny);
      x *= 0.62 * bottle;
      y *= 0.86;
      z *= 1.00 * bottle;
      if (x > 0.142) x = 0.142 + (x - 0.142) * 0.20;
      p.setXYZ(i, x - 0.03, y + 0.12, z);
      const sh = 0.78 + 0.22 * (0.5 + 0.5 * ny);
      col[i * 3] = sh * TINT_GOURD[0];
      col[i * 3 + 1] = sh * TINT_GOURD[1];
      col[i * 3 + 2] = sh * TINT_GOURD[2];
    }
    shell.setAttribute('color', new THREE.BufferAttribute(col, 3));
    shell.computeVertexNormals();
    add(ensureAttrs(THREE, shell), mats.hide);
  }

  // Stretched parchment / calfskin hide belly facing +x (gentle taut dome peaking at x = 0.166)
  // Helper for exact belly surface X at any (y, z) so the bridge & tailpiece seat FLUSH with zero poke-through!
  const bellySurfaceX = (y, z) => {
    const f = Math.hypot((y - 0.125) / 0.208, z / 0.255);
    return 0.138 + cos(min(1, f) * PI * 0.5) * 0.028;
  };
  {
    const radSeg = q === 2 ? 20 : q === 1 ? 14 : 9;
    const rings = q === 2 ? 4 : 2;
    const vertCount = 1 + rings * (radSeg + 1);
    const pos = new Float32Array(vertCount * 3);
    const uv = new Float32Array(vertCount * 2);
    const col = new Float32Array(vertCount * 3);
    const idx = [];
    pos[0] = bellySurfaceX(0.125, 0); pos[1] = 0.125; pos[2] = 0;
    uv[0] = 0.5; uv[1] = 0.5;
    col[0] = TINT_PARCHMENT[0]; col[1] = TINT_PARCHMENT[1]; col[2] = TINT_PARCHMENT[2];
    const rzMax = 0.255, ryMax = 0.208;
    for (let r = 1; r <= rings; r++) {
      const f = r / rings;
      const sh = 1.0 - f * f * 0.16;
      for (let j = 0; j <= radSeg; j++) {
        const a = (j / radSeg) * TAU;
        const ca = cos(a), sa = sin(a);
        const py = 0.125 + sa * ryMax * f;
        const pz = ca * rzMax * f;
        const k = 1 + (r - 1) * (radSeg + 1) + j;
        pos[k * 3] = bellySurfaceX(py, pz);
        pos[k * 3 + 1] = py;
        pos[k * 3 + 2] = pz;
        uv[k * 2] = 0.5 + ca * f * 0.48;
        uv[k * 2 + 1] = 0.5 + sa * f * 0.48;
        col[k * 3] = sh * TINT_PARCHMENT[0];
        col[k * 3 + 1] = sh * TINT_PARCHMENT[1];
        col[k * 3 + 2] = sh * TINT_PARCHMENT[2];
      }
    }
    const stride = radSeg + 1;
    for (let j = 0; j < radSeg; j++) idx.push(0, 1 + j + 1, 1 + j);
    for (let r = 1; r < rings; r++) {
      const o0 = 1 + (r - 1) * stride, o1 = o0 + stride;
      for (let j = 0; j < radSeg; j++) idx.push(o0 + j, o0 + j + 1, o1 + j, o1 + j, o0 + j + 1, o1 + j + 1);
    }
    const belly = new THREE.BufferGeometry();
    belly.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    belly.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    belly.setAttribute('color', new THREE.BufferAttribute(col, 3));
    belly.setIndex(idx);
    belly.computeVertexNormals();
    add(ensureAttrs(THREE, belly), mats.hide);

    // Stitched rawhide rim collar + crisp evenly spaced rawhide lacing stitches around the belly perimeter
    const rim = new THREE.TorusGeometry(1.0, 0.068, q === 0 ? 4 : 6, q === 2 ? 22 : q === 1 ? 14 : 10);
    rim.rotateY(PI / 2);
    rim.scale(0.22, 0.210, 0.258);
    rim.translate(0.138, 0.125, 0);
    add(ensureAttrs(THREE, rim, 0.92), mats.leather);

    if (q === 2) {
      const nStitches = 18;
      for (let k = 0; k < nStitches; k++) {
        const a = (k / nStitches) * TAU;
        const st = new THREE.CylinderGeometry(0.0055, 0.0055, 0.026, 4);
        st.rotateZ(PI / 2);
        st.rotateX(a);
        st.translate(0.140, 0.125 + sin(a) * 0.212, cos(a) * 0.260);
        add(ensureAttrs(THREE, st, 0.85), mats.leather);
      }
    }
  }

  // Continuous sculpted wooden bridge seated CLEANLY ON TOP of the parchment belly (outward normals + full clearance!)
  {
    const bridgeSegs = q === 0 ? 4 : 8;
    const bridgePts = [];
    for (let i = 0; i <= bridgeSegs; i++) {
      const z = -0.262 + (i / bridgeSegs) * 0.524;
      const bx = max(bellySurfaceX(0.146, z) + 0.013, 0.174);
      bridgePts.push([bx, 0.146, z]);
    }
    const bridgeBar = taperedCurveTube(THREE, bridgePts, [0.009, 0.012, 0.012, 0.009], bridgeSegs, 6, 1.10, 2.0, TINT_WALNUT);
    add(bridgeBar, mats.wood);

    // Subtle arched lower tailpiece bar seated cleanly on lower belly (anchors the 12 string tails)
    const tailPts = [
      [bellySurfaceX(-0.005, -0.175) + 0.009, -0.005, -0.175],
      [bellySurfaceX(-0.005, 0) + 0.012, -0.005, 0],
      [bellySurfaceX(-0.005, 0.175) + 0.009, -0.005, 0.175],
    ];
    add(taperedCurveTube(THREE, tailPts, [0.008, 0.0095, 0.008], 6, 5, 1.0, 1.5, 0.90), mats.leather);
  }

  // Two curved wooden arms matching exact left-hand grip [-0.01, 0.50, -0.40]
  for (const s of [-1, 1]) {
    const pts = [
      [0, 0.20, s * 0.250],
      [0, 0.38, s * 0.342],
      [0, 0.50, s * 0.362], // outer -z edge at z = -0.400
      [0, 0.72, s * 0.340],
      [0, 0.92, s * 0.314],
      [0, 1.18, s * 0.406],
      [0, 1.24, s * 0.425],
    ];
    const radii = [0.041, 0.039, 0.038, 0.034, 0.031, 0.028, 0.022];
    add(taperedCurveTube(THREE, pts, radii, armLen, armRad, 0.88, 2.8, TINT_CEDAR), mats.wood);

    const colBase = new THREE.CylinderGeometry(0.046, 0.052, 0.042, q === 0 ? 6 : 9);
    colBase.rotateX(s * -0.45);
    colBase.translate(0, 0.255, s * 0.275);
    add(ensureAttrs(THREE, colBase, 0.92), mats.leather);

    const tip = new THREE.SphereGeometry(0.025, q === 0 ? 5 : 7, q === 0 ? 4 : 5);
    tip.scale(0.9, 1.15, 0.9);
    tip.translate(0, 1.248, s * 0.427);
    add(ensureAttrs(THREE, tip, TINT_WALNUT), mats.wood);
  }

  // Turned dark hardwood crossbar (y = 1.18, z in [-0.495, +0.495])
  {
    const barProfile = [
      [0.001, -0.498, 0.82], [0.019, -0.490, 0.90], [0.028, -0.474, 0.96],
      [0.023, -0.454, 0.86], [0.032, -0.432, 0.95], [0.034, -0.320, 1.00],
      [0.034, 0.320, 1.00], [0.032, 0.432, 0.95], [0.023, 0.454, 0.86],
      [0.028, 0.474, 0.96], [0.019, 0.490, 0.90], [0.001, 0.498, 0.82],
    ];
    const bar = sculptedLathe(THREE, barProfile, barRad, [1, 3.6], null, TINT_WALNUT);
    bar.rotateX(PI / 2);
    bar.translate(0, 1.18, 0);
    add(bar, mats.wood);
  }

  // 12 leather wraps, 12 tuning pegs, and 12 twisted gut strings anchored cleanly on the arched bridge
  const L = STRING_LAYOUTS.nevel;
  const wrapSeg = q === 2 ? 6 : 5;
  for (let i = 0; i < L.count; i++) {
    const z = L.z0 + i * L.zStep;
    const t = i / (L.count - 1);
    const r = L.rBass + (L.rTreble - L.rBass) * t;

    const wrap = new THREE.CylinderGeometry(0.041, 0.041, 0.028, wrapSeg);
    wrap.rotateX(PI / 2);
    wrap.translate(0, 1.18, z);
    add(ensureAttrs(THREE, wrap, 0.96), mats.leather);

    if (q > 0) {
      const peg = new THREE.CylinderGeometry(0.0055, 0.009, 0.088, 5);
      peg.rotateZ(0.45);
      peg.translate(-0.026, 1.215, z);
      add(ensureAttrs(THREE, peg, TINT_CEDAR), mats.wood);
    }

    // Bridge crest X follows the arched bridge cleanly so every string visibly rests ON the bridge!
    const bridgeX = max(bellySurfaceX(L.bottomY, z) + 0.015, 0.178);
    if (q > 0 && abs(z) < 0.21) {
      // Static lower string tails converging gently to the leather tailpiece
      const tailZ = z * 0.72;
      const tailX = bellySurfaceX(-0.005, tailZ) + 0.011;
      add(buildGutString(THREE, -1, tailX, -0.004, bridgeX, L.bottomY, z * 0.94, r * 0.9, 1, 3), mats.gut);
    }
    add(buildGutString(THREE, L.slotOffset + i, bridgeX, L.bottomY, L.topX, L.topY, z, r, strLen, strRad), mats.gut);
  }

  return parts;
}

// ---- 4. CHATZOTZRAH (One-piece hammered silver trumpet along +x: 0..0.985, bell r=0.115) ----
function collectChatzotzrahParts(THREE, mats, q) {
  const radSegs = q === 2 ? 28 : q === 1 ? 18 : 10;
  const fullProfile = [
    [0.001, 0.022, 0.14], [0.008, 0.019, 0.40], [0.017, 0.008, 0.72], [0.026, 0.001, 0.92],
    [0.034, 0.000, 1.00], [0.035, 0.005, 0.98], [0.028, 0.012, 0.95],
    [0.020, 0.024, 0.95], [0.020, 0.044, 0.96], [0.0235, 0.052, 1.00], [0.020, 0.060, 0.96],
    [0.0202, 0.130, 0.98], [0.0205, 0.280, 0.99], [0.0210, 0.420, 0.99], [0.0216, 0.542, 0.97],
    [0.0252, 0.556, 1.00], [0.0218, 0.570, 0.97], [0.0222, 0.720, 0.98],
    [0.0258, 0.734, 1.00], [0.0230, 0.746, 0.97],
    [0.0268, 0.790, 0.99], [0.0330, 0.840, 1.00], [0.0445, 0.885, 1.00], [0.0615, 0.922, 1.00],
    [0.0840, 0.954, 1.00], [0.1060, 0.974, 1.00], [0.1155, 0.982, 1.00],
    [0.1150, 0.986, 0.98], [0.1085, 0.986, 0.94], [0.1035, 0.981, 0.90],
    [0.0810, 0.955, 0.82], [0.0540, 0.920, 0.66], [0.0300, 0.860, 0.44], [0.0170, 0.760, 0.22],
    [0.001, 0.720, 0.08],
  ];

  const profile = q === 0
    ? [
        [0.001, 0.018, 0.16], [0.022, 0.002, 0.85], [0.034, 0.000, 1.00],
        [0.020, 0.022, 0.96], [0.020, 0.130, 0.98], [0.021, 0.420, 0.99],
        [0.025, 0.556, 1.00], [0.022, 0.740, 0.98], [0.033, 0.840, 1.00],
        [0.062, 0.922, 1.00], [0.115, 0.982, 1.00], [0.105, 0.985, 0.92],
        [0.048, 0.915, 0.58], [0.016, 0.750, 0.20], [0.001, 0.720, 0.08],
      ]
    : fullProfile;

  // Delicate physical silversmith planishing micro-facets on q2
  const dimple = q === 2
    ? (r, y, u) => {
        if (y < 0.04 || y > 0.983) return { dr: 0, dy: 0 };
        const n = sin(u * TAU * 8 + y * 64) * cos(u * TAU * 5 - y * 48) * 0.00018;
        return { dr: n * (r > 0.035 ? 1.3 : 0.7), dy: 0 };
      }
    : null;

  const g = sculptedLathe(THREE, profile, radSegs, [2.2, 5.2], dimple);
  g.rotateZ(-PI / 2);
  return [{ geo: g, mat: mats.silver }];
}

// ---- 5. TZILTZAL (Hand-hammered bronze cymbal plate r=0.26 + braided leather strap at [0, 0.075, 0]) ----
function collectTziltzalParts(THREE, mats, q, pair = false) {
  const parts = [];
  const radSegs = q === 2 ? 30 : q === 1 ? 18 : 10;

  const makeOnePlate = (transformFn) => {
    const profile = q === 0
      ? [
          [0.001, 0.040, 0.62], [0.056, 0.034, 0.74], [0.088, 0.004, 0.86],
          [0.180, -0.006, 0.92], [0.258, -0.015, 0.95], [0.262, -0.010, 1.00],
          [0.258, -0.006, 0.98], [0.180, 0.002, 1.00], [0.086, 0.014, 0.94],
          [0.064, 0.044, 1.00], [0.025, 0.056, 0.98], [0.001, 0.057, 0.96],
        ]
      : [
          [0.001, 0.041, 0.56], [0.030, 0.039, 0.62], [0.056, 0.032, 0.72],
          [0.074, 0.016, 0.80], [0.092, 0.004, 0.86], [0.135, -0.002, 0.90],
          [0.185, -0.007, 0.92], [0.232, -0.012, 0.94], [0.256, -0.015, 0.96],
          [0.261, -0.013, 0.99], [0.262, -0.009, 1.00], [0.257, -0.006, 0.98],
          [0.232, -0.004, 0.99], [0.185, 0.001, 1.00], [0.135, 0.006, 0.99],
          [0.094, 0.012, 0.92], [0.076, 0.026, 0.96], [0.062, 0.042, 1.00],
          [0.044, 0.052, 1.00], [0.025, 0.056, 0.94], [0.022, 0.060, 0.96], [0.001, 0.061, 0.92],
        ];

    const dimple = q === 2
      ? (r, y, u) => {
          if (r < 0.03 || r > 0.256) return { dr: 0, dy: 0 };
          const h = sin(u * TAU * 9 + r * 92) * cos(u * TAU * 6 - r * 74) * 0.00034;
          return { dr: 0, dy: h };
        }
      : null;

    const plate = sculptedLathe(THREE, profile, radSegs, [2.0, 2.2], dimple);
    if (transformFn) transformFn(plate);
    parts.push({ geo: plate, mat: mats.bronze });

    // Braided leather/cord strap loop on +y face (centered around [0, 0.075, 0], top at y=0.108)
    const loopSegs = q === 2 ? 16 : q === 1 ? 10 : 6;
    const strandRad = q === 2 ? 5 : 4;
    const strandCount = q === 2 ? 2 : 1;
    for (let st = 0; st < strandCount; st++) {
      const pts = [];
      const nPts = 11;
      for (let i = 0; i < nPts; i++) {
        const t = i / (nPts - 1);
        const a = PI * (1.12 - t * 1.24);
        const twist = t * PI * 5 + st * PI;
        const off = strandCount === 2 ? 0.0038 : 0;
        const bx = cos(a) * 0.036;
        const by = 0.070 + sin(a) * 0.037;
        const bz = sin(twist) * off;
        const tx = bx + cos(twist) * off * 0.65;
        pts.push([tx, max(0.052, by), bz]);
      }
      const rArr = strandCount === 2 ? [0.0070, 0.0076, 0.0070] : [0.011, 0.0115, 0.011];
      const strap = taperedCurveTube(THREE, pts, rArr, loopSegs, strandRad, 1.0, 3.0);
      if (transformFn) transformFn(strap);
      parts.push({ geo: strap, mat: mats.leather });
    }
    if (q > 0) {
      const knot = new THREE.CylinderGeometry(0.018, 0.021, 0.012, q === 2 ? 8 : 6);
      knot.translate(0, 0.062, 0);
      ensureAttrs(THREE, knot, 0.90);
      if (transformFn) transformFn(knot);
      parts.push({ geo: knot, mat: mats.leather });
    }
  };

  if (!pair) {
    makeOnePlate(null);
  } else {
    // Physically grounded pair: Plate A rests flat on y=0; Plate B tilts 17.5 deg so its lower right rim
    // sits directly on y=0 AND its upper left bow rests directly against Plate A's raised rim (two-point contact!).
    makeOnePlate(g => g.translate(-0.15, 0.015, 0.02));
    makeOnePlate(g => {
      const tilt = 0.305; // ~17.5 deg
      g.rotateZ(-tilt);
      // Lowest point of rim r=0.262, y=-0.013 after rotateZ(-tilt) is y = -0.262*sin(tilt) - 0.013*cos(tilt) = -0.0911
      g.translate(0.115, 0.0915, -0.012);
    });
  }

  return parts;
}

function collectPartsByKind(THREE, kind, mats, q, opts = {}) {
  if (kind === 'kinor') return collectKinorParts(THREE, mats, q);
  if (kind === 'nevel') return collectNevelParts(THREE, mats, q);
  if (kind === 'chatzotzrah') return collectChatzotzrahParts(THREE, mats, q);
  if (kind === 'tziltzal') return collectTziltzalParts(THREE, mats, q, !!opts.pair);
  throw new Error(`Unknown instrument kind: ${kind}`);
}

export function buildInstrumentSpec(THREE, kind, quality = 2, palette = null, opts = {}) {
  const ownedPalette = !palette;
  const pal = palette || createPalette(THREE, quality);
  const parts = collectPartsByKind(THREE, kind, pal.mats, pal.quality, opts);
  const built = mergeByMaterial(THREE, parts);
  const triCount = built.geometry.index
    ? built.geometry.index.count / 3
    : built.geometry.attributes.position.count / 3;

  return {
    kind,
    geometry: built.geometry,
    materials: built.materials.length === 1 ? built.materials[0] : built.materials,
    materialList: built.materials,
    triangles: triCount,
    strings: STRING_LAYOUTS[kind] || null,
    palette: ownedPalette ? pal : null,
  };
}

// Puts the fine instruments in the hands of whoever plays, in place of the plain ones. The way they are held doesn't change.
export function install(w, quality) {
  const { THREE } = w, specs = {}, done = new WeakSet();
  let palette = null;
  // all of them are made in the first frame of a building that has players, while it is still opening, and not when one walks up to them
  const make = () => {
    palette = createPalette(THREE, quality);
    for (const kind of KINDS) specs[kind] = buildInstrumentSpec(THREE, kind, quality, palette);
  };
  const fine = (kind, set) => {
    const spec = specs[kind];
    if (!spec || !set?.q || done.has(set.q)) return;
    done.add(set.q);
    set.q.geometry = spec.geometry;
    set.q.material = spec.materials;
    set.q.receiveShadow = true;
  };
  return {
    // the material of the strings, once there are any
    get gut() { return palette?.mats.gut; },
    tick() {
      const sets = w.crowd?.band?.sets;
      if (!sets) return;
      if (!palette) make();
      for (const kind in sets) fine(kind, sets[kind]);
    },
  };
}
