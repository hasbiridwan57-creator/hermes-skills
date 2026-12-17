// Our own flat 2D cartoon cast for "Perang Ember": bean-head medieval people (soldiers of Bologna and Modena,
// citizens, the Pope's champion and the Emperor's, a poet, a traveller), plus 2D effect and prop cards.
// Construction follows the bridge look (characters.md): superellipse heads, single-stroke limbs with ink-dot hands,
// thick-thin plum outline weighted away from the light, soft painted crescents, deadpan lidded eyes, no blush.
// Design space 600 x 1000 (people, soles at y = 975); the canvas transform scales it.
export const INK = "#241726";
export const SKIN = "#ffe2c2";
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e86e78";
type C3 = [number, number, number];
const SH_SKIN: C3 = [0.96, 0.86, 0.84];
const SH_CLOTH: C3 = [0.64, 0.66, 0.74];
const SH_FELT: C3 = [0.62, 0.62, 0.7];

export type Build = "adult" | "stout" | "kid";
/** hat kinds: helm = soldier dome helmet, kettle = wide-brim war hat, emperor = crown over a helm,
 *  hood = close medieval cap, laurel = poet's wreath, wimple = woman's headdress, none = bare head,
 *  bicorne = Napoleon's sideways two-corner hat, bicorneSmall = a marshal's, shako = a soldier's tall cap,
 *  bonnet = a lady's bonnet, straw = a farmer's hat, powder = a powdered wig, cap = a soft work cap */
export type Hat = "helm" | "kettle" | "emperor" | "hood" | "laurel" | "wimple" | "none"
  | "bicorne" | "bicorneSmall" | "shako" | "bonnet" | "straw" | "powder" | "cap" | null;
export type Outfit = {
  jacket: string; pants: string; boots: string; hat?: Hat; belt?: string | null; buttons?: string; spear?: boolean;
  moustache?: string; skin?: string; head?: number; hair?: string; dress?: string; build?: Build;
  shield?: string | null; shieldMark?: "cross" | "eagle" | "none"; trim?: string; cape?: string;
  sash?: string; epaulette?: string; collar?: string; breeches?: boolean; tail?: boolean; sideburns?: string;
};
type P2 = [number, number];

const rad = (d: number) => (d * Math.PI) / 180;
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
export const mul = (c: string, m: C3) => {
  const n = parseInt(c.slice(1), 16);
  const ch = (v: number, k: number) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0");
  return `#${ch((n >> 16) & 255, m[0])}${ch((n >> 8) & 255, m[1])}${ch(n & 255, m[2])}`;
};
export const shade = (c: string, k: number) => mul(c, [k, k, k]);
export const mix = (a: string, b: string, t: number) => {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t).toString(16).padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
};
const rnd = (seed: number, k: number) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const rotPts = (pts: P2[], a: number, cx: number, cy: number): P2[] =>
  pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
const rotAbout = (q: P2, a: number, c: P2): P2 => rotPts([q], a, c[0], c[1])[0];
const lerp2 = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const curve = (a: P2, k: P2, b: P2, n = 10): P2[] => {
  const c: P2 = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2], out: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    out.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]);
  }
  return out;
};

// ---------------- outfits ----------------
// Napoleonic palette: imperial staff in navy and gold, the guard in blue and white, ladies in empire dresses,
// farmers in browns, the historian in grey-green.
const NAPOLEON_NAVY = "#2c3f6e", GOLD = "#d8b04a", RED_SASH = "#b0392b";
export const NAPOLEON: Outfit = {
  jacket: NAPOLEON_NAVY, pants: "#efe8d8", boots: "#24201c", hat: "bicorne", belt: "#2a2622", buttons: GOLD,
  trim: GOLD, collar: GOLD, sash: RED_SASH, epaulette: GOLD, breeches: true, tail: true,
  moustache: undefined, hair: "#3a2a20", skin: "#ffe2c2",
};
export const NAPOLEON_BARE: Outfit = { ...NAPOLEON, hat: "none" };
export const BERTHIER: Outfit = { jacket: "#3a4a7a", pants: "#efe8d8", boots: "#24201c", hat: "bicorneSmall", buttons: "#e8d8a8", trim: "#e8d8a8", collar: "#e8d8a8", epaulette: "#e8d8a8", breeches: true, hair: "#5a4a3a", sideburns: "#5a4a3a" };
export const MARSHAL: Outfit = { ...BERTHIER, jacket: "#4a3a5a", hat: "bicorneSmall", trim: "#d8c8a0" };
export const GUARD: Outfit = { jacket: "#2f4f8a", pants: "#efe8d8", boots: "#24201c", hat: "shako", buttons: "#e8d8a8", trim: "#c8402f", breeches: true, moustache: "#3a2a1a" };
export const GENERAL: Outfit = { ...GUARD, hat: "bicorneSmall", jacket: "#26386a", trim: "#d8b04a", collar: "#d8b04a", epaulette: "#d8b04a" };
export const LADY: Outfit = { jacket: "#c8a0b0", pants: "#d8c8c0", boots: "#7a5a4a", hat: "bonnet", dress: "#d8b0bc", trim: "#f2e8e0", hair: "#5a4030" };
export const LADY2: Outfit = { ...LADY, dress: "#a8c0c8", jacket: "#8aa8b0", hat: "bonnet" };
export const FARMER: Outfit = { jacket: "#8a6a44", pants: "#5a5248", boots: "#3a2a1c", hat: "straw", belt: "#c9b28a" };
export const FARMER2: Outfit = { ...FARMER, hat: "cap", jacket: "#7a5a4a" };
export const COOK: Outfit = { jacket: "#e8e2d4", pants: "#8a7a6a", boots: "#3a2a1c", hat: "cap", trim: "#b0392b" };
export const GIRL: Outfit = { jacket: "#b07a5a", pants: "#6a5a4a", boots: "#4a3426", hat: "straw", dress: "#c08a68" };
export const CHANDLER: Outfit = { jacket: "#5a6a5a", pants: "#4a4e48", boots: "#3a2a1c", hat: "powder", belt: "#c9b28a", hair: "#d8d0c4" };
export const THIEBAULT: Outfit = { ...GENERAL, jacket: "#3a4a5a", build: "stout" };
export const NOBLE: Outfit = { jacket: "#6a3a4a", pants: "#efe8d8", boots: "#24201c", hat: "bicorneSmall", trim: "#e8d8a8", collar: "#e8d8a8", breeches: true, hair: "#4a3426" };
export const SKINS = [SKIN, "#f5c9a0", "#ecd0b6", "#c99067"];

export const guard = (v = 0): Outfit => ({ ...GUARD, skin: SKINS[v % 4], ...(v % 3 === 2 ? { moustache: "#2a201a" } : {}) });
export const lady = (v = 0): Outfit => (v % 2 ? LADY2 : LADY);
export const farmer = (v = 0): Outfit => ({ ...(v % 2 ? FARMER2 : FARMER), skin: SKINS[v % 4], ...(v % 3 === 1 ? { moustache: "#4a3426" } : {}) });

// ---------------- Pen ----------------
export class Pen {
  g: CanvasRenderingContext2D;
  ol = 12;
  rot: number[] | null = null;
  constructor(g: CanvasRenderingContext2D) { this.g = g; }
  P(x: number, y: number): P2 {
    if (!this.rot) return [x, y];
    const r = this.rot, a = r[0], cx = r[1], cy = r[2], dx = r.length > 3 ? r[3] : 0, dy = r.length > 4 ? r[4] : 0, c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s + dx, cy + (x - cx) * s + (y - cy) * c + dy];
  }
  path(pts: P2[], close: boolean) {
    const g = this.g;
    g.beginPath();
    pts.forEach((p, i) => { const [x, y] = this.P(p[0], p[1]); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    if (close) g.closePath();
  }
  poly(pts: P2[], fill: string | null, ol?: number) {
    const g = this.g, w = ol ?? this.ol;
    this.path(pts, true);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (w) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); }
  }
  ell(cx: number, cy: number, rx: number, ry: number, fill: string | null, ol?: number, a0 = 0, a1 = 360, rot = 0) {
    this.poly(ellPts(cx, cy, rx, ry, a0, a1, rot), fill, ol);
  }
  line(pts: P2[], fill: string, w: number, ink = true) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    if (ink) { this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * this.ol * 0.9; g.stroke(); }
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  stroke(pts: P2[], w: number, fill = INK) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, w: number, fill = INK) {
    const pts: P2[] = [];
    for (let i = 0; i <= 24; i++) pts.push([cx + rx * Math.cos(rad(a0 + ((a1 - a0) * i) / 24)), cy + ry * Math.sin(rad(a0 + ((a1 - a0) * i) / 24))]);
    this.stroke(pts, w, fill);
  }
  dot(cx: number, cy: number, r: number, fill = INK) {
    const [x, y] = this.P(cx, cy);
    this.g.beginPath(); this.g.arc(x, y, r, 0, Math.PI * 2); this.g.fillStyle = fill; this.g.fill();
  }
  clip(pts: P2[], fn: () => void) { const g = this.g; g.save(); this.path(pts, true); g.clip(); fn(); g.restore(); }
  shadedFill(pts: P2[], base: string, shadow: string, light: number, R: number, shift = 0.45, r0 = 1.05, r1 = 1.25) {
    const g = this.g, n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const [gx, gy] = this.P(cx + Math.cos(light) * shift * R, cy + Math.sin(light) * shift * R);
    const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r1 * R);
    gr.addColorStop(0, base); gr.addColorStop(r0 / r1, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  gradFill(pts: P2[], base: string, shadow: string, light: number, flat = 0.22) {
    const g = this.g, dx = Math.cos(light), dy = Math.sin(light), n = pts.length;
    let cx = 0, cy = 0, lo = Infinity, hi = -Infinity;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; const d = x * dx + y * dy; lo = Math.min(lo, d); hi = Math.max(hi, d); }
    const dc = cx * dx + cy * dy;
    const [ax, ay] = this.P(cx + dx * (hi - dc), cy + dy * (hi - dc)), [bx, by] = this.P(cx + dx * (lo - dc), cy + dy * (lo - dc));
    const gr = g.createLinearGradient(ax, ay, bx, by);
    gr.addColorStop(0, base); gr.addColorStop(flat, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  inkRing(pts: P2[], w0: number, thick: number, k = 0.45, col = INK) {
    const n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const out: P2[] = [], inn: P2[] = [];
    pts.forEach((q, i) => {
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
      let nx = b[1] - a[1], ny = a[0] - b[0];
      const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - thick));
      out.push([q[0] + nx * h, q[1] + ny * h]); inn.push([q[0] - nx * h, q[1] - ny * h]);
    });
    const g = this.g;
    const trace = (r: P2[]) => { r.forEach(([x0, y0], i) => { const [x, y] = this.P(x0, y0); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); };
    g.beginPath(); trace(out); trace(inn.reverse());
    g.fillStyle = col; g.fill("evenodd");
  }
  band(pts: P2[], fill: string, w: number, rim: number, cap: CanvasLineCap = "butt") {
    const g = this.g; g.lineCap = cap; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * rim; g.stroke();
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
    g.lineCap = "round";
  }
}

const ellPts = (cx: number, cy: number, rx: number, ry: number, a0 = 0, a1 = 360, rot = 0, n = 48): P2[] => {
  const r = rad(rot), pts: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n), x = rx * Math.cos(a), y = ry * Math.sin(a);
    pts.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]);
  }
  return pts;
};
const rrect = (x0: number, y0: number, x1: number, y1: number, r: number, n = 8): P2[] => {
  const pts: P2[] = [];
  for (const [cx, cy, a] of [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]])
    for (let i = 0; i <= n; i++) pts.push([cx + r * Math.cos(rad(a + (90 * i) / n)), cy + r * Math.sin(rad(a + (90 * i) / n))]);
  return pts;
};
const taper = (p: Pen, a: P2, b: P2, wa: number, wb: number, col = INK) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  p.poly([[a[0] + nx * wa / 2, a[1] + ny * wa / 2], [b[0] + nx * wb / 2, b[1] + ny * wb / 2],
    [b[0] - nx * wb / 2, b[1] - ny * wb / 2], [a[0] - nx * wa / 2, a[1] - ny * wa / 2]], col, 0);
  p.dot(a[0], a[1], wa / 2, col); p.dot(b[0], b[1], wb / 2, col);
};

// ---------------- contours ----------------
export type Blob = { a: number; b: number; nTop: number; nBot: number; egg: number; asym: number; rot: number; noise: number; seed: number };
export const blobPts = (cx: number, cy: number, B: Blob, n = 72): P2[] => {
  const ph = [rnd(B.seed, 11), rnd(B.seed, 12), rnd(B.seed, 13)].map((v) => v * Math.PI * 2);
  const pts: P2[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? B.nTop : B.nBot);
    let X = Math.sign(c) * Math.abs(c) ** e;
    const Y = Math.sign(s) * Math.abs(s) ** e;
    X *= (1 + B.egg * Y) * (1 + B.asym * Math.sign(X));
    const r = 1 + B.noise * (Math.cos(2 * t + ph[0]) + 0.7 * Math.cos(3 * t + ph[1]) + 0.5 * Math.cos(4 * t + ph[2]));
    const x = B.a * X * r, y = B.b * Y * r;
    pts.push([cx + x * Math.cos(B.rot) - y * Math.sin(B.rot), cy + x * Math.sin(B.rot) + y * Math.cos(B.rot)]);
  }
  return pts;
};
export const headBlob = (seed: number, a = 118, facing = 0): Blob => ({
  a, b: a * (0.94 + 0.08 * (rnd(seed, 1) - 0.5)),
  nTop: 1.75 + 0.3 * (rnd(seed, 2) - 0.5), nBot: 2.3 + 0.3 * (rnd(seed, 3) - 0.5),
  egg: -0.12 + 0.06 * (rnd(seed, 4) - 0.5),
  asym: (0.06 + 0.04 * rnd(seed, 5)) * (facing || (rnd(seed, 6) < 0.5 ? -1 : 1)),
  rot: rad(8 * (rnd(seed, 7) - 0.5)), noise: 0.008, seed,
});
export const thickAngle = (light: number) => Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));
const DEF_LIGHT = rad(-120);

// ---------------- faces ----------------
export type Expr = "neutral" | "stern" | "grin" | "laugh" | "whistle" | "nervous" | "shock" | "relief" | "relief_open" | "dazed"
  | "pained" | "smile" | "smile_closed" | "smug" | "panic" | "sly";
type EyeK = "dot" | "small" | "lid" | "slit" | "happy" | "dash" | "squeeze" | "shock" | "shockHalf" | "spiral";
type MouthK = "dash" | "frown" | "smirk" | "smile" | "smileWide" | "grin" | "laugh" | "o" | "O" | "wave" | "teeth";
const FACE: Record<Expr, { eye: [EyeK, EyeK]; brow: [number, number]; mouth: MouthK }> = {
  neutral: { eye: ["lid", "lid"], brow: [0, -1], mouth: "dash" },
  stern: { eye: ["lid", "lid"], brow: [3, -2], mouth: "frown" },
  grin: { eye: ["happy", "happy"], brow: [-3, -3], mouth: "grin" },
  laugh: { eye: ["squeeze", "squeeze"], brow: [-4, -4], mouth: "laugh" },
  whistle: { eye: ["dash", "dash"], brow: [-2, -4], mouth: "o" },
  nervous: { eye: ["small", "small"], brow: [-3, 2], mouth: "wave" },
  shock: { eye: ["shock", "shock"], brow: [-7, -6], mouth: "O" },
  relief: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "smileWide" },
  relief_open: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "grin" },
  dazed: { eye: ["spiral", "spiral"], brow: [-3, 2], mouth: "wave" },
  pained: { eye: ["squeeze", "lid"], brow: [-3, 2], mouth: "teeth" },
  smile: { eye: ["dot", "dot"], brow: [0, -1], mouth: "smirk" },
  smile_closed: { eye: ["happy", "happy"], brow: [0, -1], mouth: "smile" },
  smug: { eye: ["lid", "lid"], brow: [-2, 1], mouth: "smirk" },
  panic: { eye: ["shock", "small"], brow: [-8, 3], mouth: "wave" },
  sly: { eye: ["lid", "small"], brow: [-1, 2], mouth: "smirk" },
};
const halfLid = (k: EyeK): EyeK => (k === "dot" || k === "small" ? "lid" : k === "lid" ? "slit" : k === "shock" ? "shockHalf" : k);
const eyeKind = (k: EyeK, lid: number): EyeK =>
  lid >= 1 && k !== "happy" && k !== "squeeze" && k !== "spiral" ? "dash" : lid > 0 ? halfLid(k) : k;
const lidOf = (b: boolean | number | undefined) => (b === true ? 1 : Number(b) || 0);

const eye = (p: Pen, kind: EyeK, x: number, ey: number, u: number, side: number, look: number, skin: string) => {
  const lx = x + look * 3 * u, lw = 3.8 * u;
  switch (kind) {
    case "dot": p.ell(lx, ey, 3.8 * u, 5.5 * u, INK, 0); break;
    case "small": p.ell(lx, ey, 3 * u, 4.4 * u, INK, 0); break;
    case "lid": p.ell(lx, ey - u, 7 * u, 6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey - u], [x + 9 * u, ey - u]], lw); break;
    case "slit": p.ell(lx, ey, 7 * u, 2.6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey], [x + 9 * u, ey]], lw); break;
    case "happy": p.arc(x, ey + 3 * u, 8 * u, 6 * u, 200, 340, lw); break;
    case "dash": p.stroke([[x - 8.5 * u, ey], [x + 8.5 * u, ey]], lw); break;
    case "squeeze": p.stroke([[x + 6 * u * side, ey - 5 * u], [x - 6 * u * side, ey], [x + 6 * u * side, ey + 5 * u]], lw); break;
    case "shock": case "shockHalf":
      p.ell(x, ey, 11 * u, 11 * u, WHITE, 2.6 * u); p.dot(lx - side * 1.5 * u, ey + 1.5 * u, 3 * u);
      if (kind === "shockHalf") { p.ell(x, ey, 11 * u, 11 * u, skin, 0, 180, 360); p.stroke([[x - 11 * u, ey], [x + 11 * u, ey]], 2.6 * u); }
      break;
    default: {
      const s: P2[] = [];
      for (let t = 1; t < 15; t++) s.push([x + Math.cos(t * 0.9) * t * 0.55 * u, ey + Math.sin(t * 0.9) * t * 0.55 * u]);
      p.stroke(s, 2.4 * u);
    }
  }
};
const dmouth = (p: Pen, mx: number, y: number, rx: number, ry: number, u: number, tongue = false) => {
  p.ell(mx, y, rx, ry, MOUTH, 0, 0, 180);
  p.clip([[mx - rx, y], [mx + rx, y], [mx + rx, y + 3 * u], [mx - rx, y + 3 * u]], () => p.ell(mx, y, rx, ry, WHITE, 0, 0, 180));
  if (tongue) p.ell(mx + 2 * u, y + 0.62 * ry, 0.4 * rx, 0.28 * ry, TONGUE, 0);
  p.ell(mx, y, rx, ry, null, 3 * u, 0, 180);
};
const mouth = (p: Pen, kind: MouthK, mx: number, my: number, u: number, k = 1) => {
  const mw = 4 * u;
  switch (kind) {
    case "dash": p.stroke([[mx - 5.5 * u * k, my], [mx + 5.5 * u * k, my - 0.8 * u]], mw); break;
    case "frown": p.arc(mx, my + 3 * u, 6.5 * u * k, 3.5 * u, 200, 340, mw); break;
    case "smirk": p.arc(mx + u, my - 3 * u, 7 * u * k, 4 * u, 10, 150, mw); break;
    case "smile": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); break;
    case "smileWide": p.arc(mx, my - 4 * u, 11 * u * k, 6 * u, 15, 165, mw); break;
    case "grin": dmouth(p, mx, my - u, 12 * u * k, 8 * u, u); break;
    case "laugh": dmouth(p, mx, my, 16 * u * k, 11 * u, u, true); break;
    case "o": p.ell(mx + 4 * u, my, 3.5 * u, 4 * u, MOUTH, 2.8 * u); break;
    case "O": p.ell(mx, my + 2 * u, 9 * u * k, 11 * u, MOUTH, 3.2 * u); break;
    case "wave": { const s: P2[] = []; for (let i = 0; i <= 12; i++) s.push([mx - 9 * u * k + i * 1.5 * u * k, my + 1.5 * u * Math.sin(i * 1.3)]); p.stroke(s, 3 * u); break; }
    case "teeth":
      p.poly([[mx - 12 * u * k, my - 4 * u], [mx + 12 * u * k, my - 4 * u], [mx + 11 * u * k, my + 4 * u], [mx - 11 * u * k, my + 4 * u]], WHITE, 3 * u);
      for (const j of [-1, 0, 1]) p.stroke([[mx + j * 6 * u * k, my - 4 * u], [mx + j * 6 * u * k, my + 4 * u]], 1.5 * u);
      break;
  }
};
const faceFront = (p: Pen, cx: number, cy: number, W: number, expr: Expr, facing: number, look: number, lid: number, brim: boolean,
  skin: string, moustache?: string, stout = false) => {
  const u = W / 100, F = FACE[expr], fx = cx + 7 * u * facing;
  const ex = (F.eye[0] === "shock" ? 12 : 13) * u, ey = cy;
  for (const side of [-1, 1]) {
    const x = fx + side * ex;
    const kind = eyeKind(F.eye[(facing ? side === facing : side > 0) ? 1 : 0], lid);
    eye(p, kind, x, ey, u, side, look, skin);
    const [dI, dO] = F.brow, by = ey - (brim ? 17 : 20) * u;
    if (kind === "shock" || kind === "shockHalf") p.arc(x, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
    else taper(p, [x - side * 8.5 * u, by + dI * u], [x + side * 8.5 * u, by + dO * u], 5 * u, 2.5 * u);
  }
  const mx = cx + 8 * u * facing, my = cy + 20 * u;
  mouth(p, F.mouth, mx, my, u);
  if (moustache) for (const s of [-1, 1])
    taper(p, [mx + s * 1.5 * u, cy + 12.5 * u], [mx + s * (stout ? 19 : 15) * u, cy + (stout ? 10.5 : 15) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
};
const faceSide = (p: Pen, hx: number, hy: number, W: number, expr: Expr, lid: number, brim: boolean, skin: string, moustache?: string, stout = false) => {
  const u = W / 100, F = FACE[expr], ex = hx + 27 * u, ey = hy;
  const kind = eyeKind(F.eye[1], lid);
  eye(p, kind, ex, ey, u, 1, 0.6, skin);
  const by = ey - (brim ? 17 : 20) * u, [dI, dO] = F.brow;
  if (kind === "shock" || kind === "shockHalf") p.arc(ex, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
  else taper(p, [ex + 8 * u, by + dI * u], [ex - 7 * u, by - u + dO * u], 5 * u, 2.5 * u);
  p.stroke([[hx + 44 * u, hy + 4 * u], [hx + 47.5 * u, hy + 9 * u], [hx + 43 * u, hy + 10 * u]], 3 * u);
  mouth(p, F.mouth, hx + 33 * u, hy + 21 * u, u, 0.62);
  if (moustache) taper(p, [hx + 41 * u, hy + 13.5 * u], [hx + 25 * u, hy + (stout ? 11.5 : 16) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
};

// ---------------- headgear ----------------
/** Napoleonic headgear by kind. bicorne = Napoleon's sideways two-corner hat (wide with two horns from the
 *  front, a slim peak from the side), bicorneSmall = a marshal's plainer one, shako = guard cap with plate and
 *  plume, bonnet = lady's bonnet, straw = farmer's hat, powder = powdered wig, cap = soft work cap. */
const hatOn = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, light: number, seed: number, facing: number, side: boolean) => {
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, ow = 0.85 * 5 * u;
  const a = H.rot + rad(4 * (rnd(seed, 20) - 0.5));
  const R = (pts: P2[]) => rotPts(pts, a, cx, hc);
  const kind = o.hat;
  if (!kind || kind === "none") return;
  if (kind === "bicorne" || kind === "bicorneSmall") {
    // worn SIDEWAYS (en bataille): from the front a wide black crescent, its two soft peaks up and out and a low
    // dip at the centre, the brim line kept above the eyes; from the side a slim leaf.
    const big = kind === "bicorne";
    const black = big ? "#262430" : "#2c2a34";
    const hw = (big ? 104 : 80) * u, hh = (big ? 54 : 46) * u;
    const y0 = hc - 20 * u;                                  // the brim's lowest point: above the eyes
    if (side) {
      const leaf: P2[] = [[cx - 26 * u, y0 + 6 * u], [cx - 12 * u, y0 - hh * 1.0], [cx + 10 * u, y0 - hh * 0.85], [cx + 32 * u, y0 + 4 * u], [cx + 8 * u, y0 + 12 * u]];
      p.shadedFill(R(leaf), black, mul(black, [0.6, 0.6, 0.7]), light, 32 * u, 0.4);
      p.poly(R(leaf), null, ow);
      p.band(R([[cx - 14 * u, y0 + 4 * u], [cx + 22 * u, y0 + 3 * u]]), "#d8b04a", 3.4 * u, 1 * u);
    } else {
      const shape: P2[] = [
        [cx - hw, y0 - 2 * u], [cx - hw * 0.82, y0 - hh * 0.55], [cx - hw * 0.58, y0 - hh * 0.9],
        [cx - hw * 0.3, y0 - hh * 0.66], [cx, y0 - hh * 0.58],
        [cx + hw * 0.3, y0 - hh * 0.66], [cx + hw * 0.58, y0 - hh * 0.9], [cx + hw * 0.82, y0 - hh * 0.55], [cx + hw, y0 - 2 * u],
        [cx + hw * 0.56, y0 + 4 * u], [cx, y0 + 8 * u], [cx - hw * 0.56, y0 + 4 * u],
      ];
      p.shadedFill(R(shape), black, mul(black, [0.62, 0.62, 0.72]), light, hw, 0.4);
      p.poly(R(shape), null, ow);
      // gold braid along the brim, a tricolour cockade above it
      p.band(R([[cx - hw * 0.84, y0 + 1 * u], [cx - hw * 0.4, y0 + 6 * u], [cx, y0 + 6 * u], [cx + hw * 0.4, y0 + 6 * u], [cx + hw * 0.84, y0 + 1 * u]]), "#d8b04a", 3.2 * u, 1.0 * u);
      const ck = 5.6 * u;
      p.ell(cx + 12 * u, y0 - hh * 0.22, ck, ck, "#f2ecdc", 1.6 * u);
      p.ell(cx + 12 * u, y0 - hh * 0.22, ck * 0.6, ck * 0.6, "#2f4f8a", 0);
      p.ell(cx + 12 * u - ck * 0.18, y0 - hh * 0.22 - ck * 0.12, ck * 0.26, ck * 0.26, "#c8402f", 0);
    }
  } else if (kind === "shako") {
    const yb = crown + 0.3 * HH, hh = 0.8 * HH, wb = 46 * u;
    const body: P2[] = [[cx - wb, yb], [cx - wb * 0.94, yb - hh * 0.8], [cx - wb * 0.6, yb - hh], [cx + wb * 0.6, yb - hh], [cx + wb * 0.94, yb - hh * 0.8], [cx + wb, yb]];
    p.shadedFill(R(body), "#2a3050", mul("#2a3050", [0.6, 0.6, 0.72]), light, wb, 0.42);
    p.poly(R(body), null, ow);
    p.band(R([[cx - wb * 1.02, yb - hh * 0.84], [cx + wb * 1.02, yb - hh * 0.84]]), "#efe8d8", 4 * u, 1.2 * u);
    // brass plate + plume
    p.poly(R([[cx - 10 * u, yb - hh * 0.5], [cx + 10 * u, yb - hh * 0.5], [cx + 8 * u, yb - hh * 0.15], [cx - 8 * u, yb - hh * 0.15]]), "#d8b04a", 1.8 * u);
    p.ell(cx + 30 * u, yb - hh * 0.98, 5 * u, 16 * u, "#c8402f", 2 * u, 0, 360, 14);
  } else if (kind === "bonnet") {
    const cloth = o.trim ?? "#f2e8e0";
    // a shallow straw bonnet: brim ellipse behind the head, ribbon under the chin
    p.shadedFill(R(ellPts(cx - 4 * u, crown + 0.34 * HH, 70 * u, 26 * u, 0, 360, 0, 40)), mul(cloth, [0.9, 0.82, 0.74]), mul(cloth, [0.6, 0.52, 0.5]), light, 70 * u, 0.4);
    p.poly(R(ellPts(cx - 4 * u, crown + 0.34 * HH, 70 * u, 26 * u, 0, 360, 0, 40)), null, ow);
    const dome: P2[] = [];
    for (let i = 0; i <= 16; i++) { const t = Math.PI + (i / 16) * Math.PI; dome.push([cx + 44 * u * Math.cos(t), crown + 0.2 * HH + 34 * u * Math.sin(t)]); }
    dome.push([cx + 44 * u, crown + 0.34 * HH], [cx - 44 * u, crown + 0.34 * HH]);
    p.shadedFill(R(dome), mul(cloth, [0.96, 0.9, 0.86]), mul(cloth, [0.66, 0.58, 0.56]), light, 44 * u, 0.4);
    p.poly(R(dome), null, ow);
    if (o.hair) p.shadedFill(R(ellPts(cx - 30 * u, crown + 0.62 * HH, 24 * u, 30 * u, 60, 260)), o.hair, mul(o.hair, SH_FELT), light, 24 * u);
    p.band(R([[cx - 34 * u, crown + 0.6 * HH], [cx - 20 * u, crown + 1.05 * HH]]), mul(cloth, [0.86, 0.8, 0.78]), 4 * u, 1.1 * u);
  } else if (kind === "straw") {
    const straw = "#e0c070";
    p.shadedFill(R(ellPts(cx, crown + 0.42 * HH, 86 * u, 20 * u, 0, 360, 0, 40)), straw, mul(straw, [0.62, 0.55, 0.5]), light, 86 * u, 0.4);
    p.poly(R(ellPts(cx, crown + 0.42 * HH, 86 * u, 20 * u, 0, 360, 0, 40)), null, ow);
    const dome: P2[] = [];
    for (let i = 0; i <= 16; i++) { const t = Math.PI + (i / 16) * Math.PI; dome.push([cx + 46 * u * Math.cos(t), crown + 0.32 * HH + 30 * u * Math.sin(t)]); }
    dome.push([cx + 46 * u, crown + 0.44 * HH], [cx - 46 * u, crown + 0.44 * HH]);
    p.shadedFill(R(dome), mul(straw, [0.96, 0.92, 0.8]), mul(straw, [0.68, 0.6, 0.5]), light, 46 * u, 0.4);
    p.poly(R(dome), null, ow);
    p.band(R([[cx - 44 * u, crown + 0.4 * HH], [cx + 44 * u, crown + 0.4 * HH]]), "#8a5a3a", 5 * u, 1.1 * u);
  } else if (kind === "powder") {
    // a powdered wig: white cap with two side rolls and a queue
    const wig = "#efe9de";
    const cap: P2[] = [];
    for (let i = 0; i <= 20; i++) { const t = Math.PI + (i / 20) * Math.PI; cap.push([cx + 58 * u * Math.cos(t), crown + 0.3 * HH + 40 * u * Math.sin(t)]); }
    cap.push([cx + 56 * u, crown + 0.42 * HH], [cx - 56 * u, crown + 0.42 * HH]);
    p.shadedFill(R(cap), wig, mul(wig, [0.66, 0.66, 0.72]), light, 58 * u, 0.4);
    p.poly(R(cap), null, ow);
    p.ell(cx - 50 * u, crown + 0.66 * HH, 9 * u, 14 * u, mul(wig, [0.94, 0.92, 0.9]), 2 * u);
    p.band(R([[cx - 40 * u, crown + 0.34 * HH], [cx + 40 * u, crown + 0.34 * HH]]), "#c8c0b4", 4 * u, 1 * u);
  } else if (kind === "cap") {
    const cap = o.hat === "cap" ? "#e8e2d4" : "#6a5640";
    const dome: P2[] = [];
    for (let i = 0; i <= 16; i++) { const t = Math.PI + (i / 16) * Math.PI; dome.push([cx + 52 * u * Math.cos(t), crown + 0.3 * HH + 34 * u * Math.sin(t)]); }
    dome.push([cx + 50 * u, crown + 0.36 * HH], [cx - 50 * u, crown + 0.36 * HH]);
    p.shadedFill(R(dome), cap, mul(cap, SH_FELT), light, 52 * u, 0.4);
    p.poly(R(dome), null, ow);
  }
};

// ---------------- bodies ----------------
export type Arms = [P2[], P2[], P2[]];
export type Prop = null | "paper" | "book" | "pen" | "scroll" | "musket" | "sword" | "carrot" | "bag"
  | ["rabbit", number] | ["hat", number] | ["carrot", number] | ["paper", number];

const BUILD: Record<Build, { a: number; torso: number; legs: number; tw: number }> = {
  adult: { a: 118, torso: 1.1, legs: 1.4, tw: 0.8 },
  stout: { a: 118, torso: 1.15, legs: 1.32, tw: 0.92 },
  kid: { a: 112, torso: 0.85, legs: 1.0, tw: 0.72 },
};
export type FrontOpts = {
  phase?: number; expr?: Expr; mode?: "march" | "stroll" | "stand" | "sit" | "fall" | "aim" | "salute" | "cheer" | "type" | "write" | "kneel" | "lean" | "hold" | "point" | "shrug";
  look?: number; blink?: boolean | number; lift?: number;
  prop?: Prop; tilt?: number; headTilt?: number; wave?: number;
  light?: number; facing?: -1 | 0 | 1; seed?: number;
};
const footStroke = (p: Pen, a: P2, b: P2, w: number, col: string) => {
  if (col !== INK) p.stroke([a, b], w + 3, INK);
  p.stroke([a, b], w, col);
};

/** the musket (flintlock) held around (cx, cy), length bl, tilted by ang (deg, 0 = upright): stock, barrel,
 *  lock plate, trigger guard, ramrod, and a bayonet-free muzzle. */
export const drawMusket = (p: Pen, cx: number, cy: number, bl: number, ang = 0) => {
  // design units: the butt is at (0, 0), the muzzle at (0, -bl); ang tilts it (deg, clockwise positive)
  const R = (pts: P2[]) => rotPts(pts, rad(ang), cx, cy);
  const wood = "#7a4c28", iron = "#5a5e66", brass = "#c8a04a", bw = Math.max(2.2, bl * 0.016);
  // stock: wide butt, tapering wrist, then the fore-end under the barrel
  p.poly(R([[cx - bw * 1.6, cy - bl * 0.05], [cx + bw * 1.2, cy - bl * 0.06], [cx + bw * 0.7, cy - bl * 0.2], [cx - bw * 0.6, cy - bl * 0.2]]), wood, 1.6);
  p.poly(R([[cx - bw * 1.6, cy], [cx + bw * 1.2, cy - bl * 0.01], [cx + bw * 1.2, cy - bl * 0.06], [cx - bw * 1.6, cy - bl * 0.05]]), "#5a3a20", 1.2);
  p.poly(R([[cx - bw * 0.6, cy - bl * 0.2], [cx + bw * 0.7, cy - bl * 0.2], [cx + bw * 0.4, cy - bl * 0.62], [cx - bw * 0.8, cy - bl * 0.62]]), wood, 1.6);
  // barrel
  p.band(R([[cx - bw * 0.2, cy - bl * 0.2], [cx + bw * 0.1, cy - bl * 0.92]]), iron, bw * 0.9, 0.8);
  p.dot(cx + bw * 0.02, cy - bl * 0.95, bw * 0.7, iron);
  // lock plate, hammer, trigger guard
  p.poly(R([[cx - bw * 0.2, cy - bl * 0.06], [cx + bw * 1.1, cy - bl * 0.08], [cx + bw * 1.0, cy - bl * 0.16], [cx - bw * 0.3, cy - bl * 0.14]]), brass, 1.0);
  p.stroke(R([[cx + bw * 0.8, cy - bl * 0.1], [cx + bw * 1.5, cy - bl * 0.18], [cx + bw * 1.1, cy - bl * 0.26]]), bw * 0.6, iron);
  p.arc(cx + bw * 0.2, cy - bl * 0.13, bw * 1.2, bw * 0.7, 0, 160, bw * 0.45, brass);
  // ramrod under the barrel
  p.stroke(R([[cx + bw * 0.3, cy - bl * 0.5], [cx + bw * 0.1, cy - bl * 0.9]]), bw * 0.35, "#d8c8a8");
};

/** a carrot (the rabbits' dinner): orange tapered root, green fronds */
export const drawCarrot = (p: Pen, cx: number, cy: number, s: number, tilt = 0) => {
  const R = (pts: P2[]) => rotPts(pts, rad(tilt), cx, cy);
  p.poly(R([[cx - 5 * s, cy - 14 * s], [cx + 5 * s, cy - 14 * s], [cx + 1.5 * s, cy + 16 * s], [cx - 1.5 * s, cy + 16 * s]]), "#e8842e", 2.4 * s);
  for (const [dx, a] of [[-2, -30], [0, 0], [2, 26]] as const) {
    const b = rad(a - 90);
    p.ell(cx + dx * s + Math.cos(b) * 8 * s, cy - 18 * s + Math.sin(b) * 8 * s, 3 * s, 9 * s, "#5a8a3a", 1.6 * s, 0, 360, a + 90);
  }
  for (let i = 0; i < 3; i++) p.stroke(R([[cx - 3 * s, cy - 6 * s + i * 7 * s], [cx + 2 * s, cy - 8 * s + i * 7 * s]]), 1.4 * s, "#b85a1c");
};

/** a paper bag of groceries (the neighbour-cat analogy), crumpled top */
export const drawBag = (p: Pen, cx: number, cy: number, s: number) => {
  p.poly([[cx - 18 * s, cy - 16 * s], [cx + 18 * s, cy - 16 * s], [cx + 21 * s, cy + 22 * s], [cx - 21 * s, cy + 22 * s]], "#d8b878", 2.6 * s);
  p.poly([[cx - 18 * s, cy - 16 * s], [cx - 8 * s, cy - 24 * s], [cx + 2 * s, cy - 17 * s], [cx + 12 * s, cy - 25 * s], [cx + 18 * s, cy - 16 * s]], "#c8a868", 2.2 * s);
  p.stroke([[cx - 10 * s, cy - 4 * s], [cx + 10 * s, cy - 6 * s]], 1.8 * s, "#a88448");
  p.stroke([[cx - 11 * s, cy + 8 * s], [cx + 9 * s, cy + 6 * s]], 1.8 * s, "#a88448");
};

export const bodyFront = (p: Pen, o: Outfit, opts: FrontOpts) => {
  const { phase = 0, expr = "neutral", mode = "march", look = 0, blink = false, lift = 60, prop = null, tilt = 0, headTilt = 0, wave,
    light = DEF_LIGHT, facing = 0, seed = 1 } = opts;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H = headBlob(seed, Bd.a, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const tall = (1 + Bd.torso + Bd.legs) * HH, sole = 975;
  const bob = mode === "march" ? 0.025 * tall * Math.cos(2 * two * phase) : mode === "stroll" ? 0.015 * tall * Math.cos(2 * two * phase) : mode === "stand" || mode === "hold" ? 0.006 * tall * Math.cos(two * phase) : 0;
  const torsoBot = mode === "sit" ? sole - 0.2 * HH : mode === "kneel" ? sole - 0.55 * HH : sole - Bd.legs * HH + bob;
  const chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u;
  const legCol = mix(o.pants, INK, 0.55), armCol = mix(o.jacket, INK, 0.5), footCol = o.boots;
  const legW = 5.8 * u, footW = 7.5 * u;
  p.rot = null;
  if (mode === "sit") {
    for (const side of [-1, 1]) {
      const h: P2 = [300 + side * 15 * u, hipY], k: P2 = [300 + side * 36 * u, hipY + 0.2 * HH], f: P2 = [300 + side * 44 * u, sole - 8 * u];
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, [f[0] - side * 2 * u, f[1]], [f[0] + side * 12 * u, f[1] - 5 * u], footW, footCol);
    }
  } else if (mode === "kneel") {
    for (const side of [-1, 1]) {
      const h: P2 = [300 + side * 15 * u, hipY], k: P2 = [300 - 10 * u, sole - 26 * u], f: P2 = [300 + (side < 0 ? -34 : 40) * u, sole - 8 * u];
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, [f[0] - 3 * u, f[1]], [f[0] + 13 * u, f[1]], footW, footCol);
    }
  } else if (mode === "fall") {
    const legs: [P2, P2, P2][] = [
      [[300 - 15 * u, hipY], [300 - 46 * u, hipY + 0.5 * HH], [300 - 70 * u, hipY + 0.72 * HH]],
      [[300 + 15 * u, hipY], [300 + 50 * u, hipY + 0.45 * HH], [300 + 76 * u, hipY + 0.22 * HH]],
    ];
    legs.forEach(([h, k, f], i) => {
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, f, [f[0] + (i ? 14 : -14) * u, f[1] + (i ? -6 : 4) * u], footW, footCol);
    });
  } else if (o.dress) {
    for (const side of [-1, 1]) {
      const fx = 300 + side * 12 * u, fy = sole - 4 * u;
      p.stroke([[fx, sole - 0.4 * HH], [fx + side * u, fy]], legW, legCol);
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * 12 * u, fy + u], footW, footCol);
    }
  } else {
    const L = mode === "march" ? lift * 1.25 : mode === "stroll" ? lift * 0.55 : 0;
    for (const [side, ph] of [[-1, 0], [1, 0.5]] as const) {
      const up = Math.max(0, Math.sin(two * (phase + ph))) * L;
      const hx = 300 + side * 15 * u, fx = 300 + side * 22 * u, fy = sole - 4 * u - up;
      const k: P2 = [(hx + fx) / 2 + side * (1.5 * u + up * 0.16), (hipY + fy) / 2 - up * 0.08];
      p.stroke(curve([hx, hipY], k, [fx, fy]), legW, legCol);
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u], footW, footCol);
    }
  }
  const sway = mode === "march" ? 1.6 * Math.sin(two * phase) : mode === "stroll" ? 1.0 * Math.sin(two * phase) : mode === "stand" || mode === "hold" ? 0.8 * Math.sin(two * phase) : 0;
  const A = tilt + sway;
  p.rot = A ? [rad(A), 300, hipY] : null;
  const dress = !!o.dress && mode !== "sit" && mode !== "fall";
  if (o.dress) { // ladies wear a long empire gown: the skirt is a wide bell to the hem
    const D: Blob = { a: 0.56 * W, b: 0.52 * ((sole - 0.1 * HH) - (chin - 0.1 * HH)), nTop: 2.1, nBot: 3.2, egg: 0.3, asym: 0.03 * facing, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(300, sole - 0.1 * HH - D.b, D);
    p.gradFill(dp, o.dress!, mul(o.dress!, SH_CLOTH), light);
    p.inkRing(dp, ow, thick);
    p.band([[300 - 0.3 * W, chin + 1.1 * HH], [300 + 0.3 * W, chin + 1.1 * HH]], o.trim ?? "#f2e8e0", 5 * u, 1.2 * u);
  }
  const T: Blob = { a: ((Bd.tw / 2) * W) / 1.06, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: o.build === "stout" ? 0.17 : 0.12,
    asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const sh = (side: number): P2 => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const hang = (side: number, fwd: number): [P2, P2, P2] => {
    const S = sh(side), ex = tcx + side * (1.12 * T.a + 4 * u);
    const hx = ex + side * 3 * u - side * 6 * u * Math.max(0, fwd) + side * 4 * u * Math.max(0, -fwd);
    return [S, [ex, S[1] + 0.48 * HH], [hx, chin + 1.04 * HH - Math.abs(fwd) * 9 * u]];
  };
  const sw = mode === "march" || mode === "stroll" ? Math.sin(two * phase) : mode === "stand" || mode === "hold" ? 0.35 * Math.sin(two * phase) : 0;
  const spear = !!o.spear && (mode === "march" || mode === "stand" || mode === "hold" || mode === "stroll" || mode === "cheer");
  // the spear: a long pole from below the feet up past the head, iron head + pennant at the top
  const P0: P2 = [300 + 52 * u, 985], P1: P2 = [300 + 74 * u, crown - 1.05 * HH];
  type Arm = { pts: [P2, P2, P2]; front: boolean };
  const arms: Arm[] = [];
  if (mode === "sit") for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.1 * T.a + 6 * u), sh(side)[1] + 0.4 * HH], [tcx + side * (1.2 * T.a + 10 * u), torsoBot + 0.04 * HH]], front: false });
  else if (mode === "fall") for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.15 * T.a + 12 * u), sh(side)[1] - 0.25 * HH], [tcx + side * (1.3 * T.a + 24 * u), sh(side)[1] - 0.68 * HH]], front: false });
  else if (mode === "salute") arms.push({ pts: [sh(-1), [tcx - 0.6 * T.a, chin + 0.3 * HH], [300 - 20 * u, chin - 0.15 * HH]], front: false }, { pts: [sh(1), [tcx + 1.1 * T.a + 10 * u, chin - 0.1 * HH], [300 + 18 * u, chin - 0.55 * HH]], front: true });
  else if (mode === "cheer") arms.push({ pts: [sh(-1), [tcx - 1.2 * T.a - 8 * u, chin - 0.1 * HH], [tcx - 1.3 * T.a - 14 * u, chin - 0.9 * HH]], front: false }, { pts: [sh(1), [tcx + 1.2 * T.a + 8 * u, chin - 0.1 * HH], [tcx + 1.3 * T.a + 14 * u, chin - 0.9 * HH]], front: false });
  else if (mode === "aim") arms.push({ pts: [sh(-1), [tcx - 0.9 * T.a, chin + 0.2 * HH], [tcx + 0.2 * T.a, chin + 0.35 * HH]], front: true }, { pts: [sh(1), [tcx + 1.0 * T.a, chin + 0.15 * HH], [tcx + 0.3 * T.a, chin + 0.3 * HH]], front: true });
  else if (mode === "write") arms.push({ pts: [sh(-1), [tcx - 0.9 * T.a, torsoBot - 0.1 * HH], [tcx - 0.25 * T.a, torsoBot - 0.25 * HH]], front: true }, { pts: [sh(1), [tcx + 0.95 * T.a, torsoBot - 0.05 * HH], [tcx + 0.3 * T.a, torsoBot - 0.3 * HH]], front: true });
  else if (mode === "point") arms.push({ pts: [sh(-1), [tcx - 0.6 * T.a, chin + 0.1 * HH], [tcx + 1.15 * T.a + 6 * u, chin - 0.18 * HH]], front: true }, { pts: hang(1, sw), front: false });
  else if (mode === "shrug") arms.push({ pts: [sh(-1), [tcx - 1.15 * T.a - 10 * u, sh(-1)[1] - 0.05 * HH], [tcx - 1.45 * T.a - 18 * u, chin + 0.75 * HH]], front: true }, { pts: [sh(1), [tcx + 1.15 * T.a + 10 * u, sh(1)[1] - 0.05 * HH], [tcx + 1.45 * T.a + 18 * u, chin + 0.75 * HH]], front: true });
  else {
    arms.push({ pts: prop === "paper" || prop === "book" ? [sh(-1), [tcx - 0.9 * T.a, torsoBot - 0.1 * HH], [tcx - 0.25 * T.a, torsoBot - 0.25 * HH]] : hang(-1, -sw), front: !!prop });
    if (spear) {
      const G = lerp2(P0, P1, 0.52);
      arms.push({ pts: [sh(1), [tcx + 1.12 * T.a + 5 * u, sh(1)[1] + 0.45 * HH], G], front: false });
    } else if (wave !== undefined) {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.1 * T.a + 10 * u + 3 * u * wave, S[1] - 0.22 * HH], [tcx + 1.18 * T.a + 16 * u + 12 * u * wave, S[1] - 0.6 * HH]], front: false });
    } else if (Array.isArray(prop)) {
      const S = sh(1), k = clamp(prop[1], 0, 1);
      const E = lerp2([tcx + 1.1 * T.a + 10 * u, S[1] + 0.25 * HH], [tcx + 1.2 * T.a + 10 * u, S[1] + 0.3 * HH], k);
      const Hd = lerp2([tcx + 1.15 * T.a + 10 * u, S[1] + 0.35 * HH], [tcx + 1.5 * T.a + 10 * u, S[1] + 0.25 * HH], k);
      arms.push({ pts: [S, E, Hd], front: true });
    } else arms.push({ pts: hang(1, sw), front: false });
  }
  const drawArm = (a: Arm) => { p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol); p.dot(a.pts[2][0], a.pts[2][1], 5.5 * u); };
  if (spear) {
    p.band([P0, P1], "#8a5a34", 5 * u, 1.5 * u, "round");
    // iron head
    const hd: P2[] = [[P1[0] - 5 * u, P1[1]], [P1[0], P1[1] - 26 * u], [P1[0] + 5 * u, P1[1]]];
    p.poly(hd, "#9aa0a8", 2.4 * u);
    // pennant (camp colour)
    const fl = Math.sin(phase * 6.28) * 3 * u;
    p.poly([[P1[0] + 2.5 * u, P1[1] - 16 * u], [P1[0] + 30 * u + fl, P1[1] - 10 * u], [P1[0] + 2.5 * u, P1[1] - 4 * u]], o.trim ?? o.jacket, 2.2 * u);
  }
  if (!o.shield) for (const a of arms) if (!a.front) drawArm(a);
  if (o.cape) {
    const cp = [[sh(-1)[0] - 6 * u, chin + 0.2 * HH], [tcx - 1.25 * T.a, torsoBot + 0.25 * HH], [tcx, torsoBot + 0.35 * HH], [tcx + 1.25 * T.a, torsoBot + 0.25 * HH], [sh(1)[0] + 6 * u, chin + 0.2 * HH], [tcx, chin + 0.1 * HH]] as P2[];
    p.shadedFill(cp, o.cape, mul(o.cape, SH_CLOTH), light, 0.8 * W);
    p.poly(cp, null, ow);
  }
  if (dress) {
    const D: Blob = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.35 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0.03 * facing, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(300, sole - 0.35 * HH - D.b, D);
    p.gradFill(dp, o.dress!, mul(o.dress!, SH_CLOTH), light);
    p.inkRing(dp, ow, thick);
    const Sw: Blob = { a: 0.37 * W, b: 0.3 * HH, nTop: 2.2, nBot: 2.4, egg: 0.1, asym: 0, rot: 0, noise: 0.006, seed: seed + 8 };
    const sp = blobPts(300, chin + 0.12 * HH, Sw);
    p.gradFill(sp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.inkRing(sp, ow * 0.9, thick);
  } else {
    p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.clip(tp, () => {
      if (o.belt) {
        for (const s of [-1, 1]) p.band([[tcx - s * 0.75 * T.a, chin - 0.05 * HH], [tcx + s * 0.8 * T.a, torsoBot - 0.1 * HH]], o.belt!, 5.5 * u, 1.8 * u);
        const xc = tcx + 0.025 * T.a, yc = chin - 0.05 * HH + (torsoBot - 0.1 * HH - (chin - 0.05 * HH)) * (0.75 / 1.55);
        p.poly([[xc - 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc + 3.5 * u], [xc - 3.5 * u, yc + 3.5 * u]], "#d9dde0", 1.5 * u);
      }
      for (let i = 0; i < 4; i++) {
        const y = chin + 0.12 * HH + i * 0.2 * HH;
        p.dot(tcx + 2 * u * facing, y, 2.2 * u + 0.8 * u, INK); p.dot(tcx + 2 * u * facing, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7));
      }
    });
    p.inkRing(tp, ow, thick);
  }
  // shield on the leading arm, in front of the torso
  if (o.shield) {
    const sx = tcx - 1.16 * T.a - 2 * u, sy = chin + 0.5 * HH;
    const shp: P2[] = [[sx - 30 * u, sy - 34 * u], [sx + 30 * u, sy - 34 * u], [sx + 30 * u, sy + 12 * u], [sx, sy + 52 * u], [sx - 30 * u, sy + 12 * u]];
    p.shadedFill(shp, o.shield, mul(o.shield, SH_CLOTH), light, 30 * u);
    p.poly(shp, null, ow);
    if (o.shieldMark === "cross") { p.band([[sx - 24 * u, sy - 2 * u], [sx + 24 * u, sy - 2 * u]], "#c8402f", 8 * u, 1.5 * u); p.band([[sx, sy - 28 * u], [sx, sy + 34 * u]], "#c8402f", 8 * u, 1.5 * u); }
    if (o.shieldMark === "eagle") { // simple imperial eagle silhouette
      const e = "#2f4f86";
      p.poly([[sx - 20 * u, sy], [sx - 8 * u, sy - 14 * u], [sx - 2 * u, sy - 2 * u], [sx + 2 * u, sy - 2 * u], [sx + 8 * u, sy - 14 * u], [sx + 20 * u, sy], [sx + 6 * u, sy + 4 * u], [sx, sy + 18 * u], [sx - 6 * u, sy + 4 * u]], e, 1.5 * u);
      p.dot(sx, sy - 6 * u, 3 * u, e);
    }
    p.dot(sx, sy - 6 * u, 2.4 * u, "#d9dde0");
  }
  if (o.shield) for (const a of arms) drawArm(a);
  for (const a of arms) if (a.front) {
    drawArm(a);
    const [hx, hy] = a.pts[2];
    if (Array.isArray(prop) && prop[0] === "rabbit") drawRabbit(p, hx, hy - 6 * u, 60 * u, { hop: prop[1], ear: 0.5, look: 1 });
    if (Array.isArray(prop) && prop[0] === "carrot") drawCarrot(p, hx + 4 * u, hy - 4 * u, u * 1.2, -20);
    if (Array.isArray(prop) && prop[0] === "hat") { // the bicorne doffed, held small in the hand
      p.ell(hx + 6 * u, hy - 2 * u, 20 * u, 6 * u, "#262430", 2 * u);
      p.poly([[hx - 14 * u, hy - 2 * u], [hx - 8 * u, hy - 18 * u], [hx, hy - 8 * u], [hx + 8 * u, hy - 18 * u], [hx + 14 * u, hy - 2 * u]], "#262430", 2 * u);
      p.dot(hx + 2 * u, hy - 6 * u, 3 * u, "#f2ecdc");
    }
    if (prop === "carrot") drawCarrot(p, hx + 4 * u, hy - 4 * u, u * 1.2, -20);
    if (prop === "bag") drawBag(p, hx, hy - 2 * u, u * 0.9);
    if (prop === "musket") drawMusket(p, hx - 22 * u, hy + 26 * u, 330 * u, 32);
    if (prop === "sword") p.band([[hx - 6 * u, hy + 10 * u], [hx + 50 * u, hy - 86 * u]], "#d8dde4", 4.4 * u, 1.4 * u, "round");
    if (prop === "pen") p.band([[hx - 4 * u, hy + 8 * u], [hx + 16 * u, hy - 26 * u]], "#e8e2d6", 3 * u, 1.2 * u, "round");
  }
  if (prop === "book") {
    const [hx, hy0] = arms[0].pts[2], hy = hy0 + 16 * u;
    p.poly(rotPts(rrect(hx - 34 * u, hy - 10 * u, hx + 34 * u, hy + 26 * u, 3 * u), rad(-8), hx, hy), "#7a3a2a", 2.6 * u);
    p.poly(rotPts(rrect(hx - 28 * u, hy - 6 * u, hx + 28 * u, hy + 20 * u, 2 * u), rad(-8), hx, hy), "#f1ece0", 0);
    for (let i = 0; i < 3; i++) p.stroke(rotPts([[hx - 20 * u, hy + i * 8 * u], [hx + 18 * u, hy + i * 8 * u - 2 * u]], rad(-8), hx, hy), 1.6 * u, "#8c8578");
  }
  if (prop === "paper") {
    const [hx, hy] = arms[0].pts[2];
    p.poly(rotPts(rrect(hx - 26 * u, hy - 30 * u, hx + 26 * u, hy + 16 * u, 2 * u), rad(-8), hx, hy), "#f1ece0", 2.4 * u);
    for (let i = 0; i < 4; i++) p.stroke([[hx - 18 * u, hy - 20 * u + i * 9 * u], [hx + 18 * u, hy - 22 * u + i * 9 * u]], 1.8 * u, "#8c8578");
  }
  if (prop === "scroll") {
    const [hx, hy] = arms[0].pts[2];
    p.poly(rrect(hx - 24 * u, hy - 26 * u, hx + 24 * u, hy + 14 * u, 4 * u), "#efe6cc", 2.4 * u);
    p.ell(hx - 24 * u, hy - 6 * u, 5 * u, 20 * u, "#d8c9a4", 2 * u);
    p.ell(hx + 24 * u, hy - 6 * u, 5 * u, 20 * u, "#d8c9a4", 2 * u);
  }
  // ---- military trimmings drawn on top of the torso ----
  p.rot = A ? [rad(A), 300, hipY] : null;
  if (!dress) {
    const col = o.collar ?? o.trim;
    if (col) { // a gold-edged stand collar, open in a V over a black stock
      p.poly([[tcx - 0.46 * T.a, chin + 0.02 * HH], [tcx - 0.1 * T.a, chin + 0.02 * HH], [tcx - 0.22 * T.a, chin + 0.32 * HH], [tcx - 0.5 * T.a, chin + 0.24 * HH]], col, 1.8 * u);
      p.poly([[tcx + 0.46 * T.a, chin + 0.02 * HH], [tcx + 0.1 * T.a, chin + 0.02 * HH], [tcx + 0.22 * T.a, chin + 0.32 * HH], [tcx + 0.5 * T.a, chin + 0.24 * HH]], col, 1.8 * u);
      p.poly([[tcx - 0.14 * T.a, chin + 0.06 * HH], [tcx + 0.14 * T.a, chin + 0.06 * HH], [tcx + 0.1 * T.a, chin + 0.28 * HH], [tcx - 0.1 * T.a, chin + 0.28 * HH]], "#1e1a20", 1.2 * u);
    }
    if (o.sash) { // the sash across the chest, knotted at the hip
      p.band([[tcx - 0.85 * T.a, chin + 0.25 * HH], [tcx + 0.7 * T.a, torsoBot - 0.25 * HH]], o.sash, 7 * u, 1.8 * u);
      p.ell(tcx + 0.68 * T.a, torsoBot - 0.2 * HH, 8 * u, 6 * u, o.sash, 1.6 * u);
    }
    if (o.epaulette) for (const s of [-1, 1]) { // gold epaulettes with fringe
      const ex = tcx + s * 0.88 * T.a, ey = chin + 0.14 * HH;
      p.ell(ex, ey, 9 * u, 5 * u, o.epaulette, 1.8 * u);
      for (let i = -1; i <= 1; i++) p.stroke([[ex + i * 4 * u, ey + 3 * u], [ex + i * 4 * u + s * 2 * u, ey + 11 * u]], 1.8 * u, o.epaulette);
    }
    if (o.tail) { // the coat's tails peeking below the waist
      p.poly([[tcx - 0.55 * T.a, torsoBot - 0.1 * HH], [tcx - 0.2 * T.a, torsoBot + 0.22 * HH], [tcx + 0.2 * T.a, torsoBot + 0.22 * HH], [tcx + 0.55 * T.a, torsoBot - 0.1 * HH]],
        shade(o.jacket, 0.82), 1.8 * u);
      p.band([[tcx - 0.5 * T.a, torsoBot + 0.02 * HH], [tcx + 0.5 * T.a, torsoBot + 0.02 * HH]], o.trim ?? shade(o.jacket, 1.2), 2 * u, 0.8 * u);
    }
    if (o.breeches) { // white breeches, then a tall black boot down to the sole
      for (const s of [-1, 1]) {
        p.band([[300 + s * 22 * u, sole - 0.95 * HH], [300 + s * 22 * u, sole - 0.46 * HH]], "#efe8d8", 9 * u, 1.6 * u);
        p.band([[300 + s * 22 * u, sole - 0.5 * HH], [300 + s * 22 * u, sole - 0.12 * HH]], o.boots, 10 * u, 1.6 * u);
        p.ell(300 + s * 24 * u, sole - 0.48 * HH, 7 * u, 4 * u, shade(o.boots, 1.5), 1.2 * u);
      }
    }
  }
  // ---- head ----
  const Ah = A + headTilt, [cpx, cpy] = rotAbout([300, chin], rad(A), [300, hipY]);
  p.rot = Ah ? [rad(Ah), 300, chin, cpx - 300, cpy - chin] : null;
  const hp = blobPts(300, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  if (o.hair && !o.hat) { // hairline when bare-headed
    p.shadedFill(ellPts(300, crown + 0.3 * HH, 50 * u, 16 * u, 190, 350), o.hair, mul(o.hair, SH_FELT), light, 50 * u);
  }
  if (o.sideburns) for (const s of [-1, 1]) p.ell(300 + s * 42 * u, hc + 26 * u, 5 * u, 13 * u, o.sideburns, 1.4 * u);
  hatOn(p, o, H, 300, hc, light, seed, facing, false);
  const brim = !!o.hat && o.hat !== "none";
  faceFront(p, 300, hc, W, expr, facing, look, lid, brim, skin, o.moustache, o.build === "stout");
  p.rot = null;
};

export type SideOpts = {
  phase?: number; expr?: Expr; mode?: "march" | "stand" | "aim" | "kneel"; blink?: boolean | number; stomp?: number; pose?: number;
  stride?: number; light?: number; seed?: number; hand?: [number, number]; prop?: Prop;
};

const ik = (hip: P2, ank: P2, l1: number, l2: number): P2 => {
  const dx = ank[0] - hip[0], dy = ank[1] - hip[1], d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 0.01);
  const A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), k = Math.atan2(dy, dx) - A;
  return [hip[0] + l1 * Math.cos(k), hip[1] + l1 * Math.sin(k)];
};

export const bodySide = (p: Pen, o: Outfit, opts: SideOpts) => {
  const { phase = 0, expr = "neutral", mode = "march", blink = false, stomp = 1, stride = 1, light = DEF_LIGHT, seed = 1, prop } = opts;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H: Blob = { ...headBlob(seed, Bd.a, 1), asym: 0.12, rot: rad(3 + 3 * (rnd(seed, 7) - 0.5)) };
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, sole = 975, ankY = sole - 4 * u;
  const thick = thickAngle(light), ow = 5 * u;
  const legLen = (Bd.legs + 0.12) * HH - 4 * u, l1 = legLen / 2, l2 = legLen / 2;
  const nearCol = mix(o.pants, INK, 0.55), farCol = mix(o.pants, INK, 0.75), footCol = o.boots;
  type LegS = { ank: P2; pitch: number; near: boolean };
  const legs: LegS[] = [];
  let hipY = ankY - legLen * 0.995, lean = 0, nearFwd = 0;
  if (mode === "march") {
    const S = 370 * stride, liftH = Math.max(22, 40 + 70 * (stomp - 1));
    const st = (ph: number) => {
      const c = (((phase + ph) % 1) + 1) % 1;
      if (c < 0.5) { const s = c / 0.5; return { x: S / 2 - S * s, h: 0, stance: true, s }; }
      const s = (c - 0.5) / 0.5;
      return { x: -S / 2 + S * s - (S / Math.PI) * Math.sin(2 * Math.PI * s), h: liftH * Math.sin(Math.PI * s), stance: false, s };
    };
    const nL = st(0), fL = st(0.5), stance = nL.stance ? nL : fL;
    const Leff = legLen * (1 - 0.035 * Math.sin(Math.PI * stance.s));
    hipY = ankY - Math.sqrt(Math.max(1, Leff * Leff - stance.x * stance.x));
    for (const [L, near] of [[fL, false], [nL, true]] as const)
      legs.push({ ank: [300 + L.x, ankY - L.h], pitch: L.stance ? 0 : rad(35 * Math.sin(Math.PI * L.s) * (1 - 1.6 * L.s)), near });
    lean = 4 + 3 * Math.cos(2 * two * phase);
    nearFwd = nL.x / (S / 2);
  } else if (mode === "aim") {
    hipY = ankY - 0.9 * legLen;
    legs.push({ ank: [300 - 0.32 * legLen, ankY], pitch: rad(-4), near: false }, { ank: [300 + 0.22 * legLen, ankY], pitch: 0, near: true });
    lean = 8;
  } else if (mode === "kneel") {
    hipY = ankY - 0.62 * legLen;
    legs.push({ ank: [300 - 0.45 * legLen, ankY], pitch: rad(-70), near: false }, { ank: [300 + 0.28 * legLen, ankY], pitch: 0, near: true });
    lean = 16;
  } else {
    legs.push({ ank: [300 - 4 * u, ankY], pitch: 0, near: false }, { ank: [300 + 4 * u, ankY], pitch: 0, near: true });
  }
  const torsoBot = hipY + 0.12 * HH, chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hip: P2 = [300, hipY];
  p.rot = null;
  for (const L of legs) {
    const knee = ik(hip, L.ank, l1, l2);
    const hp0: P2 = [300 + (L.near ? 0 : -5 * u), hipY];
    p.stroke([hp0, knee, L.ank], 5.8 * u, L.near ? nearCol : farCol);
    const c = Math.cos(L.pitch), s = Math.sin(L.pitch);
    footStroke(p, [L.ank[0] - 3 * u * c, L.ank[1] - 3 * u * s], [L.ank[0] + 13 * u * c, L.ank[1] + 13 * u * s + 0.5 * u],
      7.5 * u, L.near ? footCol : footCol === INK ? INK : shade(footCol, 0.82));
  }
  p.rot = lean ? [rad(lean), 300, hipY] : null;
  const T: Blob = { a: (o.build === "stout" ? 0.36 : 0.31) * W, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.5, egg: 0.1, asym: 0.06,
    rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 2 * u, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const armCol = mix(o.jacket, INK, 0.5), farArm = mix(o.jacket, INK, 0.68);
  const S: P2 = [tcx + 0.05 * T.a, chin + 0.14 * HH], aLen = 0.95 * HH;
  const swingArm = (ang: number): [P2, P2, P2] => {
    const e: P2 = [S[0] + Math.sin(ang) * aLen * 0.5, S[1] + Math.cos(ang) * aLen * 0.5], a2 = ang + rad(16) * Math.sign(ang || 1);
    return [S, e, [e[0] + Math.sin(a2) * aLen * 0.5, e[1] + Math.cos(a2) * aLen * 0.5]];
  };
  const spear = !!o.spear && (mode === "march" || mode === "stand");
  const B0: P2 = [tcx + 0.72 * T.a, chin + 0.58 * HH], B1: P2 = [tcx - 0.95 * T.a - 22 * u, crown - 0.4 * HH];
  let near: [P2, P2, P2], far: [P2, P2, P2] | null;
  if (mode === "aim") { near = [S, [S[0] + 0.4 * HH, S[1] - 0.1 * HH], [S[0] + 0.8 * HH, S[1] - 0.05 * HH]]; far = null; }
  else if (spear) { near = [S, [S[0] - 4 * u, S[1] + 0.42 * HH], B0]; far = mode === "march" ? swingArm(rad(30) * nearFwd) : swingArm(0); }
  else { near = swingArm(rad(-30) * nearFwd); far = mode === "march" ? swingArm(rad(30) * nearFwd) : null; }
  if (far) { p.stroke(curve(far[0], far[1], far[2]), 5.2 * u, farArm); p.dot(far[2][0], far[2][1], 5.5 * u); }
  p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
  p.clip(tp, () => {
    if (o.belt) p.band([[tcx - 0.65 * T.a, chin - 0.05 * HH], [tcx + 0.75 * T.a, torsoBot - 0.1 * HH]], o.belt!, 5.5 * u, 1.8 * u);
    if (!o.dress) for (let i = 0; i < 3; i++) { const y = chin + 0.16 * HH + i * 0.24 * HH; p.dot(tcx + 0.8 * T.a, y, 3 * u, INK); p.dot(tcx + 0.8 * T.a, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7)); }
  });
  p.inkRing(tp, ow, thick);
  if (spear) {
    p.band([B1, [B1[0] + 100 * u, B1[1] + 26 * u]], "#8a5a34", 5 * u, 1.5 * u, "round");
    p.poly([[B1[0] + 100 * u, B1[1] + 26 * u], [B1[0] + 124 * u, B1[1] + 20 * u], [B1[0] + 100 * u, B1[1] + 32 * u]], "#9aa0a8", 2 * u);
  }
  p.stroke(curve(near[0], near[1], near[2]), 5.2 * u, armCol); p.dot(near[2][0], near[2][1], 5.5 * u);
  const hx = 300 + 4 * u;
  const hp = blobPts(hx, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  hatOn(p, o, H, hx, hc, light, seed, 1, true);
  faceSide(p, hx, hc, W, expr, lid, !!o.hat && o.hat !== "none", skin, o.moustache, o.build === "stout");
  p.rot = null;
};


// ---------------- the rabbit (the real comic engine) ----------------
export type RabbitOpts = {
  hop?: number;      // 0..1 of the hop cycle (feet leave the ground, body squash-stretch, front/back legs)
  ear?: number;      // ear flop: -1 flat back .. 0 upright .. 1 forward
  lean?: number;     // -1 .. 1 (forward when positive)
  look?: number;     // -1 .. 1 pupil direction
  chew?: number;     // 0..1 jaw open (chewing)
  climb?: number;    // 0..1 presses the body flat against a leg (climbing)
  blink?: number;    // lid 0..1
  panic?: number;    // 0..1 wide eye + ears back
  flip?: boolean;    // face left
  coat?: string;     // fur colour
};
/** A cartoon rabbit drawn with its paws on (cx, cy), height h: pear body, big hind legs, a puff tail, long ears
 *  that flop with `ear`, a buck-toothed muzzle and a whiskered nose. All parameters are pure numbers from the caller. */
export const drawRabbit = (p: Pen, cx: number, cy: number, h: number, o: RabbitOpts = {}) => {
  const hop = o.hop ?? 0, ear = o.ear ?? 0, lean = o.lean ?? 0, look = o.look ?? 0, chew = o.chew ?? 0, climb = o.climb ?? 0;
  const u = h / 100, dir = o.flip ? -1 : 1;
  const coat = o.coat ?? "#efe6da", sh = o.coat ? mul(o.coat, [0.78, 0.74, 0.74]) : "#d9cdbf", cream = "#fbf7f0";
  const air = Math.max(0, Math.sin(hop * Math.PI));               // 0 grounded .. 1 top of the hop
  const stretch = 1 + 0.14 * Math.cos(hop * Math.PI * 2) * (1 - air * 0.3);
  const rise = air * 12 * u;                                      // the whole body leaves the ground
  const R = (pts: P2[]) => rotPts(pts, rad(10 * lean * dir), cx, cy - 30 * u);
  const bx = cx, by = cy - 34 * u - rise;                          // body centre
  // ---- back of the body: tail puff ----
  p.ell(bx - 19 * u * dir, by - 4 * u, 6.5 * u, 6.5 * u, cream, 2.6 * u);
  // ---- body (pear): stretched in the air, squashed on landing ----
  const body = R(ellPts(bx, by, 20 * u / stretch, 26 * u * stretch, 0, 360, 0, 40));
  p.shadedFill(body, coat, sh, rad(-120), 22 * u, 0.42);
  p.poly(body, null, 3.6 * u);
  p.ell(bx + 6 * u * dir, by + 2 * u, 12 * u, 17 * u, cream, 0);
  // ---- hind leg in front: haunch + a long foot planted on the ground (kicks back in the air) ----
  const kick = air * 16 * u;
  p.ell(bx - 8 * u * dir, by + 14 * u, 11 * u, 13 * u, sh, 3 * u);
  p.stroke([[bx - 10 * u * dir, by + 18 * u], [bx - 2 * u * dir, cy - 8 * u], [bx + 14 * u * dir + kick, cy - 2 * u]], 6 * u, sh);
  p.ell(bx + 14 * u * dir + kick, cy - 2 * u, 7 * u, 3.6 * u, sh, 2.6 * u);
  // ---- front leg: a short arm with a paw ----
  const px = bx + (14 + 8 * air) * u * dir, py = by + (climb > 0.5 ? -14 : 12) * u - 8 * u * air;
  p.stroke([[bx + 6 * u * dir, by - 2 * u], [bx + 12 * u * dir, by + 4 * u], [px, py]], 4.6 * u, sh);
  p.ell(px + 2 * u * dir, py + 2 * u, 4 * u, 3 * u, coat, 2.2 * u);
  // ---- head ----
  const hx = bx + 11 * u * dir, hy = by - 27 * u + 4 * u * air;
  // ears first (one behind, one in front): long leaves that flop with `ear`
  const eBase: P2 = [hx - 2 * u * dir, hy - 9 * u];
  const eAng = rad(-95 - 34 * ear + 20 * (o.panic ?? 0) + 5 * Math.sin(hop * 6.28));
  for (const [k, col, w] of [[1, sh, 8], [0.86, coat, 8]] as const) {
    const a = eAng + (1 - k) * 8 * dir * -1;
    const tip: P2 = [eBase[0] + Math.cos(a) * 26 * u * k * dir, eBase[1] + Math.sin(a) * 26 * u * k];
    const mid: P2 = [eBase[0] + Math.cos(a - 6 * dir) * 14 * u, eBase[1] + Math.sin(a - 6) * 14 * u];
    const nx = -Math.sin(a) * w * u * 0.5, ny = Math.cos(a) * w * u * 0.5;
    p.poly([[eBase[0] + nx, eBase[1] + ny], [mid[0] + nx * 1.1, mid[1] + ny * 1.1], [tip[0], tip[1]], [mid[0] - nx * 1.1, mid[1] - ny * 1.1], [eBase[0] - nx, eBase[1] - ny]], col, 3 * u);
    if (k < 1) p.ell((eBase[0] + tip[0]) / 2, (eBase[1] + tip[1]) / 2, 2.4 * u, 9 * u, "#f2b8bc", 0, 0, 360, -a * 57.3);
  }
  p.ell(hx, hy, 15 * u, 13 * u, coat, 3.4 * u);
  p.ell(hx + 8 * u * dir, hy + 5 * u, 7 * u, 5 * u, cream, 0);
  // eye: wide + ringed when panicked, a lid when blinking
  const ex = hx + 5 * u * dir, ey = hy - 3 * u, er = (o.panic ?? 0) > 0.3 ? 3.6 * u : 2.8 * u;
  if ((o.blink ?? 0) > 0.5) p.stroke([[ex - 3 * u, ey], [ex + 3 * u, ey]], 2 * u, INK);
  else { p.ell(ex, ey, er, er * 1.15, WHITE, 1.6 * u); p.dot(ex + look * 1.2 * u, ey + 0.6 * u, er * 0.6, INK); }
  // nose, buck teeth, whiskers
  p.dot(hx + 14 * u * dir, hy + 2 * u, 2.4 * u, "#e08a8a");
  const jaw = chew * 3.5 * u;
  p.poly([[hx + 10 * u * dir, hy + 6 * u], [hx + 16 * u * dir, hy + 6 * u], [hx + 16 * u * dir, hy + 13 * u + jaw], [hx + 10 * u * dir, hy + 13 * u + jaw]], WHITE, 1.4 * u);
  p.stroke([[hx + 13 * u * dir, hy + 7 * u], [hx + 13 * u * dir, hy + 12 * u + jaw]], 1 * u, "#c8b8a8");
  if (jaw > 0.8) p.ell(hx + 13 * u * dir, hy + 14 * u + jaw, 3 * u, 2 * u, MOUTH, 0);
  for (const k of [-1, 1]) p.stroke([[hx + 14 * u * dir, hy + 4 * u], [hx + (23 + 3 * k) * u * dir, hy + (2 + 5 * k) * u]], 1.2 * u, "#b8a898");
};

/** the neighbour's cat, sitting (analogy): h height, tail lash t 0..1, look */
export const drawCat = (p: Pen, cx: number, cy: number, h: number, tail: number, look = 0) => {
  const s = h / 120, fur = "#d89a52", dark = "#a86a32", cream = "#f6e6cc";
  const by = cy - 56 * s;
  p.stroke([[cx - 22 * s, by + 26 * s], [cx - 40 * s, by + 10 * s + 8 * s * Math.sin(tail * 6.28)], [cx - 30 * s, by - 14 * s + 10 * s * Math.sin(tail * 6.28 + 1)]], 7 * s, dark);
  p.ell(cx, by, 30 * s, 34 * s, fur, 3.8 * s);
  p.ell(cx + 4 * s, by + 10 * s, 16 * s, 20 * s, cream, 0);
  p.ell(cx - 12 * s, cy - 8 * s, 12 * s, 8 * s, fur, 3.2 * s);
  p.ell(cx + 12 * s, cy - 8 * s, 12 * s, 8 * s, fur, 3.2 * s);
  const hy = by - 40 * s;
  p.ell(cx, hy, 24 * s, 22 * s, fur, 3.8 * s);
  for (const sd of [-1, 1]) p.poly([[cx + sd * 10 * s, hy - 16 * s], [cx + sd * 22 * s, hy - 36 * s], [cx + sd * 24 * s, hy - 12 * s]], fur, 3 * s);
  for (const sd of [-1, 1]) { p.ell(cx + sd * 9 * s, hy - 2 * s, 4.6 * s, 6 * s, "#9ac83a", 1.6 * s); p.dot(cx + sd * 9 * s + look * s, hy - 2 * s, 1.8 * s, INK); }
  p.dot(cx, hy + 8 * s, 3 * s, "#c86a6a");
  for (const sd of [-1, 1]) p.stroke([[cx + sd * 3 * s, hy + 10 * s], [cx + sd * 20 * s, hy + (8 + 4 * sd) * s]], 1.2 * s, "#b8a898");
};

/** Napoleon's berline coach in side profile, origin at the ground under its centre, length L m (facing +x).
 *  wheel: wheel spin radians. door: 0 shut .. 1 open. The body sits on two big wheels; horses are separate. */
export const drawCoach = (p: Pen, cx: number, cy: number, w: number, wheel: number, door = 0) => {
  const s = w / 600;                        // design: 600 wide, ground at cy + 180 (wheels r 120 ride on it)
  const g = cy + 180 * s;                   // ground line
  const navy = "#2c3f6e", gold = "#d8b04a", dark = "#1e2a4a", glass = "#9fb8d0";
  // wheels: big rear, smaller front
  for (const [wx, r] of [[-150, 120], [160, 96]] as const) {
    const wy = g - r * s;
    p.ell(cx + wx * s, wy, r * s, r * s, "#8a5a34", 5 * s);
    p.ell(cx + wx * s, wy, (r - 16) * s, (r - 16) * s, null, 2.4 * s);
    for (let i = 0; i < 8; i++) {
      const a = wheel + (i / 8) * Math.PI;
      p.stroke([[cx + wx * s - Math.cos(a) * (r - 10) * s, wy - Math.sin(a) * (r - 10) * s], [cx + wx * s + Math.cos(a) * (r - 10) * s, wy + Math.sin(a) * (r - 10) * s]], 2.6 * s, "#6a4228");
    }
    p.dot(cx + wx * s, wy, 8 * s, gold);
  }
  // axle + undercarriage
  p.band([[cx - 160 * s, g - 86 * s], [cx + 150 * s, g - 70 * s]], dark, 8 * s, 2 * s);
  // body: a velvet berline with a curved roof
  const bx0 = cx - 210 * s, bx1 = cx + 190 * s, by0 = g - 230 * s, by1 = g - 100 * s;
  const body: P2[] = [[bx0, by1], [bx0 - 6 * s, by0 + 60 * s], [bx0 + 60 * s, by0], [bx1 - 40 * s, by0], [bx1 + 4 * s, by0 + 54 * s], [bx1, by1]];
  p.shadedFill(body, navy, dark, rad(-120), 220 * s, 0.42);
  p.poly(body, null, 5 * s);
  // gold trim line + doors + windows
  p.band([[bx0 - 2 * s, by0 + 66 * s], [bx1 - 2 * s, by0 + 66 * s]], gold, 3.4 * s, 1 * s);
  p.band([[bx0 + 6 * s, by1 - 4 * s], [bx1 - 6 * s, by1 - 4 * s]], gold, 3.4 * s, 1 * s);
  for (const dx of [-120, 40]) {
    const wx0 = cx + dx * s, wx1 = cx + (dx + 74) * s, wy0 = by0 + 84 * s, wy1 = by0 + 160 * s;
    p.poly([[wx0, wy1], [wx0, wy0 + 10 * s], [wx0 + 10 * s, wy0], [wx1 - 10 * s, wy0], [wx1, wy0 + 10 * s], [wx1, wy1]], glass, 3 * s);
    p.stroke([[wx0 + 6 * s, wy0 + 26 * s], [wx1 - 10 * s, wy0 + 18 * s]], 2 * s, "#e8f2fa");
  }
  // the door: swings open on its hinge at the front edge of the rear window
  const hx = cx - 46 * s, hy0 = by0 + 84 * s, hy1 = by1 - 6 * s;
  const da = door * 1.15;
  const dx1 = hx + Math.cos(da) * 80 * s, dy0 = hy0 - Math.sin(da) * 8 * s, dy1 = hy1 - Math.sin(da) * 8 * s;
  p.poly([[hx, hy1], [hx, hy0], [dx1, dy0], [dx1, dy1]], shade(navy, 0.86), 3.6 * s);
  p.band([[hx + 4 * s, (hy0 + hy1) / 2], [dx1 - 4 * s, (dy0 + dy1) / 2]], gold, 2.6 * s, 0.8 * s);
  if (door > 0.05) { // the dark inside of the coach, visible through the opening
    p.poly([[hx, hy1], [hx, hy0], [hx + 26 * s * door, hy0 + 8 * s], [hx + 26 * s * door, hy1 - 6 * s]], "#2a2028", 0);
  }
  // step below the door
  p.poly([[hx - 14 * s, by1 + 2 * s], [hx + 30 * s, by1 + 2 * s], [hx + 34 * s, by1 + 22 * s], [hx - 10 * s, by1 + 22 * s]], "#6a4a2a", 3 * s);
  // luggage rack + the imperial crown on the roof
  p.band([[cx - 120 * s, by0 - 10 * s], [cx + 100 * s, by0 - 10 * s]], "#5a4a3a", 5 * s, 1.4 * s);
  const cr: P2[] = [[cx - 24 * s, by0 - 12 * s], [cx - 24 * s, by0 - 40 * s], [cx - 12 * s, by0 - 30 * s], [cx, by0 - 52 * s], [cx + 12 * s, by0 - 30 * s], [cx + 24 * s, by0 - 40 * s], [cx + 24 * s, by0 - 12 * s]];
  p.shadedFill(cr, gold, mul(gold, [0.62, 0.55, 0.6]), rad(-120), 24 * s, 0.4);
  p.poly(cr, null, 3 * s);
  p.dot(cx, by0 - 20 * s, 4 * s, "#c8402f");
  // driver's box + a whip
  p.poly([[cx + 150 * s, by0 + 40 * s], [cx + 230 * s, by0 + 58 * s], [cx + 236 * s, by0 + 92 * s], [cx + 150 * s, by0 + 96 * s]], "#3a2a20", 3.6 * s);
};

/** a horse in side profile, origin at the ground under its chest, height h m, facing +x.
 *  gallop: 0..1 leg cycle phase, pull 0..1 head down/up. */
export const drawHorse = (p: Pen, cx: number, cy: number, h: number, gallop: number, coat = "#6a4228") => {
  const s = h / 190;                        // design: ~260 wide, 190 tall, ground at y = 190
  const g = cy + 190 * s;
  const dark = mul(coat, [0.62, 0.58, 0.6]), mane = "#2a1e18";
  const ph = gallop * Math.PI * 2;
  const leg = (hx: number, off: number, col: string, w: number) => {
    const a = Math.sin(ph + off) * 0.7, kx = hx + Math.sin(a) * 34 * s, ky = g - 90 * s + Math.cos(a) * 10 * s;
    const fx = kx + Math.sin(a * 1.4 + 0.5) * 20 * s, fy = g - Math.max(0, Math.cos(a * 1.3)) * 14 * s;
    p.stroke([[hx, g - 92 * s], [kx, ky], [fx, fy]], w, col);
    p.stroke([[fx - 4 * s, fy], [fx + 10 * s, fy]], w * 0.9, "#2a2420");
  };
  leg(cx - 46 * s, Math.PI, dark, 9 * s); leg(cx + 40 * s, Math.PI + 1.2, dark, 9 * s);
  // body
  p.ell(cx, g - 110 * s, 66 * s, 34 * s, coat, 4.4 * s, 0, 360, -6);
  p.ell(cx - 58 * s, g - 116 * s, 30 * s, 30 * s, coat, 4.2 * s);
  // neck + head
  p.poly([[cx + 34 * s, g - 130 * s], [cx + 62 * s, g - 132 * s], [cx + 86 * s, g - 178 * s], [cx + 64 * s, g - 186 * s]], coat, 4.2 * s);
  p.poly([[cx + 64 * s, g - 186 * s], [cx + 88 * s, g - 176 * s], [cx + 122 * s, g - 152 * s], [cx + 112 * s, g - 138 * s], [cx + 84 * s, g - 156 * s]], coat, 4.2 * s);
  p.dot(cx + 84 * s, g - 172 * s, 3.4 * s, INK);
  p.poly([[cx + 78 * s, g - 186 * s], [cx + 84 * s, g - 198 * s], [cx + 90 * s, g - 184 * s]], coat, 3 * s);
  // mane + tail
  for (let i = 0; i < 5; i++) p.stroke([[cx + (52 - i * 4) * s, g - (176 - i * 9) * s], [cx + (44 - i * 5) * s, g - (162 - i * 9) * s]], 5 * s, mane);
  p.stroke([[cx - 70 * s, g - 126 * s], [cx - 86 * s, g - 104 * s + 6 * s * Math.sin(ph)], [cx - 92 * s, g - 76 * s + 10 * s * Math.sin(ph + 1)]], 7 * s, mane);
  // legs in front of the body (near side)
  leg(cx - 30 * s, 0, coat, 10 * s); leg(cx + 26 * s, 1.6, coat, 10 * s);
  // saddle + harness
  p.poly([[cx - 30 * s, g - 138 * s], [cx + 10 * s, g - 142 * s], [cx + 8 * s, g - 120 * s], [cx - 30 * s, g - 118 * s]], "#8a2a2a", 3 * s);
  p.band([[cx + 60 * s, g - 160 * s], [cx + 100 * s, g - 146 * s]], "#2a2420", 3 * s, 1 * s);
};

// ---------------- effects & props ----------------
/** spark / impact star on a 500 x 500 canvas; t in 0..1 */
export const fxBurst = (p: Pen, t: number, col = "#fff3b0", rays = 10, r0 = 40, r1 = 230) => {
  const c = 250, e = 1 - (1 - t) ** 3;
  for (let i = 0; i < rays; i++) {
    const a = rad((i * 360) / rays + 7 * (i % 2)), ra = r0 + (r1 - r0) * e * (0.75 + 0.25 * (i % 2));
    p.poly([[c + r0 * 0.5 * Math.cos(a + 0.18), c + r0 * 0.5 * Math.sin(a + 0.18)], [c + ra * Math.cos(a), c + ra * Math.sin(a)],
      [c + r0 * 0.5 * Math.cos(a - 0.18), c + r0 * 0.5 * Math.sin(a - 0.18)]], col, Math.max(3, 8 * (1 - t)));
  }
  if (t < 0.5) p.ell(c, c, r0 * (1.4 - t), r0 * (1.4 - t), WHITE, 8);
};
/** dust puff on a 300 x 300 canvas; t in 0..1 */
export const fxPuff = (p: Pen, t: number) => {
  for (let i = 0; i < 5; i++) {
    const a = rad(160 + i * 55), d = 40 + 70 * t, r = (34 + 20 * (i % 2)) * (1 - 0.6 * t);
    p.ell(150 + d * Math.cos(a), 180 + d * 0.45 * Math.sin(a), r, r * 0.8, `rgba(238,225,205,${(1 - t).toFixed(3)})`, 0);
  }
};
/** circling stars on a 420 x 210 canvas */
export const fxStars = (p: Pen, t: number) => {
  for (let i = 0; i < 4; i++) {
    const a = t * Math.PI * 2 + (i * Math.PI) / 2, x = 210 + 150 * Math.cos(a), y = 110 + 40 * Math.sin(a), pts: P2[] = [];
    for (let k = 0; k < 10; k++) { const r = k % 2 ? 14 : 34, b = rad(k * 36 - 90); pts.push([x + r * Math.cos(b), y + r * Math.sin(b)]); }
    p.poly(pts, "#ffd84a", 6);
  }
};
/** flat ground ring on a 600 x 600 canvas; t in 0..1 */
export const fxRing = (p: Pen, t: number) => {
  const g = p.g;
  for (let k = 0; k < 3; k++) {
    const u = t - k * 0.22;
    if (u <= 0 || u >= 1) continue;
    g.beginPath(); g.ellipse(300, 300, 60 + 230 * u, 60 + 230 * u, 0, 0, Math.PI * 2);
    g.strokeStyle = k === 0 ? "#f6fcff" : "#cfe8fa"; g.lineWidth = 9 * (1 - u) + 3; g.stroke();
  }
};
/** the rabbit as its own hero card on a 420 x 460 canvas, caught mid-hop */
export const fxRabbitHero = (p: Pen, hop: number, ear: number) => {
  drawRabbit(p, 210, 250, 170, { hop, ear, lean: 0.3 * Math.sin(hop * 6.28), look: 1 });
};
/** a page of the historian's book on a 400 x 520 canvas: lines of text and a little rabbit vignette */
export const fxPage = (p: Pen, flip = 0) => {
  p.poly(rrect(10, 10, 390, 510, 6), "#f4efe2", 0);
  p.poly(rrect(10, 10, 390, 510, 6), null, 8);
  p.poly(rrect(40, 34, 210, 60, 4), "#c9bda4", 0);
  drawRabbit(p, 320, 96, 58, { ear: 0.2, look: -1 });
  for (let i = 0; i < 12; i++) {
    const w = i % 5 === 4 ? 140 : 300 - (i % 3) * 24;
    p.poly(rrect(40, 140 + i * 27, 40 + w, 151 + i * 27, 2), "#bdb5a4", 0);
  }
  if (flip > 0) p.poly([[300, 470], [330, 440], [360, 470], [345, 470], [330, 455], [315, 470]], "#a08a6a", 0);
};
/** imperial banner: navy field, gold N-in-laurel (no letters: a laurel wreath with an eagle) (300 x 400) */
export const fxFlagEmpire = (p: Pen) => {
  p.poly([[30, 20], [270, 20], [270, 380], [150, 350], [30, 380]], "#2c3f6e", 9);
  const e = "#e8c45a";
  for (const s of [-1, 1]) {
    p.ell(150 + s * 20, 140, 15, 13, e, 2.5);
    p.poly([[150 + s * 20, 132], [150 + s * 36, 142], [150 + s * 22, 150]], e, 0);
    p.poly([[150 + s * 22, 154], [150 + s * 76, 186], [150 + s * 60, 204], [150 + s * 46, 194], [150 + s * 36, 206], [150 + s * 20, 188]], e, 2.5);
  }
  p.ell(150, 168, 15, 22, e, 2.5);
  p.poly([[140, 188], [160, 188], [168, 280], [150, 320], [132, 280]], e, 2.5);
  for (let i = 0; i < 6; i++) p.ell(150 + 40 * Math.cos(rad(200 + i * 28)), 220 + 46 * Math.sin(rad(200 + i * 28)), 7, 4, "#6f8a3a", 1.4, 0, 360, 40 + i * 28);
};
/** Russian standard of the peace tent: white field, gold double eagle (300 x 400) */
export const fxFlagRussia = (p: Pen) => {
  p.poly([[30, 20], [270, 20], [270, 380], [150, 350], [30, 380]], "#3f6b4a", 9);
  const e = "#c8a04a";
  for (const s of [-1, 1]) {
    p.ell(150 + s * 18, 130, 13, 12, e, 2.5);
    p.poly([[150 + s * 18, 122], [150 + s * 32, 132], [150 + s * 20, 140]], "#2a2420", 0);
    p.poly([[150 + s * 22, 144], [150 + s * 80, 178], [150 + s * 64, 196], [150 + s * 48, 186], [150 + s * 36, 200], [150 + s * 20, 180]], e, 2.5);
  }
  p.ell(150, 160, 15, 22, e, 2.5);
  p.poly([[140, 180], [160, 180], [168, 280], [150, 320], [132, 280]], e, 2.5);
};
/** speech card with "!" marks (no text), 160 x 160 */
export const fxAlarm = (p: Pen, s = 1) => {
  p.poly([[30, 20], [130, 20], [130, 110], [100, 140], [30, 110]], "#fff6dc", 7);
  p.poly(rrect(72, 40, 88, 92, 6), "#c8402f", 0);
  p.ell(80, 108, 9, 9, "#c8402f", 0);
  void s;
};
/** a laugh cloud ("ha ha" as shapes, no letters): three puffs with open mouths, 220 x 140 */
export const fxLaugh = (p: Pen, k: number) => {
  for (let i = 0; i < 3; i++) {
    const x = 40 + i * 64, y = 70 + 12 * Math.sin(i * 2 + k * 3) * k, r = 24 * (0.7 + 0.3 * k);
    p.ell(x, y, r, r * 0.8, "#fff6dc", 5);
    p.ell(x, y + 2, r * 0.5, r * 0.4, MOUTH, 0, 0, 180);
  }
};
/** a small crown burst over a head (Napoleon is emperor), 120 x 90 */
export const fxEmperor = (p: Pen) => {
  p.poly([[20, 70], [20, 40], [36, 52], [50, 28], [64, 52], [80, 40], [80, 70]], "#e8c45a", 4);
  for (const x of [30, 50, 70]) p.dot(x, 58, 3.4, "#c8402f");
};
/** sweat drop 80 x 110 */
export const fxSweat = (p: Pen) => {
  p.poly([[40, 10], [68, 62], [40, 100], [12, 62]], "#bfe6ff", 5);
  p.ell(30, 62, 6, 10, "#f2fbff", 0);
};
/** a wicker basket full of rabbits (the pen / the cart), 260 x 200: drawn weave, two ears sticking out */
export const fxBasket = (p: Pen, n: number, w: number) => {
  const k = clamp(n, 0, 4);
  p.poly([[30, 80], [230, 80], [220, 186], [40, 186]], "#b08a4a", 6);
  for (let i = 0; i < 4; i++) p.stroke([[36, 104 + i * 20], [224, 104 + i * 20]], 3, "#8a6a34");
  for (let i = 0; i < 7; i++) p.stroke([[52 + i * 26, 84], [56 + i * 24, 182]], 2.4, "#8a6a34");
  p.poly([[30, 80], [230, 80], [222, 96], [38, 96]], "#c8a05a", 4);
  for (let i = 0; i < 4; i++) if (i < k + 0.999) {
    const x = 70 + i * 46;
    drawRabbit(p, x, 78 + (i % 2) * 4, w * (0.5 + 0.1 * ((i * 7) % 3)), { ear: 0.4 * Math.sin(i * 2), look: i % 2 ? -1 : 1 });
  }
};
/** cast shadow on a 128 x 256 canvas: dark soft contact pool at the feet (y 205) and a softer tail that runs up the
 *  canvas = away from the sun; multiply colour, white = no change */
export const fxShadow = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 256);
  g.save(); g.filter = "blur(9px)";
  const lg = g.createLinearGradient(0, 205, 0, 22);
  lg.addColorStop(0, mix(col, WHITE, 0.08)); lg.addColorStop(0.55, mix(col, WHITE, 0.3)); lg.addColorStop(1, mix(col, WHITE, 0.85));
  g.fillStyle = lg;
  g.beginPath(); g.moveTo(40, 205); g.bezierCurveTo(36, 120, 46, 50, 64, 30); g.bezierCurveTo(82, 50, 92, 120, 88, 205); g.closePath(); g.fill();
  g.fillStyle = col; g.beginPath(); g.ellipse(64, 205, 30, 17, 0, 0, Math.PI * 2); g.fill();
  g.restore();
};
/** tight contact shadow right under the feet on a 128 x 128 canvas (multiply colour) */
export const fxContact = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.32, 0.02], [0.5, 0.22], [0.66, 0.58], [0.82, 0.88], [1, 1]] as const) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};
