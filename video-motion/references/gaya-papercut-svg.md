# Resep Gaya — Papercut SVG Diorama (9:16)

Pola teruji untuk gaya **kertas berlapis / papercut / stop-motion** — hasilnya kaya kedalaman
(lapisan + bayangan jatuh + parallax) dan terlihat handmade, jauh lebih hidup dari flat-motion
biasa. Cocok untuk narasi dongeng, proses kerja tangan (mengukir, mencetak, melipat), cerita
rakyat, edukasi bertema hangat.

Bukti teruji: video "Kota Kertas" (1080×1920, 69,6 dtk, 2089 frame @30fps) — 7 adegan,
0 revisi layout, lolos audit gerak semua adegan.

## Kapan pakai
- VO menceritakan proses bertahap, lapisan, atau dunia yang "dibangun/dibongkar"
  (kupas lapisan, ukir, cetak, melipat, kota tumbuh).
- User minta nuansa handmade/kertas/analog — BUKAN tech-explainer (itu pakai flat-motion).
- Ingin hasil lebih kaya daripada kartu+teks biasa tanpa pustaka berat (murni SVG, tanpa Three.js).

## Prinsip inti: KEDALAMAN dari bayangan per-lapisan, bukan dari gradasi
Kunci yang membedakan papercut bagus dari "flat shapes biasa": **setiap lapisan punya
`drop-shadow` sendiri** sehingga mata membaca jarak antar lapisan.
```js
function paperShadow(el, blur, y, col){
  el.style.filter = `drop-shadow(0 ${y||8}px ${blur||10}px ${col||'rgba(58,42,32,0.32)'})`;
}
```
- Pasang pada **grup lapisan** (`<g>`), BUKAN tiap elemen kecil — drop-shadow per-elemen kecil
  memperlambat render drastis.
- Lapisan makin DEPAN → bayangan makin besar (`y` & `blur` naik). Lapisan belakang bayangannya tipis.
- Tanpa gradasi pada lapisan (flat fill) — kedalaman datang dari bayangan + warna lapisan, bukan gradient.

## Tekstur kertas: SATU overlay global, BUKAN filter per-elemen (P6)
Jangan pasang `filter:url(#paperTex)` (yang di dalamnya `feTurbulence`) pada tiap path/lapisan.
20+ elemen ber-filter turbulence membuat Chromium GAGAL merender semuanya — gejalanya menipu:
`getBoundingClientRect()` bilang elemen ADA di posisi benar & `opacity:1`, tapi pikselnya KEMBAR
dengan latar (fraksi piksel non-latar ≈ 0). Buang waktu berjam-jam menyalahkan transform/kamera/
detektor, padahal biangnya beban filter.
**Fix:** badan lapisan = flat fill TANPA filter; tekstur dibuat SEKALI sebagai 1 rect full-screen
di paling atas (`feTurbulence` + `mix-blend-mode:multiply`, opacity ~0.5).
```js
const f = sv('filter',{id:'grain',x:0,y:0,width:'100%',height:'100%'},defs);
sv('feTurbulence',{type:'fractalNoise',baseFrequency:0.8,numOctaves:4,seed:7},f);
sv('feColorMatrix',{type:'matrix',values:'0 0 0 0 0.35  0 0 0 0 0.26  0 0 0 0 0.16  0 0 0 0.16 0'},f);
sv('rect',{x:0,y:0,width:W,height:H,filter:'url(#grain)','pointer-events':'none',
  style:'mix-blend-mode:multiply',opacity:0.5},svg);
```
Peringatan koefisien alpha: kalau baris alpha matrix-nya negatif melebihi 1 (mis. `-1.1a+0.85`),
hasilnya bisa negatif → diclamp 0 → elemen TRANSPARAN total (kelihatan "hilang"). Mulai dari
koefisien alpha positif kecil (0.16–0.25) lalu naikkan sampai grain terlihat.

## Tepi sobek & serat kertas (prosedural, deterministik)
Tepi kertas asli TIDAK lurus. Jangan pakai `<rect>` polos untuk lapisan — pakai path kasar.
```js
function tornPath(seed,x0,x1,yBase,amp,step,close){ /* rnd seeded, y = yBase + (rnd-0.5)*amp */ }
function hillPath(seed,W,yTop,amp,bumps,bottomY){ /* Q curve + jitter seeded */ }
function fiberPath(seed,W,H,n){ /* garis pendek acak-seeded, dibuat SEKALI */ }
```
- **Deterministik**: semua acakan dari `seed` (linear-congruential), BUKAN `Math.random()`.
- Serat kertas (`fiberPath`) digambar SEKALI di build, alpha ~0.25, stroke 1.5–2px.
- Torn edge yang TERATUR (zigzag seragam) tetap tampak vektor. Selang-selangkan panjang step
  (`step*(0.55+rnd()*0.9)`) dan tarikan-y acak biar organik.

## Palet papercut (hangat, flat)
```
sky #f4ead6  krem #f7ecd8  krem2 #e8d7b8  jingga #e07a3c  bata #c0492f  merah #d94f3d
ungu #5b4278  indigo #2f3561  kayu #b98653  kayu2 #8f6238  kayu3 #6f4a2c  inti #fffaf0
```
- `#fffaf0` = "inti kertas" (warna pinggiran sobek). Pakai untuk tepi sobek & objek terukir.
- Latar langit SATU warna flat + bisa 2–3 lingkaran awan kertas.

## Z-order SVG: grup dunia WAJIB jadi anak TERAKHIR (P7)
SVG menggambar anak pertama dulu (paling bawah). Kalau rect langit full-screen ditambahkan
SEBELUM grup dunia, langit menutupi SELURUH dunia → layar kosong berwarna latar, walau DOM
`getBoundingClientRect()` bilang elemen ada di posisi benar & `opacity:1`. **Fix:**
`svg.appendChild(camGroup)` tepat sebelum membangun objek dunia (kamera = anak terakhir/paling
depan); sky-overlay siang/malam/fajar taruh SETELAH kamera. Debug kontradiksi DOM-vs-piksel:
`document.elementsFromPoint(x,y)` + hitung fraksi piksel non-latar (≈0 = tertutup).

## Struktur diorama berlapis + parallax
Susun kota/lanskap jadi 4 lapisan kedalaman, lalu geser tiap lapisan beda kecepatan saat kamera pan:
```js
const cam = Math.sin(t*0.35)*40 + t*6;
clouds.forEach((c,i)=> c.setAttribute('transform',`translate(${120+i*260 + cam*0.15} ...)`)); // 0.15x
back.setAttribute('transform',`translate(${-cam*0.3},0)`);   // 0.3x
mid.setAttribute('transform',`translate(${-cam*0.6},0)`);    // 0.6x
road.setAttribute('transform',`translate(${-cam*0.8},0)`);   // 0.8x
front.setAttribute('transform',`translate(${-cam*1.0},0)`);  // 1.0x
```
- **Jebakan tepi: beri padding kiri-kanan pada tiap lapisan** (mis. `translate(-60,0)` + lebar
  1200px) supaya saat digeser TIDAK muncul celah kertas kosong di tepi kanvas. Rumah tepi yang
  terpotong sebagian itu wajar (parallax), tapi celah KOSONG = bug.

## `seek()` WAJIB reset SEMUA state — biang "monoton banget" (P8)
Render menyusuri frame 0,1,2,…N memakai SATU halaman yang sama. Kalau `seek(t)` hanya meng-SET
elemen aktif tanpa me-reset yang lain, frame berikutnya MEWARISI opacity/state frame sebelumnya.
Gejala: semua frame mirip ("monoton banget"), elemen muncul jauh lebih awal dari waktunya, urutan
cerita kacau — walau tiap blok dijaga `t >= x`. **Fix wajib:** di baris pertama `seek(t)`, paksa
`el.style.opacity = 0` untuk SEMUA elemen yang muncul belakangan, baru tiap beat meng-SET dari `t`.
**Ukur, jangan asumsikan** — diff piksel antar-frame tiap ~1 dtk; nilai 0.0 = ada state nyangkut.

## Sinkron proses bertahap ke VO (per-FRASA, literal)
Narasi "lapisan demi lapisan / satu per satu" → jangan animasikan serentak. Kasih jeda antar-
lapisan yang JELAS dan pelan:
```js
layers.forEach((L,i)=>{
  const st = 0.5 + i*0.85;              // jeda antar lapisan (pelan, terbaca)
  const pp = eBack(pr(tt, st, st+0.7), 1.4);
  L.style.opacity = pp;
  L.setAttribute('transform',`translate(540,${760+i*70 - (1-pp)*60}) rotate(...) scale(${0.95+0.05*pp})`);
});
```
- `eBack` (overshoot lembut) untuk masuk = terasa kertas "dijatuhkan lalu mengendap".
- Masuk: geser dari bawah + overshoot; keluar: lebih cepat dari masuk.
- Kunci gerak penting ke timestamp kata di `vo_words.json` (Hukum #19).

### Pecah VO jadi FRASA, tiap frasa dikasih animasi LITERAL
Jangan berhenti di "satu adegan = satu visual". Pecah VO per frasa (jeda >0,7 dtk antar kata =
batas frasa), lalu tiap frasa dikasih animasi yang MELITERALKAN kata-katanya:
- "tangan menggerodi, mengukir" → gambar TANGAN pegang pahat, bergerodi maju-mundur
  (`x += sin(t*rate)*46`), kecepatan naik saat kata "mengukir", garis ukir + serpihan ikut goresan.
- "tinta disapukan rata" → rol menyapu SEKALI penuh melintasi balok (`x = a + sweep*b`).
- "ditekan perlahan" → kertas turun PELAN sepanjang 3 dtk (bukan pop).
- "hari berganti" → latar siang→senja→malam (bintang muncul)→fajar.
Ini pembeda utama video hidup vs slide PPT — dan persis permintaan Hasbi (Hukum #19).
**Pola "tahan sampai X" sering terbalik:** `op = 1 - eOut(pr(t,a,b))` bernilai 1 untuk SEMUA `t<a`
(tampak sejak awal — salah). Pakai jendela:
`op = eOut(pr(t,a1,a2)) * (1 - eOut(pr(t,b1,b2)))` — masuk di a, keluar di b. Selalu cek nilai op
jauh SEBELUM dan SESUDAH jendela waktu elemen itu.

## Arsitektur render: murni SVG + `__seek`, TANPA GSAP
```
PROJECT/
  index.html   # <svg id="world"><defs/><g id="camera"/> + #sub  (satu diorama, bukan banyak <section>)
  paper.js     # palet + helper (sv, tornEdge, hillPath, paperSheet, tag, easing, lerp, ensureFilters)
  words.js     # window.WORDS = [[kata,start,end],...] dari Whisper
  film.js      # build dunia SEKALI + seek(t) -> reset state -> tiap beat set dari t
  render.mjs   # server HTTP lokal + playwright seek per frame -> PNG -> ffmpeg mux VO
  assets/fonts/*.ttf  assets/vo.mp3
```
- `sv(tag,attrs,parent)` = createElementNS helper (SVG butuh namespace).
- BANGUN dunia SEKALI; `seek(t)` hanya set atribut/transform dari `t` (idempoten, Hukum #2).
- **Satu diorama berkesinambungan > banyak `<section>` terpisah.** Untuk cerita proses
  (kertas→kupas→ukir→cetak→kota→melipat), SATU dunia yang elemennya berubah-ubah jauh lebih hidup
  daripada 7 `<section>` yang masing-masing di-fade. Varian Hukum #1.
- `window.__seek(t)` = satu pintu: reset state + panggil tiap beat + updateSub.

### Render driver WAJIB lewat HTTP server lokal, bukan `file://`
`@font-face` lokal (.ttf) SERING gagal termuat saat halaman dibuka via `file://` di headless —
gejala sama dengan Gotcha #30 (font fallback) walau path-nya benar. **Serve folder proyek dengan
`http.createServer` (port acak) lalu `goto http://127.0.0.1:<port>/`** supaya font & module
termuat andal.
- `await page.evaluate(()=>document.fonts.ready)` + verifikasi semua FontFace `loaded` SEBELUM render.
- Parallel workers (6–8 tab), tiap worker `__seek(t)` lalu screenshot. 2089 frame @8 worker cepat.

## Checklist sebelum render penuh (papercut)
1. Vision frame acuan: bayangan per-lapisan TERLIHAT? tepi sobek terlihat handmade?
2. Audit tepi: parallax tak memunculkan celah kosong di kiri/kanan (padding lapisan cukup?).
3. Audit gerak mean-diff ≥1.0 tiap adegan — proses bertahap (kupas/ukir) pelan & terukur.
4. 0 emoji, 0 elemen bertimpa (detektor bounding-box, lewati ancestor-descendant).
5. Objek yang disebut VO tergambar sesuai bentuk aslinya (rumah=atap+jendela, bukan balok — #10).
6. **Diff piksel antar-frame tiap ~1 dtk ≥1.0** — 0.0 = bug state `seek()` (P8).
7. **Fraksi piksel non-latar >30% di band konten** — kalau ≈0, dunia tertutup (P6/P7).

## Jebakan papercut (dari proyek teruji)

### P1. Adegan pembuka yang "polos" mudah jadi frame kosong — beri kehidupan sejak t=0
Adegan pembuka yang sengaja minim (mis. "selembar kertas kosong") TANPA elemen latar akan
dirender sebagai frame pertama yang hampir KOSONG — dan frame 0 = thumbnail preview TikTok/Reels.
Audit "frame kosong" (Gotcha #6) hanya menangkap elemen yang di-fade; latar yang MEMANG polos lolos.
**Fix:** beri adegan pembuka identitas visual penuh meski topiknya "kosong" — langit + awan kertas
melayang (`sin(t)`), matahari berdenyut, meja kayu berserat. "Kertas kosong" jadi subjek DI ATAS
dunia yang hidup, bukan satu kotak putih di kehampaan.

### P2. Tumpukan/lapisan yang melayang TANPA bidang tumpu terlihat salah secara naluri.
Menata kartu/lapisan bertumpuk hanya dengan `translate(540, y)` tanpa meja/tanah/garis tanah
membuat semuanya melayang di kehampaan — mata user langsung menolaknya. **Fix:** selalu ada SATU
bidang tumpu (meja, tanah `hillPath`, garis dasar) di bawah tumpukan; tumpukan duduk DI ATASNYA.

### P3. Alat/objek proses HARUS punya bentuk yang dikenali — jangan balok+tangkai generik.
"Blok kayu + rol tinta" yang digambar sebagai kotak dengan garis terlihat seperti bingkai pintu
atau bendera. Ini Hukum #10 pada ALAT. **Fix:** gambar bagian-bagian pembedanya — rol tinta =
silinder besar + dua tutup samping (ellipse) + pegangan kayu tegak + kilau permukaan; ukiran
muncul sebagai bentuk rumah PUCAT di permukaan balok. Uji: "kalau difoto, apa yang bikin mata
mengenalinya?" — tambahkan properti itu.

### P4. Kata lanjutan bertanda hubung ("-pelan" dari "pelan-pelan") merusak subtitle per-kata.
Whisper memecah kata berulang seperti "pelan-pelan" jadi dua entri, yang kedua berawalan `-`.
**Fix:** bersihkan awalan hubung saat build subtitle: `e.textContent = w[0].replace(/^-+/, '')`.
Tidak mengubah timing (Gotcha #25) — hanya teks tampilannya.

### P5. Ekstrak frame kunci untuk QA per-frame, jangan `select='eq(n,X)'` digabung.
`ffmpeg -vf "select='eq(n\\,60)+eq(n\\,300)...'"` menghasilkan JAUH lebih banyak frame daripada
yang diminta (dekoder melepas frame lebih cepat dari filter `select`). **Fix:** panggil sekali per
frame — `ffmpeg -ss <detik> -i out.mp4 -frames:v 1 q_<t>.png` dalam loop — lalu susun
contact-sheet sendiri via PIL.

### P9. Vision_analyze bisa KELIRU membaca contact-sheet kecil — konfirmasi via piksel.
Thumbnail 180–200px per frame membuat vision melaporkan "semua kosong / 7 frame 95% identik, hand
not visible" walau dunia penuh (kasus nyata: hand ada & diff antar-frame 23–54). Jangan rombak
kode yang sudah benar hanya karena thumbnail menipu. Cek dulu: (a) hitung diff piksel antar-frame,
(b) `vision_analyze` SATU frame resolusi penuh atau crop area yang dipersoalkan. Baru rombak bila
keduanya bilang memang salah.
