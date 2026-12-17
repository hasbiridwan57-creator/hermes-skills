// Motion QA: for every shot render two frames 0.4 s apart (12 f) at scale 0.5 and measure the mean absolute
// pixel difference. A shot under the threshold is effectively static. Writes out/kelinci/pixdiff.json and prints
// one line per shot. Frames are rendered through the same stills pipeline (bundle once, GPU via ANGLE).
// usage: node scripts/pixdiff.mjs [threshold=1.0]
import fs from "node:fs";
import path from "node:path";
const TMP = path.resolve("remotion-tmp");
fs.mkdirSync(TMP, { recursive: true });
process.env.TEMP = process.env.TMP = process.env.TMPDIR = TMP;
const { bundle } = await import("@remotion/bundler");
const { renderStill, selectComposition } = await import("@remotion/renderer");
const threshold = Number(process.argv[2] ?? 1.0);
const OUT = path.resolve("out/kelinci/px");
fs.mkdirSync(OUT, { recursive: true });
const shots = JSON.parse(fs.readFileSync(path.resolve("out/kelinci/shotlist.json"), "utf8"));
const browserExecutable = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const chromiumOptions = { gl: "angle" };
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id: "KelinciShort", browserExecutable, chromiumOptions });
const render = async (f) => {
  const out = path.join(OUT, `${f}.png`);
  if (!fs.existsSync(out)) {
    await renderStill({ composition, serveUrl, frame: f, output: out, imageFormat: "png", scale: 0.5, browserExecutable, chromiumOptions, timeoutInMilliseconds: 300000 });
  }
  return out;
};
// decode a PNG in the browser we already have? no: use a tiny pure-JS PNG reader via zlib (node)
import zlib from "node:zlib";
const readPng = (file) => {
  const buf = fs.readFileSync(file);
  let off = 8, w = 0, h = 0, ct = 0, idat = [];
  while (off < buf.length) {
    const len = buf.readUInt32BE(off), type = buf.toString("ascii", off + 4, off + 8);
    const data = buf.subarray(off + 8, off + 8 + len);
    if (type === "IHDR") { w = data.readUInt32BE(0); h = data.readUInt32BE(4); ct = data[9]; }
    else if (type === "IDAT") idat.push(data);
    off += 12 + len;
  }
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const ch = ct === 6 ? 4 : ct === 2 ? 3 : 1;
  const stride = w * ch, out = Buffer.alloc(h * stride);
  let pos = 0;
  for (let y = 0; y < h; y++) {
    const ft = raw[pos++];
    const row = raw.subarray(pos, pos + stride); pos += stride;
    const cur = out.subarray(y * stride, (y + 1) * stride), prev = y ? out.subarray((y - 1) * stride, y * stride) : Buffer.alloc(stride);
    for (let x = 0; x < stride; x++) {
      const a = x >= ch ? cur[x - ch] : 0, b = prev[x], c = x >= ch ? prev[x - ch] : 0, v = row[x];
      cur[x] = (ft === 0 ? v : ft === 1 ? v + a : ft === 2 ? v + b : ft === 3 ? v + ((a + b) >> 1)
        : v + (Math.abs(b - c) <= Math.abs(a - c) ? (Math.abs(b - c) < Math.abs(a + b - 2 * c) ? b : (a + b - c) >> 1) : (Math.abs(a - c) < Math.abs(a + b - 2 * c) ? a : (a + b - c) >> 1))) & 255;
    }
  }
  return { w, h, ch, px: out };
};
const results = [];
for (const s of shots) {
  const f0 = s.a + Math.round((s.b - s.a) * 0.3), f1 = f0 + 12;
  const [p0, p1] = [readPng(await render(f0)), readPng(await render(f1))];
  let sum = 0;
  const n = p0.w * p0.h;
  for (let i = 0; i < n; i++) {
    // luma difference per pixel
    const k = i * p0.ch;
    const y0 = 0.2126 * p0.px[k] + 0.7152 * p0.px[k + 1] + 0.0722 * p0.px[k + 2];
    const y1 = 0.2126 * p1.px[k] + 0.7152 * p1.px[k + 1] + 0.0722 * p1.px[k + 2];
    sum += Math.abs(y0 - y1);
  }
  const mad = sum / n;
  results.push({ shot: s.id, f0, f1, mad: Math.round(mad * 100) / 100, ok: mad >= threshold });
  console.log(`shot ${String(s.id).padStart(2)}  ${f0}->${f1}  mean|d| ${mad.toFixed(2)}  ${mad >= threshold ? "ok" : "STATIC?"}`);
}
fs.writeFileSync(path.resolve("out/kelinci/pixdiff.json"), JSON.stringify({ threshold, results }, null, 1));
const bad = results.filter((r) => !r.ok);
console.log(bad.length ? `below threshold: ${bad.map((r) => r.shot).join(", ")}` : "all shots move");
