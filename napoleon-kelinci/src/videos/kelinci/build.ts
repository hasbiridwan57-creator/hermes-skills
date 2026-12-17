// Static scenery for the Napoleonic estate near Paris: merged batches (one mesh per material), box-section
// strands, painted HD textures, the chateau, the party tent, the rabbit pen (wicker hurdles), the imperial coach
// house, the neighbour house of the analogy, poplars and plane trees as cartoon vegetation, and the hunting field.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { D0, PALACE, LAWN, FIELD, RUS_TENT, BERTHIER, CART, PEN, HUNT, COACH, TENT, CAT_HOUSE, CATSPOT, CHANDLER, V3, SHOTS, camAt } from "./story";
import { rng, ctex, rep, grassHD, dirtHD, barkHD, stoneHD, brickHD, plasterHD, roofTileHD, woodHD } from "./paint";
import { twoTone } from "./shade";

export type Kit = Record<string, THREE.Object3D>;
export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ---------------- materials (shared, cached) ----------------
const mats = new Map<string, THREE.Material>();
export const lam = (key: string, make: () => THREE.MeshLambertMaterialParameters) => {
  let m = mats.get(key) as THREE.MeshLambertMaterial | undefined;
  if (!m) { m = twoTone(new THREE.MeshLambertMaterial(make())); mats.set(key, m); }
  return m;
};

// ---------------- geometry pieces ----------------
const f32 = (a: THREE.BufferAttribute | THREE.InterleavedBufferAttribute) => {
  const out = new Float32Array(a.count * a.itemSize);
  for (let i = 0; i < a.count; i++) for (let k = 0; k < a.itemSize; k++) out[i * a.itemSize + k] = a.getComponent(i, k);
  return new THREE.Float32BufferAttribute(out, a.itemSize);
};
export const quad = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, u1 = 1, v1 = 1, u0 = 0, v0 = 0) => {
  const g = new THREE.BufferGeometry();
  const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(d, a)).normalize();
  g.setAttribute("position", new THREE.Float32BufferAttribute([a, b, c, a, c, d].flatMap((v) => [v.x, v.y, v.z]), 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 2, 3, 4, 5].flatMap(() => [n.x, n.y, n.z]), 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1], 2));
  return g;
};
export const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => {
  const g = new THREE.BufferGeometry();
  const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).normalize();
  g.setAttribute("position", new THREE.Float32BufferAttribute([a, b, c].flatMap((v) => [v.x, v.y, v.z]), 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 2].flatMap(() => [n.x, n.y, n.z]), 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2));
  return g;
};
export const boxGeo = (min: THREE.Vector3, max: THREE.Vector3, tile = 0, bottom = false) => {
  const [x0, y0, z0] = [min.x, min.y, min.z], [x1, y1, z1] = [max.x, max.y, max.z];
  const t = (a: number) => (tile ? a / tile : 1);
  const w = x1 - x0, h = y1 - y0, d = z1 - z0;
  const faces = [
    quad(V(x0, y0, z1), V(x1, y0, z1), V(x1, y1, z1), V(x0, y1, z1), t(w), t(h)),
    quad(V(x1, y0, z0), V(x0, y0, z0), V(x0, y1, z0), V(x1, y1, z0), t(w), t(h)),
    quad(V(x0, y0, z0), V(x0, y0, z1), V(x0, y1, z1), V(x0, y1, z0), t(d), t(h)),
    quad(V(x1, y0, z1), V(x1, y0, z0), V(x1, y1, z0), V(x1, y1, z1), t(d), t(h)),
    quad(V(x0, y1, z1), V(x1, y1, z1), V(x1, y1, z0), V(x0, y1, z0), t(w), t(d)),
  ];
  if (bottom) faces.push(quad(V(x0, y0, z0), V(x1, y0, z0), V(x1, y0, z1), V(x0, y0, z1), t(w), t(d)));
  return mergeGeometries(faces, false);
};

export class Batch {
  private g = new Map<THREE.Material, THREE.BufferGeometry[]>();
  add(geo: THREE.BufferGeometry, mat: THREE.Material, m?: THREE.Matrix4) {
    const src = geo.index ? geo.toNonIndexed() : geo;
    const x = new THREE.BufferGeometry();
    x.setAttribute("position", f32(src.attributes.position));
    if (src.attributes.normal) x.setAttribute("normal", f32(src.attributes.normal)); else x.computeVertexNormals();
    x.setAttribute("uv", src.attributes.uv ? f32(src.attributes.uv) : new THREE.Float32BufferAttribute(new Float32Array(src.attributes.position.count * 2), 2));
    if (m) x.applyMatrix4(m);
    const l = this.g.get(mat);
    if (l) l.push(x); else this.g.set(mat, [x]);
  }
  addObject(o: THREE.Object3D, m: THREE.Matrix4) {
    o.updateMatrixWorld(true);
    o.traverse((c) => {
      const mesh = c as THREE.Mesh;
      if (!mesh.isMesh) return;
      this.add(mesh.geometry, Array.isArray(mesh.material) ? mesh.material[0] : mesh.material, new THREE.Matrix4().multiplyMatrices(m, mesh.matrixWorld));
    });
  }
  build(parent: THREE.Object3D, cast = true) {
    for (const [mat, list] of this.g) {
      const mesh = new THREE.Mesh(mergeGeometries(list, false), mat);
      mesh.castShadow = cast; mesh.receiveShadow = true; mesh.matrixAutoUpdate = false;
      parent.add(mesh);
    }
    this.g.clear();
  }
}

// ---------------- strands: box-section tube along a path, rebuilt in place ----------------
export class Strand {
  mesh: THREE.Mesh;
  private pos: Float32Array; private nor: Float32Array; private uv: Float32Array;
  constructor(public n: number, public w: number, public h: number, mat: THREE.Material, public tile = 1, cast = true) {
    const g = new THREE.BufferGeometry();
    this.pos = new Float32Array(n * 12); this.nor = new Float32Array(n * 12); this.uv = new Float32Array(n * 8);
    g.setAttribute("position", new THREE.BufferAttribute(this.pos, 3));
    g.setAttribute("normal", new THREE.BufferAttribute(this.nor, 3));
    g.setAttribute("uv", new THREE.BufferAttribute(this.uv, 2));
    const idx: number[] = [];
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < 4; k++) {
      const a = i * 4 + k, b = i * 4 + ((k + 1) % 4), c = (i + 1) * 4 + ((k + 1) % 4), d = (i + 1) * 4 + k;
      idx.push(a, b, c, a, c, d);
    }
    g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, mat);
    this.mesh.frustumCulled = false; this.mesh.castShadow = cast; this.mesh.receiveShadow = true;
  }
  private T = new THREE.Vector3(); private S = new THREE.Vector3(); private N = new THREE.Vector3();
  set(pts: THREE.Vector3[]) {
    const { T, S, N } = this;
    let len = 0;
    for (let i = 0; i < this.n; i++) {
      const p = pts[Math.min(i, pts.length - 1)];
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      T.subVectors(b, a).normalize();
      S.crossVectors(T, V(0, 1, 0));
      if (S.lengthSq() < 1e-6) S.set(1, 0, 0);
      S.normalize(); N.crossVectors(S, T).normalize();
      if (i) len += p.distanceTo(pts[Math.min(i - 1, pts.length - 1)]);
      for (let k = 0; k < 4; k++) {
        const sx = k === 0 || k === 3 ? -1 : 1, sy = k < 2 ? -1 : 1, j = (i * 4 + k) * 3;
        this.pos[j] = p.x + S.x * sx * this.w / 2 + N.x * sy * this.h / 2;
        this.pos[j + 1] = p.y + S.y * sx * this.w / 2 + N.y * sy * this.h / 2;
        this.pos[j + 2] = p.z + S.z * sx * this.w / 2 + N.z * sy * this.h / 2;
        const nx = S.x * sx + N.x * sy, ny = S.y * sx + N.y * sy, nz = S.z * sx + N.z * sy, nl = Math.hypot(nx, ny, nz);
        this.nor[j] = nx / nl; this.nor[j + 1] = ny / nl; this.nor[j + 2] = nz / nl;
        this.uv[(i * 4 + k) * 2] = k / 4; this.uv[(i * 4 + k) * 2 + 1] = len / this.tile;
      }
    }
    const g = this.mesh.geometry;
    g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true; g.attributes.uv.needsUpdate = true;
  }
}

// ---------------- sight-line culling ----------------
export type Ray = { o: THREE.Vector3; d: THREE.Vector3; len: number; core: boolean };
let sight: Ray[] = [];
/** every camera position of the film (sampled): no vegetation may stand inside these discs, or a tree fills the lens */
let camSpots: [number, number][] = [];
export const cameraSpots = () => {
  if (camSpots.length) return camSpots;
  for (const s of SHOTS) for (let f = s.a - 4; f < s.b + 4; f += 3) {
    const c = camAt(s.id, Math.max(0, f));
    camSpots.push([c.pos[0], c.pos[2]]);
  }
  return camSpots;
};
const nearCam = (x: number, z: number, rad: number) => {
  for (const [cx, cz] of cameraSpots()) if (Math.hypot(x - cx, z - cz) < rad) return true;
  return false;
};
const inTheWay = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, coreOnly = false) => {
  for (const { o, d, len, core } of sight) {
    if (coreOnly && !core) continue;
    let t0 = 0, t1 = len;
    for (const [oo, dd, a, b] of [[o.x, d.x, x0, x1], [o.y, d.y, y0, y1], [o.z, d.z, z0, z1]]) {
      if (Math.abs(dd) < 1e-9) { if (oo < a || oo > b) t0 = Infinity; continue; }
      const ta = (a - oo) / dd, tb = (b - oo) / dd;
      t0 = Math.max(t0, Math.min(ta, tb)); t1 = Math.min(t1, Math.max(ta, tb));
    }
    if (t0 <= t1) return true;
  }
  return false;
};


// ---------------- cartoon vegetation (French park + hedgerows) ----------------
// Poplar: tall narrow column. Plane tree: broad crown on a mottled trunk. Shrub / tuft for hedges and grass.
type VegKind = "poplar" | "poplarBig" | "plane" | "shrub" | "tuft";
const LEAF = ["#4e6b3f", "#5d7a49", "#3f5c38", "#6b8452"];
const leafTex = (i: number) => ctex("leafHD" + i, 256, 128, (g, r) => {
  const base = new THREE.Color(LEAF[i]), top = base.clone().offsetHSL(0.01, 0.02, 0.08), bot = base.clone().offsetHSL(-0.01, 0.0, -0.09);
  const gr = g.createLinearGradient(0, 0, 0, 128);
  gr.addColorStop(0, "#" + top.getHexString()); gr.addColorStop(0.42, "#" + base.getHexString()); gr.addColorStop(1, "#" + bot.getHexString());
  g.fillStyle = gr; g.fillRect(0, 0, 256, 128);
  for (let k = 0; k < 40; k++) {
    const x = r() * 256, y = 10 + r() * 108, rad = 5 + r() * 8, light = y < 64 ? r() < 0.7 : r() < 0.25;
    for (const ox of [-256, 0, 256]) {
      g.strokeStyle = light ? "rgba(220,240,180,0.2)" : "rgba(30,50,25,0.22)"; g.lineWidth = 2.5; g.lineCap = "round";
      g.beginPath(); g.arc(x + ox, y + rad * 0.6, rad, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
    }
  }
});
const leafMat = (i: number) => lam("leafHD" + i, () => ({ map: leafTex(i) }));
const barkMat = () => lam("barkHD", () => ({ map: barkHD(), color: "#d8cbb8" }));
const vegGeo = new Map<string, THREE.BufferGeometry>();
const lobeGeo = (q: number) => {
  const k = "lobe" + q;
  let g = vegGeo.get(k);
  if (!g) { g = new THREE.SphereGeometry(1, [18, 12, 8][q], [12, 9, 6][q]); vegGeo.set(k, g); }
  return g;
};
const trunkGeo = () => {
  let g = vegGeo.get("trunk");
  if (!g) { g = new THREE.CylinderGeometry(0.55, 1, 1, 9, 1, true).translate(0, 0.5, 0); vegGeo.set("trunk", g); }
  return g;
};
const yawQ = (a: number) => new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), a);
const vegRad = (k: VegKind, h: number) => (k === "poplarBig" ? 0.18 * h : k === "poplar" ? 0.17 * h : k === "plane" ? 0.55 * h : k === "shrub" ? 0.6 * h : 0.3 * h);
const addVeg = (b: Batch, k: VegKind, x: number, y: number, z: number, h: number, seed: number, q2 = 0) => {
  const r = rng(Math.abs(Math.floor(seed)) % 200000 + 7), U = (a: number, c: number) => a + (c - a) * r();
  const leaf = leafMat(Math.floor(r() * 4)), lobe = lobeGeo(q2), yaw = r() * 6.28;
  const put = (px: number, py: number, pz: number, rad: number, sy = 0.85) =>
    b.add(lobe, leaf, new THREE.Matrix4().compose(V(x + px, y + py, z + pz), yawQ(r() * 6.28), V(rad, rad * sy, rad)));
  if (k === "poplar" || k === "poplarBig") {
    // a tall narrow column of stacked ellipsoids on a short trunk
    const th = 0.14 * h;
    b.add(trunkGeo(), barkMat(), new THREE.Matrix4().compose(V(x, y - 0.05, z), yawQ(yaw), V(0.022 * h, th + 0.1, 0.022 * h)));
    const n = 8;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const rad = (0.14 - 0.1 * t) * h * (1 + 0.1 * Math.sin(t * 9 + seed));
      put(U(-0.01, 0.01) * h, th + t * (h - th) * 0.94, U(-0.01, 0.01) * h, rad, 1.25);
    }
    put(0, h * 0.99, 0, 0.025 * h, 2.2);
  } else if (k === "plane") {
    // a broad crown on a pale mottled trunk (plane trees line every French avenue)
    const th = 0.4 * h;
    b.add(trunkGeo(), lam("planeBark", () => ({ map: barkHD(), color: "#cfc4ac" })), new THREE.Matrix4().compose(V(x, y - 0.05, z), yawQ(yaw), V(0.05 * h, th + 0.1, 0.05 * h)));
    for (let i = 0; i < 6; i++) {
      const a = yaw + i * 1.1;
      put(Math.cos(a) * 0.15 * h, th + U(-0.02, 0.1) * h, Math.sin(a) * 0.14 * h, U(0.16, 0.24) * h, 0.8);
    }
    put(0, th + 0.14 * h, 0, 0.2 * h, 0.8);
  } else if (k === "shrub") {
    put(0, 0.45 * h, 0, 0.5 * h);
    for (let i = 0; i < 3; i++) { const a = yaw + i * 2.1; put(Math.cos(a) * 0.4 * h, 0.3 * h, Math.sin(a) * 0.4 * h, U(0.28, 0.36) * h); }
  } else {
    const gm = lam("dryGrass", () => ({ color: "#a9a05a" }));
    for (let i = 0; i < 7; i++) {
      const a = yaw + i * 0.9, cone = new THREE.ConeGeometry(0.03 * h, h * U(0.5, 1.0), 5);
      b.add(cone, gm, new THREE.Matrix4().compose(V(x + Math.cos(a) * 0.12 * h, y + 0.3 * h, z + Math.sin(a) * 0.12 * h), yawQ(a), V(1, 1, 1)));
    }
  }
};

// ---------------- props ----------------
const boxes = new Map<THREE.Object3D, THREE.Box3>();
export const prop = (b: Batch, kit: Kit, name: string, x: number, y: number, z: number, h: number, yaw = 0) => {
  const vk = (name === "poplar" ? "poplar" : name === "poplarBig" ? "poplarBig" : name === "plane" ? "plane" : name === "shrub" ? "shrub" : name === "grass" ? "tuft" : null) as VegKind | null;
  if (vk) {
    const rad = vegRad(vk, h);
    if (nearCam(x, z, 4.5 + 0.9 * h)) return;
    if (inTheWay(x - rad, x + rad, y, y + h, z - rad, z + rad, true)) return;
    const d = Math.hypot(x, z);
    addVeg(b, vk, x, y, z, h, x * 92.7 + z * 31.3 + yaw * 1000, d > 200 ? 2 : Math.abs(z) > 45 && d > 60 ? 1 : 0);
    return;
  }
  const o = kit[name];
  if (!o) return;
  let box = boxes.get(o);
  if (!box) { box = new THREE.Box3().setFromObject(o); boxes.set(o, box); }
  const s = h / Math.max(0.01, box.max.y - box.min.y), r = Math.max(box.max.x - box.min.x, box.max.z - box.min.z) * s * 0.5;
  if (inTheWay(x - r, x + r, y, y + h, z - r, z + r, true)) return;
  b.addObject(o, new THREE.Matrix4().compose(V(x, y - box.min.y * s, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw), V(s, s, s)));
};

/** near framing object for FOREGROUND entries: its own object, base at y = 0 (never sight-line tested) */
export const foregroundProp = (kind: "tree" | "parasol" | "hurdle" | "grass" | "bush" | "wing", s: number): THREE.Object3D => {
  const grp = new THREE.Group(), vb = new Batch();
  if (kind === "tree") addVeg(vb, "plane", 0, 0, 0, 7 * s, 23, 0);
  else if (kind === "bush") addVeg(vb, "shrub", 0, 0, 0, 1.4 * s, 41, 0);
  else if (kind === "grass") addVeg(vb, "tuft", 0, 0, 0, 0.85 * s, 11, 0);
  else if (kind === "hurdle") {
    // a woven wicker hurdle panel (like the pen)
    const m = lam("wicker", () => ({ map: rep(woodHD(), 2, 1), color: "#c8a05a" }));
    for (let i = 0; i < 5; i++) vb.add(boxGeo(V(-0.9, 0.12 + i * 0.16, -0.03), V(0.9, 0.2 + i * 0.16, 0.03), 0), m);
    for (const s2 of [-1, 1]) vb.add(boxGeo(V(s2 * 0.86 - 0.04, 0, -0.05), V(s2 * 0.86 + 0.04, 0.92, 0.05), 0), woodMat());
  } else if (kind === "parasol") {
    const pole = new THREE.CylinderGeometry(0.03, 0.035, 2.4 * s, 6).translate(0, 1.2 * s, 0);
    vb.add(pole, woodMat());
    const top = new THREE.ConeGeometry(1.1 * s, 0.45 * s, 10).translate(0, 2.5 * s, 0);
    vb.add(top, lam("parasolCloth", () => ({ color: "#e8dcc0", side: THREE.DoubleSide })));
  } else {
    // the berline's wing: a dark lacquered panel edge with a gold line (out of focus at the frame edge)
    const panel = boxGeo(V(-0.5, 0.4, -0.06), V(0.5, 1.6, 0.06), 0);
    vb.add(panel, lam("coachWing", () => ({ color: "#2c3f6e" })));
    vb.add(boxGeo(V(-0.5, 1.5, -0.065), V(0.5, 1.56, 0.065), 0), lam("coachGold", () => ({ color: "#d8b04a" })));
  }
  vb.build(grp, false);
  grp.traverse((x) => { const m = x as THREE.Mesh; if (m.isMesh) { m.castShadow = false; m.receiveShadow = true; m.matrixAutoUpdate = true; } });
  return grp;
};

// ---------------- architecture: the Napoleonic estate ----------------
const stoneMat = () => lam("stone", () => ({ map: stoneHD(), color: "#e0d4bc" }));
const roofMat = () => lam("roofTile", () => ({ map: roofTileHD() }));
const woodMat = () => lam("wood", () => ({ map: woodHD(), color: "#b98a5a" }));
const plasterMat = (k = 0) => lam("plaster" + k, () => ({ map: plasterHD(k), color: ["#efe3c8", "#e8cfae", "#e2c4a0"][k % 3] }));
const slateMat = () => lam("slate", () => ({ color: "#5a6270" }));

/** a neoclassical chateau: stone body, tall windows, a portico with columns, a slate mansard roof. */
export const chateau = (b: Batch, x: number, z: number, w = 26, d = 10, h = 9) => {
  const m = new THREE.Matrix4().setPosition(x, D0, z);
  const wall = stoneMat(), roof = slateMat();
  b.add(boxGeo(V(-w / 2, 0, -d / 2), V(w / 2, h, d / 2), 3.0, true), wall, m);
  // mansard roof (a trapezoid slab)
  b.add(boxGeo(V(-w / 2 - 0.4, h, -d / 2 - 0.3), V(w / 2 + 0.4, h + 2.6, d / 2 + 0.3), 0), roof, m);
  b.add(boxGeo(V(-w / 2 + 1.6, h + 2.6, -d / 2 + 0.6), V(w / 2 - 1.6, h + 3.1, d / 2 - 0.6), 0), roof, m);
  // rows of tall windows with shutters
  const glass = lam("winGlass", () => ({ color: "#5a6a8a" })), frame = lam("winFrame", () => ({ color: "#f2ecdc" }));
  for (let r = 0; r < 2; r++) for (let i = 0; i < 8; i++) {
    const wx = -w / 2 + 2.4 + i * (w - 4.8) / 7, wy = 1.8 + r * 3.6;
    b.add(boxGeo(V(wx - 0.55, wy, d / 2), V(wx + 0.55, wy + 2.4, d / 2 + 0.06), 0), frame, m);
    b.add(quad(V(wx - 0.42, wy + 0.1, d / 2 + 0.07), V(wx + 0.42, wy + 0.1, d / 2 + 0.07), V(wx + 0.42, wy + 2.28, d / 2 + 0.07), V(wx - 0.42, wy + 2.28, d / 2 + 0.07)), glass, m);
    b.add(boxGeo(V(wx - 0.52, wy + 1.1, d / 2 + 0.08), V(wx + 0.52, wy + 1.16, d / 2 + 0.1), 0), frame, m);
  }
  // portico: steps, four columns, a pediment
  const px = 0, pz = d / 2 + 2.4;
  for (let i = 0; i < 3; i++) b.add(boxGeo(V(px - 4.6 + i * 0.4, 0, pz - 1.6 - i * 0.3), V(px + 4.6 - i * 0.4, 0.4 + i * 0.4, pz + 1.2 - i * 0.3), 0), wall, m);
  for (const cx of [-3.2, -1.1, 1.1, 3.2]) {
    b.add(new THREE.CylinderGeometry(0.34, 0.4, 5.8, 12).translate(0, h * 0.62, 0), lam("column", () => ({ color: "#efe8da" })), new THREE.Matrix4().setPosition(x + px + cx, D0 + 1.2, z + pz));
  }
  b.add(boxGeo(V(px - 4.2, h * 0.62 + 1.2 + 5.8, pz - 1.2), V(px + 4.2, h * 0.62 + 1.2 + 6.6, pz + 1.4), 0), wall, m);
  b.add(tri(V(px - 4.4, h * 0.62 + 7.8, pz + 1.4), V(px + 4.4, h * 0.62 + 7.8, pz + 1.4), V(px, h * 0.62 + 9.6, pz + 1.4)), wall, m);
  // door + a tricolour-less imperial emblem: an eagle roundel
  b.add(boxGeo(V(px - 0.9, 1.2, pz - 0.2), V(px + 0.9, 4.4, pz + 0.4), 0), woodMat(), m);
  b.add(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 16).rotateX(Math.PI / 2), lam("emblemGold", () => ({ color: "#d8b04a" })), new THREE.Matrix4().setPosition(x + px, D0 + 8.6, z + pz + 1.45));
};

/** the party tent: striped canvas on poles, open toward +z, with tables under it. */
export const partyTent = (b: Batch, x: number, z: number, w = 12, d = 9) => {
  const m = new THREE.Matrix4().setPosition(x, D0, z);
  const stripe = lam("tentStripe", () => ({ color: "#f2e8d8" })), stripe2 = lam("tentStripe2", () => ({ color: "#c8402f" }));
  // roof: two sloped quads with alternating stripes (front half)
  const rh = 3.0, hw = w / 2, hd = d / 2;
  for (let i = 0; i < 6; i++) {
    const x0 = -hw + (i * w) / 6, x1 = -hw + ((i + 1) * w) / 6;
    b.add(quad(V(x0, 2.6, hd), V(x1, 2.6, hd), V(x1 * 0.2, 2.6 + rh, 0), V(x0 * 0.2, 2.6 + rh, 0)), i % 2 ? stripe : stripe2, m);
    b.add(quad(V(x1, 2.6, -hd), V(x0, 2.6, -hd), V(x0 * 0.2, 2.6 + rh, 0), V(x1 * 0.2, 2.6 + rh, 0)), i % 2 ? stripe : stripe2, m);
  }
  // poles + back wall
  for (const [px2, pz2] of [[-hw, hd], [hw, hd], [-hw, -hd], [hw, -hd], [0, 0]] as const)
    b.add(new THREE.CylinderGeometry(0.07, 0.09, px2 === 0 ? 2.6 + rh : 2.6, 6).translate(0, (px2 === 0 ? 2.6 + rh : 2.6) / 2, 0), woodMat(), new THREE.Matrix4().setPosition(x + px2, D0, z + pz2));
  b.add(quad(V(-hw, 0, -hd), V(hw, 0, -hd), V(hw, 2.6, -hd), V(-hw, 2.6, -hd)), stripe, m);
  // long trestle tables with white cloths, plates and a punch bowl
  for (const tx of [-3.2, 3.2]) {
    b.add(boxGeo(V(tx - 1.6, 0.82, -2.2), V(tx + 1.6, 0.92, 2.2), 0), lam("tableCloth", () => ({ color: "#f6f2e8" })), m);
    for (const tz of [-1.6, 0, 1.6]) b.add(new THREE.CylinderGeometry(0.16, 0.13, 0.2, 8).translate(0, 1.0, 0), lam("punchBowl", () => ({ color: "#c8a04a" })), new THREE.Matrix4().setPosition(x + tx, D0, z + tz));
  }
};

/** the rabbit pen: an oval of woven hurdles with gate posts and a gate (opens toward +z at PEN) */
export const rabbitPen = (b: Batch, x: number, z: number, rx = 5.2, rz = 3.6) => {
  const wicker = lam("wicker", () => ({ map: rep(woodHD(), 2, 1), color: "#c8a05a" }));
  const n = 22;
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2;
    const x0 = x + Math.cos(a0) * rx, z0 = z + Math.sin(a0) * rz, x1 = x + Math.cos(a1) * rx, z1 = z + Math.sin(a1) * rz;
    const len = Math.hypot(x1 - x0, z1 - z0), yaw = Math.atan2(x1 - x0, z1 - z0);
    const mm = new THREE.Matrix4().makeRotationY(yaw).setPosition((x0 + x1) / 2, D0, (z0 + z1) / 2);
    // woven horizontal withies between two upright stakes
    for (let k = 0; k < 5; k++) b.add(boxGeo(V(-0.03, 0.12 + k * 0.17, -len / 2), V(0.03, 0.2 + k * 0.17, len / 2), 0), wicker, mm);
    for (const s2 of [-1, 1]) b.add(boxGeo(V(-0.05, 0, s2 * (len / 2 - 0.05) - 0.04), V(0.05, 0.95, s2 * (len / 2 - 0.05) + 0.04), 0), woodMat(), mm);
  }
  // the gate frame on the +z side, and a little straw-lined hutch inside
  for (const s2 of [-1, 1]) b.add(new THREE.CylinderGeometry(0.07, 0.09, 1.5, 6).translate(0, 0.75, 0), woodMat(), new THREE.Matrix4().setPosition(x + s2 * 1.1, D0, z + rz));
  b.add(boxGeo(V(x - 1.6, 0, z - 0.8), V(x + 1.6, 0.7, z + 0.8), 0), woodMat());
  b.add(boxGeo(V(x - 1.4, 0.7, z - 0.6), V(x + 1.4, 0.78, z + 0.6), 0), lam("straw", () => ({ color: "#d8bc78" })));
  b.add(new THREE.ConeGeometry(1.9, 0.8, 4).rotateY(Math.PI / 4).translate(0, 1.2, 0), lam("hutchRoof", () => ({ color: "#8a5a34" })), new THREE.Matrix4().setPosition(x, D0, z));
};

/** the neighbour house of the analogy: a modest bourgeois house with a garden gate and a doorstep */
export const neighbourHouse = (b: Batch, x: number, z: number) => {
  const m = new THREE.Matrix4().setPosition(x, D0, z);
  const wall = plasterMat(0), roof = roofMat();
  b.add(boxGeo(V(-4.5, 0, -3.5), V(4.5, 5.4, 3.5), 2.4, true), wall, m);
  b.add(boxGeo(V(-4.9, 5.4, -3.9), V(4.9, 5.8, 3.9), 0), roof, m);
  b.add(boxGeo(V(-4.4, 5.8, -3.4), V(4.4, 7.4, 3.4), 0), roof, m);
  b.add(boxGeo(V(-4.2, 7.4, -3.2), V(4.2, 7.7, 3.2), 0), roof, m);
  b.add(boxGeo(V(-0.5, 0, 3.5), V(0.5, 2.1, 3.6), 0), woodMat(), m);
  const glass = lam("winGlass", () => ({ color: "#5a6a8a" }));
  for (const wx of [-2.6, 2.6]) for (const wy of [1.4, 3.6]) {
    b.add(quad(V(wx - 0.5, wy, 3.52), V(wx + 0.5, wy, 3.52), V(wx + 0.5, wy + 1.2, 3.52), V(wx - 0.5, wy + 1.2, 3.52)), glass, m);
    b.add(boxGeo(V(wx - 0.58, wy - 0.08, 3.5), V(wx + 0.58, wy + 1.3, 3.56), 0), lam("winFrame", () => ({ color: "#f2ecdc" })), m);
  }
  // garden fence with a gate
  const picket = lam("picket", () => ({ color: "#c9a678" }));
  for (let i = -6; i <= 6; i++) if (Math.abs(i) > 1) b.add(boxGeo(V(x + i * 0.42 - 0.05, D0, z + 7.4 - 0.05), V(x + i * 0.42 + 0.05, D0 + 1.0, z + 7.4 + 0.05), 0), picket);
  b.add(boxGeo(V(x - 2.6, D0 + 0.3, z + 7.36), V(x + 2.6, D0 + 0.42, z + 7.44), 0), picket);
  b.add(boxGeo(V(x - 2.6, D0 + 0.72, z + 7.36), V(x + 2.6, D0 + 0.84, z + 7.44), 0), picket);
};

/** a pair of hunting-lodge outbuilding walls behind the field: a long low barn with a tall door */
export const barn = (b: Batch, x: number, z: number, yaw = 0) => {
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, D0, z);
  const wall = plasterMat(1), roof = roofMat();
  b.add(boxGeo(V(-8, 0, -4), V(8, 5.2, 4), 3.0, true), wall, m);
  b.add(boxGeo(V(-8.6, 5.2, -4.6), V(8.6, 5.6, 4.6), 0), roof, m);
  b.add(boxGeo(V(-8.2, 5.6, -4.2), V(8.2, 8.0, 0), 0), roof, m);
  b.add(boxGeo(V(-8.2, 5.6, 0), V(8.2, 8.0, 4.2), 0), roof, m);
  b.add(boxGeo(V(-1.6, 0, 4), V(1.6, 4.2, 4.1), 0), woodMat(), m);
};

// ---------------- the place ----------------
export const buildFarm = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []) => {
  const b = new Batch(), r = rng(13);
  sight = rays;
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length) % a.length];
  // big ground plane: a summer meadow of the Ile-de-France
  const ground = lam("groundHD", () => ({ map: grassHD(), color: "#c8c090" }));
  b.add(quad(V(-900, D0, 900), V(900, D0, 900), V(900, D0, -900), V(-900, D0, -900), 300, 300), ground);
  // a gravel drive from the chateau across the lawn and out to the field and the coach house
  const road = lam("roadHD", () => ({ map: dirtHD(), color: "#d8c8a8" }));
  b.add(quad(V(LAWN[0] - 3.2, D0 + 0.02, 40), V(LAWN[0] + 3.2, D0 + 0.02, 40), V(LAWN[0] + 3.2, D0 + 0.02, PALACE[2] + 4), V(LAWN[0] - 3.2, D0 + 0.02, PALACE[2] + 4), 1, 20), road);
  b.add(quad(V(30, D0 + 0.02, -16), V(96, D0 + 0.02, -16), V(96, D0 + 0.02, -12), V(30, D0 + 0.02, -12), 20, 1), road);
  b.add(quad(V(46, D0 + 0.02, 24), V(50, D0 + 0.02, 24), V(50, D0 + 0.02, 2), V(46, D0 + 0.02, 2), 1, 16), road);
  b.add(quad(V(60, D0 + 0.02, 15.5), V(90, D0 + 0.02, 15.5), V(90, D0 + 0.02, 12.5), V(60, D0 + 0.02, 12.5), 16, 1), road);
  // ---- the chateau on its lawn (hook) ----
  chateau(b, PALACE[0], PALACE[2]);
  // ---- the hunting field with a Russian tent and standards ----
  barn(b, 24, -24, 0.15);
  const tent = (x: number, z: number, col: string, col2: string) => {
    const m = new THREE.Matrix4().setPosition(x, D0, z);
    const c1 = lam("tent" + col, () => ({ color: col, side: THREE.DoubleSide })), c2 = lam("tent2" + col2, () => ({ color: col2, side: THREE.DoubleSide }));
    for (let i = 0; i < 6; i++) {
      const a0 = (i / 6) * Math.PI * 2, a1 = ((i + 1) / 6) * Math.PI * 2;
      b.add(tri(V(Math.cos(a0) * 3, 0, Math.sin(a0) * 3), V(Math.cos(a1) * 3, 0, Math.sin(a1) * 3), V(0, 3.2, 0)), i % 2 ? c1 : c2, m);
    }
    // a doorway flap and the pole with a pennant
    b.add(tri(V(-0.8, 0, 3.0), V(0.8, 0, 3.0), V(0, 2.0, 2.6)), lam("tentDoor" + col, () => ({ color: col2, side: THREE.DoubleSide })), m);
    b.add(new THREE.CylinderGeometry(0.03, 0.03, 1.4, 5).translate(0, 3.8, 0), woodMat(), m);
    b.add(quad(V(0, 4.4, 0), V(1.1, 4.2, 0), V(1.1, 3.8, 0), V(0, 3.8, 0)), lam("pennant", () => ({ color: "#c8402f", side: THREE.DoubleSide })), m);
  };
  tent(RUS_TENT[0], RUS_TENT[2], "#e8e2d0", "#9a3a2a");
  tent(RUS_TENT[0] + 6.5, RUS_TENT[2] - 2, "#2f4f8a", "#e8e2d0");
  // ---- Berthier's cart with baskets, and the farm hutch ----
  const mCart = new THREE.Matrix4().setPosition(CART[0], D0, CART[2]);
  b.add(boxGeo(V(-1.6, 0.7, -1.0), V(1.6, 1.0, 1.0), 0), woodMat(), mCart);
  for (const s2 of [-1, 1]) b.add(new THREE.CylinderGeometry(0.62, 0.62, 0.14, 14).rotateX(Math.PI / 2), woodMat(), new THREE.Matrix4().setPosition(CART[0] + s2 * 1.1, D0 + 0.65, CART[2] + 1.05));
  for (let i = 0; i < 6; i++) b.add(new THREE.CylinderGeometry(0.4, 0.34, 0.5, 10).translate(0, 0.25, 0), lam("basketWood", () => ({ color: "#b08a4a" })),
    new THREE.Matrix4().setPosition(CART[0] - 1.1 + (i % 3) * 1.1, D0 + 1.0, CART[2] - 0.5 + Math.floor(i / 3) * 0.9));
  // the farmers' hutch, off to the side of the pen (never on a camera-to-subject line)
  b.add(boxGeo(V(61.0, 0, 10.6), V(64.2, 0.8, 12.2), 0), woodMat());
  b.add(new THREE.ConeGeometry(2.0, 0.9, 4).rotateY(Math.PI / 4).translate(0, 1.25, 0), lam("hutchRoof", () => ({ color: "#8a5a34" })), new THREE.Matrix4().setPosition(62.6, D0, 11.4));
  // ---- the rabbit pen ----
  rabbitPen(b, PEN[0], PEN[2]);
  // ---- the party tent ----
  partyTent(b, TENT[0], TENT[2]);
  // ---- the coach house with the berline ----
  // a mounting block by the coach, and two plane trees behind it
  b.add(boxGeo(V(COACH[0] - 4.4, 0, COACH[2] + 2.6), V(COACH[0] - 2.6, 0.7, COACH[2] + 3.6), 0.8, true), stoneMat());
  prop(b, kit, "plane", COACH[0] - 3.0, D0, COACH[2] - 5.0, 6.5, 31);
  prop(b, kit, "plane", COACH[0] + 3.4, D0, COACH[2] - 6.0, 6.0, 37);
  // ---- the neighbour house (analogy) ----
  neighbourHouse(b, CAT_HOUSE[0], CAT_HOUSE[2]);
  // ---- the historian's parasol desk spot: a garden bench ----
  b.add(boxGeo(V(CHANDLER[0] - 1.2, 0.42, CHANDLER[2] - 1.6), V(CHANDLER[0] + 1.2, 0.5, CHANDLER[2] - 1.0), 0), woodMat());
  for (const s2 of [-1, 1]) b.add(boxGeo(V(CHANDLER[0] + s2 * 1.0 - 0.06, 0, CHANDLER[2] - 1.55), V(CHANDLER[0] + s2 * 1.0 + 0.06, 0.42, CHANDLER[2] - 1.05), 0), woodMat());
  // ---- vegetation: an avenue of poplars, plane trees, hedges (deterministic) ----
  for (let i = 0; i < 150; i++) {
    const x = (r() - 0.5) * 420, z = (r() - 0.5) * 420;
    if (Math.abs(x) < 16 && Math.abs(z) < 26) continue;
    const name = pick(["poplar", "poplar", "plane", "plane", "shrub", "grass", "poplarBig"]);
    const shrub = name === "shrub", tuft = name === "grass";
    prop(b, kit, name, x, D0, z, name === "poplar" ? 9 + r() * 6 : name === "poplarBig" ? 12 + r() * 5 : shrub ? 0.9 + r() * 1.4 : tuft ? 0.4 + r() * 0.7 : 5 + r() * 2.5, r() * 6);
  }
  // the drive's poplar avenue (both sides of the gravel road from the chateau)
  for (let i = 0; i < 9; i++) {
    prop(b, kit, "poplar", LAWN[0] - 5.2, D0, 16 - i * 5.2, 10 + (i % 3), i);
    prop(b, kit, "poplar", LAWN[0] + 5.2, D0, 16 - i * 5.2, 9.5 + (i % 4), i + 3);
  }
  // plane trees round the party tent and the neighbour's garden
  for (let i = 0; i < 5; i++) { prop(b, kit, "plane", TENT[0] - 9 + i * 4.4, D0, TENT[2] - 8.4, 6 + (i % 2), i + 11); }
  for (let i = 0; i < 4; i++) { prop(b, kit, "plane", CAT_HOUSE[0] - 6 + i * 4.0, D0, CAT_HOUSE[2] + 10.0, 5.5 + (i % 2), i + 21); }
  for (let i = 0; i < 70; i++) {
    const a = (i / 70) * Math.PI * 2, d = 230 + r() * 120;
    prop(b, kit, pick(["poplar", "plane"]), Math.cos(a) * d, D0, Math.sin(a) * d, 9 + r() * 6, r() * 6);
  }
  b.build(root);
  sight = [];
};
