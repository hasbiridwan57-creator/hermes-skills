// pre_render_qa.mjs <project_dir> [--snap-dir DIR]
// Gate pra-render HARUS-LULUS (SOP upgrade Bagian 2.4):
//  1. Image integrity: semua <img> complete && naturalWidth>0 (0 broken).
//  2. No-dummy: gagal bila ada elemen skeleton/placeholder/lorem ipsum.
//  3. Full-timeline overlap+bounds: audit SEMUA adegan termasuk t=0 & outro terakhir.
//     - 0 teks×teks, teks×img; 0 elemen outro nyangkut pojok atas (cek semua elemen
//       aktif berada di dalam safe zone y>=120, x 40..1040).
//  4. Motion: mean-diff >=1.0 antar frame tengah-adegan (2 frame, selisih 0.4s).
//  5. Contact sheet: potret awal/tengah/akhir tiap adegan -> qa_contact_sheet.jpg
//     (gabungan grid) untuk inspeksi vision.
// Exit 1 bila ada yang gagal. Output ringkas: PASS/FAIL per gate.
import { chromium } from '/Users/hasbi/lemo-opuscar/node_modules/playwright-core/index.mjs';
import path from 'node:path';
import fs from 'node:fs';

const ROOT = path.resolve(process.argv[2] || '.');
const snapDir = path.join(ROOT, 'qa_snaps');
fs.mkdirSync(snapDir, { recursive: true });
const DUR_SAFE = { x: [40, 1040], yMin: 120 };

const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true, args: ['--disable-gpu', '--disable-dev-shm-usage'],
});
const page = await (await browser.newContext({ viewport: { width: 1080, height: 1920 } })).newPage();
const errs = [];
page.on('pageerror', e => errs.push(e.message));
await page.goto('file://' + path.join(ROOT, 'index.html'), { waitUntil: 'networkidle' });
await page.waitForTimeout(900);

const gates = { image: [], dummy: [], overlap: [], motion: [] };

// 1+2 statis (sekali)
const pre = await page.evaluate(() => {
  const imgs = [...document.querySelectorAll('img')].map(i => ({
    src: i.getAttribute('src'), ok: i.complete && i.naturalWidth > 0,
  }));
  const dummy = [...document.querySelectorAll('*')].filter(e => {
    const c = (e.className && e.className.baseVal !== undefined ? e.className.baseVal : e.className || '').toString();
    return /skeleton|placeholder/i.test(c) || /lorem ipsum/i.test(e.textContent || '');
  }).map(e => (e.className || e.tagName).toString().split(' ')[0]);
  return { imgs, dummy };
});
for (const im of pre.imgs) if (!im.ok) gates.image.push(im.src);
if (pre.dummy.length) gates.dummy.push([...new Set(pre.dummy)].join(','));

const DUR = await page.evaluate(() => window.__SCENES[window.__SCENES.length - 1].t1);
const SCENES = await page.evaluate(() => window.__SCENES.map(s => ({ id: s.el.id, t0: s.t0, t1: s.t1 })));

// 3 full-timeline (0.2s langkah, termasuk t=0 dan outro)
const viol = { ov: [], edge: [] };
for (let t = 0; t < DUR; t += 0.2) {
  const r = await page.evaluate((t) => {
    window.__tl.time(t, false);
    const vis = e => {
      if (e instanceof SVGElement) return false;
      const cn = (e.className && e.className.baseVal !== undefined ? e.className.baseVal : e.className || '').toString().split(' ')[0];
      if (['grid','fxP','fxG','fxS','fxi','icons','modelrow','head','ctarow','cta'].includes(cn)) return false;
      if (e.hasAttribute && e.hasAttribute('data-deco')) return false;
      const s = getComputedStyle(e);
      const b = e.getBoundingClientRect();
      return s.visibility !== 'hidden' && +s.opacity > 0.05 && b.width > 8 && b.height > 8;
    };
    const scene = [...document.querySelectorAll('.scene')].find(s => getComputedStyle(s).visibility !== 'hidden');
    if (!scene) return { ov: [], edge: ['NO-SCENE'] };
    const els = [...scene.querySelectorAll('*')].filter(vis).map(e => {
      const b = e.getBoundingClientRect();
      return { n: (e.className && e.className.baseVal !== undefined ? e.className.baseVal : e.className || e.tagName).toString().split(' ')[0] || e.tagName,
               x0: b.left, x1: b.right, y0: b.top, y1: b.bottom, el: e };
    });
    const ov = [];
    for (let a = 0; a < els.length; a++) for (let b = a + 1; b < els.length; b++) {
      const A = els[a], B = els[b];
      if (A.el.contains(B.el) || B.el.contains(A.el)) continue;
      const ox = Math.min(A.x1, B.x1) - Math.max(A.x0, B.x0);
      const oy = Math.min(A.y1, B.y1) - Math.max(A.y0, B.y0);
      if (ox > 8 && oy > 8) ov.push(`${A.n}×${B.n}`);
    }
    const edge = els.filter(b => b.x0 < 40 || b.x1 > 1040 || b.y0 < 120)
      .map(b => `${b.n}(${b.x0.toFixed(0)},${b.y0.toFixed(0)}-${b.x1.toFixed(0)},${b.y1.toFixed(0)})`);
    return { ov: [...new Set(ov)].slice(0, 4), edge: [...new Set(edge)].slice(0, 4), id: scene.id };
  }, t);
  if (r.ov.length) viol.ov.push({ t: +t.toFixed(1), s: r.id, p: r.ov });
  if (r.edge.length) viol.edge.push({ t: +t.toFixed(1), s: r.id, p: r.edge });
}
gates.overlap.push(viol.ov.slice(0, 4), viol.edge.slice(0, 4));

// 4+5 motion + snapshot per adegan (awal/tengah/akhir)
for (const sc of SCENES) {
  const shots = [];
  for (const [name, tt] of [['a', sc.t0 + 0.05], ['m', (sc.t0 + sc.t1) / 2], ['z', Math.max(sc.t0, sc.t1 - 0.05)]]) {
    await page.evaluate(tt => { window.__tl.time(tt, false); }, tt);
    const f = path.join(snapDir, `${sc.id}_${name}.png`);
    await page.screenshot({ path: f });
    shots.push({ name, tt: +tt.toFixed(2), f });
  }
  // motion: screenshot tengah & tengah+0.4 dari frame nyata, diff dihitung di luar browser
  const mf1 = path.join(snapDir, `${sc.id}_m1.png`);
  const mf2 = path.join(snapDir, `${sc.id}_m2.png`);
  const t1 = Math.min((sc.t0 + sc.t1) / 2, Math.max(sc.t0, sc.t1 - 0.45));
  await page.evaluate(tt => { window.__tl.time(tt, false); }, t1);
  await page.screenshot({ path: mf1 });
  await page.evaluate(tt => { window.__tl.time(tt, false); }, t1 + 0.4);
  await page.screenshot({ path: mf2 });
  const { execFileSync } = await import('node:child_process');
  try {
    const out = execFileSync('python3', ['-c',
      "import sys;from PIL import Image;import numpy as np\n" +
      "A=np.asarray(Image.open(sys.argv[1]).convert('L'),dtype=np.int16)\n" +
      "B=np.asarray(Image.open(sys.argv[2]).convert('L'),dtype=np.int16)\n" +
      "H=A.shape[0]; r=A[int(H*0.13):int(H*0.65),:]; r2=B[int(H*0.13):int(H*0.65),:]\n" +
      "print(f'{np.abs(r-r2).mean():.3f}')",
      mf1, mf2], { encoding: 'utf8' });
    const diffs = parseFloat(out.trim());
    if (!(diffs >= 1.0)) gates.motion.push(`${sc.id} mean-diff ${diffs.toFixed(2)} < 1.0`);
  } catch (e) {
    gates.motion.push(`${sc.id} motion-check gagal: ${e.message.slice(0, 120)}`);
  }
}

// contact sheet 3 kolom (awal/tengah/akhir baris per adegan)
// pakai ffmpeg tile (tanpa dependensi node-canvas)
try {
  const { execFileSync } = await import('node:child_process');
  const FF = process.env.HOME + '/.local/bin/ffmpeg';
  const list = SCENES.flatMap(sc => ['a', 'm', 'z'].map(k => path.join(snapDir, `${sc.id}_${k}.png`)));
  const listFile = path.join(snapDir, 'concat.txt');
  fs.writeFileSync(listFile, list.map(f => `file '${f}'`).join('\n'));
  const rows = SCENES.length;
  execFileSync(FF, ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', listFile,
    '-vf', `scale=360:640,tile=3x${rows}:margin=4:padding=4`, '-frames:v', '1',
    path.join(ROOT, 'qa_contact_sheet.jpg')], { timeout: 60000 });
} catch (e) {
  console.log('contact sheet gagal:', e.message);
}

await browser.close();

const fail = (g) => gates[g].flat().filter(Boolean).length > 0;
console.log(`=== PRE-RENDER QA ${path.basename(ROOT)} DUR ${DUR.toFixed(1)}s ===`);
console.log('JS errors   :', errs.length ? errs.slice(0, 2) : '0 ✅');
console.log('1 image     :', fail('image') ? `FAIL ${gates.image.join('; ')}` : `${pre.imgs.length} img valid ✅`);
console.log('2 no-dummy  :', fail('dummy') ? `FAIL ${gates.dummy.join('; ')}` : '0 ✅');
console.log('3 overlap   :', fail('overlap') ? `FAIL ${JSON.stringify(gates.overlap)}` : '0 ✅ (.2s full-timeline incl. t=0 & outro)');
console.log('4 motion    :', gates.motion.length ? `FAIL ${gates.motion.join('; ')}` : 'semua adegan ≥1.0 ✅');
console.log('5 snapshots :', fs.readdirSync(snapDir).length, 'file ->', path.join(ROOT, 'qa_contact_sheet.jpg'));
const bad = errs.length || fail('image') || fail('dummy') || fail('overlap') || gates.motion.length;
console.log(bad ? '\nGATE: GAGAL — render penuh DILARANG.' : '\nGATE: LOLOS — render penuh diizinkan.');
process.exit(bad ? 1 : 0);
