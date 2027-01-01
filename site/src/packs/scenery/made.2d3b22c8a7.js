// What the food and the wagons share: noise, painted surfaces, and joining the parts of a thing into one piece. Made with Google's Antigravity, checked and shortened for the game.
import * as T from '../../../vendor/three.module.min.js';
const { sin, cos, sqrt, abs, max, min, floor, pow } = Math;

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hash2(ix, iy, seed) {
  let n = Math.imul(ix | 0, 374761393) + Math.imul(iy | 0, 668265263) + Math.imul(seed | 0, 1442695041);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

export function noise2(x, y, seed = 1) {
  const ix = floor(x), iy = floor(y);
  const fx = x - ix, fy = y - iy;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy, seed), b = hash2(ix + 1, iy, seed);
  const c = hash2(ix, iy + 1, seed), d = hash2(ix + 1, iy + 1, seed);
  return (a + (b - a) * u) + ((c + (d - c) * u) - (a + (b - a) * u)) * v;
}

export function fbm2(x, y, seed = 1, oct = 3) {
  let sum = 0, amp = 0.5, freq = 1, norm = 0;
  for (let i = 0; i < oct; i++) {
    sum += amp * noise2(x * freq, y * freq, seed + i * 31);
    norm += amp;
    amp *= 0.5;
    freq *= 2.03;
  }
  return sum / norm;
}

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function makeTexPair(size, paint, repeat = [1, 1]) {
  const cCol = document.createElement('canvas');
  const cBmp = document.createElement('canvas');
  cCol.width = cCol.height = cBmp.width = cBmp.height = size;
  const gCol = cCol.getContext('2d');
  const gBmp = cBmp.getContext('2d');
  const imgC = gCol.createImageData(size, size);
  const imgB = gBmp.createImageData(size, size);
  paint(imgC.data, imgB.data, size);
  gCol.putImageData(imgC, 0, 0);
  gBmp.putImageData(imgB, 0, 0);

  const map = new T.CanvasTexture(cCol);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(repeat[0], repeat[1]);

  const bump = new T.CanvasTexture(cBmp);
  bump.wrapS = bump.wrapT = T.RepeatWrapping;
  bump.repeat.set(repeat[0], repeat[1]);
  return { map, bump };
}

export function paintGeo(geo, hex, varyFn = null) {
  const pos = geo.attributes.position;
  const col = new Float32Array(pos.count * 3);
  const c = new T.Color(hex);
  for (let i = 0; i < pos.count; i++) {
    let r = c.r, g = c.g, b = c.b;
    if (varyFn) {
      const m = varyFn(pos.getX(i), pos.getY(i), pos.getZ(i));
      r = clamp(r * m[0], 0, 1);
      g = clamp(g * m[1], 0, 1);
      b = clamp(b * m[2], 0, 1);
    }
    col[i * 3] = r;
    col[i * 3 + 1] = g;
    col[i * 3 + 2] = b;
  }
  geo.setAttribute('color', new T.BufferAttribute(col, 3));
  return geo;
}

export function mergeGeos(list, hasColor = false) {
  const P = [], N = [], U = [], C = [], I = [];
  let vOff = 0;
  for (const g of list) {
    const pos = g.attributes.position;
    if (!g.attributes.normal) g.computeVertexNormals();
    const nor = g.attributes.normal;
    const uv = g.attributes.uv;
    const col = g.attributes.color;
    for (let i = 0; i < pos.count; i++) {
      P.push(pos.getX(i), pos.getY(i), pos.getZ(i));
      N.push(nor.getX(i), nor.getY(i), nor.getZ(i));
      U.push(uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0);
      if (hasColor) {
        if (col) C.push(col.getX(i), col.getY(i), col.getZ(i));
        else C.push(1, 1, 1);
      }
    }
    if (g.index) {
      const idx = g.index.array;
      for (let i = 0; i < idx.length; i++) I.push(idx[i] + vOff);
    } else {
      for (let i = 0; i < pos.count; i++) I.push(i + vOff);
    }
    vOff += pos.count;
    g.dispose();
  }
  const out = new T.BufferGeometry();
  out.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  out.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
  out.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
  if (hasColor) out.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  out.setIndex(I);
  return out;
}

export function expBell(x, center, width) {
  const d = (x - center) / width;
  return Math.exp(-d * d);
}

// Each surface is painted when something needs it for the first time, and stays.
export const lazy = make => { const have = {}; return new Proxy(have, { get: (_, k) => have[k] ||= make[k]() }); };
// The same thing is built once. Everybody who asks gets a copy that shares its shapes.
const made = {};
export const once = (key, build) => { const g = made[key] ||= (() => { const q = build(); q.traverse(o => { if (o.geometry) o.geometry.userData.keep = true; }); return q; })(); return g.clone(); };
// Joins the standing parts of a thing, one piece for each surface, so that it costs a few draws and not a hundred. What moves by itself is added afterward.
export function joined(g) {
  g.updateMatrixWorld(true); const back = g.matrixWorld.clone().invert(), by = new Map(), out = new T.Group();
  g.traverse(o => { if (!o.isMesh) return; const q = o.geometry.clone().applyMatrix4(back.clone().multiply(o.matrixWorld)); (by.get(o.material) || by.set(o.material, []).get(o.material)).push(q); });
  for (const [m, l] of by) { const q = new T.Mesh(mergeGeos(l), m); q.castShadow = q.receiveShadow = true; out.add(q); } return out;
}
