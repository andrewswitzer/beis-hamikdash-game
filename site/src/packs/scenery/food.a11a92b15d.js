// The food of the meals: roasted and cooked meat, matzos, wine, olives. One unit is one amah. Made with Google's Antigravity, checked and shortened for the game.
// The shape of the breads isn't given in the sources; only how they are made (Rambam, Ma'aseh Hakorbanos 9:17-18). No milk and no fish beside the meat, and nothing written on anything.
import * as T from '../../../vendor/three.module.min.js';
import { rng, noise2, fbm2, clamp, makeTexPair, paintGeo, mergeGeos, lazy, once } from './made.js';
const PI = Math.PI, TAU = PI * 2, { sin, cos, sqrt, abs, max, min, floor, pow } = Math;
const std = o => new T.MeshStandardMaterial(o);
const PAINT = {
  tCrust: () => makeTexPair(256, (c, b, n) => {
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const u = x / n, v = y / n;
        const n1 = fbm2(u * 5, v * 5, 11, 4);
        const n2 = fbm2(u * 16, v * 16, 27, 3);
        const blister = pow(max(0, n2 - 0.56) * 2.3, 1.5);
        const flour = max(0, 0.34 - n1) * 1.6;
        const idx = (y * n + x) * 4;
        c[idx] = clamp(202 + (n1 - 0.5) * 42 - blister * 38 + flour * 44, 128, 248);
        c[idx + 1] = clamp(142 + (n1 - 0.5) * 34 - blister * 34 + flour * 50, 80, 232);
        c[idx + 2] = clamp(74 + (n1 - 0.5) * 22 - blister * 22 + flour * 48, 38, 198);
        c[idx + 3] = 255;
        const h = clamp(128 + (n1 - 0.5) * 70 + (n2 - 0.5) * 65 + blister * 50, 0, 255);
        b[idx] = b[idx + 1] = b[idx + 2] = h; b[idx + 3] = 255;
      }
    }
  }),
  tMatzah: () => makeTexPair(256, (c, b, n) => {
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const u = x / n, v = y / n;
        const base = fbm2(u * 6, v * 6, 43, 3);
        const speck = fbm2(u * 20, v * 20, 61, 3);
        const toast = pow(max(0, speck - 0.57) * 2.4, 1.7);
        const idx = (y * n + x) * 4;
        c[idx] = clamp(234 + (base - 0.5) * 20 - toast * 68, 134, 248);
        c[idx + 1] = clamp(208 + (base - 0.5) * 22 - toast * 80, 94, 232);
        c[idx + 2] = clamp(152 + (base - 0.5) * 22 - toast * 78, 48, 184);
        c[idx + 3] = 255;
        const h = clamp(128 + (base - 0.5) * 58 + (speck - 0.5) * 84 + toast * 58, 0, 255);
        b[idx] = b[idx + 1] = b[idx + 2] = h; b[idx + 3] = 255;
      }
    }
  }),
  tOilBread: () => makeTexPair(256, (c, b, n) => {
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const u = x / n, v = y / n;
        const n1 = fbm2(u * 7, v * 7, 79, 4);
        const bub = fbm2(u * 18, v * 18, 97, 3);
        const brown = pow(max(0, bub - 0.54) * 2.2, 1.45);
        const idx = (y * n + x) * 4;
        c[idx] = clamp(208 + (n1 - 0.5) * 34 - brown * 42, 122, 242);
        c[idx + 1] = clamp(146 + (n1 - 0.5) * 28 - brown * 38, 74, 194);
        c[idx + 2] = clamp(54 + (n1 - 0.5) * 18 - brown * 20, 22, 98);
        c[idx + 3] = 255;
        const h = clamp(128 + (n1 - 0.5) * 68 + (bub - 0.5) * 88, 0, 255);
        b[idx] = b[idx + 1] = b[idx + 2] = h; b[idx + 3] = 255;
      }
    }
  }),
  tCrumb: () => makeTexPair(256, (c, b, n) => {
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const u = x / n, v = y / n;
        const p1 = fbm2(u * 14, v * 14, 113, 3);
        const p2 = fbm2(u * 30, v * 30, 131, 2);
        const pore = max(0, 0.45 - p2) * 2.4;
        const idx = (y * n + x) * 4;
        c[idx] = clamp(244 + (p1 - 0.5) * 16 - pore * 54, 168, 250);
        c[idx + 1] = clamp(226 + (p1 - 0.5) * 16 - pore * 58, 146, 238);
        c[idx + 2] = clamp(180 + (p1 - 0.5) * 16 - pore * 54, 102, 202);
        c[idx + 3] = 255;
        const h = clamp(150 + (p1 - 0.5) * 42 - pore * 130, 0, 255);
        b[idx] = b[idx + 1] = b[idx + 2] = h; b[idx + 3] = 255;
      }
    }
  }),
  tMeat: () => makeTexPair(256, (c, b, n) => {
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const u = x / n, v = y / n;
        const grain = fbm2(u * 5, v * 16, 151, 4);
        const sear = fbm2(u * 11, v * 11, 173, 3);
        const charAmt = pow(max(0, sear - 0.58) * 2.3, 1.5);
        const goldFat = pow(max(0, 0.36 - sear) * 2.4, 1.4);
        const herb = fbm2(u * 26, v * 26, 199, 2) > 0.79 ? 1 : 0;
        const idx = (y * n + x) * 4;
        let r = clamp(156 + (grain - 0.5) * 42 - charAmt * 56 + goldFat * 34, 64, 204);
        let g = clamp(92 + (grain - 0.5) * 28 - charAmt * 38 + goldFat * 30, 34, 142);
        let bl = clamp(50 + (grain - 0.5) * 18 - charAmt * 22 + goldFat * 18, 18, 92);
        if (herb) { r = r * 0.52 + 32; g = g * 0.52 + 54; bl = bl * 0.52 + 18; }
        c[idx] = r; c[idx + 1] = g; c[idx + 2] = bl; c[idx + 3] = 255;
        const h = clamp(128 + (grain - 0.5) * 85 + (sear - 0.5) * 65 + herb * 48, 0, 255);
        b[idx] = b[idx + 1] = b[idx + 2] = h; b[idx + 3] = 255;
      }
    }
  }),
  tClay: () => makeTexPair(256, (c, b, n) => {
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const u = x / n, v = y / n;
        const rings = sin(v * TAU * 16 + fbm2(u * 4, v * 4, 211, 2) * 1.2) * 0.5 + 0.5;
        const kiln = fbm2(u * 5, v * 5, 223, 3);
        const grit = fbm2(u * 24, v * 24, 239, 2);
        const idx = (y * n + x) * 4;
        c[idx] = clamp(202 + (kiln - 0.5) * 28 + (rings - 0.5) * 10 + (grit - 0.5) * 12, 156, 230);
        c[idx + 1] = clamp(128 + (kiln - 0.5) * 20 + (rings - 0.5) * 8 + (grit - 0.5) * 10, 92, 158);
        c[idx + 2] = clamp(86 + (kiln - 0.5) * 16 + (rings - 0.5) * 6 + (grit - 0.5) * 8, 56, 114);
        c[idx + 3] = 255;
        const h = clamp(128 + (rings - 0.5) * 58 + (grit - 0.5) * 40, 0, 255);
        b[idx] = b[idx + 1] = b[idx + 2] = h; b[idx + 3] = 255;
      }
    }
  }),
  tCopper: () => makeTexPair(256, (c, b, n) => {
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const u = x / n, v = y / n;
        const gx = u * 16, gy = v * 16;
        const cx = gx - floor(gx) - 0.5, cy = gy - floor(gy) - 0.5;
        const dimple = clamp(1 - sqrt(cx * cx + cy * cy) * 1.85, 0, 1);
        const pat = fbm2(u * 6, v * 6, 257, 3);
        const idx = (y * n + x) * 4;
        c[idx] = clamp(232 + (pat - 0.5) * 28 - dimple * 14, 178, 250);
        c[idx + 1] = clamp(152 + (pat - 0.5) * 24 - dimple * 12, 108, 184);
        c[idx + 2] = clamp(92 + (pat - 0.5) * 16 - dimple * 10, 58, 124);
        c[idx + 3] = 255;
        const h = clamp(142 - dimple * 64 + (pat - 0.5) * 28, 0, 255);
        b[idx] = b[idx + 1] = b[idx + 2] = h; b[idx + 3] = 255;
      }
    }
  }),
  tWood: () => makeTexPair(256, (c, b, n) => {
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const u = x / n, v = y / n;
        const warp = fbm2(u * 3, v * 10, 281, 3) * 0.42;
        const ring = sin((u * 14 + warp * 7) * TAU) * 0.5 + 0.5;
        const fine = fbm2(u * 22, v * 6, 307, 2);
        const idx = (y * n + x) * 4;
        c[idx] = clamp(168 + (ring - 0.5) * 32 + (fine - 0.5) * 16, 114, 204);
        c[idx + 1] = clamp(122 + (ring - 0.5) * 26 + (fine - 0.5) * 12, 78, 158);
        c[idx + 2] = clamp(76 + (ring - 0.5) * 18 + (fine - 0.5) * 8, 46, 108);
        c[idx + 3] = 255;
        const h = clamp(128 + (ring - 0.5) * 48 + (fine - 0.5) * 36, 0, 255);
        b[idx] = b[idx + 1] = b[idx + 2] = h; b[idx + 3] = 255;
      }
    }
  }),
}, tex = lazy(PAINT);
const mats = lazy({
  crust: () => std({ map: tex.tCrust.map, bumpMap: tex.tCrust.bump, bumpScale: 0.018, roughness: 0.80, metalness: 0.0, vertexColors: true }),
  matzah: () => std({ map: tex.tMatzah.map, bumpMap: tex.tMatzah.bump, bumpScale: 0.016, roughness: 0.88, metalness: 0.0, vertexColors: true }),
  oilBread: () => std({ map: tex.tOilBread.map, bumpMap: tex.tOilBread.bump, bumpScale: 0.016, roughness: 0.20, metalness: 0.04, vertexColors: true }),
  crumb: () => std({ map: tex.tCrumb.map, bumpMap: tex.tCrumb.bump, bumpScale: 0.022, roughness: 0.94, metalness: 0.0 }),
  meat: () => std({ map: tex.tMeat.map, bumpMap: tex.tMeat.bump, bumpScale: 0.022, roughness: 0.30, metalness: 0.02, vertexColors: true }),
  bone: () => std({ color: '#eadcc2', roughness: 0.48, metalness: 0.0, vertexColors: true }),
  clay: () => std({ map: tex.tClay.map, bumpMap: tex.tClay.bump, bumpScale: 0.011, roughness: 0.74, metalness: 0.02, side: T.DoubleSide, vertexColors: true }),
  copper: () => std({ map: tex.tCopper.map, bumpMap: tex.tCopper.bump, bumpScale: 0.018, roughness: 0.26, metalness: 0.80, side: T.DoubleSide, vertexColors: true }),
  gloss: () => std({ color: '#ffffff', roughness: 0.14, metalness: 0.05, vertexColors: true }),
  wood: () => std({ map: tex.tWood.map, bumpMap: tex.tWood.bump, bumpScale: 0.013, roughness: 0.74, metalness: 0.0, vertexColors: true }),
  flame: () => new T.MeshBasicMaterial({ color: new T.Color('#ffd37a').multiplyScalar(1.9) }),
});

// Watertight sculpted bread builder (full / half / nearly) with consistent outward CCW winding,
// vertex-color oven browning gradient, sealed exposed crumb cut faces, and realistic crumbs.
function buildBreadMesh(cfg, stage = 'full') {
  const { radius, height, dome, edgeRound, seed, crustMat, dimple = 0, warp = 0, rimPinch = 0 } = cfg;
  const g = new T.Group();
  const isFull = stage === 'full';
  const arc = stage === 'half' ? PI * 1.05 : stage === 'nearly' ? PI * 0.48 : TAU;
  const segA = max(8, Math.round((arc / TAU) * (32)));
  const rings = 7;

  const profileY = (t, a) => {
    const wobble = (fbm2(cos(a) * 1.6 + seed, sin(a) * 1.6 + seed, seed, 3) - 0.5);
    const dimp = dimple ? sin(t * PI * 3.5 + a * 3 + seed) * dimple * (1 - t * 0.55) : 0;
    const w = warp ? sin(a * 2 + seed) * warp * t * t : 0;
    let hNorm;
    if (dome) {
      hNorm = pow(max(0, 1 - pow(t, 2.3)), 0.55);
    } else {
      const edge = t > 1 - edgeRound ? sqrt(max(0, 1 - pow((t - (1 - edgeRound)) / edgeRound, 2))) : 1;
      hNorm = (0.85 + 0.17 * (1 - t * t) - rimPinch * t * t) * edge;
    }
    return max(0.005, height * hNorm + wobble * height * 0.13 + dimp + w);
  };

  const radAt = (a) => {
    const n = fbm2(cos(a) * 1.8 + seed * 3, sin(a) * 1.8 + seed * 2, seed + 5, 3) - 0.5;
    return radius * (1 + n * 0.08);
  };

  const P = [], U = [], C = [], I = [];
  const rowLen = segA + 1;
  const pushV = (x, y, z, u, v, shade) => {
    P.push(x, y, z);
    U.push(u, v);
    C.push(shade[0], shade[1], shade[2]);
  };
  const bakeShade = (t, yNorm) => {
    if (dome) {
      // Rich caramelized dome top, warm paler golden belly near base
      const top = clamp(yNorm, 0, 1);
      return [1.06 - top * 0.16, 1.04 - top * 0.24, 1.02 - top * 0.30];
    }
    // Flatbreads: slightly toasted rim, warm creamy center
    const rim = pow(clamp(t, 0, 1), 2.2);
    return [1.02 - rim * 0.10, 1.01 - rim * 0.15, 1.0 - rim * 0.22];
  };

  // Vertex 0: top center
  const centerY = profileY(0, 0);
  pushV(0, centerY, 0, 0.5, 0.5, bakeShade(0, 1));

  // Top surface rings 1..rings (in xz plane: x = cos(a), z = sin(a), so +a goes clockwise from +X toward +Z;
  // therefore triangle (center, ring[a+1], ring[a]) has outward +Y normal!)
  for (let ri = 1; ri <= rings; ri++) {
    const t = ri / rings;
    for (let ai = 0; ai <= segA; ai++) {
      const a = (ai / segA) * arc;
      const rr = radAt(a) * t;
      const x = cos(a) * rr, z = sin(a) * rr;
      const y = ri === rings ? max(0.006, height * (dome ? 0.14 : 0.30)) : profileY(t, a);
      pushV(x, y, z, 0.5 + x / (radius * 2.05), 0.5 + z / (radius * 2.05), bakeShade(t, y / max(0.02, height)));
    }
  }

  // Bottom rim ring resting flat at y=0
  const botRingStart = P.length / 3;
  for (let ai = 0; ai <= segA; ai++) {
    const a = (ai / segA) * arc;
    const rr = radAt(a) * (dome ? 0.90 : 0.96);
    const x = cos(a) * rr, z = sin(a) * rr;
    pushV(x, 0, z, 0.5 + x / (radius * 2.05), 0.5 + z / (radius * 2.05), [0.92, 0.88, 0.82]);
  }
  const botCenter = P.length / 3;
  pushV(0, 0, 0, 0.5, 0.5, [0.92, 0.88, 0.82]);

  // Center fan -> ring 1: outward +Y = (0, r1[ai+1], r1[ai])
  for (let ai = 0; ai < segA; ai++) {
    I.push(0, 1 + ai + 1, 1 + ai);
  }
  // Ring-to-ring quads: outward +Y = (r0[ai], r0[ai+1], r1[ai]) & (r0[ai+1], r1[ai+1], r1[ai])
  for (let ri = 1; ri < rings; ri++) {
    const r0 = 1 + (ri - 1) * rowLen;
    const r1 = 1 + ri * rowLen;
    for (let ai = 0; ai < segA; ai++) {
      I.push(r0 + ai, r0 + ai + 1, r1 + ai);
      I.push(r0 + ai + 1, r1 + ai + 1, r1 + ai);
    }
  }
  // Outer skirt from outer top ring down to bottom rim (outward radial)
  const outerTop = 1 + (rings - 1) * rowLen;
  for (let ai = 0; ai < segA; ai++) {
    I.push(outerTop + ai, outerTop + ai + 1, botRingStart + ai);
    I.push(outerTop + ai + 1, botRingStart + ai + 1, botRingStart + ai);
  }
  // Bottom cap (outward -Y)
  for (let ai = 0; ai < segA; ai++) {
    I.push(botCenter, botRingStart + ai, botRingStart + ai + 1);
  }

  const crustGeo = new T.BufferGeometry();
  crustGeo.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  crustGeo.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
  crustGeo.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  crustGeo.setIndex(I);
  crustGeo.computeVertexNormals();
  const crustMesh = new T.Mesh(crustGeo, crustMat);
  crustMesh.castShadow = crustMesh.receiveShadow = true;
  g.add(crustMesh);

  // Watertight exposed crumb faces along the exact boundary angles (0 and arc) + crumbs
  if (!isFull) {
    const crumbGeos = [];
    const buildSealedCutFace = (angle, atEnd) => {
      const cP = [], cU = [], cI = [];
      const dx = cos(angle), dz = sin(angle);
      const rEdge = radAt(angle);
      // Sample exact boundary points along the top profile from center (t=0) to outer top ring (t=1)
      for (let i = 0; i <= rings; i++) {
        const t = i / rings;
        const rr = rEdge * t;
        const topY = i === 0 ? centerY : i === rings ? max(0.006, height * (dome ? 0.14 : 0.30)) : profileY(t, angle);
        const botR = i === rings ? rEdge * (dome ? 0.90 : 0.96) : rr;
        cP.push(dx * botR, 0, dz * botR);
        cU.push(t, 0);
        cP.push(dx * rr, topY, dz * rr);
        cU.push(t, topY / max(0.04, height));
      }
      // Winding verified by cross product: at angle=0 outward normal is -Z -> (a0, a1, b1), (a0, b1, b0);
      // at angle=arc outward normal is (-sin(arc), 0, cos(arc)) -> (a0, b1, a1), (a0, b0, b1).
      for (let i = 0; i < rings; i++) {
        const a0 = i * 2, a1 = i * 2 + 1, b0 = (i + 1) * 2, b1 = (i + 1) * 2 + 1;
        if (!atEnd) {
          cI.push(a0, a1, b1, a0, b1, b0);
        } else {
          cI.push(a0, b1, a1, a0, b0, b1);
        }
      }
      const cg = new T.BufferGeometry();
      cg.setAttribute('position', new T.Float32BufferAttribute(cP, 3));
      cg.setAttribute('uv', new T.Float32BufferAttribute(cU, 2));
      cg.setIndex(cI);
      cg.computeVertexNormals();
      crumbGeos.push(cg);
    };
    buildSealedCutFace(0, false);
    buildSealedCutFace(arc, true);

    // Small irregular torn crumbs & broken morsels scattered near the cut edge
    const rand = rng(seed * 97 + (stage === 'half' ? 1 : 2));
    const crumbCount = stage === 'half' ? 5 : 7;
    for (let i = 0; i < crumbCount; i++) {
      const ca = arc + 0.3 + rand() * (TAU - arc - 0.6);
      const dist = radius * (0.24 + rand() * 0.64);
      const sz = radius * (0.04 + rand() * 0.055);
      const cg = new T.DodecahedronGeometry(sz, 0);
      cg.scale(1.15 + rand() * 0.45, 0.38 + rand() * 0.35, 0.9 + rand() * 0.4);
      cg.rotateY(rand() * TAU);
      cg.translate(cos(ca) * dist, sz * 0.35, sin(ca) * dist);
      crumbGeos.push(cg);
    }

    const mergedCrumb = mergeGeos(crumbGeos, false);
    const crumbMesh = new T.Mesh(mergedCrumb, mats.crumb);
    crumbMesh.castShadow = crumbMesh.receiveShadow = true;
    g.add(crumbMesh);
  }

  return g;
}

// Hand-thrown terracotta platter with flat interior well (y=0.052 out to r*0.64) so nothing z-fights!
function buildClayPlatterGeo(r = 0.72, h = 0.16, seg = 28) {
  const pts = [
    [0, 0.014], [r * 0.60, 0.014], [r * 0.64, 0], [r * 0.71, 0],
    [r * 0.75, 0.032], [r * 0.94, h * 0.66], [r, h * 0.92],
    [r * 0.985, h], [r * 0.935, h * 0.96], [r * 0.87, h * 0.64],
    [r * 0.64, 0.052], [0, 0.052],
  ].map(([x, y]) => new T.Vector2(x, y));
  const geo = new T.LatheGeometry(pts, seg);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const rr = sqrt(x * x + z * z) / r;
    // Keep inner well strictly flat at y=0.052; organic hand-thrown wave only on outer rim
    if (rr > 0.70) {
      const a = Math.atan2(z, x);
      const wobble = (sin(a * 3 + 1.1) * 0.006 + sin(a * 5 - 0.7) * 0.004) * clamp((rr - 0.7) / 0.3, 0, 1);
      pos.setY(i, max(0, y + wobble));
    }
  }
  geo.computeVertexNormals();
  return paintGeo(geo, '#ffffff', (x, y, z) => {
    const rr = sqrt(x * x + z * z) / r;
    const wellDark = rr < 0.62 && y > 0.04 ? 0.90 : 1.0;
    const rimDark = rr > 0.92 ? 0.91 : 1.0;
    return [wellDark * rimDark, wellDark * rimDark * 0.97, wellDark * rimDark * 0.94];
  });
}

// Sculpted roasted leg of lamb (anatomical haunch tapering cleanly to slender shank + trimmed bone;
// caramelized golden-brown crust, zero raw red, no hoof/head, zero z-fighting on platter!).
function buildRoastedLeg(stage = 'full') {
  const g = new T.Group();
  const platter = new T.Mesh(buildClayPlatterGeo(0.70, 0.155, 28), mats.clay);
  platter.castShadow = platter.receiveShadow = true;
  g.add(platter);

  // Subtle warm golden-brown pan-jus sheen cleanly floating 0.008 above flat dish floor (blended softly at rim)
  const juice = new T.CircleGeometry(0.32, 18).rotateX(-PI / 2).translate(-0.02, 0.059, 0);
  paintGeo(juice, '#9b5c2c', (x, y, z) => {
    const rr = sqrt((x + 0.02) ** 2 + z * z) / 0.32;
    const k = 0.88 + rr * 0.24;
    return [k, k * 0.94, k * 0.88];
  });
  const juiceMesh = new T.Mesh(juice, mats.gloss);
  juiceMesh.receiveShadow = true;
  g.add(juiceMesh);

  // Trimmed roasted shank bone with subtly browned oven tip
  const boneGeos = [];
  const shankLen = 0.92;
  const shank = new T.CylinderGeometry(0.032, 0.048, shankLen, 12, 4);
  shank.rotateZ(PI / 2);
  const sp = shank.attributes.position;
  for (let i = 0; i < sp.count; i++) {
    const x = sp.getX(i), y = sp.getY(i), z = sp.getZ(i);
    const t = (x + shankLen * 0.5) / shankLen;
    sp.setY(i, y + sin(t * PI) * 0.028);
    sp.setZ(i, z + sin(t * PI * 0.9) * 0.014);
  }
  shank.translate(0.07, 0.165, 0.0);
  shank.computeVertexNormals();
  paintGeo(shank, '#ffffff', (x) => {
    const tip = clamp((x - 0.30) / 0.25, 0, 1);
    return [1 - tip * 0.18, 1 - tip * 0.26, 1 - tip * 0.34];
  });
  boneGeos.push(shank);

  for (const dz of [-0.022, 0.022]) {
    const k = new T.SphereGeometry(0.038, 8, 6);
    k.scale(1.08, 0.85, 0.78);
    k.translate(0.52, 0.17, dz);
    paintGeo(k, '#d8c29e');
    boneGeos.push(k);
  }
  if (stage === 'nearly') {
    const hip = new T.SphereGeometry(0.056, 8, 6);
    hip.scale(1.0, 0.80, 1.15);
    hip.translate(-0.39, 0.155, 0);
    paintGeo(hip, '#dfc9a6');
    boneGeos.push(hip);
  }
  const boneMesh = new T.Mesh(mergeGeos(boneGeos, true), mats.bone);
  boneMesh.castShadow = boneMesh.receiveShadow = true;
  g.add(boneMesh);

  // Sculpted roasted leg haunch (pear-shaped tapering thigh + seared fat ridges + roast crevices)
  const meatGeos = [];
  if (stage === 'full' || stage === 'half') {
    const segU = 20, segV = 14;
    const roast = new T.SphereGeometry(1, segU, segV);
    const rp = roast.attributes.position;
    const lenScale = stage === 'full' ? 0.45 : 0.30;
    const radY = stage === 'full' ? 0.175 : 0.145;
    const radZ = stage === 'full' ? 0.235 : 0.195;
    for (let i = 0; i < rp.count; i++) {
      const ux = rp.getX(i), uy = rp.getY(i), uz = rp.getZ(i);
      // Natural leg-of-lamb silhouette: plump hip at ux=-1, tapering gracefully to slender shank at ux=+1
      const taper = clamp(1.16 - ux * 0.56 - pow(max(0, ux), 2) * 0.25, 0.22, 1.32);
      const muscle = 1 + sin(ux * 5.2 + uz * 3.1) * 0.065 + (fbm2(ux * 2.8 + 3.1, uz * 2.8 + uy * 2.2, 311, 3) - 0.5) * 0.18;
      // Subtle roasted scoring lines across the upper crust for appetizing texture
      const score = uy > 0.25 ? -0.025 * pow(max(0, sin(ux * 14 + uz * 5)), 6) : 0;
      const x = ux * lenScale;
      const y = max(-0.11, uy * radY * taper * muscle + score);
      let z = uz * radZ * taper * muscle;
      if (stage === 'half' && uz > 0.08) {
        z = (0.08 + (uz - 0.08) * 0.12) * radZ * taper;
      }
      rp.setXYZ(i, x, y, z);
    }
    roast.translate(stage === 'full' ? -0.08 : -0.15, 0.195, -0.02);
    roast.computeVertexNormals();
    paintGeo(roast, '#ffffff', (x, y, z) => {
      const top = clamp((y - 0.06) / 0.28, 0, 1);
      // Golden-mahogany roast highlight on top, warm tender medium-brown on carved side
      if (stage === 'half' && z > 0.01) return [1.14, 1.00, 0.88];
      const sear = 0.86 + top * 0.24;
      return [sear, sear * 0.94, sear * 0.86];
    });
    meatGeos.push(roast);

    if (stage === 'half') {
      // Three juicy carved slices fanned neatly beside the half-carved leg
      for (let i = 0; i < 3; i++) {
        const sl = new T.CylinderGeometry(0.115, 0.12, 0.032, 12);
        sl.scale(1.25, 1, 0.78);
        sl.rotateZ(0.14);
        sl.rotateY(0.35 + i * 0.32);
        sl.translate(0.06 + i * 0.10, 0.082 + i * 0.016, 0.20 - i * 0.045);
        paintGeo(sl, '#d4a67e');
        meatGeos.push(sl);
      }
    }
  } else {
    for (let i = 0; i < 3; i++) {
      const sc = new T.DodecahedronGeometry(0.052 - i * 0.008, 1);
      sc.scale(1.3, 0.52, 0.92);
      sc.rotateY(i * 1.4);
      sc.translate(-0.20 + i * 0.17, 0.082, 0.13 - i * 0.08);
      paintGeo(sc, '#d8ac86');
      meatGeos.push(sc);
    }
  }

  if (meatGeos.length) {
    const meatMesh = new T.Mesh(mergeGeos(meatGeos, true), mats.meat);
    meatMesh.castShadow = meatMesh.receiveShadow = true;
    g.add(meatMesh);
  }

  // Fresh herb sprigs & roasted garlic/shallot accents tucked beside the roast (full & half)
  if (stage !== 'nearly') {
    const herbGeos = [];
    const sprigs = stage === 'full' ? [[-0.36, 0.25, 0.48], [0.22, -0.25, -0.85]] : [[-0.34, 0.24, 0.58]];
    for (const [hx, hz, rot] of sprigs) {
      for (let j = 0; j < 6; j++) {
        const lf = new T.SphereGeometry(0.028, 5, 4);
        lf.scale(2.2, 0.32, 0.72);
        lf.rotateY(rot + (j % 2 ? 0.55 : -0.55));
        lf.translate(hx + cos(rot) * (j * 0.042 - 0.10), 0.075 + (j % 2) * 0.008, hz + sin(rot) * (j * 0.042 - 0.10));
        paintGeo(lf, j % 2 ? '#4d6c2e' : '#3d5824');
        herbGeos.push(lf);
      }
    }
    g.add(new T.Mesh(mergeGeos(herbGeos, true), mats.gloss));
  }

  return g;
}

// Sculpted arched rack of roasted lamb ribs (organic curved spine-to-rib crown, scalloped rib meat,
// browned bone tips — looks genuinely roasted, never like a straight cylinder!).
function buildRoastedRibs(stage = 'full') {
  const g = new T.Group();
  const platter = new T.Mesh(buildClayPlatterGeo(0.70, 0.155, 28), mats.clay);
  platter.castShadow = platter.receiveShadow = true;
  g.add(platter);

  const juice = new T.CircleGeometry(0.32, 18).rotateX(-PI / 2).translate(0, 0.059, 0);
  paintGeo(juice, '#9b5c2c', (x, y, z) => {
    const rr = sqrt(x * x + z * z) / 0.32;
    const k = 0.88 + rr * 0.24;
    return [k, k * 0.94, k * 0.88];
  });
  g.add(new T.Mesh(juice, mats.gloss));

  const ribCount = stage === 'full' ? 6 : 3;
  const boneGeos = [];
  const meatGeos = [];

  const addRibBone = (xOff, zOff, yaw, layFlat) => {
    const pts = [
      new T.Vector3(0, 0.015, -0.20),
      new T.Vector3(0, 0.155, -0.06),
      new T.Vector3(0, 0.235, 0.11),
      new T.Vector3(0, 0.245, 0.25),
    ];
    const curve = new T.CatmullRomCurve3(pts);
    const tube = new T.TubeGeometry(curve, 8, 0.019, 6, false);
    paintGeo(tube, '#ffffff', (x, y, z) => {
      const tip = clamp((z - 0.10) / 0.18, 0, 1);
      return [1 - tip * 0.22, 1 - tip * 0.32, 1 - tip * 0.42]; // oven-browned bone tips
    });
    if (layFlat) {
      tube.rotateZ(PI * 0.46);
      tube.rotateY(yaw);
      tube.translate(xOff, 0.078, zOff);
    } else {
      tube.rotateY(yaw);
      tube.translate(xOff, 0.064, zOff);
    }
    boneGeos.push(tube);
  };

  if (stage === 'full' || stage === 'half') {
    const span = stage === 'full' ? 0.58 : 0.30;
    const xStart = stage === 'full' ? -0.29 : -0.25;
    for (let i = 0; i < ribCount; i++) {
      const u = ribCount > 1 ? i / (ribCount - 1) : 0.5;
      const rx = xStart + u * span;
      const rz = -0.02 + sin(u * PI) * 0.05; // gentle natural rack arch!
      addRibBone(rx, rz, (u - 0.5) * 0.26, false);

      // Sculpted individual chop/rib-eye meat cushion fused along the arched rack (budget-conscious smooth topology)
      const chop = new T.SphereGeometry(1, 9, 7);
      const cp = chop.attributes.position;
      for (let k = 0; k < cp.count; k++) {
        const vx = cp.getX(k), vy = cp.getY(k), vz = cp.getZ(k);
        const organic = 0.90 + fbm2(vx * 2.5 + i * 3, vz * 2.5 + vy * 2, 337 + i, 2) * 0.22;
        // Full rounded meat loin at the back (-z), tapering neatly up onto the rib curve (+z)
        const zTaper = clamp(1.12 - vz * 0.35, 0.55, 1.25);
        cp.setXYZ(k, vx * 0.088 * organic, max(-0.09, vy * 0.125 * zTaper * organic), vz * 0.185 * organic);
      }
      chop.rotateY((u - 0.5) * 0.22);
      chop.translate(rx, 0.165, rz - 0.045);
      chop.computeVertexNormals();
      paintGeo(chop, '#ffffff', (x, y) => {
        const s = 0.85 + clamp((y - 0.06) / 0.24, 0, 1) * 0.24;
        return [s, s * 0.94, s * 0.86];
      });
      meatGeos.push(chop);
    }

    if (stage === 'half') {
      for (let i = 0; i < 2; i++) {
        addRibBone(0.22 + i * 0.09, 0.14 - i * 0.18, 0.7 + i * 0.45, true);
        const cut = new T.SphereGeometry(0.082, 8, 6);
        cut.scale(1.22, 0.52, 0.88);
        cut.translate(0.16 + i * 0.09, 0.086, 0.08 - i * 0.18);
        paintGeo(cut, '#d4a67e');
        meatGeos.push(cut);
      }
    }
  } else {
    addRibBone(-0.15, 0.05, 0.35, true);
    addRibBone(0.07, -0.09, -0.55, true);
    addRibBone(0.16, 0.16, 1.15, true);
    const morsel = new T.DodecahedronGeometry(0.046, 1);
    morsel.scale(1.3, 0.5, 0.85);
    morsel.translate(-0.18, 0.08, -0.14);
    paintGeo(morsel, '#cfa27c');
    meatGeos.push(morsel);
  }

  const boneMesh = new T.Mesh(mergeGeos(boneGeos, true), mats.bone);
  boneMesh.castShadow = boneMesh.receiveShadow = true;
  g.add(boneMesh);

  if (meatGeos.length) {
    const meatMesh = new T.Mesh(mergeGeos(meatGeos, true), mats.meat);
    meatMesh.castShadow = meatMesh.receiveShadow = true;
    g.add(meatMesh);
  }
  return g;
}

// Single-person cooked meat portion on a small clay dish (r~0.42, zero z-fighting!).
function buildMeatPortion(opts = {}) {
  const g = new T.Group();
  const withPlate = opts.plate !== false;
  if (withPlate) {
    const dish = new T.Mesh(buildClayPlatterGeo(0.42, 0.115, 24), mats.clay);
    dish.castShadow = dish.receiveShadow = true;
    g.add(dish);
    const sauce = new T.CircleGeometry(0.20, 14).rotateX(-PI / 2).translate(0, 0.058, 0);
    paintGeo(sauce, '#985a2b');
    g.add(new T.Mesh(sauce, mats.gloss));
  }

  const meatGeos = [];
  const pieces = [
    [-0.08, 0.112, -0.04, 0.14, 0.082, 0.11, 0.3],
    [0.10, 0.105, 0.03, 0.12, 0.074, 0.10, -0.6],
    [-0.01, 0.126, 0.10, 0.10, 0.068, 0.085, 1.1],
  ];
  const baseY = withPlate ? 0 : -0.055;
  for (let i = 0; i < pieces.length; i++) {
    const [x, y, z, sx, sy, sz, rot] = pieces[i];
    const ch = new T.SphereGeometry(1, 12, 9);
    const p = ch.attributes.position;
    for (let k = 0; k < p.count; k++) {
      const vx = p.getX(k), vy = p.getY(k), vz = p.getZ(k);
      const bump = 0.86 + fbm2(vx * 2.2 + i * 3, vz * 2.2 + vy * 2, 367 + i, 2) * 0.28;
      p.setXYZ(k, vx * sx * bump, vy * sy * bump, vz * sz * bump);
    }
    ch.rotateY(rot);
    ch.translate(x, y + baseY, z);
    ch.computeVertexNormals();
    paintGeo(ch, i === 1 ? '#e6c9ab' : '#ffffff');
    meatGeos.push(ch);
  }
  const meatMesh = new T.Mesh(mergeGeos(meatGeos, true), mats.meat);
  meatMesh.castShadow = meatMesh.receiveShadow = true;
  g.add(meatMesh);
  return g;
}

// Hammered burnished copper cooking pot with rich amber broth and tender braised meat chunks.
function buildPot(opts = {}) {
  const g = new T.Group();
  const filled = opts.filled !== false;
  const seg = 30;
  const pts = [
    [0, 0], [0.44, 0.015], [0.68, 0.18], [0.78, 0.48], [0.72, 0.74],
    [0.62, 0.88], [0.71, 0.96], [0.67, 0.99], [0.58, 0.90],
    [0.68, 0.68], [0.71, 0.46], [0.62, 0.21], [0.40, 0.06], [0, 0.055],
  ].map(([x, y]) => new T.Vector2(x, y));

  const body = new T.LatheGeometry(pts, seg);
  paintGeo(body, '#ffffff', (x, y) => {
    const soot = clamp(0.62 + (y / 0.36) * 0.42, 0.62, 1.04);
    return [soot, soot * 0.97, soot * 0.94];
  });

  const copperGeos = [body];
  for (const s of [-1, 1]) {
    const ring = new T.TorusGeometry(0.13, 0.032, 8, 16);
    ring.rotateY(PI / 2);
    ring.translate(0, 0.78, s * 0.75);
    paintGeo(ring, '#f6d6b6');
    copperGeos.push(ring);

    const lug = new T.BoxGeometry(0.16, 0.12, 0.06);
    lug.translate(0, 0.78, s * 0.68);
    paintGeo(lug, '#e8c4a0');
    copperGeos.push(lug);

    for (const rx of [-0.045, 0.045]) {
      const riv = new T.SphereGeometry(0.018, 6, 5);
      riv.translate(rx, 0.78, s * 0.715);
      paintGeo(riv, '#ffe2c2');
      copperGeos.push(riv);
    }
  }
  const potMesh = new T.Mesh(mergeGeos(copperGeos, true), opts.clay ? mats.clay : mats.copper);
  potMesh.castShadow = potMesh.receiveShadow = true;
  g.add(potMesh);

  if (filled) {
    const broth = new T.CircleGeometry(0.635, 24).rotateX(-PI / 2).translate(0, 0.745, 0);
    paintGeo(broth, '#965422', (x, y, z) => {
      const r = sqrt(x * x + z * z) / 0.64;
      const k = 1.12 - r * 0.30;
      return [k, k * 0.96, k * 0.86];
    });
    const brothMesh = new T.Mesh(broth, mats.gloss);
    brothMesh.receiveShadow = true;
    g.add(brothMesh);

    const meatGeos = [];
    const rand = rng(501);
    for (let i = 0; i < 7; i++) {
      const a = i * 2.399 + 0.4;
      const rad = i === 0 ? 0.08 : 0.22 + (i % 2) * 0.16;
      const ch = new T.IcosahedronGeometry(0.115 + rand() * 0.028, 1);
      ch.scale(1.22, 0.65, 0.95);
      ch.rotateY(rand() * TAU);
      ch.translate(cos(a) * rad, 0.76, sin(a) * rad);
      paintGeo(ch, i % 2 ? '#e8caaa' : '#ffffff');
      meatGeos.push(ch);
    }
    const meatMesh = new T.Mesh(mergeGeos(meatGeos, true), mats.meat);
    meatMesh.castShadow = meatMesh.receiveShadow = true;
    g.add(meatMesh);
  }
  return g;
}

// Hand-thrown terracotta cup with deep ruby wine inside.
function buildClayCup(opts = {}) {
  const g = new T.Group();
  const seg = 22;
  const pts = [
    [0, 0], [0.085, 0], [0.092, 0.025], [0.082, 0.055],
    [0.128, 0.14], [0.142, 0.255], [0.148, 0.28], [0.132, 0.282],
    [0.122, 0.25], [0.106, 0.14], [0.072, 0.045], [0, 0.04],
  ].map(([x, y]) => new T.Vector2(x, y));
  const cupGeo = paintGeo(new T.LatheGeometry(pts, seg), '#ffffff', (x, y) => {
    const s = 0.92 + (y / 0.28) * 0.12;
    return [s, s * 0.98, s * 0.96];
  });
  const cupMesh = new T.Mesh(cupGeo, mats.clay);
  cupMesh.castShadow = cupMesh.receiveShadow = true;
  g.add(cupMesh);

  if (opts.filled !== false) {
    const wine = new T.CircleGeometry(0.118, 18).rotateX(-PI / 2).translate(0, 0.225, 0);
    paintGeo(wine, '#621422');
    g.add(new T.Mesh(wine, mats.gloss));
  }
  return g;
}

// Graceful hand-thrown terracotta wine jug with pinched pouring spout and arched handle.
function buildWineJug() {
  const g = new T.Group();
  const seg = 24;
  const pts = [
    [0, 0], [0.16, 0], [0.18, 0.03], [0.27, 0.18], [0.33, 0.41],
    [0.30, 0.60], [0.15, 0.73], [0.105, 0.84], [0.142, 0.92],
    [0.128, 0.93], [0.092, 0.84], [0.125, 0.72],
  ].map(([x, y]) => new T.Vector2(x, y));
  const jugGeo = new T.LatheGeometry(pts, seg);
  const jp = jugGeo.attributes.position;
  for (let i = 0; i < jp.count; i++) {
    const x = jp.getX(i), y = jp.getY(i);
    if (y > 0.84 && x > 0.03) {
      const lip = clamp((y - 0.84) / 0.09, 0, 1) * clamp(x / 0.14, 0, 1);
      jp.setX(i, x + lip * 0.05);
      jp.setY(i, y + lip * 0.016);
    }
  }
  jugGeo.computeVertexNormals();
  paintGeo(jugGeo, '#ffffff', (x, y) => {
    const k = 0.90 + sin((y / 0.93) * PI) * 0.14;
    return [k, k * 0.97, k * 0.94];
  });

  const curve = new T.CatmullRomCurve3([
    new T.Vector3(-0.105, 0.85, 0),
    new T.Vector3(-0.27, 0.84, 0),
    new T.Vector3(-0.36, 0.68, 0),
    new T.Vector3(-0.30, 0.49, 0),
  ]);
  const handle = new T.TubeGeometry(curve, 14, 0.027, 6, false);
  handle.scale(1, 1, 1.35);
  paintGeo(handle, '#f2e4d8');

  const m = new T.Mesh(mergeGeos([jugGeo, handle], true), mats.clay);
  m.castShadow = m.receiveShadow = true;
  g.add(m);
  return g;
}

// Shallow clay bowl heaped with glossy green & dark-purple cured olives.
function buildOliveBowl() {
  const g = new T.Group();
  const seg = 24;
  const pts = [
    [0, 0], [0.16, 0], [0.22, 0.04], [0.31, 0.11], [0.34, 0.175],
    [0.32, 0.185], [0.285, 0.115], [0.19, 0.05], [0, 0.045],
  ].map(([x, y]) => new T.Vector2(x, y));
  const bowlGeo = paintGeo(new T.LatheGeometry(pts, seg), '#ffffff', (x, y) => {
    const s = 0.92 + (y / 0.185) * 0.12;
    return [s, s * 0.98, s * 0.95];
  });
  const bowlMesh = new T.Mesh(bowlGeo, mats.clay);
  bowlMesh.castShadow = bowlMesh.receiveShadow = true;
  g.add(bowlMesh);

  const oliveGeos = [];
  const rand = rng(701);
  const oliveCount = 24;
  const cols = ['#607a2c', '#748e36', '#4f6824', '#462a3e', '#5a364a'];
  for (let i = 0; i < oliveCount; i++) {
    const layer = i < 14 ? 0 : i < 21 ? 1 : 2;
    const t = layer === 0 ? (i / 14) : layer === 1 ? ((i - 14) / 7) : ((i - 21) / 3);
    const rad = layer === 0 ? 0.11 + (i % 2) * 0.10 : layer === 1 ? 0.095 : 0.032;
    const a = t * TAU + layer * 0.9 + (rand() - 0.5) * 0.3;
    const y = 0.095 + layer * 0.052 + rand() * 0.014;
    const og = new T.SphereGeometry(0.042, 8, 6);
    og.scale(1.32, 0.92, 0.92);
    og.rotateZ((rand() - 0.5) * 0.7);
    og.rotateY(rand() * TAU);
    og.translate(cos(a) * rad, y, sin(a) * rad);
    paintGeo(og, cols[i % cols.length]);
    oliveGeos.push(og);
  }
  const olives = new T.Mesh(mergeGeos(oliveGeos, true), mats.gloss);
  olives.castShadow = olives.receiveShadow = true;
  g.add(olives);
  return g;
}

// Small Second-Temple Herodian clay oil lamp with rounded reservoir, spatulate nozzle, wick & warm flame.
function buildClayLamp(opts = {}) {
  const g = new T.Group();
  const seg = 20;
  const pts = [
    [0, 0], [0.095, 0], [0.125, 0.032], [0.132, 0.068], [0.112, 0.10],
    [0.065, 0.112], [0.042, 0.104], [0.038, 0.082],
  ].map(([x, y]) => new T.Vector2(x, y));
  const body = new T.LatheGeometry(pts, seg);
  paintGeo(body, '#ffffff', (x, y) => {
    const s = 0.92 + (y / 0.112) * 0.12;
    return [s, s * 0.97, s * 0.94];
  });

  const nozzle = new T.CylinderGeometry(0.032, 0.052, 0.17, 10, 2);
  nozzle.rotateZ(-PI / 2);
  nozzle.scale(1, 0.65, 1.05);
  nozzle.translate(0.155, 0.052, 0);
  paintGeo(nozzle, '#ffffff', (x) => {
    const soot = x > 0.19 ? 0.44 : 0.94;
    return [soot, soot * 0.92, soot * 0.88];
  });

  const oil = new T.CircleGeometry(0.038, 10).rotateX(-PI / 2).translate(0, 0.088, 0);
  paintGeo(oil, '#7e601c');
  g.add(new T.Mesh(oil, mats.gloss));

  const lampMesh = new T.Mesh(mergeGeos([body, nozzle], true), mats.clay);
  lampMesh.castShadow = lampMesh.receiveShadow = true;
  g.add(lampMesh);

  if (opts.lit !== false) {
    const flameGeo = new T.SphereGeometry(0.028, 10, 8);
    flameGeo.scale(0.85, 2.25, 0.85);
    flameGeo.translate(0, 0.048, 0);
    const flame = new T.Mesh(flameGeo, mats.flame);
    flame.position.set(0.228, 0.072, 0);
    flame.userData.flame = true;
    g.add(flame);
    g.userData.flame = flame;
  }
  return g;
}


const BREAD = {
  chametz: () => ({ radius: .44, height: .42, dome: true, edgeRound: .4, seed: 11, crustMat: mats.crust }),
  chalah: () => ({ radius: .34, height: .135, dome: false, edgeRound: .24, seed: 23, crustMat: mats.matzah, dimple: .009, rimPinch: .06 }),
  rakik: () => ({ radius: .43, height: .032, dome: false, edgeRound: .14, seed: 37, crustMat: mats.matzah, dimple: .003, warp: .012 }),
  revuchah: () => ({ radius: .28, height: .165, dome: false, edgeRound: .34, seed: 53, crustMat: mats.oilBread, dimple: .007 }) };
// `stage` is 'full', 'half' or 'nearly' (nearly gone).
export const bread = (kind, stage = 'full') => once(kind + stage, () => buildBreadMesh(BREAD[kind](), stage));
export const leg = (stage = 'full') => once('leg' + stage, () => buildRoastedLeg(stage));
export const ribs = (stage = 'full') => once('ribs' + stage, () => buildRoastedRibs(stage));
export const portion = () => once('portion', () => buildMeatPortion());
export const dish = () => once('dish', () => { const m = new T.Mesh(buildClayPlatterGeo(.42, .115, 24), mats.clay); m.castShadow = m.receiveShadow = true; return new T.Group().add(m); });
export const pot = (metal, filled = true) => once(`pot${!!metal}${!!filled}`, () => buildPot({ clay: !metal, filled }));
export const cup = () => once('cup', () => buildClayCup());
export const jug = () => once('jug', buildWineJug);
export const olives = () => once('olives', buildOliveBowl);
export const lamp = () => once('lamp', () => buildClayLamp({ lit: true }));
