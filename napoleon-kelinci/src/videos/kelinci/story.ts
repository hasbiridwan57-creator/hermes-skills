// Timeline of "Napoleon vs Kelinci" (Paris, July 1807): 26 shots timed to the voice words (words.json),
// using the camera grammar of the reference study: continuous slow push-ins; symmetric ease-in-out glides;
// big reframes are cuts; impacts are 7-frame kicks that flip sign every frame; no hand-held float.
// Story time tau = real time. Frames at 30 fps; part_bounds.json splits the 13 voice paragraphs (VO 142.24 s).
export const FPS = 30;
export const TOTAL = 4340; // 144.7 s: the voice ends at 141.44 s, then a 2.8 s hold on the hat-off finale
export const D0 = 0; // ground level (m)
export type V3 = [number, number, number];

// ---- place layout (shared by build.ts / world.ts / cast.ts) ----
// The whole film is one continuous world: the estate of Malmaison-ish near Paris, a hunting field, the rabbit pen,
// the imperial coach and the party tent.
export const PALACE: V3 = [0, D0, -32];          // hunch of the chateau behind the lawn (hook)
export const LAWN: V3 = [0, D0, -6];             // the ceremonial lawn where the hook stands
export const MAP: V3 = [-13, D0, -10];           // a map table / standards by the lawn
export const FIELD: V3 = [34, D0, -10];          // the hunting field (Napoleon, war scene)
export const RUS_TENT: V3 = [44, D0, -22];       // a tent with the Russian standard (peace)
export const BERTHIER: V3 = [49, D0, 16];        // Berthier by the farmers' carts
export const CART: V3 = [52.8, D0, 15.4];        // a farmer's cart stacked with rabbit baskets
export const PEN: V3 = [58, D0, 4];              // the big wicker rabbit pen (hurdles) and its gate
export const HUNT: V3 = [58, D0, 8];             // where Napoleon stands with the musket
export const CARROT: V3 = [60.4, D0, 11.8];      // a cook with a carrot basket (the "dinner" idea)
export const COACH: V3 = [86, D0, 22];           // Napoleon's berline coach (side profile along x)
export const TENT: V3 = [68.4, D0, 11.6];        // the party tent with the tables (backdrop of the celebration)
export const CAT_HOUSE: V3 = [85, D0, 30];       // the neighbour house of the analogy (behind the beat)
export const CATSPOT: V3 = [77.9, D0, 42.2];     // the neighbour cat, sniffing the bag
export const CHANDLER: V3 = [66, D0, 44];        // the historian's desk under a parasol

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
export const lin = (pts: [number, number][], x: number) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return pts[pts.length - 1][1];
};
/** deterministic hash (same formula everywhere: cast, build, world) */
export const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light; scene: string; tau: (t: number) => number };
// Shot bounds follow the MEASURED voiced spans of vo.mp3 (silence map, verified against part_bounds.json), so every
// shot starts and ends on a real voice boundary. The long pauses inside paragraphs 9, 10 and 12 are used to extend
// the finals of those sequences (the chase, the general's quote, Chandler's page) instead of cutting early.
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 110, light: "day", scene: "s1", tau: (t) => t },
  { id: 2, a: 110, b: 245, light: "day", scene: "s2", tau: (t) => t },
  { id: 3, a: 245, b: 360, light: "day", scene: "s3", tau: (t) => t },
  { id: 4, a: 360, b: 540, light: "day", scene: "s4", tau: (t) => t },
  { id: 5, a: 540, b: 660, light: "day", scene: "s5", tau: (t) => t },
  { id: 6, a: 660, b: 810, light: "day", scene: "s6", tau: (t) => t },
  { id: 7, a: 810, b: 1002, light: "day", scene: "s7", tau: (t) => t },
  { id: 8, a: 1002, b: 1236, light: "day", scene: "s8", tau: (t) => t },
  { id: 9, a: 1236, b: 1383, light: "day", scene: "s9", tau: (t) => t },
  { id: 10, a: 1383, b: 1500, light: "day", scene: "s10", tau: (t) => t },
  { id: 11, a: 1500, b: 1611, light: "day", scene: "s11", tau: (t) => t },
  { id: 12, a: 1611, b: 1728, light: "day", scene: "s12", tau: (t) => t },
  { id: 13, a: 1728, b: 1854, light: "day", scene: "s13", tau: (t) => t },
  { id: 14, a: 1854, b: 2199, light: "day", scene: "s14", tau: (t) => t },
  { id: 15, a: 2199, b: 2451, light: "day", scene: "s15", tau: (t) => t },
  { id: 16, a: 2451, b: 2580, light: "golden", scene: "s16", tau: (t) => t },
  { id: 17, a: 2580, b: 2742, light: "golden", scene: "s17", tau: (t) => t },
  { id: 18, a: 2742, b: 2886, light: "day", scene: "s18", tau: (t) => t },
  { id: 19, a: 2886, b: 3278, light: "day", scene: "s19", tau: (t) => t },
  { id: 20, a: 3278, b: 3413, light: "day", scene: "s20", tau: (t) => t },
  { id: 21, a: 3413, b: 3632, light: "day", scene: "s21", tau: (t) => t },
  { id: 22, a: 3632, b: 3818, light: "day", scene: "s22", tau: (t) => t },
  { id: 23, a: 3818, b: 3963, light: "day", scene: "s23", tau: (t) => t },
  { id: 24, a: 3963, b: 4110, light: "day", scene: "s24", tau: (t) => t },
  { id: 25, a: 4110, b: 4257, light: "day", scene: "s25", tau: (t) => t },
  { id: 26, a: 4257, b: 4298, light: "golden", scene: "s26", tau: (t) => t },
  { id: 27, a: 4298, b: 4340, light: "golden", scene: "s27", tau: (t) => t },
];
export const XFADE: Record<number, number> = { 18: 8, 27: 8 };
export const FLASH_AT = 233;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
/** layers to draw at frame f: base shot, plus the next shot fading in during a crossfade */
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- camera ----------------
// Grammar: every move is a symmetric smootherstep glide of 18-40 f; a reframe bigger than about half a frame width
// is a hard cut on its key frame. Holds push in 0.15-0.35 %/f, ~0.6 %/f on the punch words. Rolls of 3-5 deg.
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mix = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
const T = (f: number) => f / FPS;
/** push-in factor since f0: the subject grows ~rate per frame; `punch` raises it (with 8 f soft edges) for n frames */
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
/** dolly push: camera slides toward the look point by factor k */
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });

// ---- framings ----
// Every look point is a spot where a character actually stands, and the distance is chosen for the subject:
// about 4-5 m for a one-person medium shot, 6-8 m for two people, 9-14 m for a wide.
// 1 hook: Napoleon and Berthier on the lawn, the chateau behind
const S1a = (f: number) => dolly([0.0, 1.55, 6.5], [0, 1.3, -4.5], pushK(f, 0, 0.0018), { fov: 42 });
const S1b = (f: number) => dolly([0.5, 1.4, 3.4], [0, 1.3, -4.5], pushK(f, 60, 0.0022), { fov: 36, roll: -0.03 });
// 2 not the Russians: Napoleon turns to the Russian standard
const S2a = (f: number) => dolly([38.5, 1.5, -1.0], [41.5, 1.3, -8.0], pushK(f, 110, 0.0018), { fov: 46 });
const S2b = (f: number) => dolly([44.0, 1.25, 1.0], [41.8, 1.05, -6.0], pushK(f, 180, 0.0024), { fov: 34, roll: 0.03 });
// 3 from the rabbit: a low, close look at Napoleon as he hears it
const S3a = (f: number) => dolly([0.6, 1.15, 2.0], [0, 1.3, -4.5], pushK(f, 245, 0.0022), { fov: 34 });
const S3b = (f: number) => dolly([0.4, 1.45, 1.2], [0, 1.35, -4.5], pushK(f, 305, 0.0026, 0.005, 24), { fov: 31, roll: 0.035 });
// 4 just won, wants to celebrate: Napoleon arms up before the tent
const S4a = (f: number) => dolly([77.4, 1.45, 25.6], [73.0, 1.4, 18.2], pushK(f, 360, 0.0016), { fov: 46 });
const S4b = (f: number) => dolly([76.2, 1.35, 23.8], [73.3, 1.35, 18.8], pushK(f, 440, 0.0019), { fov: 38, roll: -0.03 });
// 5 ordered the hunt: Napoleon points out across the field
const S5a = (f: number) => dolly([33.0, 1.5, -6.0], [34.0, 1.3, -12.0], pushK(f, 540, 0.0018), { fov: 44 });
const S5b = (f: number) => dolly([33.4, 1.4, -8.4], [34.0, 1.35, -11.6], pushK(f, 596, 0.0022), { fov: 34, roll: 0.03 });
// 6 Berthier, chief of staff, by the farmers' carts
const S6a = (f: number) => dolly([48.6, 1.5, 22.6], [49.4, 1.3, 16.6], pushK(f, 660, 0.0018), { fov: 46 });
const S6b = (f: number) => dolly([49.0, 1.4, 20.4], [49.4, 1.35, 16.8], pushK(f, 730, 0.0022), { fov: 34, roll: -0.03 });
// 7 hundreds of rabbits bought (Berthier + the farmer), then a wider look at the cart of baskets
const S7a = (f: number) => dolly([50.0, 1.5, 23.4], [50.2, 1.3, 17.4], pushK(f, 810, 0.0018), { fov: 46 });
const S7b = (f: number) => dolly([50.0, 1.35, 21.0], [50.2, 1.25, 17.4], pushK(f, 930, 0.002), { fov: 40, roll: 0.03 });
// 8 pet rabbits, not wild: a farm girl holds a tame rabbit by the hutch
const S8a = (f: number) => dolly([54.0, 1.45, 12.4], [56.4, 1.15, 9.0], pushK(f, 1002, 0.0018), { fov: 42 });
const S8b = (f: number) => dolly([55.6, 1.25, 11.0], [56.6, 1.1, 9.2], pushK(f, 1110, 0.0024), { fov: 33, roll: -0.03 });
// 9 unfed since morning: Berthier shrugs at the empty feed trough, rabbits swarming round it
const S9a = (f: number) => dolly([62.0, 1.45, 7.2], [59.6, 1.0, 4.2], pushK(f, 1236, 0.0018), { fov: 42 });
const S9b = (f: number) => dolly([61.0, 1.2, 6.2], [59.8, 0.9, 4.4], pushK(f, 1310, 0.0024), { fov: 34, roll: 0.03 });
// 10 the pen opens; Napoleon raises the musket
const S10a = (f: number) => dolly([57.0, 1.5, 12.6], [58.4, 1.15, 6.0], pushK(f, 1383, 0.0018), { fov: 46 });
const S10b = (f: number) => dolly([57.4, 1.45, 10.4], [58.2, 1.35, 7.4], pushK(f, 1440, 0.0024), { fov: 34, roll: -0.04 });
// 11 they run AT him: the swarm pours out of the pen
const S11a = (f: number) => dolly([58.6, 1.0, 14.6], [58.0, 0.7, 7.0], pushK(f, 1500, 0.002), { fov: 46 });
const S11b = (f: number) => dolly([58.2, 0.85, 12.4], [58.0, 0.75, 7.8], pushK(f, 1552, 0.0025), { fov: 36, roll: 0.04 });
// 12 they think Napoleon brings dinner: a cook with a carrot basket behind him
const S12a = (f: number) => dolly([57.6, 1.45, 8.8], [59.4, 1.1, 12.6], pushK(f, 1611, 0.002), { fov: 40 });
const S12b = (f: number) => dolly([58.0, 1.3, 9.6], [59.6, 1.05, 12.2], pushK(f, 1670, 0.0025), { fov: 33, roll: -0.03 });
// 13 everyone laughs (Napoleon laughing, courtiers, rabbits by his boots)
const S13a = (f: number) => dolly([55.8, 1.55, 13.2], [58.0, 1.35, 8.0], pushK(f, 1728, 0.0018), { fov: 44 });
const S13b = (f: number) => dolly([56.4, 1.45, 11.8], [58.0, 1.4, 8.2], pushK(f, 1782, 0.0022), { fov: 36, roll: 0.03 });
// 14 climbing his leg, chewing buttons and boots
const S14a = (f: number) => dolly([56.6, 1.1, 11.6], [58.0, 0.9, 8.0], pushK(f, 1854, 0.002), { fov: 42 });
const S14b = (f: number) => dolly([57.0, 0.95, 10.6], [58.0, 0.85, 8.2], pushK(f, 1950, 0.0024), { fov: 34, roll: -0.04 });
const S14c = (f: number) => dolly([56.6, 1.3, 11.4], [58.0, 1.35, 8.4], pushK(f, 2070, 0.0022), { fov: 36, roll: 0.03 });
// 15 cannot aim: the musket wavers over the swarm at his feet
const S15a = (f: number) => dolly([56.2, 1.5, 12.8], [57.8, 1.3, 8.4], pushK(f, 2199, 0.0018), { fov: 46 });
const S15b = (f: number) => dolly([56.9, 2.25, 11.5], [57.8, 0.7, 8.5], pushK(f, 2280, 0.0024), { fov: 36, roll: 0.04 });
// 16 golden: luckily, the coach
const S16a = (f: number) => dolly([85.0, 1.6, 32.0], [85.0, 1.35, 23.0], pushK(f, 2451, 0.0016), { fov: 46 });
const S16b = (f: number) => dolly([85.0, 1.45, 29.0], [85.0, 1.35, 23.0], pushK(f, 2520, 0.0022), { fov: 38, roll: -0.03 });
// 17 golden: unluckily, the rabbits follow into the coach
const S17a = (f: number) => dolly([85.0, 1.3, 32.0], [85.0, 0.95, 22.8], pushK(f, 2580, 0.0018), { fov: 46 });
const S17b = (f: number) => dolly([85.0, 1.1, 29.2], [85.0, 0.9, 22.8], pushK(f, 2660, 0.0024), { fov: 38, roll: 0.03 });
// 18 two wings, flanking
const S18a = (f: number) => dolly([87.2, 1.35, 31.0], [87.2, 1.0, 23.0], pushK(f, 2742, 0.0018), { fov: 46 });
const S18b = (f: number) => dolly([87.2, 1.25, 29.4], [87.2, 0.9, 23.2], pushK(f, 2800, 0.002), { fov: 42, roll: -0.03 });
// 19 the general's quote: Thiébault writes beside Napoleon at the coach
const S19a = (f: number) => dolly([85.2, 1.5, 31.0], [85.2, 1.3, 23.4], pushK(f, 2886, 0.0016), { fov: 44 });
const S19b = (f: number) => dolly([85.2, 1.35, 28.4], [85.2, 1.25, 23.4], pushK(f, 3030, 0.0018), { fov: 38, roll: 0.03 });
// 20 the neighbour cat by the food bag
const S20a = (f: number) => dolly([76.4, 1.2, 38.0], [77.9, 0.65, 42.2], pushK(f, 3278, 0.0016), { fov: 44 });
const S20b = (f: number) => dolly([76.9, 0.95, 39.4], [77.9, 0.6, 42.2], pushK(f, 3340, 0.0018), { fov: 38, roll: -0.03 });
// 21 they are not attacking: Napoleon pets a rabbit, carrot offered
const S21a = (f: number) => dolly([59.6, 1.35, 13.4], [58.2, 0.9, 8.8], pushK(f, 3413, 0.0016), { fov: 40 });
const S21b = (f: number) => dolly([59.0, 1.1, 12.0], [58.2, 0.8, 8.8], pushK(f, 3490, 0.0024), { fov: 33, roll: 0.03 });
// 22 David Chandler at his desk under a parasol
const S22a = (f: number) => dolly([62.6, 1.5, 39.0], [66.4, 1.2, 44.4], pushK(f, 3632, 0.0016), { fov: 44 });
const S22b = (f: number) => dolly([63.6, 1.35, 40.2], [66.4, 1.15, 44.4], pushK(f, 3710, 0.0019), { fov: 38, roll: -0.03 });
// 23 ... better than most of his own generals: the page and the listening marshal
const S23a = (f: number) => dolly([62.4, 1.5, 40.6], [66.0, 1.3, 45.2], pushK(f, 3818, 0.0016), { fov: 44 });
const S23b = (f: number) => dolly([63.4, 1.35, 42.0], [66.2, 1.25, 45.0], pushK(f, 3890, 0.0019), { fov: 38, roll: 0.03 });
// 24 Napoleon conquers Europe: the field of standards
const S24a = (f: number) => dolly([30.0, 1.6, -2.0], [34.0, 1.5, -10.0], pushK(f, 3963, 0.0018), { fov: 46 });
const S24b = (f: number) => dolly([31.5, 1.45, -4.0], [34.0, 1.5, -9.8], pushK(f, 4030, 0.0022), { fov: 36, roll: 0.03 });
// 25 forced aboard: Napoleon on the coach step, rabbits jumping up
const S25a = (f: number) => dolly([85.1, 1.35, 30.6], [85.1, 1.15, 22.8], pushK(f, 4110, 0.0018), { fov: 40 });
const S25b = (f: number) => dolly([85.1, 1.2, 27.8], [85.1, 1.05, 22.8], pushK(f, 4170, 0.0022), { fov: 38, roll: -0.03 });
// 26 golden: Napoleon slumps in the coach; Berthier wipes his brow
const S26a = (f: number) => dolly([85.1, 1.6, 30.0], [85.1, 1.25, 22.8], pushK(f, 4257, 0.0016), { fov: 42 });
const S26b = (f: number) => dolly([85.1, 1.45, 27.2], [85.1, 1.2, 22.8], pushK(f, 4272, 0.0022), { fov: 36, roll: -0.03 });
// 27 finale: the hat off, rabbits all around
const S27a = (f: number) => dolly([85.4, 1.45, 30.4], [85.4, 1.05, 22.4], pushK(f, 4298, 0.0016), { fov: 44 });
const S27b = (f: number) => dolly([85.4, 1.2, 27.4], [85.4, 0.95, 22.4], pushK(f, 4312, 0.0018), { fov: 36, roll: 0.03 });

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }, { f: 60, dur: 26, s: S1b }],
  2: [{ f: 110, cut: true, s: S2a }, { f: 180, dur: 24, s: S2b }],
  3: [{ f: 245, cut: true, s: S3a }, { f: 305, dur: 24, s: S3b }],
  4: [{ f: 360, cut: true, s: S4a }, { f: 440, dur: 24, s: S4b }],
  5: [{ f: 540, s: S5a }, { f: 596, dur: 26, s: S5b }],
  6: [{ f: 660, cut: true, s: S6a }, { f: 730, dur: 24, s: S6b }],
  7: [{ f: 810, s: S7a }, { f: 930, dur: 26, s: S7b }],
  8: [{ f: 1002, cut: true, s: S8a }, { f: 1110, dur: 24, s: S8b }],
  9: [{ f: 1236, s: S9a }, { f: 1310, dur: 26, s: S9b }],
  10: [{ f: 1383, cut: true, s: S10a }, { f: 1440, dur: 26, s: S10b }],
  11: [{ f: 1500, s: S11a }, { f: 1552, dur: 24, s: S11b }],
  12: [{ f: 1611, cut: true, s: S12a }, { f: 1670, dur: 22, s: S12b }],
  13: [{ f: 1728, s: S13a }, { f: 1782, dur: 24, s: S13b }],
  14: [{ f: 1854, s: S14a }, { f: 1950, dur: 26, s: S14b }, { f: 2070, dur: 26, s: S14c }],
  15: [{ f: 2199, s: S15a }, { f: 2280, dur: 26, s: S15b }],
  16: [{ f: 2451, cut: true, s: S16a }, { f: 2520, dur: 26, s: S16b }],
  17: [{ f: 2580, s: S17a }, { f: 2660, dur: 24, s: S17b }],
  18: [{ f: 2742, s: S18a }, { f: 2800, dur: 22, s: S18b }],
  19: [{ f: 2886, s: S19a }, { f: 3030, dur: 24, s: S19b }],
  20: [{ f: 3278, s: S20a }, { f: 3340, dur: 24, s: S20b }],
  21: [{ f: 3413, s: S21a }, { f: 3490, dur: 26, s: S21b }],
  22: [{ f: 3632, s: S22a }, { f: 3710, dur: 26, s: S22b }],
  23: [{ f: 3818, s: S23a }, { f: 3890, dur: 24, s: S23b }],
  24: [{ f: 3963, s: S24a }, { f: 4030, dur: 24, s: S24b }],
  25: [{ f: 4110, s: S25a }, { f: 4170, dur: 26, s: S25b }],
  26: [{ f: 4257, s: S26a }, { f: 4272, dur: 12, s: S26b }],
  27: [{ f: 4298, s: S27a }, { f: 4312, dur: 12, s: S27b }],
};

// impact kicks: image offset flips sign every frame, decays to 0 in 7 f, roll +-0.23 deg per unit
const KICKS: [number, number][] = [[9.4, 0.7], [21.14, 0.6], [49.64, 0.8], [52.5, 0.7], [63.36, 0.6], [67.6, 0.9], [69.7, 0.8], [72.12, 0.7], [76.54, 0.6], [90.76, 0.8], [108.74, 0.7], [120.36, 0.5], [141.06, 0.8]];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(T(f));
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};
export const keyEnd = (id: number, f: number) => {
  let e = 0;
  for (const k of CAMS[id]) if (f >= k.f) e = k.f + (k.cut ? 0 : k.dur ?? 24);
  return Math.max(f, e);
};

// ---------------- lens: depth of field + foreground framing ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 12, focus: () => [0, 1.35, -4.5] },        // 1 hook
  { f: 60, dur: 20, cInf: 15, focus: () => [0, 1.5, -4.5] },
  { f: 110, cInf: 9 },                                     // 2 not the Russians (wide)
  { f: 180, dur: 20, cInf: 14, focus: () => [41.8, 1.3, -6.0] },
  { f: 245, cInf: 15, focus: () => [0, 1.4, -4.5] },       // 3 from the rabbit: close on Napoleon
  { f: 360, cInf: 10, focus: () => [73.0, 1.4, 18.4] },    // 4 celebrate
  { f: 540, cInf: 11, focus: () => [34.0, 1.35, -11.6] },  // 5 order
  { f: 660, cInf: 12, focus: () => [49.4, 1.3, 16.6] },    // 6 Berthier
  { f: 810, cInf: 12, focus: () => [50.2, 1.25, 17.4] },    // 7 hundreds
  { f: 1002, cInf: 14, focus: () => [56.4, 1.15, 9.2] },   // 8 pets
  { f: 1236, cInf: 14, focus: () => [59.8, 0.95, 4.4] },   // 9 hungry
  { f: 1383, cInf: 10, focus: () => [58.2, 1.3, 7.4] },    // 10 pen
  { f: 1500, cInf: 10, focus: () => [58.0, 0.75, 8.5] },   // 11 charge
  { f: 1611, cInf: 13, focus: () => [59.4, 1.0, 12.2] },   // 12 dinner
  { f: 1728, cInf: 12, focus: () => [58.0, 1.4, 8.2] },    // 13 laugh
  { f: 1854, cInf: 11, focus: () => [58.0, 0.85, 8.2] },   // 14 climb
  { f: 1950, dur: 24, cInf: 14, focus: () => [58.0, 0.8, 8.2] },
  { f: 2070, dur: 24, cInf: 15, focus: () => [58.0, 1.35, 8.4] },
  { f: 2199, cInf: 10, focus: () => [57.8, 1.35, 8.6] },   // 15 aim
  { f: 2451, cInf: 9 },                                    // 16 golden coach (wide)
  { f: 2520, dur: 24, cInf: 13, focus: () => [85.0, 1.35, 23.0] },
  { f: 2580, cInf: 12, focus: () => [85.0, 0.95, 22.8] },  // 17 unlucky
  { f: 2742, cInf: 10, focus: () => [87.2, 1.0, 23.0] },   // 18 wings
  { f: 2886, cInf: 12, focus: () => [85.2, 1.3, 23.4] },   // 19 general
  { f: 3278, cInf: 11, focus: () => [77.9, 0.6, 42.2] },   // 20 cat
  { f: 3413, cInf: 10, focus: () => [58.2, 0.85, 8.8] },   // 21 not attacking
  { f: 3632, cInf: 11, focus: () => [66.4, 1.15, 44.4] },  // 22 Chandler
  { f: 3818, cInf: 11, focus: () => [66.2, 1.25, 45.0] },  // 23 ... most of his generals
  { f: 3963, cInf: 9 },                                    // 24 conquer (wide)
  { f: 4110, cInf: 11, focus: () => [85.1, 1.1, 22.8] },   // 25 aboard
  { f: 4257, cInf: 12, focus: () => [85.1, 1.2, 22.8] },   // 26 slump
  { f: 4298, cInf: 9, focus: () => [85.4, 0.95, 22.4] },   // 27 finale
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
export const focusAt = (id: number, f: number): V3 => {
  const d = dofAt(f);
  return d.focus ? d.focus(f) : camAt(id, f).look;
};

/** near framing objects: visible while a <= f < b. Procedural tree / parasol / hurdle / grass (build in build.ts). */
export type Fg = { a: number; b: number; kind: "tree" | "parasol" | "hurdle" | "grass" | "bush" | "wing"; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [
  { a: 0, b: 360, kind: "tree", pos: [-5.2, D0, 6.4], s: 0.6, yaw: 0.3 },         // hook
  { a: 540, b: 660, kind: "grass", pos: [31.0, D0, -3.4], s: 1.0, yaw: 0.6 },     // order: a tuft in the near corner
  { a: 810, b: 1002, kind: "bush", pos: [53.4, D0, 21.0], s: 0.9, yaw: 0.4 },     // the cart
  { a: 1383, b: 1611, kind: "hurdle", pos: [55.6, D0, 11.0], s: 1.0, yaw: 0.2 },  // the pen
  { a: 2451, b: 2742, kind: "tree", pos: [79.2, D0, 28.4], s: 0.55, yaw: 0.5 },   // golden coach
  { a: 3278, b: 3413, kind: "bush", pos: [81.4, D0, 38.6], s: 0.85, yaw: 0.8 },   // the cat's yard
  { a: 3632, b: 3963, kind: "parasol", pos: [63.4, D0, 41.2], s: 1.0, yaw: 0.0 }, // Chandler's parasol pole
  { a: 4110, b: 4257, kind: "wing", pos: [83.6, D0, 24.6], s: 1.0, yaw: 0.0 },    // coach wing at the step
  { a: 4298, b: TOTAL, kind: "tree", pos: [80.6, D0, 25.6], s: 0.55, yaw: 0.8 },  // finale
];
