// lib/sceneEngine.js
//
// The cinematic "atlas" — a single low-poly Three.js world the camera flies
// along as the user scrolls. By design there are NO custom GLSL shaders:
// everything below uses built-in Three.js materials (MeshLambertMaterial,
// PointsMaterial) so it behaves predictably across devices without us
// having to hand-write or debug shader code we can't visually test.
//
// The world is one continuous terrain BufferGeometry (a single draw call)
// stretching the full length of the journey. Each Kenyan zone gets its own
// height/colour "recipe" baked into that geometry at build time; a small
// subset of vertices flagged as water are nudged with a cheap CPU sine wave
// every frame instead of needing a water shader. The sky is a tiny 2D
// canvas gradient reused as scene.background and redrawn as the lighting
// preset shifts. Props (trees, critters, boats, skyline, stars) are built
// from primitive geometries and where they repeat, drawn with InstancedMesh
// to keep draw calls low.
//
// Public API: createSceneEngine(canvas, opts) -> { update, resize,
// setReducedMotion, dispose } | null (null if WebGL is unavailable).

import * as THREE from "three";
import { ZONES, PORTALS, ZONE_WIDTH, PORTAL_WIDTH, WORLD_DEPTH, worldLength, zoneRange, PORTAL_RANGE } from "@/lib/zones";

/* ----------------------------------------------------------------------
   Small math helpers
   ---------------------------------------------------------------------- */
const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smoothstep = (edge0, edge1, x) => {
  const t = clamp01((x - edge0) / Math.max(edge1 - edge0, 1e-6));
  return t * t * (3 - 2 * t);
};
const tmpColorA = new THREE.Color();
const tmpColorB = new THREE.Color();
function lerpHex(hexA, hexB, t) {
  tmpColorA.set(hexA);
  tmpColorB.set(hexB);
  return tmpColorA.lerp(tmpColorB, clamp01(t));
}
// cheap deterministic pseudo-random, so prop scatter is stable across rebuilds
function hash2(x, y) {
  const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return s - Math.floor(s);
}
// continuous multi-octave sine "noise" — not Perlin, but cheap and seamless
function ambientNoise(x, z) {
  return (
    Math.sin(x * 0.045 + z * 0.03) * 0.6 +
    Math.sin(x * 0.11 - z * 0.07 + 1.7) * 0.3 +
    Math.sin(x * 0.021 + z * 0.13 + 4.1) * 0.4
  );
}

const WORLD_LEN = worldLength();
const HALF_DEPTH = WORLD_DEPTH / 2;

/* ----------------------------------------------------------------------
   Biome recipes — height + colour behaviour per zone biome key
   ---------------------------------------------------------------------- */
const BIOME = {
  urban: { base: 0x3a4a3f, variation: 0x2e3b32, amp: 1.1 },
  savanna: { base: 0x9a8a4a, variation: 0x7c6f3a, amp: 2.6 },
  elephant: { base: 0xcfc3a0, variation: 0xb9ab86, amp: 1.0, feature: "kilimanjaro" },
  redearth: { base: 0xa8512f, variation: 0x8c3f22, amp: 1.9 },
  mountain: { base: 0x6b6a72, variation: 0x54525c, amp: 1.4, feature: "peak" },
  lake: { base: 0x5c7a3f, variation: 0x46602f, amp: 1.6, water: "band", waterColor: 0x3f7a86, foam: 0xe8e3c9 },
  gorge: { base: 0x7a4630, variation: 0x5e341f, amp: 0.9, feature: "valley" },
  reef: { base: 0xe9dcb5, variation: 0xd9c89a, amp: 0.7, water: "coast", waterColor: 0x1f7a78, foam: 0xfef9e7 },
  beach: { base: 0xf0e4c2, variation: 0xe3d2a0, amp: 0.6, water: "coast", waterColor: 0x13628f, foam: 0xfff4da },
  dhow: { base: 0xcfb98f, variation: 0xb9a274, amp: 0.6, water: "coast", waterColor: 0x16324a, foam: 0xd8d2c0 },
  portal: { base: 0x0a0f1c, variation: 0x0a0f1c, amp: 0.1, water: "void", waterColor: 0x0a0f1c, foam: 0x0a0f1c },
};

function zoneAt(worldX) {
  if (worldX >= PORTAL_RANGE.start) {
    return { biome: "portal", zoneMidX: (PORTAL_RANGE.start + PORTAL_RANGE.end) / 2, zoneStart: PORTAL_RANGE.start, width: PORTAL_WIDTH, id: "portal" };
  }
  const idx = Math.min(ZONES.length - 1, Math.max(0, Math.floor(worldX / ZONE_WIDTH)));
  const z = ZONES[idx];
  const range = zoneRange(idx);
  return { biome: z.biome, zoneMidX: range.mid, zoneStart: range.start, width: ZONE_WIDTH, id: z.id };
}

/* ----------------------------------------------------------------------
   Terrain build
   ---------------------------------------------------------------------- */
function buildTerrain(mobile) {
  const segW = mobile ? 170 : 360;
  const segD = mobile ? 20 : 44;
  const geo = new THREE.PlaneGeometry(WORLD_LEN, WORLD_DEPTH, segW, segD);
  geo.rotateX(-Math.PI / 2);
  geo.translate(WORLD_LEN / 2, 0, 0);

  const pos = geo.attributes.position;
  const count = pos.count;
  const colors = new Float32Array(count * 3);
  const baseHeights = new Float32Array(count);
  const waterWeights = new Float32Array(count);
  const waterIndices = [];
  const col = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const zone = zoneAt(x);
    const recipe = BIOME[zone.biome];
    const localT = (x - zone.zoneStart) / zone.width;

    const n = ambientNoise(x, z) * recipe.amp;
    let h = n;
    let ww = 0; // water weight 0..1

    // --- zone-specific features (smooth, naturally seamless) ---
    if (recipe.feature === "peak") {
      const dx = x - zone.zoneMidX;
      const d2 = dx * dx + z * z;
      h += 128 * Math.exp(-d2 / (2 * 50 * 50));
    } else if (recipe.feature === "kilimanjaro") {
      const dx = x - (zone.zoneMidX - 18);
      const dz = z - 190;
      const d2 = dx * dx + dz * dz;
      h += 95 * Math.exp(-d2 / (2 * 60 * 60));
    } else if (recipe.feature === "valley") {
      const dip = 46 * Math.exp(-(z * z) / (2 * 38 * 38));
      h -= dip;
      h += Math.abs(z) * 0.12; // cliff walls climb away from the canyon floor
    }

    // --- water leveling ---
    if (recipe.water === "band") {
      const w = smoothstep(0.16, 0.32, localT) * (1 - smoothstep(0.68, 0.84, localT));
      ww = w;
      h = lerp(h, -2.2, w);
    } else if (recipe.water === "coast") {
      const w = smoothstep(-10, 30, z);
      ww = w;
      h = lerp(h, -2.4, w);
    } else if (recipe.water === "void") {
      ww = 1;
      h = -3;
    }

    pos.setY(i, h);
    baseHeights[i] = h;
    waterWeights[i] = ww;
    if (ww > 0.05) waterIndices.push(i);

    // --- colour ---
    const grain = hash2(Math.floor(x * 0.6), Math.floor(z * 0.6));
    col.set(recipe.base).lerp(tmpColorB.set(recipe.variation), grain * 0.55);

    if (ww > 0.02) {
      col.lerp(tmpColorB.set(recipe.waterColor), smoothstep(0.05, 0.55, ww));
      // shoreline foam band
      const shore = 1 - Math.abs(ww - 0.5) * 2;
      if (shore > 0.55) col.lerp(tmpColorB.set(recipe.foam), (shore - 0.55) * 1.4);
    }
    if (recipe.feature === "peak" && h > 58) col.lerp(tmpColorB.set(0xfbfcff), clamp01((h - 58) / 60));
    if (recipe.feature === "kilimanjaro" && h > 62) col.lerp(tmpColorB.set(0xf4f6fb), clamp01((h - 62) / 30));

    colors[i * 3] = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;
  }

  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  const material = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const mesh = new THREE.Mesh(geo, material);
  mesh.receiveShadow = false;

  return { mesh, geo, pos, baseHeights, waterWeights, waterIndices };
}

/* ----------------------------------------------------------------------
   Sky — a tiny canvas gradient reused as scene.background
   ---------------------------------------------------------------------- */
function buildSky() {
  const canvas = document.createElement("canvas");
  canvas.width = 8;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return {
    texture,
    paint(topHex, bottomHex) {
      const top = `#${new THREE.Color(topHex).getHexString()}`;
      const bottom = `#${new THREE.Color(bottomHex).getHexString()}`;
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, top);
      g.addColorStop(1, bottom);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 8, 256);
      texture.needsUpdate = true;
    },
  };
}

/* ----------------------------------------------------------------------
   Lighting presets — one per zone (+ portal), interpolated across world X
   so the day-night arc is continuous rather than stepped.
   ---------------------------------------------------------------------- */
const LIGHT_PRESET = {
  nairobi: { sky: [0x2b3a52, 0xe8a86b], fog: 0xc98f5e, sun: 0xffd9a8, sunI: 1.5, ambI: 0.55, stars: 0.15 },
  mara: { sky: [0x6fa3d6, 0xf3e3b0], fog: 0xead9a0, sun: 0xfff3d6, sunI: 1.9, ambI: 0.7, stars: 0 },
  amboseli: { sky: [0x8fc1e8, 0xfdf2d8], fog: 0xf3e6c4, sun: 0xffffff, sunI: 2.1, ambI: 0.75, stars: 0 },
  tsavo: { sky: [0xaad4f0, 0xfff6df], fog: 0xf6e2c2, sun: 0xfff7e0, sunI: 2.2, ambI: 0.8, stars: 0 },
  mtkenya: { sky: [0x4f86c6, 0xd9e9f5], fog: 0xc9dbe8, sun: 0xffffff, sunI: 1.9, ambI: 0.7, stars: 0 },
  naivasha: { sky: [0x6fa6c4, 0xeadfb0], fog: 0xddd2a0, sun: 0xffe9b0, sunI: 1.6, ambI: 0.65, stars: 0 },
  hellsgate: { sky: [0x7a5a8c, 0xe8915a], fog: 0xd9764f, sun: 0xffae5e, sunI: 1.5, ambI: 0.55, stars: 0.08 },
  watamu: { sky: [0x355a8c, 0xc9714f], fog: 0xb05a44, sun: 0xff9d6b, sunI: 1.2, ambI: 0.5, stars: 0.25 },
  diani: { sky: [0x223a66, 0x9e4f4a], fog: 0x8c3f3f, sun: 0xff7a5e, sunI: 1.0, ambI: 0.45, stars: 0.4 },
  lamu: { sky: [0x0c1430, 0x2c2f55], fog: 0x14172c, sun: 0x8fa0e8, sunI: 0.5, ambI: 0.28, stars: 0.85 },
  portal: { sky: [0x05060f, 0x10122a], fog: 0x0a0c1c, sun: 0x9fb0ff, sunI: 0.35, ambI: 0.22, stars: 1 },
};

function lightingAt(worldX) {
  // Build ordered control points: each zone's midpoint, plus the portal's.
  if (!lightingAt._pts) {
    const pts = ZONES.map((z, i) => ({ x: zoneRange(i).mid, preset: LIGHT_PRESET[z.id] }));
    pts.push({ x: (PORTAL_RANGE.start + PORTAL_RANGE.end) / 2, preset: LIGHT_PRESET.portal });
    lightingAt._pts = pts;
  }
  const pts = lightingAt._pts;
  if (worldX <= pts[0].x) return pts[0].preset;
  if (worldX >= pts[pts.length - 1].x) return pts[pts.length - 1].preset;
  for (let i = 0; i < pts.length - 1; i++) {
    if (worldX >= pts[i].x && worldX <= pts[i + 1].x) {
      const t = (worldX - pts[i].x) / (pts[i + 1].x - pts[i].x);
      const a = pts[i].preset;
      const b = pts[i + 1].preset;
      return {
        sky: [lerpHex(a.sky[0], b.sky[0], t).getHex(), lerpHex(a.sky[1], b.sky[1], t).getHex()],
        fog: lerpHex(a.fog, b.fog, t).getHex(),
        sun: lerpHex(a.sun, b.sun, t).getHex(),
        sunI: lerp(a.sunI, b.sunI, t),
        ambI: lerp(a.ambI, b.ambI, t),
        stars: lerp(a.stars, b.stars, t),
      };
    }
  }
  return pts[pts.length - 1].preset;
}

/* ----------------------------------------------------------------------
   Stars
   ---------------------------------------------------------------------- */
function buildStars(mobile) {
  const n = mobile ? 500 : 1100;
  const positions = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const x = Math.random() * (WORLD_LEN + 600) - 100;
    const y = 60 + Math.random() * 220;
    const z = (Math.random() - 0.5) * (WORLD_DEPTH + 400);
    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: true, transparent: true, opacity: 0 });
  return new THREE.Points(geo, mat);
}

/* ----------------------------------------------------------------------
   Reusable prop builders (primitive geometry only)
   ---------------------------------------------------------------------- */
function acaciaTemplate() {
  const trunk = new THREE.CylinderGeometry(0.5, 0.8, 7, 5);
  trunk.translate(0, 3.5, 0);
  const canopy = new THREE.CylinderGeometry(7, 9, 2.2, 7);
  canopy.translate(0, 8, 0);
  return { trunk, canopy };
}
function baobabTemplate() {
  const trunk = new THREE.CylinderGeometry(2.6, 3.4, 9, 6);
  trunk.translate(0, 4.5, 0);
  const canopy = new THREE.SphereGeometry(4.4, 6, 4);
  canopy.scale(1, 0.6, 1);
  canopy.translate(0, 9.4, 0);
  return { trunk, canopy };
}
function palmTemplate() {
  const trunk = new THREE.CylinderGeometry(0.4, 0.7, 10, 5);
  trunk.translate(0, 5, 0);
  const frond = new THREE.ConeGeometry(0.9, 5.5, 4);
  frond.translate(0, 10.5, 0);
  return { trunk, frond };
}

function buildInstancedPair(templateA, templateB, colorA, colorB, transforms) {
  const matA = new THREE.MeshLambertMaterial({ color: colorA, flatShading: true });
  const matB = new THREE.MeshLambertMaterial({ color: colorB, flatShading: true });
  const meshA = new THREE.InstancedMesh(templateA, matA, transforms.length);
  const meshB = new THREE.InstancedMesh(templateB, matB, transforms.length);
  const m = new THREE.Matrix4();
  transforms.forEach((tr, i) => {
    m.compose(tr.pos, tr.quat, tr.scale);
    meshA.setMatrixAt(i, m);
    meshB.setMatrixAt(i, m);
  });
  meshA.instanceMatrix.needsUpdate = true;
  meshB.instanceMatrix.needsUpdate = true;
  return [meshA, meshB];
}

function scatterTransforms(count, zoneStart, zoneWidth, zMin, zMax, scaleRange, seedOffset) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const rx = hash2(i + seedOffset, 0.13);
    const rz = hash2(i + seedOffset, 0.71);
    const rs = hash2(i + seedOffset, 0.42);
    const ry = hash2(i + seedOffset, 0.95) * Math.PI * 2;
    const x = zoneStart + rx * zoneWidth;
    const z = zMin + rz * (zMax - zMin);
    const s = lerp(scaleRange[0], scaleRange[1], rs);
    out.push({
      pos: new THREE.Vector3(x, 0, z),
      quat: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)),
      scale: new THREE.Vector3(s, s, s),
    });
  }
  return out;
}

// A small hand-built quadruped used for elephant / wildebeest / hippo / giraffe.
function buildCritter(kind) {
  const group = new THREE.Group();
  const palette = {
    elephant: { body: 0x7a7d7a, accent: 0x65686a },
    wildebeest: { body: 0x4a4137, accent: 0x2e2924 },
    hippo: { body: 0x6b7268, accent: 0x545b51 },
    giraffe: { body: 0xc9a35f, accent: 0x8a6a36 },
  }[kind];
  const mat = new THREE.MeshLambertMaterial({ color: palette.body, flatShading: true });
  const matAccent = new THREE.MeshLambertMaterial({ color: palette.accent, flatShading: true });

  const dims = {
    elephant: { body: [3.2, 2.4, 5], legH: 2.6, neck: 0, head: 1.5 },
    wildebeest: { body: [1.4, 1.3, 2.6], legH: 1.5, neck: 0.8, head: 0.8 },
    hippo: { body: [2, 1.4, 3.4], legH: 0.9, neck: 0.2, head: 1.1 },
    giraffe: { body: [1.3, 1.6, 2.6], legH: 2.8, neck: 3.4, head: 0.8 },
  }[kind];

  const body = new THREE.Mesh(new THREE.BoxGeometry(...dims.body), mat);
  body.position.y = dims.legH + dims.body[1] / 2;
  group.add(body);

  const legGeo = new THREE.CylinderGeometry(dims.body[0] * 0.14, dims.body[0] * 0.16, dims.legH, 5);
  const legOffsets = [
    [dims.body[0] / 2 - 0.3, dims.body[2] / 2 - 0.4],
    [-(dims.body[0] / 2 - 0.3), dims.body[2] / 2 - 0.4],
    [dims.body[0] / 2 - 0.3, -(dims.body[2] / 2 - 0.4)],
    [-(dims.body[0] / 2 - 0.3), -(dims.body[2] / 2 - 0.4)],
  ];
  const legs = [];
  legOffsets.forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(legGeo, matAccent);
    leg.position.set(lx, dims.legH / 2, lz);
    group.add(leg);
    legs.push(leg);
  });

  const neckH = Math.max(dims.neck, 0.4);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(dims.head * 0.5, dims.head * 0.7, neckH, 5), mat);
  neck.position.set(0, dims.legH + dims.body[1] + neckH / 2, dims.body[2] / 2 - 0.3);
  neck.rotation.x = kind === "giraffe" ? -0.18 : -0.5;
  group.add(neck);

  const head = new THREE.Mesh(new THREE.BoxGeometry(dims.head, dims.head, dims.head * 1.3), matAccent);
  head.position.set(0, dims.legH + dims.body[1] + neckH + dims.head * 0.35, dims.body[2] / 2 - 0.1);
  group.add(head);

  if (kind === "elephant") {
    const earGeo = new THREE.BoxGeometry(0.2, dims.head * 1.4, dims.head * 1.1);
    [1, -1].forEach((side) => {
      const ear = new THREE.Mesh(earGeo, matAccent);
      ear.position.set(side * dims.head * 0.7, head.position.y + 0.2, head.position.z);
      group.add(ear);
    });
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.4, 2.4, 5), matAccent);
    trunk.position.set(0, head.position.y - 1.1, head.position.z + 1.1);
    trunk.rotation.x = Math.PI / 2.3;
    group.add(trunk);
  }
  if (kind === "wildebeest") {
    [1, -1].forEach((side) => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.7, 4), matAccent);
      horn.position.set(side * 0.3, head.position.y + 0.6, head.position.z);
      horn.rotation.z = side * 0.5;
      group.add(horn);
    });
  }

  group.userData.legs = legs;
  group.userData.bobSeed = Math.random() * 10;
  group.userData.kind = kind;
  return group;
}

function buildDhow() {
  const group = new THREE.Group();
  const hullMat = new THREE.MeshLambertMaterial({ color: 0x4a3422, flatShading: true });
  const sailMat = new THREE.MeshLambertMaterial({ color: 0xe8dfc4, flatShading: true, side: THREE.DoubleSide });

  const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 2.2, 9, 6), hullMat);
  hull.rotation.z = Math.PI / 2;
  hull.scale.set(1, 1, 0.55);
  hull.position.y = 0.6;
  group.add(hull);

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 7, 4), hullMat);
  mast.position.set(0, 4, 0);
  group.add(mast);

  const sailShape = new THREE.Shape();
  sailShape.moveTo(0, 0);
  sailShape.lineTo(0, 6.2);
  sailShape.lineTo(4.4, 1.2);
  sailShape.lineTo(0, 0);
  const sail = new THREE.Mesh(new THREE.ShapeGeometry(sailShape), sailMat);
  sail.position.set(0, 1.2, 0);
  sail.rotation.y = Math.PI / 2;
  group.add(sail);

  group.userData.bobSeed = Math.random() * 10;
  return group;
}

function buildSkyline(count, zoneStart, zoneWidth) {
  const group = new THREE.Group();
  const mat = new THREE.MeshLambertMaterial({ color: 0x33403a, flatShading: true });
  const matLit = new THREE.MeshLambertMaterial({ color: 0x5a6a55, flatShading: true, emissive: 0x3a2f18, emissiveIntensity: 0.4 });
  for (let i = 0; i < count; i++) {
    const h = 12 + hash2(i, 3.1) * 38;
    const w = 4 + hash2(i, 7.7) * 5;
    const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), i % 3 === 0 ? matLit : mat);
    box.position.set(zoneStart + hash2(i, 1.4) * zoneWidth, h / 2, 90 + hash2(i, 9.2) * 60);
    group.add(box);
  }
  return group;
}

function buildPortalBeacon(color) {
  const group = new THREE.Group();
  const ringMat = new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: 0.6, flatShading: true });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(9, 0.7, 6, 20), ringMat);
  group.add(ring);
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(3.2, 0), ringMat);
  group.add(core);
  group.userData.spinSeed = Math.random() * 10;
  return group;
}

/* ----------------------------------------------------------------------
   Scatter plan — which props live in which zone
   ---------------------------------------------------------------------- */
const PROP_PLAN = {
  nairobi: { skyline: 14 },
  mara: { acacia: 22, critters: [["wildebeest", 6]] },
  amboseli: { acacia: 8, critters: [["elephant", 5]] },
  tsavo: { acacia: 10, baobab: 6, critters: [["elephant", 3]] },
  mtkenya: {},
  naivasha: { acacia: 6, flamingoZone: true, critters: [["hippo", 3]] },
  hellsgate: {},
  watamu: { palm: 16 },
  diani: { palm: 18 },
  lamu: { palm: 8, dhow: 4 },
};

/* ----------------------------------------------------------------------
   Camera path
   ---------------------------------------------------------------------- */
function cameraPoseAt(worldX, elapsed, reducedMotion) {
  const zone = zoneAt(worldX);
  const t = clamp01((worldX - zone.zoneStart) / zone.width);

  let height = 26;
  let lateral = 0;
  let lookAhead = 46;

  switch (zone.biome) {
    case "urban":
      height = 24 + Math.sin(t * Math.PI) * 6;
      break;
    case "savanna":
      height = 20;
      lateral = Math.sin(t * Math.PI * 1.4) * 14;
      break;
    case "elephant":
      height = 17;
      break;
    case "redearth":
      height = 22 + t * 4;
      break;
    case "mountain":
      // the ascent: low on approach, high over the peak, low on the way out
      height = 18 + Math.sin(t * Math.PI) * 90;
      lookAhead = 30;
      break;
    case "lake":
      height = 16;
      break;
    case "gorge":
      height = 12 + Math.sin(t * Math.PI) * -4; // dips low through the canyon
      lateral = Math.sin(t * Math.PI * 2) * 8;
      break;
    case "reef":
    case "beach":
      height = 13;
      lateral = -22;
      break;
    case "dhow":
      height = 11;
      lateral = -16;
      break;
    case "portal":
      height = 30 + t * 40;
      lookAhead = 60;
      break;
    default:
      height = 20;
  }

  const bob = reducedMotion ? 0 : Math.sin(elapsed * 0.6) * 0.6;
  const roll = reducedMotion ? 0 : Math.sin(elapsed * 0.35) * 0.015;

  return {
    pos: new THREE.Vector3(worldX, height + bob, lateral),
    look: new THREE.Vector3(worldX + lookAhead, height * 0.55, lateral * 0.4),
    roll,
  };
}

/* ----------------------------------------------------------------------
   Engine factory
   ---------------------------------------------------------------------- */
export function createSceneEngine(canvas, opts = {}) {
  const mobile = !!opts.mobile;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !mobile,
      alpha: false,
      powerPreference: "high-performance",
    });
  } catch {
    return null;
  }
  if (!renderer) return null;

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(52, 1, 0.5, 1400);

  const sky = buildSky();
  scene.background = sky.texture;

  const fog = new THREE.FogExp2(0x101010, 0.0018);
  scene.fog = fog;

  const hemi = new THREE.HemisphereLight(0xbfd8ff, 0x3a2f1f, 0.6);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(0, 80, 40);
  scene.add(sun);

  const terrain = buildTerrain(mobile);
  scene.add(terrain.mesh);

  const stars = buildStars(mobile);
  scene.add(stars);

  // --- props ---
  const propGroup = new THREE.Group();
  scene.add(propGroup);
  const critterGroups = [];
  const dhowGroups = [];
  const beaconGroups = [];

  ZONES.forEach((z, i) => {
    const plan = PROP_PLAN[z.id];
    if (!plan) return;
    const range = zoneRange(i);

    if (plan.skyline) {
      propGroup.add(buildSkyline(plan.skyline, range.start, ZONE_WIDTH));
    }
    if (plan.acacia) {
      const tpl = acaciaTemplate();
      const transforms = scatterTransforms(plan.acacia, range.start, ZONE_WIDTH, -HALF_DEPTH + 30, HALF_DEPTH - 30, [0.7, 1.4], i * 97);
      const [trunkMesh, canopyMesh] = buildInstancedPair(tpl.trunk, tpl.canopy, 0x5a4327, 0x4f6a2e, transforms);
      propGroup.add(trunkMesh, canopyMesh);
    }
    if (plan.baobab) {
      const tpl = baobabTemplate();
      const transforms = scatterTransforms(plan.baobab, range.start, ZONE_WIDTH, -HALF_DEPTH + 40, HALF_DEPTH - 40, [0.8, 1.3], i * 53);
      const [trunkMesh, canopyMesh] = buildInstancedPair(tpl.trunk, tpl.canopy, 0x6e4f30, 0x5c6a3a, transforms);
      propGroup.add(trunkMesh, canopyMesh);
    }
    if (plan.palm) {
      const tpl = palmTemplate();
      const transforms = scatterTransforms(plan.palm, range.start, ZONE_WIDTH, -10, HALF_DEPTH - 30, [0.8, 1.2], i * 71);
      const [trunkMesh, frondMesh] = buildInstancedPair(tpl.trunk, tpl.frond, 0x6e5a3a, 0x3a6b3f, transforms);
      propGroup.add(trunkMesh, frondMesh);
    }
    if (plan.critters) {
      plan.critters.forEach(([kind, count]) => {
        for (let c = 0; c < count; c++) {
          const critter = buildCritter(kind);
          const lx = range.start + hash2(c, i + 5) * ZONE_WIDTH;
          const lz = -HALF_DEPTH * 0.4 + hash2(c, i + 11) * HALF_DEPTH * 0.8;
          critter.position.set(lx, 0, lz);
          critter.userData.homeX = lx;
          critter.userData.range = ZONE_WIDTH * 0.4;
          propGroup.add(critter);
          critterGroups.push(critter);
        }
      });
    }
    if (plan.dhow) {
      for (let d = 0; d < plan.dhow; d++) {
        const dhow = buildDhow();
        const lx = range.start + hash2(d, i + 21) * ZONE_WIDTH;
        const lz = 20 + hash2(d, i + 31) * (HALF_DEPTH - 40);
        dhow.position.set(lx, 0, lz);
        propGroup.add(dhow);
        dhowGroups.push(dhow);
      }
    }
  });

  // Portal beacons, one per international destination, spaced along the tunnel.
  const beaconColors = [0x2fb59f, 0xe8b649, 0x4f8ab8];
  PORTALS.forEach((p, i) => {
    const beacon = buildPortalBeacon(beaconColors[i % beaconColors.length]);
    const x = PORTAL_RANGE.start + ((i + 0.5) / PORTALS.length) * PORTAL_WIDTH;
    beacon.position.set(x, 30, (i % 2 === 0 ? 1 : -1) * 26);
    scene.add(beacon);
    beaconGroups.push(beacon);
  });

  /* ---------------- runtime state ---------------- */
  let elapsed = 0;
  let reducedMotion = false;
  let lastWorldX = 0;

  function applyWaterRipple() {
    const { pos, baseHeights, waterWeights, waterIndices } = terrain;
    const amp = reducedMotion ? 0.15 : 0.55;
    for (let k = 0; k < waterIndices.length; k++) {
      const i = waterIndices[k];
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const ripple = (Math.sin(x * 0.18 + elapsed * 1.4) + Math.cos(z * 0.22 + elapsed * 1.1)) * 0.5;
      pos.setY(i, baseHeights[i] + ripple * amp * waterWeights[i]);
    }
    pos.needsUpdate = true;
  }

  function animateProps(dt) {
    critterGroups.forEach((c) => {
      const seed = c.userData.bobSeed;
      c.position.y = Math.max(0, Math.sin(elapsed * 2 + seed) * 0.12);
      const drift = Math.sin(elapsed * 0.12 + seed) * c.userData.range;
      c.position.x = c.userData.homeX + drift;
      c.rotation.y = Math.cos(elapsed * 0.12 + seed) >= 0 ? 0 : Math.PI;
      c.userData.legs?.forEach((leg, li) => {
        leg.rotation.x = Math.sin(elapsed * 3 + seed + li) * 0.18;
      });
    });
    dhowGroups.forEach((d) => {
      const seed = d.userData.bobSeed;
      d.position.y = 0.4 + Math.sin(elapsed * 0.9 + seed) * 0.3;
      d.rotation.z = Math.sin(elapsed * 0.7 + seed) * 0.04;
    });
    beaconGroups.forEach((b) => {
      b.rotation.y += dt * 0.4;
      b.rotation.x = Math.sin(elapsed * 0.5 + b.userData.spinSeed) * 0.15;
      b.position.y = 30 + Math.sin(elapsed * 0.6 + b.userData.spinSeed) * 2;
    });
  }

  /* ---------------- public update ---------------- */
  function update(progress, dt) {
    const safeDt = Math.min(dt || 0.016, 0.05);
    elapsed += safeDt;

    const worldX = clamp01(progress) * WORLD_LEN;
    lastWorldX = worldX;

    const pose = cameraPoseAt(worldX, elapsed, reducedMotion);
    camera.position.copy(pose.pos);
    camera.up.set(0, 1, 0);
    camera.lookAt(pose.look);
    camera.rotation.z += pose.roll;

    const light = lightingAt(worldX);
    sky.paint(light.sky[0], light.sky[1]);
    fog.color.setHex(light.fog);
    sun.color.setHex(light.sun);
    sun.intensity = light.sunI;
    sun.position.set(worldX - 60, 70, 60);
    hemi.intensity = light.ambI;
    stars.material.opacity = light.stars * 0.85;

    applyWaterRipple();
    animateProps(safeDt);

    renderer.render(scene, camera);
  }

  function resize(w, h) {
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(h, 1);
    camera.updateProjectionMatrix();
  }

  function setReducedMotion(v) {
    reducedMotion = !!v;
  }

  function dispose() {
    scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
    sky.texture.dispose();
    renderer.dispose();
  }

  return { update, resize, setReducedMotion, dispose, get worldX() { return lastWorldX; } };
}
