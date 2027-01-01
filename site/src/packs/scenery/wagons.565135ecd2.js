// The wagons that the nesiim gave, two of Gershon and four of Merari, and what is loaded on them (Bamidbar 7:3-9). One unit is one amah. Made with Google's Antigravity, checked and shortened for the game.
// They are covered (Rashi, Bamidbar 7:3). How they were built isn't given, so this is plain carpentry. The holy vessels are never on a wagon: the sons of Kehas carry them on the shoulder.
import * as T from '../../../vendor/three.module.min.js';
import { hash2, noise2, fbm2, clamp, expBell, makeTexPair, paintGeo, mergeGeos, lazy, once } from './made.js';
const PI = Math.PI, TAU = PI * 2, { sin, cos, sqrt, abs, max, min, floor } = Math, WHEEL_RADIUS = .85;
const std = o => new T.MeshStandardMaterial(o);
const PAINT = {
  tWood: () => makeTexPair(256, (c, b, n) => {
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const u = x / n, v = y / n;
        const warp = fbm2(u * 3, v * 12, 13, 3) * 0.4;
        const ring = sin((u * 14 + warp * 8) * TAU) * 0.5 + 0.5;
        const grain = fbm2(u * 26, v * 6, 37, 2);
        const idx = (y * n + x) * 4;
        c[idx] = clamp(206 + (ring - 0.5) * 38 + (grain - 0.5) * 20, 148, 242);
        c[idx + 1] = clamp(166 + (ring - 0.5) * 32 + (grain - 0.5) * 16, 112, 202);
        c[idx + 2] = clamp(114 + (ring - 0.5) * 22 + (grain - 0.5) * 12, 74, 146);
        c[idx + 3] = 255;
        const h = clamp(128 + (ring - 0.5) * 62 + (grain - 0.5) * 44, 0, 255);
        b[idx] = b[idx + 1] = b[idx + 2] = h; b[idx + 3] = 255;
      }
    }
  }),
  tLinen: () => makeTexPair(256, (c, b, n) => {
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const u = x / n, v = y / n;
        const weave = (sin(u * TAU * 48) * 0.5 + sin(v * TAU * 48) * 0.5) * 0.5 + 0.5;
        const slub = fbm2(u * 9, v * 9, 71, 3);
        const idx = (y * n + x) * 4;
        c[idx] = clamp(240 + (slub - 0.5) * 18 + (weave - 0.5) * 8, 210, 254);
        c[idx + 1] = clamp(232 + (slub - 0.5) * 18 + (weave - 0.5) * 8, 200, 248);
        c[idx + 2] = clamp(212 + (slub - 0.5) * 16 + (weave - 0.5) * 8, 178, 232);
        c[idx + 3] = 255;
        const h = clamp(128 + (weave - 0.5) * 72 + (slub - 0.5) * 44, 0, 255);
        b[idx] = b[idx + 1] = b[idx + 2] = h; b[idx + 3] = 255;
      }
    }
  }),
  tCurtain: () => makeTexPair(256, (c, b, n) => {
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const u = x / n, v = y / n;
        const band = ((u * 6 + fbm2(u * 6, v * 6, 101, 2) * 0.05) % 1 + 1) % 1;
        const weave = (sin(u * TAU * 56) + sin(v * TAU * 56)) * 0.25 + 0.5;
        const slub = (fbm2(u * 12, v * 12, 109, 2) - 0.5) * 20;
        let r, g, bl;
        if (band < 0.30) { r = 46; g = 96; bl = 172; } // techeiles (rich sky blue)
        else if (band < 0.58) { r = 122; g = 50; bl = 114; } // argaman (royal purple)
        else if (band < 0.84) { r = 176; g = 46; bl = 46; } // tola'as shani (crimson)
        else { r = 236; g = 224; bl = 198; } // twisted white linen
        const idx = (y * n + x) * 4;
        c[idx] = clamp(r + slub + (weave - 0.5) * 14, 24, 248);
        c[idx + 1] = clamp(g + slub + (weave - 0.5) * 14, 22, 240);
        c[idx + 2] = clamp(bl + slub + (weave - 0.5) * 14, 24, 222);
        c[idx + 3] = 255;
        const h = clamp(128 + (weave - 0.5) * 84 + slub * 1.3, 0, 255);
        b[idx] = b[idx + 1] = b[idx + 2] = h; b[idx + 3] = 255;
      }
    }
  }),
  tGoat: () => makeTexPair(256, (c, b, n) => {
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const u = x / n, v = y / n;
        const strand = fbm2(u * 28, v * 7, 149, 3);
        const mott = fbm2(u * 6, v * 6, 163, 3);
        const idx = (y * n + x) * 4;
        c[idx] = clamp(114 + (strand - 0.5) * 34 + (mott - 0.5) * 26, 60, 152);
        c[idx + 1] = clamp(88 + (strand - 0.5) * 28 + (mott - 0.5) * 22, 46, 122);
        c[idx + 2] = clamp(66 + (strand - 0.5) * 20 + (mott - 0.5) * 16, 32, 92);
        c[idx + 3] = 255;
        const h = clamp(128 + (strand - 0.5) * 114 + (mott - 0.5) * 42, 0, 255);
        b[idx] = b[idx + 1] = b[idx + 2] = h; b[idx + 3] = 255;
      }
    }
  }),
  tMetal: () => makeTexPair(256, (c, b, n) => {
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const u = x / n, v = y / n;
        const gx = u * 12, gy = v * 12;
        const cx = gx - floor(gx) - 0.5, cy = gy - floor(gy) - 0.5;
        const dimp = clamp(1 - sqrt(cx * cx + cy * cy) * 1.9, 0, 1);
        const fine = fbm2(u * 10, v * 10, 191, 3);
        const idx = (y * n + x) * 4;
        const vCol = clamp(244 + (fine - 0.5) * 20 - dimp * 10, 212, 255);
        c[idx] = c[idx + 1] = c[idx + 2] = vCol; c[idx + 3] = 255;
        const h = clamp(144 - dimp * 64 + (fine - 0.5) * 32, 0, 255);
        b[idx] = b[idx + 1] = b[idx + 2] = h; b[idx + 3] = 255;
      }
    }
  }),
}, tex = lazy(PAINT);
const mats = lazy({
  wood: () => std({ map: tex.tWood.map, bumpMap: tex.tWood.bump, bumpScale: 0.018, roughness: 0.78, metalness: 0.0, vertexColors: true }),
  linen: () => std({ map: tex.tLinen.map, bumpMap: tex.tLinen.bump, bumpScale: 0.012, roughness: 0.91, metalness: 0.0, side: T.DoubleSide, shadowSide: T.FrontSide, vertexColors: true }),
  curtain: () => std({ map: tex.tCurtain.map, bumpMap: tex.tCurtain.bump, bumpScale: 0.018, roughness: 0.87, metalness: 0.0, vertexColors: true }),
  goathair: () => std({ map: tex.tGoat.map, bumpMap: tex.tGoat.bump, bumpScale: 0.024, roughness: 0.96, metalness: 0.0, vertexColors: true }),
  metal: () => std({ color: '#ffffff', map: tex.tMetal.map, bumpMap: tex.tMetal.bump, bumpScale: 0.014, roughness: 0.27, metalness: 0.54, vertexColors: true }),
});

// Build squared-cross-section ring geometry for wooden felloe and forged bronze wheel tire.
function buildRingGeo(r0, r1, hw, segments, colHex) {
  const P = [], N = [], U = [], I = [];
  const addBand = (ra, za, rb, zb, nxr, nzr, uScale) => {
    const base = P.length / 3;
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * TAU;
      const ca = cos(a), sa = sin(a);
      const nx = ca * nxr, ny = sa * nxr, nz = nzr;
      P.push(ca * ra, sa * ra, za); N.push(nx, ny, nz); U.push((i / segments) * uScale, 0);
      P.push(ca * rb, sa * rb, zb); N.push(nx, ny, nz); U.push((i / segments) * uScale, 1);
    }
    for (let i = 0; i < segments; i++) {
      const k = base + i * 2;
      I.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
    }
  };
  addBand(r1, -hw, r1, hw, 1, 0, 6);
  addBand(r0, hw, r0, -hw, -1, 0, 6);
  addBand(r0, hw, r1, hw, 0, 1, 6);
  addBand(r1, -hw, r0, -hw, 0, -1, 6);
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  geo.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
  geo.setIndex(I);
  return paintGeo(geo, colHex);
}

// Build reusable wheel geometries (wood hub/spokes/felloe + hammered bronze tire/hub bands) for 4-wheel InstancedMesh.
// Keeps every covered wagon cleanly under 6,000 triangles AND saves 6 draw calls per wagon!
function buildWheelGeos(radius = WHEEL_RADIUS) {
  const woodGeos = [];
  const metalGeos = [];
  const seg = 22;
  const spokeCount = 8;
  const hubSeg = 12;

  // 1. Turned wooden hub (nave) with pronounced center swell
  const hubPts = [
    [0.085, -0.22], [0.13, -0.19], [0.175, 0], [0.13, 0.19], [0.085, 0.22],
  ].map(([r, y]) => new T.Vector2(r, y));
  const hub = new T.LatheGeometry(hubPts, hubSeg);
  hub.rotateX(PI / 2);
  paintGeo(hub, '#d4b48c');
  woodGeos.push(hub);

  // Hammered bronze hub collars on inner and outer shoulders
  for (const sz of [-0.165, 0.165]) {
    const band = new T.CylinderGeometry(0.138, 0.138, 0.048, hubSeg, 1, true);
    band.rotateX(PI / 2);
    band.translate(0, 0, sz);
    paintGeo(band, '#b8824c');
    metalGeos.push(band);
  }

  // 2. Tapered wooden spokes radiating from hub into felloe rim (squared/hexagonal hand-shaved profile)
  const spokeLen = radius - 0.135 - 0.11;
  for (let i = 0; i < spokeCount; i++) {
    const a = (i / spokeCount) * TAU;
    const sp = new T.CylinderGeometry(0.036, 0.050, spokeLen, 5);
    sp.translate(0, 0.135 + spokeLen / 2, 0);
    sp.rotateZ(a);
    paintGeo(sp, i % 2 ? '#e6cca4' : '#d8ba90');
    woodGeos.push(sp);
  }

  // 3. Bent-wood felloe rim
  const innerR = radius - 0.135;
  const outerR = radius - 0.024;
  const halfW = 0.072;
  woodGeos.push(buildRingGeo(innerR, outerR, halfW, seg, '#d6b68c'));

  // 4. Warm hammered bronze outer tire shrunk onto the felloe rim (reads as ancient smith-work, never modern black rubber)
  metalGeos.push(buildRingGeo(outerR, radius, halfW + 0.004, seg, '#a47244'));

  return {
    woodGeo: mergeGeos(woodGeos, true),
    metalGeo: mergeGeos(metalGeos, true),
  };
}

// Build smooth scalloped woven linen canopy stretched cleanly OUTSIDE 5 bent wooden bows (zero wood poke-through!).
function buildCanopy(cfg) {
  const { len, halfW, baseY, archH } = cfg;
  // Multiples of 4 (bowCount - 1) so every wooden bow sits on an exact vertex ring with smooth analytical normals!
  const segX = 24;
  const segA = 18;
  const bowCount = 5;

  // 1. Five bent-wood hoops inset cleanly inside the linen shell
  const bowR_Z = halfW - 0.035;
  const bowR_Y = archH - 0.055;
  const woodGeos = [];
  const bowPts = (xPos) => {
    const pts = [];
    for (let i = 0; i <= 10; i++) {
      const a = (i / 10) * PI;
      pts.push(new T.Vector3(xPos, baseY + sin(a) * bowR_Y, cos(a) * bowR_Z));
    }
    return new T.CatmullRomCurve3(pts);
  };
  for (let b = 0; b < bowCount; b++) {
    const xPos = -len / 2 + 0.16 + (b / (bowCount - 1)) * (len - 0.32);
    const tube = new T.TubeGeometry(bowPts(xPos), 10, 0.032, 5, false);
    paintGeo(tube, '#dfc29a');
    woodGeos.push(tube);
  }
  // Three longitudinal inner purlins tucked inside the bows so they support the canopy from beneath without clipping
  for (const a of [PI * 0.5, PI * 0.28, PI * 0.72]) {
    const slat = new T.BoxGeometry(len - 0.30, 0.032, 0.042);
    slat.rotateX(a - PI * 0.5);
    slat.translate(0, baseY + sin(a) * (bowR_Y - 0.036), cos(a) * (bowR_Z - 0.036));
    paintGeo(slat, '#cfb086');
    woodGeos.push(slat);
  }

  // 2. Woven linen cloth stretched smoothly over the bows with smooth analytical outward normals (zero diagonal ridges!)
  const P = [], N = [], U = [], C = [], I = [];
  const spanX = len - 0.10;
  const evalPt = (tx, ta) => {
    const x = -spanX / 2 + tx * spanX;
    const bowPhase = tx * (bowCount - 1);
    const frac = bowPhase - floor(bowPhase);
    const sSin = sin(frac * PI);
    const sag = sSin * sSin * 0.022;
    const a = -0.09 + ta * (PI + 0.18);
    const ac = clamp(a, 0, PI);
    const sinA = sin(ac);
    const rZ = halfW + 0.048 - sag * 0.22 * sinA;
    const rY = archH + 0.050 - sag * sinA;
    const z = cos(ac) * rZ;
    const y = a < 0 ? baseY + a * 0.85 : a > PI ? baseY - (a - PI) * 0.85 : baseY + sinA * rY;
    return [x, y, z, sag, a];
  };
  const epsX = 1 / (segX * 4);
  const epsA = 1 / (segA * 4);
  for (let ix = 0; ix <= segX; ix++) {
    const tx = ix / segX;
    for (let ia = 0; ia <= segA; ia++) {
      const ta = ia / segA;
      const [x, y, z, sag, a] = evalPt(tx, ta);
      const pX0 = evalPt(max(0, tx - epsX), ta);
      const pX1 = evalPt(min(1, tx + epsX), ta);
      const pA0 = evalPt(tx, max(0, ta - epsA));
      const pA1 = evalPt(tx, min(1, ta + epsA));
      // Tangent along +x (dX) and tangent along +a (dA); cross(dX, dA) points outward from the barrel arch!
      const dxX = pX1[0] - pX0[0], dxY = pX1[1] - pX0[1], dxZ = pX1[2] - pX0[2];
      const daX = pA1[0] - pA0[0], daY = pA1[1] - pA0[1], daZ = pA1[2] - pA0[2];
      let nx = dxY * daZ - dxZ * daY;
      let ny = dxZ * daX - dxX * daZ;
      let nz = dxX * daY - dxY * daX;
      // Ensure normal points outward away from arch center (0, baseY, 0)
      if (ny * (y - baseY) + nz * z < 0) { nx = -nx; ny = -ny; nz = -nz; }
      const nl = sqrt(nx * nx + ny * ny + nz * nz) || 1;
      P.push(x, y, z);
      N.push(nx / nl, ny / nl, nz / nl);
      U.push(tx * 2.4, ta * 1.8);
      const shade = 1.0 - sag * 1.15 - (a < 0.14 || a > PI - 0.14 ? 0.07 : 0);
      C.push(shade, shade * 0.985, shade * 0.955);
    }
  }
  const stride = segA + 1;
  for (let ix = 0; ix < segX; ix++) {
    for (let ia = 0; ia < segA; ia++) {
      const k = ix * stride + ia;
      // Outward-facing CCW winding (dA x dX points away from barrel center) so FrontSide faces the sun!
      I.push(k, k + stride, k + 1, k + 1, k + stride, k + stride + 1);
    }
  }
  const clothGeo = new T.BufferGeometry();
  clothGeo.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  clothGeo.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
  clothGeo.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
  clothGeo.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  clothGeo.setIndex(I);

  return { bowGeos: woodGeos, clothGeo };
}

let _rollMat = null, _rollPos, _rollQuat, _rollScl, _rollEuler;
function syncWheelInstances(wagonObj) {
  const ud = wagonObj.userData;
  if (!ud?.wheelInsts || !ud.wheels) return;
  if (!_rollMat) {
    _rollMat = new T.Matrix4();
    _rollPos = new T.Vector3();
    _rollQuat = new T.Quaternion();
    _rollScl = new T.Vector3(1, 1, 1);
    _rollEuler = new T.Euler(0, 0, 0);
  }
  const wheels = ud.wheels;
  const insts = ud.wheelInsts;
  for (let i = 0; i < wheels.length; i++) {
    const wh = wheels[i];
    _rollPos.copy(wh.position);
    _rollEuler.set(0, 0, wh.rotation.z);
    _rollQuat.setFromEuler(_rollEuler);
    _rollMat.compose(_rollPos, _rollQuat, _rollScl);
    for (let j = 0; j < insts.length; j++) {
      insts[j].setMatrixAt(i, _rollMat);
    }
  }
  for (let j = 0; j < insts.length; j++) {
    insts[j].instanceMatrix.needsUpdate = true;
  }
}

// Build one complete covered wooden wagon for two oxen (< 6,000 triangles, only 4 meshes!).
// Orientation: +x is forward (oxen & yoke), +y up, +z south/right. Ground contact at y=0.
function buildWagon(opts = {}) {
  const covered = opts.covered !== false;
  const g = new T.Group();
  const woodGeos = [];
  const linenGeos = [];

  const R = WHEEL_RADIUS; // 0.85 amos
  const axleX = 1.58;
  const wheelZ = 1.30;
  const bedLen = 5.10;
  const bedW = 2.34;
  const bedY = 1.12;
  const sideH = 0.86;

  const addBox = (arr, w, h, d, x, y, z, col, rx = 0, ry = 0, rz = 0) => {
    const b = new T.BoxGeometry(w, h, d);
    if (rx) b.rotateX(rx);
    if (ry) b.rotateY(ry);
    if (rz) b.rotateZ(rz);
    b.translate(x, y, z);
    paintGeo(b, col);
    arr.push(b);
  };

  // ---- 1. Heavy carpenter undercarriage: axles, spindles, oak linchpins, bolsters, reach beams ----
  for (const ax of [-axleX, axleX]) {
    addBox(woodGeos, 0.23, 0.23, wheelZ * 2 - 0.14, ax, R, 0, '#bc9a72');
    const spindle = new T.CylinderGeometry(0.068, 0.068, wheelZ * 2 + 0.56, 8);
    spindle.rotateX(PI / 2);
    spindle.translate(ax, R, 0);
    paintGeo(spindle, '#a2825e');
    woodGeos.push(spindle);
    // Hardwood linchpins locking each wheel onto its spindle
    for (const sz of [-1, 1]) {
      addBox(woodGeos, 0.036, 0.20, 0.036, ax, R + 0.015, sz * (wheelZ + 0.24), '#785a3a');
    }
    addBox(woodGeos, 0.25, bedY - R - 0.14, bedW - 0.06, ax, (R + bedY - 0.05) / 2, 0, '#c6a67e');
  }
  // Twin longitudinal bed sills + central reach beam + diagonal chassis cross-brace
  for (const sz of [-0.96, 0, 0.96]) {
    addBox(woodGeos, bedLen - 0.10, 0.14, 0.15, 0, bedY - 0.10, sz, '#be9e76');
  }

  // ---- 2. Planked wooden bed (6 individual planks with carpenter seams) ----
  const plankN = 6;
  const pGap = 0.018;
  const pW = (bedW - pGap * (plankN - 1)) / plankN;
  for (let i = 0; i < plankN; i++) {
    const pz = -bedW / 2 + pW / 2 + i * (pW + pGap);
    addBox(woodGeos, bedLen, 0.09, pW, 0, bedY, pz, ['#ead0aa', '#ddc098', '#e4c8a0'][i % 3]);
  }

  // ---- 3. Slatted wooden sides, tenoned stakes, corner knees, headboard, open rear bolster ----
  const sideTopY = bedY + 0.045 + sideH;
  const stakeXs = [-bedLen / 2 + 0.12, -1.22, 0, 1.22, bedLen / 2 - 0.12];
  for (const sz of [-1, 1]) {
    const zEdge = sz * (bedW / 2 - 0.06);
    for (const sx of stakeXs) {
      addBox(woodGeos, 0.11, sideH + 0.14, 0.11, sx, bedY + sideH / 2 - 0.02, zEdge, '#cca97e');
      // External wooden canopy-bow cleat block pinned to upper side rail
      addBox(woodGeos, 0.15, 0.12, 0.06, sx, sideTopY - 0.11, sz * (bedW / 2 + 0.055), '#b69268');
    }
    for (const [ry, rh, col] of [[0.20, 0.22, '#e2c49c'], [0.49, 0.20, '#d8b990'], [0.76, 0.18, '#e8cca6']]) {
      addBox(woodGeos, bedLen, rh, 0.075, 0, bedY + 0.045 + ry, sz * (bedW / 2 + 0.01), col);
    }
  }
  // Front headboard (3 horizontal boards + twin vertical battens)
  for (const ry of [0.20, 0.48, 0.75]) {
    addBox(woodGeos, 0.08, 0.22, bedW - 0.08, bedLen / 2 - 0.06, bedY + 0.045 + ry, 0, '#dcc098');
  }
  for (const bz of [-0.55, 0.55]) {
    addBox(woodGeos, 0.06, sideH - 0.06, 0.10, bedLen / 2 + 0.01, bedY + 0.045 + sideH * 0.48, bz, '#c4a27a');
  }
  // Low rear timber bolster (open rear so 10-amah Merari planks slide cleanly out the back)
  addBox(woodGeos, 0.13, 0.16, bedW - 0.06, -bedLen / 2 + 0.08, bedY + 0.12, 0, '#c8a67e');

  // ---- 4. Draft shaft (pole), diagonal hound braces, carved double ox yoke & twin bent-wood ox-bows ----
  const polePts = [
    new T.Vector3(axleX, R + 0.06, 0),
    new T.Vector3(2.85, 1.06, 0),
    new T.Vector3(4.15, 1.38, 0),
    new T.Vector3(5.28, 1.54, 0),
  ];
  const poleGeo = new T.TubeGeometry(new T.CatmullRomCurve3(polePts), 10, 0.078, 6, false);
  paintGeo(poleGeo, '#d2b28a');
  woodGeos.push(poleGeo);

  for (const sz of [-1, 1]) {
    const hPts = [new T.Vector3(axleX, R + 0.05, sz * 0.76), new T.Vector3(2.95, 1.08, sz * 0.05)];
    const hGeo = new T.TubeGeometry(new T.CatmullRomCurve3(hPts), 4, 0.048, 5, false);
    paintGeo(hGeo, '#c2a078');
    woodGeos.push(hGeo);
  }

  // Carved double ox yoke with twin ox-neck hollows
  const yokeX = 4.95;
  const yokePts = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const z = -1.30 + t * 2.60;
    const dip = (expBell(z, -0.74, 0.28) + expBell(z, 0.74, 0.28)) * 0.14;
    yokePts.push(new T.Vector3(yokeX, 1.58 + dip, z));
  }
  const yokeGeo = new T.TubeGeometry(new T.CatmullRomCurve3(yokePts), 14, 0.092, 6, false);
  paintGeo(yokeGeo, '#dec098');
  woodGeos.push(yokeGeo);

  // Twin U-shaped bent-wood ox-bows hanging beneath the yoke recesses
  for (const oz of [-0.74, 0.74]) {
    const bowCurve = new T.CatmullRomCurve3([
      new T.Vector3(yokeX, 1.72, oz - 0.24),
      new T.Vector3(yokeX + 0.03, 1.24, oz - 0.22),
      new T.Vector3(yokeX + 0.05, 1.04, oz),
      new T.Vector3(yokeX + 0.03, 1.24, oz + 0.22),
      new T.Vector3(yokeX, 1.72, oz + 0.24),
    ]);
    const oxBow = new T.TubeGeometry(bowCurve, 11, 0.028, 5, false);
    paintGeo(oxBow, '#caa880');
    woodGeos.push(oxBow);
  }
  // Oak draft pin + hemp rope lashing binding yoke to draft shaft
  addBox(woodGeos, 0.048, 0.34, 0.048, yokeX + 0.14, 1.56, 0, '#7a5c3c');
  const lash = new T.TorusGeometry(0.115, 0.028, 5, 10);
  lash.rotateY(PI / 4);
  lash.translate(yokeX + 0.02, 1.56, 0);
  paintGeo(lash, '#b89460');
  linenGeos.push(lash);

  // ---- 5. Optional covered cloth roof on 5 bent wooden bows + external hemp tie cords ----
  if (covered) {
    const { bowGeos, clothGeo } = buildCanopy({
      len: bedLen,
      halfW: bedW / 2,
      baseY: sideTopY - 0.02,
      archH: 1.48,
    });
    for (const bg of bowGeos) woodGeos.push(bg);
    linenGeos.push(clothGeo);

    for (const sz of [-1, 1]) {
      for (const sx of stakeXs) {
        const cord = new T.CylinderGeometry(0.015, 0.015, 0.26, 5);
        cord.translate(sx, sideTopY - 0.14, sz * (bedW / 2 + 0.068));
        paintGeo(cord, '#ae8a56');
        linenGeos.push(cord);
      }
    }
  }

  // Merge static wagon chassis/bows into 1 wood mesh and canopy/lashings into 1 linen mesh (2 meshes total!)
  const bodyWood = new T.Mesh(mergeGeos(woodGeos, true), mats.wood);
  bodyWood.castShadow = bodyWood.receiveShadow = true;
  g.add(bodyWood);

  if (linenGeos.length) {
    const bodyLinen = new T.Mesh(mergeGeos(linenGeos, true), mats.linen);
    bodyLinen.castShadow = bodyLinen.receiveShadow = true;
    g.add(bodyLinen);
  }

  // ---- 6. Four independent rotating wheels rendered via two 4-instance InstancedMeshes (2 draw calls total!) ----
  const { woodGeo: whWoodGeo, metalGeo: whMetalGeo } = buildWheelGeos(R);
  const wheelWoodInst = new T.InstancedMesh(whWoodGeo, mats.wood, 4);
  wheelWoodInst.castShadow = wheelWoodInst.receiveShadow = true;
  const wheelMetalInst = new T.InstancedMesh(whMetalGeo, mats.metal, 4);
  // Wooden wheel right inside casts the identical silhouette shadow, saving 1 shadow draw call per wagon.
  wheelMetalInst.castShadow = false;
  wheelMetalInst.receiveShadow = true;
  g.add(wheelWoodInst, wheelMetalInst);

  const wheels = [];
  const wheelCoords = [[-axleX, -wheelZ], [-axleX, wheelZ], [axleX, -wheelZ], [axleX, wheelZ]];
  for (let i = 0; i < 4; i++) {
    const wh = new T.Object3D();
    wh.position.set(wheelCoords[i][0], R, wheelCoords[i][1]);
    wh.userData.wheel = true;
    wheels.push(wh);
  }

  // Container for cargo loads resting cleanly on the bed floor (y = bedY + 0.045 = 1.165)
  const cargo = new T.Group();
  cargo.position.set(0, bedY + 0.045, 0);
  g.add(cargo);

  g.userData.wagon = true;
  g.userData.wheels = wheels;
  g.userData.wheelInsts = [wheelWoodInst, wheelMetalInst];
  g.userData.cargo = cargo;
  g.userData.bedY = bedY + 0.045;
  syncWheelInstances(g);
  return g;
}

// Helper: neatly folded stack of layered fabric sheets bound with twin hemp cords (base at y=0).
function buildFoldedCloth(cfg) {
  const { w, d, layers, layerH, mat, tint, seed } = cfg;
  const g = new T.Group();
  const clothGeos = [];
  const ropeGeos = [];
  const segW = 10;

  for (let l = 0; l < layers; l++) {
    const b = new T.BoxGeometry(w, layerH * 0.88, d, segW, 1, 4);
    const p = b.attributes.position;
    const yOff = (l + 0.5) * layerH;
    for (let i = 0; i < p.count; i++) {
      let vx = p.getX(i), vy = p.getY(i), vz = p.getZ(i);
      const ex = abs(vx) / (w * 0.5);
      const ez = abs(vz) / (d * 0.5);
      const pinch = (expBell(vx, -w * 0.28, 0.09) + expBell(vx, w * 0.28, 0.09)) * 0.032;
      const edgeSoft = (ex > 0.82 ? (ex - 0.82) * 0.28 : 0) + (ez > 0.82 ? (ez - 0.82) * 0.24 : 0);
      const ripple = (fbm2(vx * 3 + seed + l * 2, vz * 3 + seed, seed + l, 2) - 0.5) * 0.025;
      p.setXYZ(
        i,
        vx * (1 - edgeSoft * 0.05),
        vy * (1 - edgeSoft * 0.65 - pinch * 1.4) + ripple,
        vz * (1 - edgeSoft * 0.05)
      );
    }
    b.rotateY((hash2(l, seed, 7) - 0.5) * 0.045);
    b.translate((hash2(l, seed, 11) - 0.5) * 0.03, yOff, (hash2(l, seed, 13) - 0.5) * 0.03);
    b.computeVertexNormals();
    const shade = 1.0 - (layers - 1 - l) * 0.045;
    paintGeo(b, tint, () => [shade, shade * 0.99, shade * 0.98]);
    clothGeos.push(b);
  }

  const totalH = layers * layerH;
  for (const rx of [-w * 0.28, w * 0.28]) {
    const loopPts = [
      new T.Vector3(rx, 0.015, -d * 0.505),
      new T.Vector3(rx, totalH * 0.5, -d * 0.52),
      new T.Vector3(rx, totalH + 0.015, -d * 0.48),
      new T.Vector3(rx, totalH + 0.02, 0),
      new T.Vector3(rx, totalH + 0.015, d * 0.48),
      new T.Vector3(rx, totalH * 0.5, d * 0.52),
      new T.Vector3(rx, 0.015, d * 0.505),
      new T.Vector3(rx, 0.01, 0),
    ];
    const rope = new T.TubeGeometry(new T.CatmullRomCurve3(loopPts, true), 16, 0.022, 5, true);
    paintGeo(rope, '#b6925e');
    ropeGeos.push(rope);
  }

  if (mat === mats.linen) {
    const merged = new T.Mesh(mergeGeos([...clothGeos, ...ropeGeos], true), mats.linen);
    merged.castShadow = merged.receiveShadow = true;
    g.add(merged);
  } else {
    const cMesh = new T.Mesh(mergeGeos(clothGeos, true), mat);
    cMesh.castShadow = cMesh.receiveShadow = true;
    const rMesh = new T.Mesh(mergeGeos(ropeGeos, true), mats.linen);
    rMesh.castShadow = rMesh.receiveShadow = true;
    g.add(cMesh, rMesh);
  }
  return g;
}

// Build each of the 8 allowed Mishkan loads (Gershon & Merari ONLY; zero holy vessels!).
function buildLoad(kind) {
  const g = new T.Group();
  g.userData.loadKind = kind;

  if (kind === 'linen') {
    return buildFoldedCloth({
      w: 1.55, d: 1.05, layers: 5, layerH: 0.145, mat: mats.linen, tint: '#fcf8ef', seed: 11,
    });
  }

  if (kind === 'curtains') {
    return buildFoldedCloth({
      w: 1.65, d: 1.12, layers: 4, layerH: 0.16, mat: mats.curtain, tint: '#ffffff', seed: 29,
    });
  }

  if (kind === 'goathair') {
    return buildFoldedCloth({
      w: 1.72, d: 1.15, layers: 4, layerH: 0.175, mat: mats.goathair, tint: '#f2e6da', seed: 47,
    });
  }

  if (kind === 'cords-pegs') {
    const ropeGeos = [];
    const pegGeos = [];
    for (let c = 0; c < 2; c++) {
      const cx = -0.36 + c * 0.12;
      const cz = -0.14 + c * 0.24;
      for (let t = 0; t < 4; t++) {
        const ring = new T.TorusGeometry(0.28 - t * 0.014, 0.036, 5, 16);
        ring.rotateX(PI / 2);
        ring.translate(cx, 0.04 + t * 0.068, cz);
        paintGeo(ring, t % 2 ? '#c29e68' : '#b08c58');
        ropeGeos.push(ring);
      }
      const tie = new T.TorusGeometry(0.15, 0.022, 5, 10);
      tie.translate(cx + 0.25, 0.15, cz);
      paintGeo(tie, '#967444');
      ropeGeos.push(tie);
    }
    const pegOffsets = [
      [0, 0], [0.09, 0.02], [-0.09, 0.02], [0.05, 0.09], [-0.05, 0.09], [0.13, 0.09], [-0.13, 0.09],
    ];
    for (let i = 0; i < pegOffsets.length; i++) {
      const [dz, dy] = pegOffsets[i];
      const peg = new T.CylinderGeometry(0.018, 0.048, 0.92, 6);
      peg.rotateZ(-PI / 2);
      peg.translate(0.42, 0.06 + dy, dz);
      paintGeo(peg, i % 2 ? '#d68f4e' : '#c47c3e');
      pegGeos.push(peg);
      const eye = new T.TorusGeometry(0.032, 0.012, 5, 8);
      eye.translate(-0.06, 0.06 + dy, dz);
      paintGeo(eye, '#e09a58');
      pegGeos.push(eye);
    }
    for (const lx of [0.16, 0.62]) {
      const bind = new T.TorusGeometry(0.15, 0.022, 5, 12);
      bind.rotateY(PI / 2);
      bind.translate(lx, 0.12, 0.04);
      paintGeo(bind, '#b6925e');
      ropeGeos.push(bind);
    }
    const rMesh = new T.Mesh(mergeGeos(ropeGeos, true), mats.linen);
    const pMesh = new T.Mesh(mergeGeos(pegGeos, true), mats.metal);
    rMesh.castShadow = rMesh.receiveShadow = pMesh.castShadow = pMesh.receiveShadow = true;
    g.add(rMesh, pMesh);
    return g;
  }

  if (kind === 'planks') {
    // Gold-covered acacia planks (kerashim): EXACT 10.000 amos total length x 1.50 amos wide!
    // Main upper 9.0 amos body (-4.0..+5.0) + twin 1.0-amah notched tenons (yados, -5.0..-4.0) matching Shemos 26:17.
    const goldGeos = [];
    const ropeGeos = [];
    const bodyLen = 9.0;
    const tenonLen = 1.0; // 9.0 + 1.0 = exact 10.000 amos!
    const W = 1.50;
    const thick = 0.28;
    for (let k = 0; k < 2; k++) {
      const y0 = (k + 0.5) * (thick + 0.02);
      const plank = new T.BoxGeometry(bodyLen, thick, W);
      plank.translate(0.5, y0, 0); // spans x = -4.0 .. +5.0
      paintGeo(plank, k === 0 ? '#f8c038' : '#ffd24d');
      goldGeos.push(plank);
      // Twin 1-amah tenon legs (yados) at foot end (-5.0 .. -4.0) with notched central gap
      for (const tz of [-0.42, 0.42]) {
        const tenon = new T.BoxGeometry(tenonLen, thick * 0.88, 0.34);
        tenon.translate(-4.5, y0, tz); // spans x = -5.0 .. -4.0
        paintGeo(tenon, '#e8ae2c');
        goldGeos.push(tenon);
      }
      // Raised gold crossbar rings along the outer side
      for (const rx of [-2.2, 2.2]) {
        const ring = new T.TorusGeometry(0.115, 0.030, 5, 10);
        ring.rotateY(PI / 2);
        ring.translate(rx, y0 + thick * 0.46, W * 0.49);
        paintGeo(ring, '#ffe474');
        goldGeos.push(ring);
      }
    }
    // Three hemp lashings binding the stacked pair of 10-amah planks
    const stackH = 2 * (thick + 0.02);
    for (const lx of [-2.8, 0.5, 3.6]) {
      const pts = [
        new T.Vector3(lx, 0.01, -W * 0.51),
        new T.Vector3(lx, stackH + 0.015, -W * 0.51),
        new T.Vector3(lx, stackH + 0.015, W * 0.51),
        new T.Vector3(lx, 0.01, W * 0.51),
      ];
      const rope = new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), 12, 0.026, 5, true);
      paintGeo(rope, '#b08c58');
      ropeGeos.push(rope);
    }
    const gMesh = new T.Mesh(mergeGeos(goldGeos, true), mats.metal);
    const rMesh = new T.Mesh(mergeGeos(ropeGeos, true), mats.linen);
    gMesh.castShadow = gMesh.receiveShadow = rMesh.castShadow = true;
    g.add(gMesh, rMesh);
    return g;
  }

  if (kind === 'bars') {
    const goldGeos = [];
    const ropeGeos = [];
    const barOffsets = [
      [0, 0.09, 4.8], [-0.19, 0.09, 4.6], [0.19, 0.09, 4.6],
      [-0.10, 0.25, 4.4], [0.10, 0.25, 4.4],
    ];
    for (let i = 0; i < barOffsets.length; i++) {
      const [dz, dy, len] = barOffsets[i];
      const bar = new T.CylinderGeometry(0.088, 0.088, len, 10);
      bar.rotateZ(PI / 2);
      bar.translate(0, dy, dz);
      paintGeo(bar, i % 2 ? '#ffd652' : '#f4bc34');
      goldGeos.push(bar);
    }
    for (const lx of [-1.45, 0, 1.45]) {
      const bind = new T.TorusGeometry(0.24, 0.026, 5, 14);
      bind.rotateY(PI / 2);
      bind.translate(lx, 0.17, 0);
      paintGeo(bind, '#b08c58');
      ropeGeos.push(bind);
    }
    const gMesh = new T.Mesh(mergeGeos(goldGeos, true), mats.metal);
    const rMesh = new T.Mesh(mergeGeos(ropeGeos, true), mats.linen);
    gMesh.castShadow = gMesh.receiveShadow = rMesh.castShadow = true;
    g.add(gMesh, rMesh);
    return g;
  }

  if (kind === 'sockets') {
    // Heavy cast-silver foundation sockets (adanim) with bright polished silver faces & recessed dark mortise cavity
    const silverGeos = [];
    const addSocket = (cx, cz) => {
      const W = 0.72, D = 0.72, H = 0.56;
      const base = new T.BoxGeometry(W, H * 0.62, D);
      base.translate(cx, H * 0.31, cz);
      paintGeo(base, '#e4eaf2');
      silverGeos.push(base);
      // Darker shaded bottom inside the mortise pocket so the socket slot reads sharply from any distance
      const pocket = new T.BoxGeometry(W - 0.38, 0.04, D - 0.38);
      pocket.translate(cx, H * 0.63, cz);
      paintGeo(pocket, '#8a929e');
      silverGeos.push(pocket);
      const wallH = H * 0.38, wallY = H * 0.62 + wallH * 0.5;
      for (const sx of [-1, 1]) {
        const wX = new T.BoxGeometry(0.20, wallH, D);
        wX.translate(cx + sx * (W * 0.5 - 0.10), wallY, cz);
        paintGeo(wX, '#f6f8fc');
        silverGeos.push(wX);
      }
      for (const sz of [-1, 1]) {
        const wZ = new T.BoxGeometry(W - 0.40, wallH, 0.20);
        wZ.translate(cx, wallY, cz + sz * (D * 0.5 - 0.10));
        paintGeo(wZ, '#e8eef6');
        silverGeos.push(wZ);
      }
    };
    addSocket(-0.42, -0.40);
    addSocket(0.42, -0.40);
    addSocket(-0.42, 0.40);
    addSocket(0.42, 0.40);

    const sMesh = new T.Mesh(mergeGeos(silverGeos, true), mats.metal);
    sMesh.castShadow = sMesh.receiveShadow = true;
    g.add(sMesh);
    return g;
  }

  if (kind === 'pillars') {
    const woodGeos = [];
    const metalGeos = [];
    const ropeGeos = [];
    const pLen = 4.6;
    const offsets = [[-0.22, 0.16], [0.22, 0.16], [0, 0.44]];
    for (let i = 0; i < offsets.length; i++) {
      const [dz, dy] = offsets[i];
      const shaft = new T.CylinderGeometry(0.145, 0.165, pLen, 12);
      shaft.rotateZ(PI / 2);
      shaft.translate(0, dy, dz);
      paintGeo(shaft, i % 2 ? '#e2c49c' : '#d2b288');
      woodGeos.push(shaft);
      // Bright silver top capital cap & collar ring
      const cap = new T.CylinderGeometry(0.175, 0.175, 0.28, 12);
      cap.rotateZ(PI / 2);
      cap.translate(pLen / 2 - 0.14, dy, dz);
      paintGeo(cap, '#f4f7fc');
      metalGeos.push(cap);
      const collar = new T.CylinderGeometry(0.165, 0.165, 0.11, 12);
      collar.rotateZ(PI / 2);
      collar.translate(pLen / 2 - 0.72, dy, dz);
      paintGeo(collar, '#e6ecf4');
      metalGeos.push(collar);
      // Warm cast bronze base ferrule
      const foot = new T.CylinderGeometry(0.172, 0.178, 0.30, 12);
      foot.rotateZ(PI / 2);
      foot.translate(-pLen / 2 + 0.15, dy, dz);
      paintGeo(foot, '#d48a48');
      metalGeos.push(foot);
    }
    for (const lx of [-1.25, 1.25]) {
      const bind = new T.TorusGeometry(0.36, 0.028, 5, 14);
      bind.rotateY(PI / 2);
      bind.translate(lx, 0.28, 0);
      paintGeo(bind, '#b08c58');
      ropeGeos.push(bind);
    }
    const wM = new T.Mesh(mergeGeos(woodGeos, true), mats.wood);
    const mM = new T.Mesh(mergeGeos(metalGeos, true), mats.metal);
    const rM = new T.Mesh(mergeGeos(ropeGeos, true), mats.linen);
    wM.castShadow = wM.receiveShadow = mM.castShadow = mM.receiveShadow = rM.castShadow = true;
    g.add(wM, mM, rM);
    return g;
  }

  throw new Error(`Unknown Mishkan wagon load kind "${kind}". Valid kinds: ${LOAD_KINDS.join(', ')}`);
}


export const wagon = (covered = true) => buildWagon({ covered });
export const load = kind => once('load-' + kind, () => buildLoad(kind));
// The wheels turn as far as the wagon goes, in amos.
export const roll = (g, amos) => { for (const w of g.userData.wheels) w.rotation.z -= amos / WHEEL_RADIUS; syncWheelInstances(g); };
// The cloth laid over the planks: they lie across the wagon and stick out on both sides, so the roof with its hoops doesn't fit over them (Shabbos 99a).
export const sheet = () => once('sheet', () => { const g = new T.PlaneGeometry(5.3, 5.2, 16, 14).rotateX(-PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), over = max(0, abs(x) - 2.05); p.setXYZ(i, x - Math.sign(x) * over * .8, -over * 1.1 + (fbm2(x * 2, z * 2, 5, 2) - .5) * .07, z); } g.computeVertexNormals(); paintGeo(g, '#f4ecd8'); const m = new T.Mesh(g, mats.linen); m.castShadow = m.receiveShadow = true; return new T.Group().add(m); });
