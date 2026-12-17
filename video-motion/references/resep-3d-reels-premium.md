# Resep 3D Reels Premium (9:16) — turunan blueprint Harouter

Golden reference: `../assets/blueprint-3d-reels.html` (1080×1920, Three.js r128 + GSAP 3.12.5,
50.3 dtk, 10 adegan). Blueprint ini adalah TARGET KUALITAS, bukan template isi: setiap video
baru wajib di-upgrade (lihat "Standar upgrade wajib").

## 1. Arsitektur stage & safe-zone

`#stage` = kanvas virtual 1080×1920 asli (bukan di-scale di dalam render). Mode pratinjau
men-scale lewat `--fit` pada wrapper; mode export `?clean=1` mem-pin `#stage` di 0,0 tanpa
transform dan menyembunyikan dock/toast/overlay. Renderer Chromium mengambil viewport
1080×1920.

Band vertikal (semua konten HUD hidup di Band 2 & 4, subtitle di Band 5, di LUAR `#world-hud`):

| Band | y | Isi |
|---|---|---|
| 1 | 0–210 | Top safe margin (status bar) — KOSONG |
| 2 | 210–440 | Kicker + headline (`.band-title`, tinggi 230) |
| 3 | 440–1000 | Panggung 3D hero (canvas) — tidak ditutup HUD |
| 4 | 1000–1320 | HUD / kartu / meter (`.band-hud`, tinggi 320) |
| 5 | 1350–1500 | Subtitle terkunci (`#sub`, tinggi 150) |
| 6 | 1560–1920 | Bottom danger zone (360px) — KOSONG |

Horizontal: `left:140px; width:800px` (max 800, clearance 140px kiri-kanan untuk ikon aksi
TikTok/Reels di kanan). Grid dua kartu = `388px + 24px gap + 388px = 800px`.

Lapisan z: glow latar (1) → dot grid ber-mask (2) → canvas WebGL (4) → vignette (6) →
HUD (20) → subtitle (40) → overlay safe-zone (55, hanya pratinjau).

## 2. Kalibrasi kamera Three.js 9:16

- `PerspectiveCamera(48, 1080/1920, 0.1, 100)`.
- Half-width yang terlihat di `z=0`: `z * tan(24°) * (1080/1920)`. Di `z≈15.5` → x ≈ ±3.88.
- Semua rakitan 3D dibatasi `x ∈ [-2.1, +2.1]`, `y ∈ [+0.6, +1.2]`, jadi hero selalu utuh di
  Band 3 dan tidak pernah terpotong tepi.
- Rakitan yang menyebar (hero 3: sinar + satelit) dibatasi eksplisit (max |x| = 1.92).
- Kamera 9:16 fokus ke `lookAt(0, 0.35, 0)` dengan z bergeser per babak (≈16.0 → 14.8 → 15.8 → 15.0).

## 3. Kontrak deterministik `__seek(t)`

- `window.__DUR` diekspos; `window.__seek(t)` menyetel `tl.time(t, false)` (GSAP), memanggil
  `update3D(t)` (transform 3D, material, kamera, lalu `renderer.render`), dan `updateSub(t)`.
- Nol `Math.random()` di loop render. Keacakan (starfield, simpul gugus, satelit) dari
  `mulberry32(seed)`. Helper: `clamp`, `lerp`, `smoothstep`.
- Semua gerak = fungsi murni `t` (`Math.sin(t*..)`, `smoothstep(a,b,t)` sebagai envelope).
- rAF hanya untuk pratinjau di browser; render headless mematikan `requestAnimationFrame`
  SEBELUM `goto` (lihat SKILL.md Fase C).
- `renderer` dibuat dengan `preserveDrawingBuffer: true` + `antialias` agar screenshot per frame
  jujur (tanpa buffer kosong), `setPixelRatio(1)`, `ACESFilmicToneMapping`, `sRGBEncoding`.
- Kontrak data deklaratif: `SCENES = [{id, start, end}]` (jendela visibilitas HUD) dan
  `WORDS = [[kata, start, end, colorType]]` (subtitle; 0 putih, 1 amber, 2 cyan, 3 emerald).

## 4. Self-audit `__auditLayout()`

Mengembalikan `{ok, time, overflowCount, dangerZoneCount, overlapCount, issues}`:

- Kumpulkan `getBoundingClientRect` `.band-title` dan `.band-hud` dari scene yang
  `visibility≠hidden` dan `opacity ≥ 0.1`, plus anak pertama `#sub`, dinormalisasi ke koordinat
  1080×1920 (bagi `scale = stageRect.width/1080`).
- Overflow bila `left < 72` atau `right > 1008` (margin lebih ketat dari band 140px).
- Danger-zone bila `bottom > 1560`.
- Overlap: uji irisan semua pasangan box.
- Tombol "Cek Layout" menjalankan audit di TENGAH tiap adegan lalu merangkum total.

Target sebelum render: `ok:true` di SEMUA adegan, 0/0/0. Hasil uji blueprint: 10/10 adegan
lulus, 0 overlap, 0 terpotong, 0 danger-zone.

## 5. Struktur pacing 10 adegan (tanpa frame kosong)

- Adegan 1 di-set penuh di t=0 (`tl.set('#hud-s1',{autoAlpha:1,y:0},0)`) → frame 0 = thumbnail penuh.
- Masuk: `fromTo autoAlpha 0→1, y 24→0, 0.28s power3.out` di `start`.
- Keluar: `to autoAlpha 0, y -18, 0.2s power2.in` di `end - 0.2` → crossfade, tak ada celah kosong.
- Tiap beat VO punya perubahan state: 3D (fokus hero, transisi atmosfer amber→cyan→emerald,
  warn merah) + HUD (meter naik, chip pop `back.out`, toggle glide, cursor klik CTA).
- Ikono selalu SVG inline (13 SVG); 0 emoji (satu-satunya glyph non-ASCII adalah "✓" di label
  toast pratinjau, bukan konten adegan).

## 6. Pipeline render

1. Buka `file://...?clean=1` (atau `?t=<detik>` untuk frame tunggal).
2. Baca `window.__DUR`; loop `i = 0 .. ceil(DUR*FPS)`, `await page.evaluate(t => window.__seek(t), i/FPS)`, screenshot.
3. Jalankan `__auditLayout()` di tengah tiap adegan sebagai gate; wajib `ok:true`.
4. Encode H.264 1080×1920, mux VO (`loudnorm -14 LUFS` untuk deliverable).

## 7. Pitfall blueprint ini (perbaiki saat meng-copy)

1. **CDN eksternal**: Three.js r128 + GSAP 3.12.5 dari cdnjs, font dari Google Fonts. Render
   headless tak boleh bergantung jaringan → vendorkan ke folder proyek (`assets/vendor/three.min.js`,
   `gsap.min.js`, `assets/fonts/`) dan pakai path relatif.
2. **Font bukan standar Hasbi**: Space Grotesk / Plus Jakarta Sans / JetBrains Mono. Standar
   flow Hasbi = **Plus Jakarta Sans (+ Inter Tight / JetBrains Mono)** → pakai itu, jangan
   ikut-ikutan font blueprint.
3. **`toneMappingExposure`, glow sprite, `new THREE.Color` per frame**: hemat memori di Mac 8GB
   (prealokasikan `THREE.Color` di luar loop, hindari alokasi objek per frame).
4. **Audit hanya di tengah adegan & hanya box band**: perluas audit DENSE (tiap 0.2s) dan sertakan
   anak elemen ber-teks (lihat Gotcha #33 di SKILL.md), bukan hanya dua wadah band.
5. **`#webgl-canvas` tanpa fallback**: bila WebGL tak tersedia, tak ada pesan; render harus
   mengecek konteks dan gagal keras, bukan diam-diam kosong.
6. **`performance.now()` + rAF**: hanya untuk pratinjau; render wajib mematikannya.

## 8. Standar upgrade wajib (lebih baik dari blueprint)

JANGAN cuma mengganti teks/warna (melanggar hukum anti-template). Wajib kelima aspek ini:

1. **Timing 100% dari `vo_words.json`** (VO → `loudnorm` → faster-whisper `small`, id, word
   timestamps, vad, temp 0, beam 5). `SCENES[].start/end` dan `WORDS[]` diturunkan dari
   timestamp kata, bukan detik tebakan manual.
2. **Hero 3D custom per topik**: model baru (bukan daur ulang petir/icosahedron/kunci), dengan
   `MeshStandardMaterial`/PBR (`metalness`, `roughness`, `emissive`+`emissiveIntensity`), rim
   light kontras, dan animasi mekanis yang relevan (rakitan, buka-tutup, aliran energi di kurva).
3. **Variasi shot kamera nyata**: close-up detail → pull-back wide → orbit → push-through
   transisi (bukan sekadar goyang halus di tempat).
4. **Audio VO bersih** — SFX prosedural dibuang permanen (§11.6 menang atas poin ini).
5. **SOP penuh**: Fase A (VO→Whisper) → uji visual adegan 1 + ACC user → bangun semua adegan →
   `__auditLayout()` 0 error + audit gerak mean-diff ≥ 1.0 per adegan + snapshot visual sebelum
   render penuh.

## 9. Upgrade v2 (SOP Gemini Neon, teruji di proyek HAROUTER-5X)

Aturan v2 menggantikan beberapa pitfall v1 di atas; yang berlaku adalah versi ini bila bertentangan:

- **Full-bleed transparent 3D**: kanvas WebGL `1080x1920` `alpha:true` mengisi SELURUH layar
  (`setClearColor(0x000000, 0)`), BUKAN dikurung kotak 530px — gradien `#bg`, grid, dan
  pencahayaan menyatu. Hero boleh besar/menonjol; batas aman tetap diatur frustum
  (`x ∈ [-2.1, +2.1]` di z target `lookAt`), bukan oleh tinggi kotak.
- **Minimal 3 Act 3D, idealnya 4, per video** (bukan 1 objek diputar terus): Act konsep
  utama, Act kontras/mekanisme (bentuk/warna berubah mengikuti argumen — dan BERHENTI tepat
  di akhir adegan terakhirnya, jangan bocor ke act berikutnya), Act flagship/krotes, Act
  brand/CTA. Transisi dengan `ActDirector` **hard-switch non-overlapping di titik cut**
  (act lama `visible=false` tepat di cut, act baru visible di cut dengan pop scale cepat;
  DILARANG 2 act visible di `t` yang sama — détail §11.3) + pindah posisi/kamera + rim light
  & mood `--mood-rgb` berubah per babak; babak brand/CTA → `#10B981`. Lapisan 3D di bawah
  scene (`z-index:5`, `#world` z 10) — jangan sampai kanvas menimpa judul/HUD (itu bug v1:
  kanvas 0–530 menabrak band judul).
- **4 layout adegan, halaman berurutan dilarang sama**: `layout-hook` (hero penuh tengah,
  HUD minimal), `layout-split` (default), `layout-showcase` (jendela web `.webwin` besar
  ~860px dengan scroll nyata mengikuti VO, 3D mundur ke latar), `layout-cta`. Tambahkan
  di brief sebagai `L<n>: hook|split|showcase|cta` → class `layout-<nama>`.
- **Kamera polar unik per adegan**: `(az, el, dist, look, fov)` — close-up detail →
  pull-back wide → orbit 70–110° → push-through. Dilarang loop kamera identik di tiap
  adegan. Shot terakhir jangan terlalu dekat: hero brand wajib utuh di frame, bukan terpotong tepi.
- **HUD 100% data-driven (0 hardcode)**: angka meter/step/chip/typing dari atribut
  `data-meter/data-typing/data-stagger/data-chips` yang dicetak `build.mjs` dari brief.
  Dilarang `17 * u` / `92 * u` / id manual di `scenes.js` — ubah brief, animasi ikut.
  Helper scroll web yang tidak pernah dipanggil = cacat fatal yang sama dengan tidak ada
  scroll sama sekali: gerakkan `.webscroll` di engine (`__seek`), BUKAN di scenes.js,
  dan BUKAN hanya di kode helper yang tak terpanggil.
- **Subtitle karaoke frasa 2–4 kata** (kata aktif menyala + kata lewat redup), BUKAN satu
  kata besar mengambang. Spasi antar-kata di flex subtitle: pakai `gap` di container saja
  (margin per-kata menumpuk jadi celah tak rata/ganda), verifikasi lebar box anak di DOM
  (`getBoundingClientRect` kanan anak i vs kiri anak i+1 harus ada celah >0).
- **Timing exact, bukan proporsi**: batas adegan dari `vo/scene_bounds.json` = durasi PCM
  asli per paragraf + jeda gabung (0.35s). Jangan proporsi jumlah kata — meleset 1–3 dtk dan
  scene berganti di tengah kalimat. Tandai `timing.json: "synthetic": true` bila VO belum
  asli — `render.mjs` WAJIB abort; jangan render MP4 dari timing sintetis.
- **Gate ganda sebelum render**: (A) audit DOM tiap 0.2s — 0 overflow/danger/overlap/
  scene-kosong/emoji + **scroll proof** (`.webscroll` di scene webwin harus bergeser >40px
  antara `start+0.4` dan `end-0.4`; parse `matrix(...)` 6 nilai (Y indeks 5) atau
  `matrix3d(...)` 16 nilai (Y indeks 13))
  + t=0 tidak kosong; (B) snapshot 1 frame/adegan + mean-diff antar-t (≥1.0) — untuk adegan
  showcase, hitung mean-diff di REGION jendela web, bukan frame global (geraknya lokal).
  Tampilkan contact sheet ke user dan TUNGGU ACC sebelum render penuh. Vision sering
  salah baca klaim "kosong/terpotong" — konfirmasi selalu ke DOM/piksel.
- **Audio (direvisi — §11.6 menang)**: encode **VO-only**, tanpa mux SFX. Bullet lama yang
  mewajibkan `sfx.wav` via argumen ke-4 `encode.sh` (ducking 0.28–0.30) DIBATALKAN:
  lapisan whoosh/hit/pop prosedural terdengar sebagai bunyi aneh berdesis dan user
  memerintahkan membuangnya. Loudnorm −14 LUFS final tetap.
- **Scenes.js yang error harus gagal keras**: bungkus `await import('./scenes.js')` di
  try/catch → `window.__sceneError` (dan render/audit membaca lalu exit). Hero yang hilang
  diam-diam (galat import/class tak terdefinisi) adalah bug paling mahal — jangan biarkan
  lolos sebagai "frame kosong".
- **Kuota TTS Google gratis = 10 request/hari PER MODEL**: satu video multi-paragraf
  menghabiskan hampir semua jatah satu model. Bedakan 429 per-menit (backoff, coba lagi)
  vs per-hari (`per day limit` → langsung loncat model cadangan, jangan retry buta).
  Simpan PCM per paragraf (`vo/parts/p{n}.raw`) dan resume dari yang belum ada.
- **File standalone untuk dibagikan/dibuka langsung**: `bundle.py` merakit satu HTML
  (font+GSAP inline, Three.js sebagai module data-URI, screenshot data-URI) yang
  terbukti jalan via `file://` (`__seek` ada, canvas ter-render) — beda dengan unbundled
  yang WAJIB disajikan via server. Untuk dibaca manusia/AI lain, cetak kode sumber
  (engine+scenes) sebagai teks; vendor minified (three/gsap) cukup dirujuk, jangan
  di-paste sebagai teks.

## 10. DIEGETIC 3D STANDARD — NO NAKED PRIMITIVES (wajib, hasil review + rombak v3)

Menang atas §9 bila bertentangan. Prinsip: penonton harus langsung membaca KONSEP dari
objeknya dalam <1 detik, bukan melihat kotak warna. Empat helper wajib di
`three-director.js` (globals, dimuat dari shim Three lokal):

- **`makeStudioEnv(renderer)`** — equirect canvas 512×256 (softbox atas terang, fill,
  rim aksen emerald/amber, lantai gelap) → `PMREMGenerator.fromEquirectangular(tex)`
  → `scene.environment`. Tanpa ini material metal/clearcoat terlihat plastik matte;
  hero premium (kunci brand, chip) WAJIB `MeshPhysicalMaterial` + environment ini.
- **`makeChipTexture({label, color, active, sub})`** — faceplate 512²: panel metal gelap,
  jalur PCB + via di sudut, ikon besar (`</>` CODE, `Σ` MATH, `◇` LOGIC, `✎` WRITE,
  `▦` DATA, `◉` VISION, `≋` AUDIO, `▤` PLAN), label tegas, dot LED, border neon chamfer.
  Versi aktif/redup dipasangkan; `setActive(on)` menukar `map`+`emissiveMap` + intensity.
- **`makeAIChip({label, color, w, h, d, sub})`** — rakitan ≥4 bagian: casing
  `ExtrudeGeometry` rounded-rect ber-bevel gelap + faceplate bertekstur emissive +
  pin emas kiri-kanan + rim neon tipis. DILARANG satu box polos. Shim Three wajib memuat
  `PMREMGenerator`, `CapsuleGeometry`, `MeshPhysicalMaterial`,
  `EquirectangularReflectionMapping` (cek keberadaan nama di build, bukan menebak).
- **`makeEnergyBeam(curve, color, radius)`** — pengganti `THREE.Line` (1px, nyaris tak
  terlihat): `TubeGeometry(curve, 28, r)` material terang + halo additive r×2.6 + 2 pulsa
  (sphere/kapsul) meluncur `curve.getPointAt(u(t))` deterministik. Bila target beam
  berpindah (chip aktif berganti), bangun ulang kurva+tabungnya dari posisi target —
  jangan biarkan beam menembak posisi lama.

Pola act yang teruji (sesuaikan isi per topik, jangan salin labelnya):

1. **Act konsep**: gerbang/inti router (cincin gyro logam + inti kristal physical) +
   kapsul token berlabel yang meluncur MASUK ke gerbang (faceplate teks di kapsul, bukan
   kapsul polos) + modul-modul berlabel mengelilingi; beam menembak tepat 2 modul aktif
   (aktif = terang + maju ke depan; lain redup). Orbit modul rapat (radius ≤1.2, vertikal
   ≤0.34) supaya tidak terpotong tepi — shot close-up adalah titik gagal framing paling
   umum; verifikasi snapshot DI shot terdekat, bukan hanya wide.
2. **Act kontras**: dua rak/unit IDENTIK bentuknya, isi berbeda total — satu sisi semua
   menyala overheat (16/16), sisi lain hanya 2/16 menyala. Perbandingan harus terbaca
   sebelum membaca teks. Act ini BERHENTI tepat di akhir adegan terakhirnya.
3. **Act flagship**: orkestra modul besar berlabel model/produk nyata + inti pusat +
   beam ke semua arah. Nol warna act sebelumnya boleh bocor (cek snapshot paletnya).
4. **Act brand**: objek produk premium (mis. kunci: extrude bevel halus + physical/
   clearcoat + faceplate teks brand + sirkuit) berputar 3/4 + satelit chip kecil terhubung
   beam. Di adegan showcase, 3D mundur/redup di BELAKANG jendela web supaya browser
   mendominasi, tapi tetap terlihat sebagai layer (bukan hilang).

**Separasi zona 3D × HUD**: pada layout split/cta, pusat rakitan 3D di y≈460–920px
(`act.yOffset`/`look.y` diturunkan, mis. baseY ~0.35–0.5 + look.y −0.25..−0.55). HUD kartu
(`.band-hud` ≥965px) tidak boleh menutup separuh bawah objek 3D. Audit DOM tidak menangkap
overlap kanvas×kartu (kanvas bukan elemen teks) — buktinya snapshot per adegan.

**Spasi subtitle karaoke**: satu sumber spasi saja — `gap` pada `.sub-line` (flex) —
`white-space:nowrap` per `.sw`. Margin per-kata MENUMPUK dengan gap (celah ganda/tak rata),
dan `transform: scale()` pada kata aktif MENIMPA gap sehingga kata berikutnya menempel
visual ("sekarangbanyak", "diharouter"). Atur: gap column ≥20px, scale aktif ≤1.04.
Verifikasi di DOM (kanan anak-i vs kiri anak-i+1 >0px), lalu konfirmasi zoom snapshot —
vision pada contact sheet kecil sering salah baca spasi; zoom region subtitle yang jadi hakim.

## 11. Polishing: anti-miniatur, anti-tabrak, logo resmi (WAJIB — menang atas §9–§10 bila bertentangan)

Hasil review video penuh di HP: audit yang hanya mengecek "tidak terpotong" meloloskan
objek miniatur, kamera miring ekstrem membuat teks chip gepeng/saling menimpa, transisi
Act menghasilkan frame kosong + tabrakan di detik cut, screenshot web dobel-navbar, dan
whoosh kasar. Semua ditutup di level audit+engine di bawah ini — bukan diperbaiki per
proyek dengan perasaan.

### 11.1 Audit jujur: mesh-only + minimum fill size (anti-miniatur)

- `measureGroupScreenBounds(group, camera, 1080, 1920, true)` — parameter terakhir
  `excludeSprites=true`: box dihitung dari `isMesh` saja. Sprite halo/glow (scale 3–5
  world) WAJIB dikecualikan, kalau tidak ia yang mengukur sebagai "objek besar" padahal
  mesh aslinya miniatur — audit lolos, penonton melihat titik kecil di tengah layar kosong.
- Pada layout `hook`/`split`/`cta`, selain batas tepi (`minX>=60`, `maxX<=1020`,
  `minY>=420`, split/cta `maxY<=975`, hook `minY>=450` & `maxY<=1340`), WAJIB syarat
  ukuran dari box mesh itu:
  - split/cta: **`bw>=680` ATAU `bh>=360`**;
  - hook: **`bw>=760` ATAU `bh>=520`**.
  Di bawah itu audit gagal dengan pesan `TOO_SMALL` — jangan "mundurkan kamera sampai
  lolos batas tepi" lalu membiarkan objek kecil; yang benar menaikkan skala grup /
  memperbesar mesh, lalu kalibrasi `look.y`/`baseY`/`dist` berurutan (satu variabel per
  iterasi, rebuild, audit, baca fails) sampai kedua syarat lolos bersamaan.
- Audit DENSE tiap 0.2s TERUTAMA di sekitar cut: pelanggaran khas justru muncul di
  `cut+0.2` (fade-in scale naik) dan di akhir adegan sebelumnya — audit hanya di tengah
  adegan tidak menangkapnya.
- Halo sprite tetap boleh ada untuk cahaya, tapi kecilkan (≤~2 world) supaya tidak
  mendominasi persepsi; cahaya tidak pernah jadi bukti ukuran.

### 11.2 Batas kamera & komposisi anti-tumpuk

- **Clamp di `ShotCam.update`** (bukan sekadar disiplin shot list): `az ∈ [-0.28, +0.28]`
  rad (±16°), `el ∈ [-0.12, +0.22]` rad. Objek berteks/logo (chip, rak, kunci) yang
  diputar samping ekstrem jadi gepeng dan saling menutup — gerak sinematik pakai dolly-in/
  pull-back (`dist`) dan pan halus, bukan orbit 70–110° untuk objek berteks (orbit lebar
  hanya aman untuk objek abstrak tanpa label).
- **Jangan orbit melingkar untuk chip berlabel.** Susun chip expert di **grid 2 baris ×
  3 kolom melengkung di bidang X-Y** (`x=-1.35/0/+1.35`, `y=±0.55`, `z=0` tengah, `-0.3`
  pinggir), menghadap kamera. Orbit Z membuat chip depan menutupi chip belakang;
  kapsul/penanda (mis. TOKEN) taruh di atas tengah (`y≈+1.35`) dan pastikan tidak pernah
  menutupi satu label pun.
- **Flagship/logo: sebaris horizontal, z sama** (`x=-1.55/0/+1.55`, chip ~1.35). Formasi
  segitiga/orbit dengan chip besar selalu menutup nama chip belakang ("pSeek", logo
  terpotong) — verifikasi crop 100%: nama + logo tiap chip utuh.
- **Satelit mengelilingi hero pusat: POSISI STATIS di elips, jangan mengorbit.** Satelit
  yang berputar pasti melewati belakang hero/chip depan dan tertutup di sebagian siklus.
  Pakai sudut tetap per satelit (`rx≈2.35, ry≈0.85, z=0`); atur ukuran chip terhadap
  jarak elips vertikal (jarak atas–bawah `2·ry` harus > diameter chip + gap + siluet
  hero) — chip 1.25 di elips `ry=0.62` selalu tumpang-tindih, chip 0.85 di `ry=0.85` bersih.
  Hero pusat perkecil relatif terhadap satelit bila satelit yang harus terbaca.
- **Band split/cta hanya ~555px tinggi (420–975).** Bila mesh tidak muat, perbesar logo/
  label DI DALAM texture faceplate (kotak logo ~280px, label ~88px pada canvas 512²),
  bukan membesarkan grup — membesarkan grup menabrak judul/HUD.

### 11.3 Hard-switch Act & transisi tanpa frame kosong/tabrak

- `ActDirector`: act lama menyusut dan `visible=false` tepat di `t >= act.end`;
  act baru `visible=true` tepat di `t >= act.start`. **DILARANG 2 act `visible=true`
  pada `t` yang sama** — overlap visual act lama×baru di titik yang sama adalah
  penyebab tabrakan 3D di detik cut. Fade-in scale mulai sesaat SEBELUM cut
  (`smoothstep(start-0.18, start+0.12, t)`, scale `0.97→1.0`) supaya frame tepat di cut
  tidak kosong dan tidak ada pop-in kasar. Offset vertikal fade-in kecil saja
  (`(1-vis)*-0.15`) — offset besar membuat objek turun sesaat dan melanggar `maxY` di
  `cut+0.2`.
- Timeline DOM: scene baru fade-in di `start-0.08`, scene lama fade-out baru mulai di
  `end` (overlap positif 0.08s) — tidak pernah ada frame tanpa judul/HUD.
- Audit video: ambil frame **tepat di `SC[sceneBaru].start`** sebagai bukti wajib
  (bukan hanya tengah adegan), tampilkan di contact sheet.

### 11.4 Sistem logo resmi lokal (wajib untuk semua brand/model)

Setiap penyebutan model AI/framework/brand di HUD/3D memakai **logo resmi**, bukan
simbol wajik/geometri generik:

1. `_shared/engine/fetch_logos.mjs` mengunduh dari `@lobehub/icons-static-svg`
   (jsDelivr/unpkg, fallback Simple Icons) ke `_shared/assets/logos/<nama>.svg`.
   Slug teruji: `deepseek-color, qwen-color, mistral-color, claude-color, gemini-color,
   openai, meta-color (llama), github, langgraph-color, crewai-color, mcp`.
2. **Normalisasi tiap SVG** sebelum dipakai: ganti `width/height="1em"` → `256`, hapus
   atribut `style=`, tambahkan prolog `<?xml version="1.0" encoding="UTF-8"?>`. Logo
   1em tanpa ukuran eksplisit ter-decode `naturalWidth=0` di Chrome — gagal diam-diam.
   Logo monokrom (`openai`, `github`, `mcp`): `fill="currentColor"`/`#000` → `#F8FAFC`
   agar kontras di chip gelap. Verifikasi hasil: teks berisi `<svg` dan size >100 byte.
3. **Server harus mengirim MIME `.svg` → `image/svg+xml`.** Tanpa itu semua logo gagal
   load diam-diam (`naturalWidth=0`) walau file ada dan HTTP 200.
4. **Preload sebelum frame 0:** `preloadLogos(map)` di `three-director.js` menyimpan
   `window.__assetsReady`; `render.mjs` & `audit.mjs` WAJIB
   `await page.evaluate(() => window.__assetsReady)` sebelum `__seek(0)`, dan `scenes.js`
   WAJIB `await window.__assetsReady` + baca `window.__logoImgs` SEBELUM membuat chip
   berlogo (texture dibuat sekali saat konstruksi — logo yang datang belakangan tidak
   pernah tergambar). Verifikasi: `naturalWidth>0` semua logo + uji `drawImage` ke canvas.
5. `makeChipTexture` menggambar logo resmi (fit ~280px) + nama model; `bundle.py`
   meng-embed semua logo terpakai sebagai `data:image/svg+xml;base64,...` dan mengganti
   path `'../_shared/assets/logos/<nama>.svg'` di kode preload, supaya standalone tetap
   menampilkan logo offline.

### 11.5 Web scroll: satu gambar menerus, tanpa navbar dobel

- Jangan sambung dua screenshot mentah sebagai dua `<img>` berurutan — navbar situs
  muncul dua kali di tengah jendela. Crop **75px atas** dari screenshot kedua, atau
  ambil 1 full-page screenshot, lalu gabung jadi **satu** `web_scroll.png` menerus yang
  dipakai satu `<img>` di `.webscroll`.
- Scroll proof tetap wajib (`.webscroll` bergeser nyata antara awal–akhir adegan showcase).

### 11.6 Audio: VO BERSIH default — SFX prosedural DIBUANG (menang atas §8/§9)

Keputusan final pipeline ini: **tidak ada lapisan SFX sintetis.** Whoosh/hit/pop/chime
prosedural di tiap transisi terdengar sebagai bunyi aneh berdesis di kuping user — dan
tetap begitu setelah whoosh dilembutkan (lowpass sweep 220→750→200Hz, envelope halus,
volume mix 0.14): file `sfx.wav` hasil generate terukur centroid spektral **5.8–6.1kHz**
pada whoosh (VO sehat 300–1000Hz), karena normalisasi peak di akhir `sfx.py`
(`mix/peak*0.85`) mengembalikan peak sesudah ducking. Niat filter di kode ≠ hasil ukur
di file — selalu ukur wav hasil generate, jangan percaya komentar kodenya.

Penerapan:
- Encode **VO-only**: `encode.sh <proyek> <out.mp4> <vo.wav>` tanpa argumen sfx; loudnorm
  −14 LUFS tetap. Bila hanya audio yang berubah, frames lama tetap valid — encode ulang
  dari `frames/` yang sama ke file versi baru (jangan timpa MP4 lama).
- Diagnosa "bunyi aneh": ekstrak audio MP4 (mono 48kHz), centroid per jendela 0.5s di
  detik transisi; >3kHz = lapisan noise. Bedakan dari clipping (peak ≥0.95 / flat factor >0).
- SFX hanya boleh kembali atas permintaan EKSPLISIT user, dengan syarat: centroid file
  hasil generate <~2kHz (ukur, bukan asumsi), sample didengar & di-ACC user sebelum mux.
  Spesifikasi minimnya bila diminta: pink/lowpass sweep tanpa high-pass kasar, envelope
  fade-in 0.14s/fade-out 0.28s, volume mix ≤0.14, chime gain ~0.5, pop ~0.4.
- BGM prosedural hanya bila user minta eksplisit (skill `procedural-sfx`).

### 11.7 Jebakan deterministik di transisi skala & posisi

- **Clamp semua `u` pada `lerp` manual**: `lerp(a, b, clamp((t-t0)/dur, 0, 1))`. Tanpa
  clamp, cabang di luar jendela waktu mengekstrapolasi (mis. scale menyusut 0.48→0.23→0.66
  di detik transisi) — objek mengecil sesaat persis di cut dan audit melaporkannya sebagai
  `TOO_SMALL`/frame kosong.
- **Jangan `+=` pada posisi yang seharusnya fungsi `t`**: `pos.y += sin(t)*k` per frame
  menumpuk drift dan hasilnya tergantung jumlah panggilan seek (preview ≠ render).
  Simpan posisi dasar, tulis `pos = base + sin(t*..)*amp` absolut.
- Satu properti satu pemilik: bila `ActDirector` meng-set scale grup, blok alive tidak
  boleh menimpa scale yang sama tanpa memikirkan urutan — untuk skala per-layout
  (hook vs split) set eksplisit sesudah director dengan clamp di atas, sekali saja.
- Arah `look.y`/`baseY` terhadap pergeseran layar membingungkan secara teori — kalibrasi
  empiris: ubah satu, rebuild, audit, baca `minY/maxY` aktual. Jangan menebak arah dari
  rumus kamera.

### 11.8 Verifikasi visual yang jujur

- Contact sheet thumbnail (panel ~270px) membuat objek 700–900px terlihat "mini" —
  **jangan jadikan itu hakim ukuran**. Hakimnya: (a) box mesh dari audit (§11.1),
  (b) bbox piksel terang (luminance >130) di zona 3D snapshot 1080px, (c) crop 100%
  untuk keterbacaan label/logo.
- Vision juga bisa SALAH BACA klaim kosong/terpotong — setiap klaim vision tentang
  frame kosong, tabrakan, atau ukuran wajib dikonfirmasi ke DOM/piksel sebelum direvisi.
- Label layar = ejaan benar dari brief (mis. "Komputasi per token", bukan potongan
  kata); bila teks poin VO tidak nyambung dengan topik adegan, sesuaikan teks layar
  sekarang dan tandai VO untuk re-generate — jangan biarkan judul kontradiktif dengan isi.

