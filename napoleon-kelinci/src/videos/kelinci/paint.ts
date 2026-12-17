// Hand-painted look textures drawn on canvases (cached): grass meadow, dirt road, bark, stone, brick, plaster,
// terracotta roof tiles, wood. Every one is seamless (marks are wrapped at the tile edges).
import * as THREE from "three";

export const rng = (seed: number) => {
  let s = (seed * 9301 + 49297) % 233280 || 1;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
};
const cache = new Map<string, THREE.CanvasTexture>();
export const ctex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, r: () => number) => void) => {
  let t = cache.get(key);
  if (!t) {
    const cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    draw(cv.getContext("2d")!, rng(key.length * 131 + key.charCodeAt(0)));
    t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    cache.set(key, t);
  }
  return t;
};
export const rep = (t: THREE.Texture, x: number, y: number) => {
  const c = t.clone(); c.repeat.set(x, y); c.needsUpdate = true; return c;
};
const pick = <T,>(r: () => number, a: T[]) => a[Math.floor(r() * a.length) % a.length];
const _jc = new THREE.Color(), _hsl = { h: 0, s: 0, l: 0 };
export const jit = (r: () => number, hex: string, dv = 0.1, dh = 5, ds = 0.15) => {
  _jc.set(hex).getHSL(_hsl);
  const k = (a: number) => 1 + (r() * 2 - 1) * a;
  _jc.setHSL((_hsl.h + ((r() * 2 - 1) * dh) / 360 + 1) % 1, Math.min(1, _hsl.s * k(ds)), Math.min(0.97, _hsl.l * k(dv)));
  return "#" + _jc.getHexString();
};
type R = () => number;
type G = CanvasRenderingContext2D;
const U = (r: R, a: number, b: number) => a + (b - a) * r();
const TAU = Math.PI * 2;
const wrapX = (W: number, x: number, w: number, fn: (x: number) => void) => {
  fn(x);
  if (x + w > W) fn(x - W);
  if (x < 0) fn(x + W);
};
const wrap2 = (W: number, H: number, x: number, y: number, rad: number, fn: (x: number, y: number) => void) => {
  for (const ox of [0, -W, W]) for (const oy of [0, -H, H]) {
    const X = x + ox, Y = y + oy;
    if (X + rad > 0 && X - rad < W && Y + rad > 0 && Y - rad < H) fn(X, Y);
  }
};
const blotch = (g: G, x: number, y: number, rad: number, sx: number, rgb: string, a: number) => {
  g.save(); g.translate(x, y); g.scale(sx, 1);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, rad);
  gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(-rad, -rad, rad * 2, rad * 2);
  g.restore();
};

/** Summer meadow seen from above, 1024 px = 6 m: warm olive-green with clover clumps and dry patches. */
export const grassHD = () => ctex("grassHD", 1024, 1024, (g, r) => {
  const S = 1024;
  g.fillStyle = "#9aa05a"; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 22; i++) {
    const x = U(r, 0, S), y = U(r, 0, S), rad = U(r, 80, 260);
    wrap2(S, S, x, y, rad, (xx, yy) => blotch(g, xx, yy, rad, 1.5, r() < 0.5 ? "110,112,58" : "190,186,120", 0.25));
  }
  g.lineCap = "round";
  for (let i = 0; i < 1700; i++) {
    const x = U(r, 0, S), y = U(r, 0, S), h = U(r, 6, 15), lean = U(r, -4, 4);
    wrap2(S, S, x, y, 20, (xx, yy) => {
      g.strokeStyle = r() < 0.4 ? "rgba(200,190,120,0.5)" : "rgba(96,104,52,0.55)";
      g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(xx - 2 + lean, yy - h); g.lineTo(xx, yy); g.lineTo(xx + 2 + lean, yy - h * 0.8); g.stroke();
    });
  }
  for (let i = 0; i < 260; i++) { // tiny wildflowers
    const x = U(r, 0, S), y = U(r, 0, S);
    g.fillStyle = r() < 0.5 ? "rgba(240,236,200,0.7)" : "rgba(222,204,120,0.7)";
    g.beginPath(); g.arc(x, y, U(r, 1, 2.4), 0, TAU); g.fill();
  }
});

/** Dirt road / bare earth, 1024 px = 8 m: warm brown earth, lighter ruts, pebbles, dry cracks. */
export const dirtHD = () => ctex("dirtHD", 1024, 1024, (g, r) => {
  const S = 1024;
  g.fillStyle = "#b08055"; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 26; i++) {
    const x = U(r, 0, S), y = U(r, 0, S), rad = U(r, 50, 200);
    wrap2(S, S, x, y, rad * 1.4, (xx, yy) => blotch(g, xx, yy, rad, 1.4, r() < 0.6 ? "130,88,52" : "224,190,150", 0.2));
  }
  for (let i = 0; i < 700; i++) {
    const x = U(r, 0, S), y = U(r, 0, S), s0 = U(r, 1, 3.2);
    g.fillStyle = r() < 0.5 ? "rgba(110,76,44,0.5)" : "rgba(235,210,175,0.55)";
    g.beginPath(); g.arc(x, y, s0, 0, TAU); g.fill();
  }
  for (let i = 0; i < 120; i++) {
    const x = U(r, 0, S), y = U(r, 0, S), rx = U(r, 3, 8);
    wrap2(S, S, x, y, 10, (xx, yy) => {
      g.fillStyle = pick(r, ["#8a6a4a", "#a08464", "#c9b08a"]); g.beginPath(); g.ellipse(xx, yy, rx, rx * 0.7, 0, 0, TAU); g.fill();
      g.fillStyle = "rgba(255,240,215,0.45)"; g.beginPath(); g.ellipse(xx - rx * 0.3, yy - rx * 0.3, rx * 0.4, rx * 0.25, 0, 0, TAU); g.fill();
    });
  }
  for (let i = 0; i < 22; i++) {
    let x = U(r, 0, S), y = U(r, 0, S);
    g.strokeStyle = "rgba(90,60,35,0.35)"; g.lineWidth = U(r, 1, 2.2); g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 5; k++) { x += U(r, -30, 30); y += U(r, 10, 40); g.lineTo(x, y); }
    g.stroke();
  }
});

/** Bark, 512 px = 2 m: warm brown ridged bark for trunks. */
export const barkHD = () => ctex("barkHD", 512, 512, (g, r) => {
  const S = 512;
  g.fillStyle = "#8a6a4a"; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 40; i++) {
    const x = U(r, 0, S), w = U(r, 6, 26);
    g.fillStyle = pick(r, ["#7a5a3c", "#9a7a56", "#6a4c32", "#a88662"]);
    wrapX(S, x, w, (xx) => g.fillRect(xx, 0, w, S));
  }
  for (let i = 0; i < 90; i++) {
    g.strokeStyle = r() < 0.5 ? "rgba(60,42,26,0.35)" : "rgba(230,210,180,0.3)";
    g.lineWidth = U(r, 1, 3);
    const x = U(r, 0, S), y = U(r, 0, S), l = U(r, 40, 160);
    g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 6, y + l * 0.3, x - 6, y + l * 0.6, x + 3, y + l); g.stroke();
  }
});

/** Ashlar stone, 512 px: warm sandstone blocks for walls, towers and wells. */
export const stoneHD = () => ctex("stoneHD", 512, 512, (g, r) => {
  const S = 512, RH = 64, J = 4;
  g.fillStyle = "#a08e76"; g.fillRect(0, 0, S, S);
  for (let row = 0; row < S / RH; row++) {
    let x = (row % 2) * 60;
    while (x < S) {
      const w = U(r, 70, 130);
      wrapX(S, x, w, (xx) => {
        g.fillStyle = pick(r, ["#d6c4a8", "#cbb89c", "#decfb5", "#c2ae91"]);
        g.fillRect(xx + J / 2, row * RH + J / 2, w - J, RH - J);
        g.fillStyle = "rgba(255,252,245,0.2)"; g.fillRect(xx + J / 2, row * RH + J / 2, w - J, 4);
        g.fillStyle = "rgba(70,55,45,0.15)"; g.fillRect(xx + J / 2, row * RH + RH - J / 2 - 4, w - J, 4);
      });
      x += w;
    }
  }
  for (let i = 0; i < 10; i++) {
    const x = U(r, 0, S), y = U(r, 0, S), rad = U(r, 40, 120);
    wrap2(S, S, x, y, rad, (xx, yy) => blotch(g, xx, yy, rad, 1.3, "95,75,52", 0.1));
  }
});

/** Brick coursing, 512 px = 3 m: warm terracotta bricks with pale mortar (Bologna's red wall). */
export const brickHD = () => ctex("brickHD", 512, 512, (g, r) => {
  const S = 512, RH = 26, BW = 64;
  g.fillStyle = "#c9a887"; g.fillRect(0, 0, S, S);
  for (let row = 0; row < S / RH; row++) {
    const off = (row % 2) * BW / 2;
    for (let x = -BW; x < S + BW; x += BW) {
      const xx = x + off, w = BW - 3;
      wrapX(S, xx, w, (x2) => {
        g.fillStyle = jit(r, "#b4573f", 0.08, 6, 0.2);
        g.fillRect(x2 + 1.5, row * RH + 1.5, w, RH - 3);
        g.fillStyle = "rgba(255,230,200,0.18)"; g.fillRect(x2 + 1.5, row * RH + 1.5, w, 2.5);
        g.fillStyle = "rgba(80,40,25,0.2)"; g.fillRect(x2 + 1.5, row * RH + RH - 3, w, 2);
      });
    }
  }
  for (let i = 0; i < 12; i++) {
    const x = U(r, 0, S), y = U(r, 0, S), rad = U(r, 30, 90);
    wrap2(S, S, x, y, rad, (xx, yy) => blotch(g, xx, yy, rad, 1.3, r() < 0.5 ? "90,50,30" : "240,220,190", 0.12));
  }
});

/** Plastered wall, 512 px = 4 m: painted ochre/cream with stains and hairline cracks. */
export const plasterHD = (k = 0) => ctex("plasterHD" + k, 512, 512, (g, r) => {
  const S = 512;
  const base = ["#e8d8b8", "#e0c49c", "#dcc0a0"][k % 3];
  g.fillStyle = base; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 26; i++) {
    const x = U(r, 0, S), y = U(r, 0, S), rad = U(r, 40, 160);
    wrap2(S, S, x, y, rad, (xx, yy) => blotch(g, xx, yy, rad, 1.4, r() < 0.5 ? "150,120,80" : "255,248,230", 0.14));
  }
  for (let i = 0; i < 8; i++) { // hairline cracks
    let x = U(r, 0, S), y = U(r, 0, S);
    g.strokeStyle = "rgba(90,70,50,0.28)"; g.lineWidth = U(r, 0.8, 1.6); g.beginPath(); g.moveTo(x, y);
    for (let k2 = 0; k2 < 6; k2++) { x += U(r, -26, 26); y += U(r, 12, 40); g.lineTo(x, y); }
    g.stroke();
  }
  for (let i = 0; i < 30; i++) { // patches where the plaster fell off: brick showing
    const x = U(r, 0, S), y = U(r, 0, S), rad = U(r, 4, 14);
    wrap2(S, S, x, y, rad, (xx, yy) => {
      g.fillStyle = "rgba(170,90,60,0.5)"; g.beginPath(); g.ellipse(xx, yy, rad, rad * 0.7, U(r, 0, 3), 0, TAU); g.fill();
    });
  }
});

/** Terracotta roof tiles, 512 px = 2 m: rounded pantiles in rows, warm orange with shadow gaps. */
export const roofTileHD = () => ctex("roofTileHD", 512, 512, (g, r) => {
  const S = 512, RW = 42, RH = 56;
  g.fillStyle = "#8a4a2e"; g.fillRect(0, 0, S, S);
  for (let row = 0; row < S / RH + 1; row++) {
    const off = (row % 2) * RW / 2;
    for (let x = -RW; x < S + RW; x += RW) {
      const xx = x + off;
      wrapX(S, xx, RW, (x2) => {
        const col = jit(r, "#c4673f", 0.1, 5, 0.18);
        const gr = g.createLinearGradient(x2, 0, x2 + RW, 0);
        gr.addColorStop(0, "rgba(70,30,20,0.55)"); gr.addColorStop(0.3, col); gr.addColorStop(0.72, col); gr.addColorStop(1, "rgba(70,30,20,0.55)");
        g.fillStyle = gr; g.fillRect(x2, row * RH, RW, RH - 4);
        g.fillStyle = "rgba(255,220,180,0.22)"; g.fillRect(x2 + RW * 0.28, row * RH + 3, RW * 0.42, RH * 0.4);
        g.fillStyle = "rgba(60,25,15,0.35)"; g.fillRect(x2, row * RH + RH - 8, RW, 5);
      });
    }
  }
  for (let i = 0; i < 20; i++) {
    const x = U(r, 0, S), y = U(r, 0, S), rad = U(r, 20, 60);
    wrap2(S, S, x, y, rad, (xx, yy) => blotch(g, xx, yy, rad, 1.2, r() < 0.5 ? "60,50,40" : "230,190,150", 0.12));
  }
});

/** Cloud sprite, 1024 x 512, three painted tones and a flat soft bottom, no outline (day + golden palettes). */
export const CLOUD_DAY = { lit: "#fbf8f1", mid: "#e1e5f3", shade: "#c3cbe9" };
export const CLOUD_GOLD = { lit: "#ffd2a8", mid: "#f2a08f", shade: "#a98fc4" };
export const cloudHD = (seed: number, pal = CLOUD_DAY) => ctex(`cloudHD_${pal.lit}_${seed}`, 1024, 512, (g) => {
  const r = rng(seed * 7919 + 17);
  const W = 1024, H = 512, base = 400;
  const n = 6 + Math.floor(r() * 4), lobes: { x: number; y: number; r: number }[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, rad = (60 + 110 * Math.sin(Math.PI * t) ** 0.8) * U(r, 0.75, 1.15);
    lobes.push({ x: 150 + t * 724 + U(r, -30, 30), y: base - rad * U(r, 0.35, 0.65), r: rad });
  }
  for (let i = 0; i < Math.floor(n / 2); i++) {
    const t = U(r, 0.25, 0.75), rad = U(r, 60, 110);
    lobes.push({ x: 150 + t * 724, y: base - 150 - rad * U(r, 0.3, 0.7), r: rad });
  }
  const layer = (dx: number, dy: number, k: number, col: string, blur: number) => {
    g.save(); g.filter = `blur(${blur}px)`; g.fillStyle = col; g.beginPath();
    for (const l of lobes) { const x = l.x + dx * l.r, y = l.y + dy * l.r; g.moveTo(x + l.r * k, y); g.arc(x, y, l.r * k, 0, TAU); }
    g.fill(); g.restore();
  };
  layer(0, 0, 1.0, pal.shade, 6);
  layer(-0.04, -0.12, 0.9, pal.mid, 8);
  layer(-0.1, -0.26, 0.72, pal.lit, 10);
  g.globalCompositeOperation = "destination-in";
  const m = g.createLinearGradient(0, base - 18, 0, base + 6);
  m.addColorStop(0, "rgba(0,0,0,1)"); m.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = m; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = "source-over";
});

/** Wood planks, 512 px = 2 m: warm oak boards with grain and knots (spears, carts, doors, well beams). */
export const woodHD = () => ctex("woodHD", 512, 512, (g, r) => {
  const S = 512, PH = 64;
  g.fillStyle = "#8a5f38"; g.fillRect(0, 0, S, S);
  for (let row = 0; row < S / PH; row++) {
    g.fillStyle = jit(r, "#a8794a", 0.08, 4, 0.1); g.fillRect(0, row * PH + 1, S, PH - 3);
    g.fillStyle = "rgba(255,230,190,0.18)"; g.fillRect(0, row * PH + 1, S, 3);
    g.fillStyle = "rgba(50,30,15,0.3)"; g.fillRect(0, row * PH + PH - 4, S, 3);
    for (let i = 0; i < 7; i++) {
      const y = row * PH + U(r, 8, PH - 10), x0 = U(r, 0, S), l = U(r, 60, 220);
      g.strokeStyle = "rgba(70,44,24,0.28)"; g.lineWidth = U(r, 0.8, 1.8);
      g.beginPath(); g.moveTo(x0, y); g.bezierCurveTo(x0 + l * 0.3, y + U(r, -3, 3), x0 + l * 0.6, y + U(r, -3, 3), x0 + l, y); g.stroke();
    }
    if (r() < 0.5) { const kx = U(r, 20, S - 20), ky = row * PH + PH / 2; g.fillStyle = "rgba(60,36,20,0.5)"; g.beginPath(); g.ellipse(kx, ky, 5, 3.2, 0, 0, TAU); g.fill(); }
  }
});
