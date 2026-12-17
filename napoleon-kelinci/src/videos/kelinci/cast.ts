// Our cast as lit flat sprites in the Napoleonic 3D world: Napoleon and his staff, guards, ladies, farmers, the
// neighbour girl and cat, Berthier, the historian, plus the animated rabbits (one drawing card per rabbit),
// the berline coach and its horses, and effect / prop cards.
// Each frame every character asks for a drawing (a key + a draw call); the pool keeps one canvas per distinct
// drawing, so identical rabbits share canvases. Characters are yaw-only billboards shaded by cardShade()
// (scene tint, bright floor, side gradient toward the sun, painted crescent in the drawing); standing ones get a
// soft multiply contact blob. Effects are unlit cards. Cards, effects and blobs live on the NOINK layer so the
// world ink pass never outlines their quads. Positions are plain {x,y,z} objects (the world poses them).
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, drawRabbit, drawCat, drawCoach, drawHorse, drawCarrot, drawBag, drawMusket,
  NAPOLEON, BERTHIER, MARSHAL, GUARD, GENERAL, LADY, FARMER, COOK, GIRL, CHANDLER, THIEBAULT, NOBLE,
  NAPOLEON_BARE, guard, lady, farmer, fxBurst, fxPuff, fxStars, fxRing, fxContact, fxShadow, fxAlarm, fxSweat, fxLaugh,
  fxEmperor, fxFlagEmpire, fxFlagRussia, fxBasket, fxPage, Outfit, Expr, FrontOpts, SideOpts, RabbitOpts,
} from "./toon";
import { FPS, SHOTS, clamp01, smooth, hh, camAt } from "./story";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";

// ---------------- canvas pool ----------------
type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { cv, tex, w, h };
};
export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw };
    this.reqs.push(r);
    return r;
  }
  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) { const l = want.get(r.key); if (l) l.push(r); else want.set(r.key, [r]); }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, e.w, e.h); g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

// ---------------- sprite meshes ----------------
const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216; // metres per design unit: 1000 units = 2.16 m (people)
export const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
export const CARD = new THREE.PlaneGeometry(1, 1);
const ROOTS = new Set<THREE.Object3D>();

export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D, geo: THREE.BufferGeometry = BODY) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false;
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
    ROOTS.add(parent);
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}
export class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mat.alphaToCoverage = false;
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean) { this.mesh.material = soft ? this.soft : this.mat; }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    }
    else { this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = 0; }
  }
}


// ---------------- placements ----------------
export type Pos = { x: number; y: number; z: number };
export type Place = {
  key: string; draw: (p: Pen) => void; pos: Pos;
  scale?: number; mirror?: boolean; yaw?: number; roll?: number; size?: [number, number, number];
  /** world size of a prop card in metres (people leave it out and use the body geometry) */
  gw?: number; gh?: number;
};
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; pos: Pos; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean };
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun?: THREE.Vector3 };
export type Stage = { places: Place[]; fx: FxPlace[] };

const q = (v: number, n = 120) => Math.round(v * n) / n;
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));

// ---------------- light ----------------
const SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
const tmp = new THREE.Vector3();
let LNAME = "day" as "day" | "golden";
const sunOf = (root: THREE.Object3D) => {
  let s: THREE.DirectionalLight | null = null;
  root.traverse((o) => { if (!s && o instanceof THREE.DirectionalLight && o.castShadow) s = o; });
  return s as THREE.DirectionalLight | null;
};
const findSun = (cam: CamInfo, out: THREE.Vector3) => {
  if (cam.sun) return out.copy(cam.sun).normalize();
  let best: THREE.DirectionalLight | null = null, err = Infinity;
  for (const r of ROOTS) {
    if (!r.parent) continue;
    const s = sunOf(r);
    if (!s) continue;
    const d = tmp.copy(s.target.position).sub(cam.pos), e = Math.abs(d.dot(cam.right)) / (d.length() || 1);
    if (e < err) { err = e; best = s; }
  }
  return best ? out.copy(best.position).sub(best.target.position).normalize() : out;
};
const light2D = (cam: CamInfo, mirror: boolean) => {
  const sx = SUN.dot(cam.right) * (mirror ? -1 : 1), sy = -SUN.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};
/** front / side view and mirroring for someone at (x, z) facing (dx, dz) */
const viewOf = (cam: CamInfo, x: number, z: number, dx: number, dz: number) => {
  const tx = cam.pos.x - x, tz = cam.pos.z - z, tl = Math.hypot(tx, tz) || 1;
  const c = (tx * dx + tz * dz) / tl;
  return { side: c < 0.57, mirror: dx * cam.right.x + dz * cam.right.z < 0, fs: Math.round(Math.sqrt(Math.max(0, 1 - c * c)) * 20) / 20 };
};

// ---------------- life ----------------
const LEAD = 2 / FPS;
// idle life for standing people: a slow breathing cycle so they are never frozen statues
const idlePhase = (t: number, i: number) => q((t * 0.55 + hh(i, 21)) % 1, 60);
const LID = [0.5, 1, 1, 0.5];
const lidAt = (t: number, i: number, swaps: number[] = []) => {
  const f = Math.round(t * FPS);
  for (const ts of swaps) { const k = f - Math.round((ts - LEAD) * FPS) + 1; if (k >= 0 && k < 4) return LID[k]; }
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 400; n++) {
    const k = f - s;
    if (k >= 0 && k < 4) return LID[k];
    s += Math.round(15 + 54 * hh(i * 31 + n, 13));
  }
  return 0;
};

/** drawing resolution by distance: [canvas w, h, scale from the 600 x 1000 design]; sized for the final 1440 x 2560 */
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

type Who = { i: number; o: Outfit; okey: string };
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, view: { side: boolean; mirror: boolean }, fo: FrontOpts, so: SideOpts, scale = 1): Place => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror), seed = ((who.i * 5 + 3) % 7) + 1;
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  if (Array.isArray(fo.prop) && s2.prop === undefined) s2.prop = fo.prop;
  const key = view.side ? `S|${who.okey}|${fkey(s2)}` : `F|${who.okey}|${fkey(f2)}`;
  return { key, pos: { x, y, z }, scale, mirror, draw: (p) => (view.side ? bodySide(p, who.o, s2) : bodyFront(p, who.o, f2)), size: [w, h, k] };
};
/** a standing person with idle life; `face` = direction they look (dx, dz); opts give the expression etc. */
const faceCam = (cam: CamInfo, x: number, z: number, face: [number, number]): [number, number] => {
  const tx = cam.pos.x - x, tz = cam.pos.z - z, l = Math.hypot(tx, tz) || 1;
  const fx = face[0] * 0.2 + (tx / l) * 0.8, fz = face[1] * 0.2 + (tz / l) * 0.8, fl = Math.hypot(fx, fz) || 1;
  return [fx / fl, fz / fl];
};
const stand = (cam: CamInfo, out: Stage, who: Who, x: number, z: number, faceIn: [number, number], fo: FrontOpts = {}, y = 0, scale = 1) => {
  const face = faceCam(cam, x, z, faceIn);
  const view = viewOf(cam, x, z, face[0], face[1]);
  const phase = fo.phase ?? idlePhase(who.i * 1.7, who.i);
  const blink = fo.blink ?? lidAt(phase * 3.1 + who.i, who.i);
  out.places.push(person(cam, who, x, y, z, view, { mode: "stand", ...fo, phase, blink }, { mode: "stand", phase, expr: fo.expr, blink }));
  blob(out, x, y, z, scale);
};
const walker = (cam: CamInfo, out: Stage, who: Who, x: number, z: number, dirIn: [number, number], phase: number, fo: FrontOpts = {}, scale = 1) => {
  const dir = faceCam(cam, x, z, dirIn);
  const view = viewOf(cam, x, z, dir[0], dir[1]);
  out.places.push(person(cam, who, x, 0, z, view, { mode: "stroll", ...fo, phase: q(phase, 60) }, { mode: "march", phase: q(phase, 60), stride: 0.8, expr: fo.expr }, scale));
  blob(out, x, 0, z, scale);
};

/** a rabbit as its own card: one canvas per distinct pose (hop, ear, chew...) so a swarm shares drawings */
const RAB = { w: 260, h: 300, k: 0.7 };
const rabbitAt = (cam: CamInfo, out: Stage, x: number, z: number, o: RabbitOpts, y = 0, scale = 1) => {
  const flip = cam.pos.x < x;          // face the lens
  const oo: RabbitOpts = { ...o, flip, hop: q(o.hop ?? 0, 40), ear: q(o.ear ?? 0, 24), lean: q(o.lean ?? 0, 24), look: q(o.look ?? 0, 12), chew: q(o.chew ?? 0, 12), panic: q(o.panic ?? 0, 12), climb: q(o.climb ?? 0, 12), blink: q(o.blink ?? 0, 4) };
  const d = cam.pos.distanceTo(tmp.set(x, y + 0.25, z)) / scale;
  const [w, h, k] = d < 3.2 ? [520, 600, 1.4] : d < 6.5 ? [390, 450, 1.05] : [260, 300, 0.7];
  const gh = 0.62 * scale, gw = gh * (RAB.w / RAB.h);
  out.places.push({ key: `R|${fkey(oo)}`, pos: { x, y: y + gh / 2, z }, scale, mirror: false,
    draw: (p) => drawRabbit(p, RAB.w / 2, RAB.h - 8, RAB.h * 0.62, oo), size: [w, h, k], gw, gh });
  if (scale > 0) blob(out, x, y, z, 0.32 * scale, 0.7);
};
/** a rabbit seen from behind or the side: same drawing, no ground blob (it is climbing) */
const rabbitClimb = (cam: CamInfo, out: Stage, x: number, y: number, z: number, o: RabbitOpts, scale = 1) => {
  const oo: RabbitOpts = { ...o, flip: cam.pos.x < x, hop: q(o.hop ?? 0, 40), ear: q(o.ear ?? 0, 24), chew: q(o.chew ?? 0, 12), climb: 1, panic: q(o.panic ?? 0, 12) };
  const gh = 0.62 * scale, gw = gh * (RAB.w / RAB.h);
  out.places.push({ key: `R|${fkey(oo)}`, pos: { x, y: y + gh / 2, z }, scale, mirror: false,
    draw: (p) => drawRabbit(p, RAB.w / 2, RAB.h - 8, RAB.h * 0.62, oo), size: [390, 450, 1.05], gw, gh });
};

// ---------------- ground blobs ----------------
const CONTACT: Record<"day" | "golden", [number, number, number]> = { day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33] };
const TAIL: [number, number, number] = [0.42, 0.44, 0.62];
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  if (LNAME === "day") {
    const el = Math.asin(Math.min(0.99, Math.max(0.1, SUN.y)));
    const len = Math.min(2.4, Math.max(0.5, 1.6 / Math.tan(el))) * sc, h = len + 0.55 * sc, c = 0.3 * h;
    const tc = hexOf(TAIL, k);
    out.fx.push({ key: `blob|shadow|${tc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, tc), pos: { x: x + ox * c, y: y + 0.018, z: z + oz * c },
      w: 0.72 * sc, h, flat: true, rot });
  }
  const cc = hexOf(CONTACT[LNAME], k);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), pos: { x: x + ox * 0.03 * sc, y: y + 0.022, z: z + oz * 0.03 * sc },
    w: 0.52 * sc, h: 0.4 * sc, flat: true, rot });
};

// ---------------- motion helpers (pure functions of t) ----------------
/** 0..1 ease that rises from t0 over `dur` */
const ramp = (t: number, t0: number, dur = 0.4) => clamp01((t - t0) / dur);
/** a hop cycle: phase 0..1 repeats every `per` seconds */
const hopOf = (t: number, per = 0.55, off = 0) => ((t / per + off) % 1 + 1) % 1;
/** small periodic wobble */
const wob = (t: number, hz: number, off = 0) => Math.sin(t * hz * Math.PI * 2 + off);

// ---------------- prop & effect cards ----------------
const fun = <A extends unknown[], R2>(fn: (...a: A) => R2) => fn;
void fun;
/** the imperial standard on a pole */
const flag = (out: Stage, kind: "empire" | "russia", x: number, y: number, z: number, w: number) =>
  out.fx.push({ key: `flag|${kind}`, cw: 300, ch: 400, draw: kind === "empire" ? fxFlagEmpire : fxFlagRussia, pos: { x, y, z }, w, h: w * (400 / 300) });
/** the berline coach as one big card (side profile), with its horses as separate cards */
const coachAt = (cam: CamInfo, out: Stage, x: number, z: number, wheel: number, door = 0, y = 0, scale = 1) => {
  const d = cam.pos.distanceTo(tmp.set(x, 1.4, z));
  // the coach design is 600 x 360 with the ground line at y = 300: the card keeps that aspect and anchors the ground
  const [cw, k] = d < 8 ? [1800, 3.0] : d < 20 ? [1080, 1.8] : [720, 1.2];
  const sc = (cw * 0.96) / 600, ch = Math.round(cw * 0.6), cy = ch - 8 - 180 * sc;
  const gw = 3.0 * scale, gh = gw * (ch / cw);
  out.places.push({ key: `C|${q(wheel, 20)}|${q(door, 8)}`, pos: { x, y: y + gh / 2, z }, scale, mirror: false,
    draw: (p) => drawCoach(p, cw / 2, cy, cw * 0.96, wheel, door), size: [cw, ch, k], gw, gh, yaw: cam.pos.z > z ? 0.16 : -0.16 });
  blob(out, x, y, z, 2.0 * scale, 0.8);
};
const horseAt = (cam: CamInfo, out: Stage, x: number, z: number, gallop: number, y = 0, scale = 1) => {
  const d = cam.pos.distanceTo(tmp.set(x, 1.0, z));
  // the horse design is ~260 x 190 with the ground at y = 190
  const [cw, k] = d < 8 ? [760, 2.2] : d < 20 ? [456, 1.3] : [260, 0.75];
  const hh = cw * 0.73, ch = Math.round(cw * 0.8), sc = hh / 190, cy = ch - 8 - 190 * sc;
  const gw = 2.3 * scale, gh = gw * (ch / cw);
  out.places.push({ key: `H|${q(gallop, 30)}`, pos: { x, y: y + gh / 2, z }, scale, mirror: false,
    draw: (p) => drawHorse(p, cw / 2, cy, hh, gallop), size: [cw, ch, k], gw, gh, yaw: cam.pos.z > z ? 0.3 : -0.3 });
  blob(out, x, y, z, 0.8 * scale, 0.8);
};
const catAt = (cam: CamInfo, out: Stage, x: number, z: number, tail: number, look = 0, scale = 1) => {
  const gh = 0.9 * scale, gw = gh;
  out.places.push({ key: `K|${q(tail, 30)}|${q(look, 4)}`, pos: { x, y: gh / 2, z }, scale, mirror: false,
    draw: (p) => drawCat(p, 210, 410, 300, tail, look), size: [420, 430, 1.1], gw, gh });
  blob(out, x, 0, z, 0.45 * scale, 0.8);
};

/** A rabbit swarm on the ground: n rabbits scattered in a disc around (cx, cz), all hopping on their own phase,
 *  some facing in, some out; `spread` radius m, `t` time, `feed` 0..1 makes them nibble. */
const swarm = (cam: CamInfo, out: Stage, cx: number, cz: number, n: number, t: number, spread = 1.6, seed = 1, feed = 0) => {
  for (let i = 0; i < n; i++) {
    const a = hh(i + seed, 2) * Math.PI * 2, r = Math.sqrt(hh(i + seed, 4)) * spread;
    const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r * 0.7;
    if (Math.hypot(x - cam.pos.x, z - cam.pos.z) < 1.2) continue;
    // front rows loom large: without this every rabbit sits at 0.6-0.7 scale and the swarm reads as one distant bunny
    const near = 1 - Math.min(1, Math.hypot(x - cam.pos.x, z - cam.pos.z) / 8);
    rabbitAt(cam, out, x, z, { hop: hopOf(t, 0.42 + 0.12 * hh(i, 6), hh(i, 8)), ear: 0.3 * wob(t, 1.3, i), look: Math.cos(a) > 0 ? 1 : -1, chew: feed > 0.5 ? (0.5 + 0.5 * wob(t, 4, i)) * feed : 0, panic: 0 }, 0, 0.75 + 0.55 * hh(i, 7) + 0.9 * near);
  }
};

/** the crowd of courtiers / onlookers around a party, a few of them laughing */
const crowd = (cam: CamInfo, out: Stage, cx: number, cz: number, n: number, t: number, laugh = false, spread = 3.4, seed = 2) => {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + hh(i + seed, 3), r = spread * (0.55 + 0.45 * hh(i + seed, 5));
    const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r * 0.8;
    if (Math.hypot(x - cam.pos.x, z - cam.pos.z) < 2.4) continue;
    const who: Who = i % 4 === 0 ? { i: 60 + i, o: lady(i), okey: `l${i % 2}` } : i % 4 === 1 ? { i: 80 + i, o: guard(i), okey: `g${i % 3}` }
      : i % 4 === 2 ? { i: 90 + i, o: MARSHAL, okey: "mr" } : { i: 95 + i, o: farmer(i), okey: `fr${i % 2}` };
    const expr: Expr = laugh ? (i % 3 ? "laugh" : "grin") : i % 3 === 0 ? "smile" : i % 3 === 1 ? "neutral" : "smile_closed";
    stand(cam, out, who, x, z, [Math.cos(a) * -0.4, Math.sin(a) * -0.4], { expr, facing: x > cx ? -1 : 1, tilt: laugh ? 3 * Math.sin(t * 7 + i) : 0 }, 0, 0.92 + 0.1 * (i % 2));
  }
};

/** helper times: the word anchors we react to (from words.json) */
export const W = {
  y1807: 0.76, napoleon: 2.8, strongest: 4.9, europe: 5.76, lost: 6.6, rabbit: 7.46, notRussian: 8.56, russia: 9.4, fromRabbit: 10.32,
  won: 13.18, peace: 14.02, celebrate: 16.92, ordered: 18.72, hunt: 19.42, paris: 21.14,
  berthier: 25.34, bought: 26.8, hundreds: 27.28, thousands: 31.56,
  pets: 36.94, notWild: 38.02, usedTo: 41.16, humans: 41.98, unfed: 44.76, feed: 45.04,
  gate: 46.48, opens: 46.9, raises: 48.04, musket: 48.54, ready: 49.36, shoot: 49.64, swarm: 50.54, instead: 51.94, atHim: 52.52,
  dinner: 56.28, night: 56.56,
  laugh: 59.16, funny: 60.18, dare: 62.28, approach: 62.88, emperor: 63.36, but: 64.58,
  climb: 67.02, leg: 67.6, chew: 68.72, buttons: 69.34, uniform: 69.7, gnaw: 70.94, boots: 72.12,
  tries: 73.86, aim: 74.46, cannot: 76.26, tooMany: 77.34, tooClose: 78.44, below: 80.7,
  lucky: 81.16, coach: 83.58, escape: 84.58, unlucky: 86.6, chase: 89.56, inside: 90.36,
  split: 92.64, wings: 93.68, flank: 95.6, enemy: 96.02, general: 97.12, wrote: 98.24,
  behind: 101.94, pile: 102.8, stagger: 105.0, forced: 106.2, retreat: 107.48,
  cat: 110.38, neighbour: 111.26, foodBag: 113.0, bag: 113.34, notAttack: 115.44, think: 117.7, servant: 119.04,
  historian: 121.82, chandler: 122.98, understanding: 126.2, strategy: 126.74, better: 128.28, thanMost: 129.58, generals: 130.3,
  conquered: 133.34, europeEnd: 134.32, field: 136.38, paris2: 137.12, forcedAboard: 138.06, twoKg: 140.62,
};

/** Napoleon with a per-shot expression and pose; face = where he looks */
const napoleon = (cam: CamInfo, out: Stage, x: number, z: number, face: [number, number], fo: FrontOpts = {}, y = 0, scale = 1) =>
  stand(cam, out, { i: 1, o: NAPOLEON, okey: "nap" }, x, z, face, { tilt: 2, ...fo }, y, scale);
const berthier = (cam: CamInfo, out: Stage, x: number, z: number, face: [number, number], fo: FrontOpts = {}, y = 0, scale = 1) =>
  stand(cam, out, { i: 2, o: BERTHIER, okey: "ber" }, x, z, face, { tilt: -2, ...fo }, y, scale);

/** everything with a face in shot `id` at time t */
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  const laughing = t > W.laugh - LEAD;
  switch (id) {
    case 1: { // hook: Napoleon and Berthier on the lawn, the chateau behind
      napoleon(cam, out, 0.0, -4.5, [0, 1], { expr: t > W.lost - LEAD ? "shock" : t > W.strongest - LEAD ? "smug" : "neutral", mode: "stand", wave: 0.25 * wob(t, 0.8) });
      berthier(cam, out, -1.5, -5.4, [0.5, 1], { expr: t > W.rabbit - LEAD ? "laugh" : "smile" }, 0, 0.95);
      if (t > W.lost - LEAD) { const k = ramp(t, W.lost - LEAD, 0.3); out.fx.push({ key: `alarm${q(k, 20)}`, cw: 160, ch: 160, draw: (p) => fxAlarm(p), pos: { x: 1.15, y: 2.25, z: -4.5 }, w: 0.4 * k, h: 0.4 * k }); }
      break;
    }
    case 2: { // not the Russians: Napoleon turns to the Russian standard, then shrugs it off
      napoleon(cam, out, 41.5, -8.0, [0.3, 1], { expr: t > W.fromRabbit - LEAD ? "smug" : t > W.notRussian - LEAD ? "stern" : "neutral", facing: 1, mode: t > W.fromRabbit - LEAD ? "shrug" : "stand" });
      stand(cam, out, { i: 3, o: GENERAL, okey: "gen" }, 42.9, -9.0, [-0.3, 1], { expr: "stern" }, 0, 0.95);
      flag(out, "russia", 39.6, 2.6, -10.4, 1.3);
      if (t > W.rabbit - LEAD) { const k = ramp(t, W.rabbit, 0.3); out.fx.push({ key: `star${q(k, 20)}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, q(k, 20), "#ffe9a8", 8, 24, 120), pos: { x: 40.6, y: 1.6, z: -8.6 }, w: 0.9, h: 0.9 }); }
      break;
    }
    case 3: { // from the rabbit: Napoleon hears it, then a smug turn to the lens
      napoleon(cam, out, 0.0, -4.5, [0, 1], { expr: t > W.fromRabbit - LEAD ? "sly" : "shock", tilt: t > W.fromRabbit - LEAD ? 4 : 1 });
      berthier(cam, out, -1.6, -5.4, [0.5, 1], { expr: "grin" }, 0, 0.95);
      break;
    }
    case 4: { // just won, wants to celebrate: Napoleon arms up; ladies clap; a toast
      const cel = t > W.celebrate - LEAD;
      napoleon(cam, out, 73.0, 19.5, [0, -1], { expr: cel ? "grin" : "smile", mode: cel ? "cheer" : "stand" });
      stand(cam, out, { i: 4, o: lady(0), okey: "l0" }, 71.6, 18.6, [0.3, -1], { expr: "smile_closed", mode: t > W.won - LEAD ? "cheer" : "stand" }, 0, 1.0);
      stand(cam, out, { i: 5, o: lady(1), okey: "l1" }, 74.4, 18.8, [-0.3, -1], { expr: "grin" }, 0, 0.98);
      stand(cam, out, { i: 6, o: GUARD, okey: "g0" }, 75.0, 16.8, [-0.4, -1], { expr: "smile", mode: "salute" }, 0, 0.95);
      if (cel) { const k = ramp(t, W.celebrate - LEAD, 0.35); out.fx.push({ key: `star${q(k, 20)}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, q(k, 20), "#ffe9a8", 10, 20, 130), pos: { x: 73.4, y: 2.6, z: 19.2 }, w: 0.8, h: 0.8 }); }
      break;
    }
    case 5: { // ordered the hunt: Napoleon points out over the field; a guard and a farmer
      napoleon(cam, out, 34.0, -11.6, [0.4, 1], { expr: t > W.hunt - LEAD ? "grin" : "smile", mode: t > W.ordered - LEAD ? "point" : "stand", facing: 1 });
      stand(cam, out, { i: 7, o: GUARD, okey: "g0" }, 35.5, -13.4, [0.2, 1], { expr: "stern" }, 0, 0.93);
      stand(cam, out, { i: 8, o: farmer(1), okey: "fr1" }, 32.6, -13.8, [0.2, 1], { expr: "smile" }, 0, 0.92);
      break;
    }
    case 6: { // Berthier, chief of staff
      berthier(cam, out, 49.4, 16.8, [0, 1], { expr: t > W.berthier - LEAD ? "pained" : "neutral", mode: t > W.berthier - LEAD ? "salute" : "stand", prop: "paper" });
      stand(cam, out, { i: 9, o: farmer(0), okey: "fr0" }, 47.8, 15.2, [0.4, 1], { expr: "smile" }, 0, 0.94);
      break;
    }
    case 7: { // hundreds of rabbits bought: Berthier pays, the farmer hands over a rabbit, the cart behind
      berthier(cam, out, 49.6, 17.6, [0, 1], { expr: t > W.thousands - LEAD ? "shock" : "smile", mode: "hold" });
      stand(cam, out, { i: 10, o: farmer(2), okey: "fr2" }, 51.0, 17.4, [0, 1], { expr: "grin", mode: "hold", prop: ["rabbit", q(hopOf(t, 0.9), 20)] }, 0, 0.95);
      if (t > W.thousands - LEAD) { const k = ramp(t, W.thousands, 0.4); out.fx.push({ key: `alarm${q(k, 20)}`, cw: 160, ch: 160, draw: (p) => fxAlarm(p), pos: { x: 49.6, y: 2.3, z: 17.5 }, w: 0.42 * k, h: 0.42 * k }); }
      break;
    }
    case 8: { // pet rabbits, not wild: a girl holds a tame rabbit; the farmer nods
      stand(cam, out, { i: 11, o: GIRL, okey: "girl" }, 56.4, 9.2, [0, 1], { expr: t > W.notWild - LEAD ? "smile_closed" : "smile", prop: ["rabbit", q(hopOf(t, 0.8), 20)], mode: "hold" }, 0, 1.0);
      stand(cam, out, { i: 12, o: farmer(3), okey: "fr3" }, 54.6, 8.4, [0.6, 1], { expr: "smile" }, 0, 0.92);
      rabbitAt(cam, out, 57.8, 8.0, { hop: hopOf(t, 0.9, 0.3), ear: 0.3, chew: 0.5 + 0.5 * wob(t, 3) }, 0, 0.9);
      rabbitAt(cam, out, 55.6, 10.4, { hop: hopOf(t, 0.7, 0.6), ear: -0.2, look: -1 }, 0, 0.8);
      break;
    }
    case 9: { // unfed since morning: Berthier shrugs at the empty trough; rabbits crowd round it, nibbling
      berthier(cam, out, 59.8, 4.4, [0.5, 1], { expr: t > W.unfed - LEAD ? "nervous" : "neutral", mode: t > W.unfed - LEAD ? "shrug" : "stand", facing: 1 });
      out.fx.push({ key: "trough", cw: 300, ch: 140, draw: (p) => { p.poly([[20, 40], [280, 40], [270, 120], [30, 120]], "#8a6a44", 6); p.poly([[30, 50], [270, 50], [264, 86], [36, 86]], "#5a4028", 0); p.poly([[20, 40], [280, 40], [280, 60], [20, 60]], "#a8825a", 4); }, pos: { x: 60.6, y: 0.55, z: 5.4 }, w: 1.4, h: 0.65 });
      swarm(cam, out, 60.6, 6.4, 7, t, 1.2, 5, t > W.unfed - LEAD ? 1 : 0.2);
      break;
    }
    case 10: { // the pen gate opens; Napoleon raises the musket
      const raise = t > W.raises - LEAD;
      napoleon(cam, out, 58.2, 7.4, [0, 1], { expr: t > W.shoot - LEAD ? "shock" : raise ? "stern" : "smile", mode: raise ? "aim" : "stand", prop: raise ? "musket" : null });
      stand(cam, out, { i: 13, o: GUARD, okey: "g1" }, 56.6, 6.4, [0.6, 1], { expr: "grin", mode: t > W.gate - LEAD ? "salute" : "stand" }, 0, 0.95);
      stand(cam, out, { i: 14, o: farmer(1), okey: "fr1" }, 59.8, 5.6, [-0.5, 1], { expr: "smile", mode: t > W.opens - LEAD ? "cheer" : "stand" }, 0, 0.93);
      const open = ramp(t, W.opens - LEAD, 0.5);
      out.fx.push({ key: `gate${q(open, 16)}`, cw: 200, ch: 260, draw: (p) => { p.band([[20, 240], [100, 20 + 10 * open], [180, 240]], "#8a6a44", 8, 2); p.stroke([[100, 20 + 10 * open], [100 + 70 * open, 60]], 8, "#8a6a44"); }, pos: { x: 58.8, y: 0.8, z: 5.7 }, w: 1.2, h: 1.5 });
      for (let i = 0; i < 4; i++) rabbitAt(cam, out, 58.0 + (i - 1.5) * 0.7, 5.9 + 0.5 * open * (1 + (i % 2)), { hop: hopOf(t, 0.5, i * 0.25), ear: 0.2, panic: t > W.shoot - LEAD ? 1 : 0, look: 1 }, 0, 0.7);
      break;
    }
    case 11: { // they run AT him: the swarm pours across the grass towards Napoleon
      const run = t > W.swarm - LEAD ? 1 : 0.4;
      napoleon(cam, out, 58.0, 7.8, [0, 1], { expr: t > W.atHim - LEAD ? "panic" : "shock", mode: "aim", prop: "musket", tilt: -3 * run });
      for (let i = 0; i < 9; i++) {
        const ph = hopOf(t, 0.34 + 0.08 * hh(i, 3), hh(i, 5));
        const z = 10.6 - ((t * 1.6 * run + i * 0.45) % 3.4);
        rabbitAt(cam, out, 57.2 + (hh(i, 9) - 0.5) * 2.4, z, { hop: ph, ear: -0.5 + 0.3 * wob(t, 2, i), look: 1, panic: 0.6 }, 0, 0.62 + 0.14 * hh(i, 2));
      }
      break;
    }
    case 12: { // they think Napoleon brings dinner: a cook with a carrot basket behind him
      napoleon(cam, out, 59.4, 12.2, [0, 1], { expr: "neutral", facing: 1, mode: "point" });
      stand(cam, out, { i: 15, o: COOK, okey: "cook" }, 61.2, 13.6, [-0.3, 1], { expr: "grin", mode: "hold", prop: ["carrot", q(0.5 + 0.5 * wob(t, 1.2), 20)] }, 0, 1.0);
      for (let i = 0; i < 4; i++) rabbitAt(cam, out, 60.2 + (i - 1.5) * 0.55, 10.6 + 0.4 * (i % 2), { hop: hopOf(t, 0.4, i * 0.3), ear: 0.6, look: 1, chew: 0.5 + 0.5 * wob(t, 5, i) }, 0, 0.62);
      break;
    }
    case 13: { // everyone laughs
      napoleon(cam, out, 58.0, 8.2, [0, 1], { expr: laughing ? "laugh" : "smile", tilt: laughing ? 4 * wob(t, 6) : 2 });
      berthier(cam, out, 56.6, 9.4, [0.4, 1], { expr: laughing ? "laugh" : "grin" }, 0, 0.95);
      stand(cam, out, { i: 16, o: lady(0), okey: "l0" }, 59.8, 9.6, [-0.4, 1], { expr: laughing ? "laugh" : "smile_closed" }, 0, 0.97);
      swarm(cam, out, 58.0, 7.2, 5, t, 0.9, 9, 0.4);
      if (laughing) { const k = ramp(t, W.laugh - LEAD, 0.3); out.fx.push({ key: `laugh${q(k, 12)}`, cw: 220, ch: 140, draw: (p) => fxLaugh(p, q(k, 12)), pos: { x: 59.6, y: 2.5, z: 8.4 }, w: 1.1 * k, h: 0.7 * k }); }
      break;
    }
    case 14: { // climbing his leg, chewing buttons, gnawing boots
      const climb = t > W.climb - LEAD, chew = t > W.chew - LEAD, gnaw = t > W.gnaw - LEAD;
      napoleon(cam, out, 58.0, 8.4, [0, 1], { expr: gnaw ? "pained" : chew ? "nervous" : climb ? "shock" : "smile", tilt: climb ? 4 * wob(t, 5) : 2 });
      rabbitClimb(cam, out, 57.86, 0.28 + 0.42 * ramp(t, W.climb - LEAD, 1.2), 8.12, { ear: -0.6, chew: chew ? 0.5 + 0.5 * wob(t, 6) : 0, panic: 0 }, 0.62);
      rabbitAt(cam, out, 58.5, 7.9, { hop: hopOf(t, 0.6), ear: 0.2, chew: chew ? 0.5 + 0.5 * wob(t, 7, 2) : 0 }, 0.02, 0.8);
      rabbitAt(cam, out, 57.4, 8.6, { hop: hopOf(t, 0.7, 0.4), ear: -0.3, chew: gnaw ? 0.5 + 0.5 * wob(t, 8, 4) : 0 }, 0.02, 0.72);
      if (chew) { const k = ramp(t, W.chew, 0.4); out.fx.push({ key: `alarm${q(k, 20)}`, cw: 160, ch: 160, draw: (p) => fxAlarm(p), pos: { x: 59.0, y: 2.2, z: 8.2 }, w: 0.34 * k, h: 0.34 * k }); }
      break;
    }
    case 15: { // cannot aim: the musket wavers over the swarm at his feet
      const waver = 10 * Math.sin(t * 7.5) * (t > W.cannot - LEAD ? 1.6 : 0.7);
      napoleon(cam, out, 57.8, 8.6, [0, 1], { expr: t > W.cannot - LEAD ? "panic" : "stern", mode: "aim", prop: "musket", tilt: waver * 0.4, headTilt: waver });
      // the swarm sits BETWEEN the lens and Napoleon (z 9.2-10) so it is not hidden behind his body
      swarm(cam, out, 57.8, 9.6, 16, t, 1.7, 3, 0.6);
      for (const [dx, dz, ph] of [[-0.42, 8.95, 0], [0.38, 9.0, 0.5]] as const) {
        rabbitClimb(cam, out, 57.8 + dx, 0.15 + 0.22 * Math.abs(Math.sin((t * 1.7 + ph) * Math.PI)), dz, { hop: hopOf(t, 0.5, ph * 9), panic: 0.6, chew: 0.7, look: dx < 0 ? 1 : -1 }, 0.9);
      }
      if (t > W.tooMany - LEAD) { const k = ramp(t, W.tooMany, 0.35); out.fx.push({ key: `sweat${q(k, 10)}`, cw: 80, ch: 110, draw: fxSweat, pos: { x: 58.7, y: 2.05, z: 8.4 }, w: 0.18 * k, h: 0.25 * k }); }
      break;
    }
    case 16: { // golden: luckily, the coach
      coachAt(cam, out, 85.0, 20.9, t * 3.0, 0, 0, 1);
      napoleon(cam, out, 85.0, 23.0, [0.2, -1], { expr: t > W.coach - LEAD ? "relief" : "panic", mode: t > W.escape - LEAD ? "cheer" : "stroll" });
      break;
    }
    case 17: { // golden: unluckily, the rabbits follow into the coach
      coachAt(cam, out, 85.0, 20.9, t * 2.2, ramp(t, W.unlucky - LEAD, 0.8), 0, 1);
      napoleon(cam, out, 85.0, 22.8, [0, -0.4], { expr: t > W.unlucky - LEAD ? "panic" : "nervous", mode: "aim" });
      for (let i = 0; i < 6; i++) rabbitAt(cam, out, 85.0 + (hh(i, 4) - 0.5) * 2.4, 25.2 - (t * 2.2 + i * 0.5) % 2.2, { hop: hopOf(t, 0.36, i * 0.2), ear: -0.5, panic: 0.7, look: 1 }, 0, 0.7);
      break;
    }
    case 18: { // two wings, flanking
      for (let i = 0; i < 8; i++) {
        const side = i % 2 ? 1 : -1, k = i / 8;
        rabbitAt(cam, out, 87.2 + side * (1.7 - 0.9 * ((t * 0.55 + k) % 1)), 24.2 - 1.2 * ((t * 0.55 + k) % 1), { hop: hopOf(t, 0.34, k), ear: -0.4, look: side < 0 ? 1 : -1, panic: 0.4 }, 0, 0.68);
      }
      napoleon(cam, out, 87.2, 23.0, [0, -1], { expr: "panic", tilt: -4 + 3 * wob(t, 3) });
      break;
    }
    case 19: { // the general's quote: Thiébault writes beside Napoleon by the coach
      stand(cam, out, { i: 17, o: THIEBAULT, okey: "thb" }, 84.4, 23.4, [0, -1], { expr: t > W.stagger - LEAD ? "smug" : "neutral", mode: "write", prop: "book" }, 0, 1.0);
      napoleon(cam, out, 86.0, 23.6, [-0.4, -0.2], { expr: t > W.forced - LEAD ? "pained" : "panic", mode: "stand" });
      coachAt(cam, out, 85.2, 20.6, 0.3, 0.4);
      break;
    }
    case 20: { // the neighbour cat by the food bag
      stand(cam, out, { i: 18, o: GIRL, okey: "girl" }, 78.8, 43.4, [0, 1], { expr: t > W.foodBag - LEAD ? "grin" : "smile", mode: "hold", prop: "bag" }, 0, 1.0);
      catAt(cam, out, 77.9, 42.2, (t * 0.9) % 1, t > W.foodBag - LEAD ? 1 : 0, 1.0);
      break;
    }
    case 21: { // they are not attacking: Napoleon pets a rabbit, carrot offered
      const pet = t > W.notAttack - LEAD;
      napoleon(cam, out, 58.2, 8.8, [0, 1], { expr: pet ? "smile_closed" : "smile", mode: "hold", prop: ["carrot", q(0.5 + 0.5 * wob(t, 1.1), 20)] });
      rabbitAt(cam, out, 57.4, 7.9, { hop: hopOf(t, 0.9), ear: 0.5, chew: 0.6 + 0.4 * wob(t, 4), look: 1 }, 0, 1.0);
      rabbitAt(cam, out, 59.0, 7.5, { hop: hopOf(t, 1.1, 0.3), ear: 0.3, look: -1 }, 0, 0.85);
      break;
    }
    case 22: { // David Chandler at his desk under a parasol
      stand(cam, out, { i: 19, o: CHANDLER, okey: "chan" }, 66.4, 44.4, [0, 1], { expr: t > W.understanding - LEAD ? "smile" : "neutral", mode: "write", prop: "book" }, 0, 1.05);
      stand(cam, out, { i: 20, o: MARSHAL, okey: "mr" }, 64.8, 45.6, [0.6, 1], { expr: t > W.generals - LEAD ? "pained" : "stern", facing: 1 }, 0, 0.95);
      if (t > W.understanding - LEAD) { const k = ramp(t, W.understanding, 0.4); out.fx.push({ key: `page${q(k, 12)}`, cw: 400, ch: 520, draw: (p) => fxPage(p, q(k, 12)), pos: { x: 67.4, y: 1.55, z: 43.9 }, w: 0.7 * k, h: 0.9 * k, rot: -0.06 }); }
      break;
    }
    case 23: { // ...better than most of his own generals: the page and a listening marshal
      stand(cam, out, { i: 19, o: { ...CHANDLER, hat: "none" }, okey: "chanS", }, 66.0, 45.2, [0, 1], { expr: "smug", mode: "point", prop: "book" }, 0, 1.05);
      stand(cam, out, { i: 20, o: MARSHAL, okey: "mr" }, 64.6, 44.0, [0.4, 1], { expr: t > W.generals - LEAD ? "shock" : "neutral", facing: 1 }, 0, 0.97);
      out.fx.push({ key: `page2|${q(t, 20)}`, cw: 400, ch: 520, draw: (p) => fxPage(p, 0.6 + 0.4 * Math.sin(t * 2)), pos: { x: 67.6, y: 1.5, z: 44.6 }, w: 0.66, h: 0.86, rot: -0.05 });
      break;
    }
    case 24: { // Napoleon conquers Europe: the field of standards
      napoleon(cam, out, 34.0, -9.8, [0, 1], { expr: t > W.conquered - LEAD ? "smug" : "stern", mode: t > W.conquered - LEAD ? "cheer" : "salute" });
      for (const [dx, dz, w] of [[-3.4, -2.4, 1.2], [3.2, -2.8, 1.1], [-5.6, -5.2, 1.0], [5.4, -5.6, 1.05]] as const) flag(out, "empire", 34 + dx, 2.4, -9.8 + dz, w);
      stand(cam, out, { i: 21, o: GUARD, okey: "g0" }, 32.0, -12.0, [0.5, 1], { expr: "stern", mode: "salute" }, 0, 0.94);
      stand(cam, out, { i: 22, o: GUARD, okey: "g1" }, 36.2, -12.2, [-0.5, 1], { expr: "stern", mode: "salute" }, 0, 0.94);
      horseAt(cam, out, 30.4, -6.2, (t * 0.4) % 1, 0, 1);
      horseAt(cam, out, 38.2, -5.4, (t * 0.4 + 0.4) % 1, 0, 0.95);
      break;
    }
    case 25: { // forced aboard: Napoleon on the coach step, rabbits jumping up
      coachAt(cam, out, 85.1, 20.8, 0.6, 0.7);
      napoleon(cam, out, 85.1, 22.6, [0, -0.5], { expr: t > W.forcedAboard - LEAD ? "pained" : "nervous", mode: "stand" }, 0.55, 0.95);
      for (let i = 0; i < 6; i++) rabbitAt(cam, out, 85.1 + (i < 3 ? -1 : 1) * (0.9 + 0.35 * (i % 3)), 24.0 - 0.35 * (i % 3), { hop: hopOf(t, 0.42, i * 0.18), ear: -0.4, look: i < 3 ? 1 : -1, panic: 0.5 }, 0, 0.62);
      break;
    }
    case 26: { // golden: Napoleon slumps in the coach; Berthier wipes his brow
      coachAt(cam, out, 85.1, 20.8, 0.15, 0.9);
      napoleon(cam, out, 85.1, 22.6, [0, 0.4], { expr: "dazed", mode: "sit", tilt: -6 + 2 * wob(t, 0.9) }, 0.5, 0.9);
      berthier(cam, out, 83.6, 23.4, [0.4, -0.3], { expr: "pained", mode: "hold", prop: "paper" }, 0, 0.95);
      break;
    }
    case 27: { // finale: the hat off, Napoleon among the rabbits, Berthier behind
      const hatless = t > W.conquered - LEAD;
      stand(cam, out, { i: 1, o: hatless ? NAPOLEON_BARE : NAPOLEON, okey: hatless ? "napb" : "nap" }, 85.4, 22.2, [0, 1],
        { tilt: 2, expr: t > W.twoKg - LEAD ? "pained" : "smile", mode: hatless ? "hold" : "stand", prop: hatless ? ["hat", 0] : null });
      berthier(cam, out, 87.0, 23.2, [0.5, 1], { expr: "laugh", tilt: 3 * wob(t, 2) }, 0, 0.94);
      swarm(cam, out, 85.4, 23.6, 8, t, 1.5, 12, 0.3);
      break;
    }
  }
  return out;
};
export { FPS, smooth };
