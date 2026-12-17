---
name: video-motion
description: SOP bikin video motion/explainer/promo bersuara via chat.
metadata:
  version: "1.6.1"
  author: Hasbi workflow
  updated: "2026-12-12"
---

# Video Motion — alur baku video bersuara via chat

Alur induk. Tiga sumber punya peran masing-masing — **jangan dibaca semua setiap proyek**,
panggil sesuai fase:

| Fase | Sumber aturan | Skill |
|---|---|---|
| Brief, gaya, naskah, VO, urutan kerja via chat | motion-format | `skill_view('motion-format')` |
| Hukum desain & sinematik (video≠slide, deterministik, gaya dari tema, jebakan) | bang-motion | `skill_view('bang-motion')` |
| Pipeline teknis render (whisper, SFX, CDP frame, audit, subtitle aman) | html-motion-pipeline | `skill_view('html-motion-pipeline')` |

## Kapan pakai yang mana
- **Gaya spesifik ada resepnya** (isometrik, kartun cel, sejarah-3D, promo produk, dll.)
  → pakai mesin **motion-format** (`mf.py`) + resep gayanya.
- **Explainer flat-motion 2D / diagram estafet / tech-explainer** (kayak video Function
  Calling) → pakai **html-motion-pipeline** (arsitektur GSAP + render CDP), patuhi hukum
  desain **bang-motion**.
- **Promo/opener/bumper/kinetic type** → **bang-motion** sebagai sumber hukum + arsitektur.
- **Promo/explainer 3D 9:16 (TikTok/Reels)** → WAJIB baca
  `references/resep-3d-reels-premium.md` + `assets/blueprint-3d-reels.html` (golden reference
  Three.js + GSAP, safe-zone band, `__seek(t)` deterministik, `__auditLayout()`), lalu upgrade
  (timing dari `vo_words.json`, hero 3D custom, variasi shot kamera, audio VO bersih — tanpa SFX prosedural) sesuai §8 resep.
  Jangan menyalin isi blueprint apa adanya. Standar terbaru = §9–§10 resep yang sama
  (full-bleed 3D, ≥3 Act, 4 layout, kamera polar, HUD data-driven, timing exact dari
  `scene_bounds.json`, gate ganda + scroll proof, hero DIEGETIC komposit + environment
  PMREM), dan **§11 menang bila bertentangan dengan §9–§10**: audit anti-miniatur box
  mesh-only + minimum fill (`bw>=680`/`bh>=360`; hook `bw>=760`/`bh>=520`, kegagalan
  `TOO_SMALL`), clamp kamera `az ±0.28`/`el -0.12..+0.22`, hard-switch Act non-overlapping
  (0 dual-Act, frame tepat di cut wajib berisi), logo model/brand resmi lokal
  (`_shared/assets/logos/` via `fetch_logos.mjs`, preload `__assetsReady`), komposisi
  anti-tumpuk (grid 2×3 untuk chip berlabel, flagship sebaris z-sama, satelit elips
  STATIS), web scroll satu gambar menerus tanpa navbar dobel, dan audio VO BERSIH
  (SFX prosedural dibuang permanen di pipeline ini — whoosh/hit/pop terdengar sebagai
  bunyi aneh berdesis di tiap transisi walau sudah di-lowpass; encode VO-only).

## MULAI DI SINI — gerbang urutan (jangan lewati)

**Sebelum menulis SATU baris pun** (HTML, naskah, VO) untuk tugas video:
0. **BACA `USER.md` DAN `style-reference/STYLE.md` (folder skill ini) DULU** —
   `USER.md` = preferensi & standar Hasbi (jangan tanya ulang yang sudah tertulis);
   `STYLE.md` = gaya emas visual + frame acuan. **`vision_analyze` frame di
   `style-reference/`** sebelum menulis HTML supaya MELIHAT target visualnya, bukan
   cuma membayangkan dari deskripsi. File ini sengaja dipisah dari SOP agar mudah
   di-update tanpa menyentuh alur kerja.
1. `skill_view('video-motion')` dulu — lalu sub-skill sesuai fase (tabel di atas).
2. **RISET DULU kalau topiknya butuh fakta/jurus nyata** (topik edukasi, "cara X",
   perbandingan, berita): kumpulkan poin kunci + hook kuat dari sumber beneran
   (`web_search`/`web_extract`) SEBELUM menyusun naskah — jangan mengarang isi dari
   ingatan. Lihat `references/topik-riset.md` untuk cara memilih & memvariasikan angle.
   **Kalau `web_extract` gagal** (backend search-only: "cannot extract URL content"),
   jangan menyerah dan jangan mengarang — ambil isi halaman via API sumbernya; untuk
   Wikipedia cukup:
   `curl -s "https://en.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&format=json&titles=<Judul>"`
   lalu parse `query.pages.*.extract` dengan python. `web_search` tetap berguna untuk
   menemukan judul/angka kunci sebelum mengambil teks penuh.
3. **URUTAN KERJA mengikuti user, bukan tabel fase di atas.** Urutan default dokumen
   adalah brief→gaya→naskah, TAPI user Hasbi sering sengaja membaliknya: **riset topik →
   pilih topik → naskah → BARU brief gaya.** Kalo user bilang "mulai dari topik/naskah
   dulu, baru brief", patuhi itu — jangan tawarkan gaya atau tunjuk draft naskah sebelum
   topik disepakati. Kunci setiap fase lewat ACC user (pilih 1 dari opsi) sebelum lanjut.
4. **Adegan 1 uji visual + ACC dulu, baru VO & adegan lainnya.** Jangan pernah bangun
   seluruh video (semua adegan + render MP4) sebelum adegan 1 disetujui user.
5. **Jangan bawa beban project lama.** Tiap video = folder baru & mulai dari brief
   bersih; user sering minta "lupakan project sebelumnya, riset dari awal".

**PITFALL (mahal):** Membangun dari ingatan/insting alih-alih membaca sub-skill
menghasilkan **deck slide** — tiap adegan jadi `<section>` yang di-fade in-out. Ini
melanggar Hukum #1 dan butuh render penuh (~9 menit) sebelum kelihatan "ancur".
Baca bang-motion DULU; mulai dari `index.fc-reference.html`, jangan tulis dari nol.

## SOP POSITIONING & URUTAN KERJA (standar kekompakan antar-sesi)

Sumber: proyek **#11 "Perusahaan Tanpa Karyawan"** (7 adegan, 55.8 dtk) yang selesai
**tanpa satu pun revisi layout**. Inilah metode tepat yang menghasilkan rapi di percobaan
pertama. **Ikuti urutannya persis** — melompat satu langkah = ulang seluruh render.

### Fase A — PERSIAPAN (sebelum sentuh HTML)
1. **VO dulu, bukan visual.** Begitu user kirim file VO → langsung proses:
   ```
   ffmpeg -i vo_raw.mp3 -af loudnorm=I=-16:TP=-1.5:LRA=11 -ar 16000 -ac 1 vo_norm.wav
   ```
   (loudnorm WAJIB — mencegah halusinasi Whisper).
2. **Transkripsi per-kata** (model `small`, `language="id"`, `word_timestamps=True`,
   `vad_filter=True`, `temperature=0`, `beam_size=5`, int8). Decode manual via
   `soundfile`→numpy (hindari bug `av`). Hasil: `vo_words.json` = sumber kebenaran
   SEMUA timing.
3. **Petakan batas adegan dari timestamp**, bukan dari naskah. Contoh nyata:
   VO #11 jatuh di 8 adegan → `0/7.7/16.3/22.4/29.1/36.4/41.6`. Setiap adegan mulai =
   `start` kata pertama kalimat pembukanya. **Visual muncul PERSIS saat frasa diucapkan.**

### Fase B — POSITIONING (kunci kerapian)
Kerapian = **grid disiplin + tiap adegan satu fokus**. Aturan konkret (bukti dari #11):
- **Satu zona vertikal per peran.** Di 1080×1920: kicker/judul band atas (y≈300),
  visual utama band tengah (y 560–1250), caption penutup band bawah scene (y≈1330),
  subtitle TETAP di y≈1460. Jangan campur peran lintas band.
- **Node/kolom simetris** pakai kiri–tengah–kanan: `left:250/540/830px` (pusat 540).
  Tengah boleh `top` sedikit lebih tinggi dari pinggir biar komposisi hidup, TAPI
  jarak horizontal ketiganya sama.
- **Kartu seimbang** (perbandingan A-vs-B): `width` & `top` & padding SAMA untuk
  kedua kartu; yang membedakan cuma isinya. Jangan satu gemuk satu kurus.
- **Subtitle di luar `#world`** (anak `#stage`, bukan `#world`) supaya tak ikut kamera.
- **Ukur jangan kira.** Setiap teks wajib lolos `audit_overlap` (0 tabrakan) &
  `audit_center` (deviasi center <250px). Bounding-box, bukan mata.

### Fase C — ANIMASI (kunci "hidup tapi tenang")
- **Deterministik total.** Semua = fungsi murni `t`. Nol `Math.random()`.
  Ambient (matrix rain, partikel) pakai **seeded RNG** (`mulberry32(seed)`) biar
  tiap render identik.
- **rAF = musuh render.** Matikan `window.requestAnimationFrame` lewat
  `page.evaluateOnNewDocument(()=>{window.requestAnimationFrame=()=>0;})` SEBELUM
  `goto` — kalau tidak, autoplay loop menimpa `__seek` dan frame jadi acak.
  (Pola: rAF HANYA untuk preview browser, bukan render headless.)
- **Sinkron frasa.** Setiap beat visual pakai timestamp kata dari `vo_words.json`
  sebagai anchor tween (contoh: node RISET muncul di `start` kata "riset").
- **Gerak berkelanjutan**: drift kamera vertikal halus per adegan (`y:-55→0`),
  denyut ring (`scale 1↔1.06 yoyo`), counter angka naik, hujan koin. Semua lolos
  ambang mean-diff gerak (Gotcha #12).
- **Hook = set, bukan fade-in.** Frame 0 = thumbnail TikTok → teks hook SUDAH penuh
  di t=0 (`tl.set`, bukan `fromTo` opacity 0). Jangan biarkan frame pertama kosong.

### Fase D — VERIFIKASI SEBELUM RENDER PENUH
1. `node snap.mjs` → potret 15+ titik kunci → lihat via vision (bukan cuma audit DOM).
   **Nama file snapshot = DETIK, bukan indeks adegan** (`snap_00003` = t≈0.3 dtk, BUKAN
   adegan 3). Sebelum menilai lewat vision, petakan dulu titik audit ke nomor adegan
   yang benar — cek frame untuk "adegan heksagon" di frame hook akan lolos kosong dan
   membuatmu salah yakin bahwa adegan itu sudah benar.
2. **Matikan rAF di snap** (sama seperti render) → snapshot baru deterministik.
3. Cek per adegan: teks kepotong? overlap? ruang kosong berlebih? ikon terbaca?
4. Baru render penuh (`--sampai 3` dulu uji, lalu penuh + resume anti-OOM).
5. **Jebakan re-tema (gelap↔terang): latar bisa masih gelap walau warna utama sudah diganti.** Bila mengubah tema video jadi terang/ gelap setelah dirender, penggantian warna GLOBAL (background body, teks) TIDAK mengubah gradien latar PER-ADEGAN yang ditulis sendiri (mis. `#sc7 .bg{background:linear-gradient(180deg,#0a2a3a…)}`) dan shadow gelap di elemen CTA — adegan itu tetap gelap di MP4 walau "sudah kubalik semua". **Fix:** setelah re-tema, grep html untuk pola gradien & warna latar per-adegan (`grep -nE "gradient|#0[0-9a-f]{5}" index.html`) dan pastikan tiap adegan ikut berubah. **Verifikasi objektif via piksel, bukan mata:** ekstrak frame tiap adegan dari MP4 lalu ukur kecerahan area latar (`np.array(Image.open(f).convert('RGB'))[:80,:80].mean()`; >180 = terang, <100 = masih gelap). Nilai per adegan, bukan satu frame. Ini lebih andal daripada `vision_analyze` yang sering timeout/menolak memuat gambar di sesi desktop.

**Antisipasi kekompakan lintas-sesi:** metode ini bekerja karena (a) VO diproses
SEBELUM visual, (b) positioning dari grid, bukan perasaan, (c) deterministik +
rAF mati. Sesi mana pun yang mengikuti Fase A→D persis akan menghasilkan kerapian
setara proyek #11.

## Alur baku (adaptif — pakai bagian yang relevan)

1. **Brief 5 hal** (motion-format): apa, topik+bahan, untuk siapa, durasi, rasio+subtitle.
   Tanya maksimal 1×, sisanya default.
2. **Gaya** — user sebut → langsung pakai; belum → tawarkan 3 + 1 rekomendasi. Tulis
   `gaya.md` (palet hex + sumber, font, latar, tanda tangan gerak, 1 hal pembeda).
   **Latar tidak default gelap.** Gaya dari tema/brand, bukan dari starter/referensi.
3. **Gambar uji adegan 1** (±8 dtk, mutu final) → potret → tampilkan → user setuju.
4. **Naskah per adegan** → `naskah.md`. Atau bila user rekam sendiri: minta file VO.
   **Format naskah saat ditunjukkan di chat = PARAGRAF, bukan tabel.** User Hasbi
   ingin membaca naskah sebagai alur cerita mengalir (prosa per paragraf), bukan tabel
   `# | visual | VO | detik`. Tulis tabel dulu di `naskah.md` sebagai blueprint internal
   (untuk memetakan beat→visual, lihat Gotcha #18), tapi yang DITAMPILKAN ke user untuk
   ACC = versi paragraf. **Setiap naskah video Hasbi WAJIB ditutup promosi grup Telegram**
   (grup `diskusitentangai`, CTA di teks VO + logo grup di end screen) — taruh CTA-nya di
   dalam naskah itu sendiri sebagai kalimat penutup VO, bukan cuma visual akhir.
5. **VO + timing**
   - User rekam sendiri (ElevenLabs dsb.): proses filenya. **Transkripsi + timestamp per
     kata** via faster-whisper (pipeline). Terlalu cepat → tawarkan varian tempo
     (0.75/0.90/0.97) pilih satu.
   - Via ElevenLabs API: klip per adegan, tes adegan 1 dulu. Jangan buang kredit tanpa izin.
   - Sinkron kalimat pakai jeda napas (`silencedetect`).
6. **Bangun semua adegan** — waktu adegan mengikuti waktu VO. Bangun 2–3 → potret →
   perbaiki → ulangi. Beri "detail lagi" di adegan terlemah. Nol error JS.
7. **AUDIT LAYOUT SEBELUM RENDER** (wajib, lihat pipeline): 0 overflow, tak menabrak
   elemen, subtitle aman dari zona UI bawah (Reels/TikTok ≈360px). **Plus 0 frame
   kosong** — cek tiap adegan pada frame awalnya (t0..t0+0.5): elemen konten
   (non-subtitle) WAJIB sudah opacity>0. Audit DOM yang hanya cek tabrakan/overflow
   TIDAK menangkap ini (lihat Gotcha #6).
7b. **AUDIT GERAK SEBELUM SERAHKAN (wajib, terpisah dari audit layout).** Audit layout
   & "frame kosong" hanya membuktikan KONTEN ADA, bukan VIDEO BERGERAK — video stasis
   (deck slide mati) lolos keduanya lalu gagal total di mata user. Ukur gerak nyata:
   ekstrak dua frame dari MP4 final di tengah SATU adegan (bukan lintas adegan, mis
   t dan t+0.4) → hitung rata-rata selisih piksel absolut `mean(|A-B|)`.
   **mean diff < 1.0 = adegan itu STASIS, tolak.** Tiap adegan wajib lolos — ada
   konten + ada gerak antar-frame adalah dua gate berbeda; lolos yang satu bukan
   lolos yang lain. (Lihat Gotcha #12.)
8. **Render**: cek ±8 dtk → user dengar/lihat → render penuh → MP4.

## Hukum wajib (ringkas dari bang-motion + motion-format)
1. **Video, bukan slide.** Kamera/dunia bergerak; adegan berganti karena dunia bergerak,
   bukan `<section>` di-fade. Satu subjek/benang merah visual bertahan.
2. **Deterministik.** Semua visual = fungsi murni `t`/`tl.time()`. Nol `Math.random()`
   tanpa benar-benar, `Date`, `performance.now`.
3. **Gaya dari tema, bukan starter/referensi.** Referensi = ritme, bukan kulit. Dua video
   berbeda beda di ≥3 dari: palet, font, latar, tanda tangan gerak. **Kecuali seri
   (Part 1,2,…): wajib konsisten.**
   - **Jangan mengkloning layout video sebelumnya.** Mengganti palet/font saja, lalu
     memakai struktur `<judul di atas> + <gambar kecil> + <kartu bawah>` yang sama,
     tetap terlihat "sama banget" bagi user — beda warna bukan beda desain. Saat mulai
     video baru (bukan seri), rombak KOMPOSISI tiap adegan, jangan hanya recolor template.
   - **Beri tiap adegan SATU fokus besar (satu hero) di band tengah, tanpa elemen yang
     bertindih.** User menolak layout ramai/bertumpuk. Susun hero di area tengah, sisanya
     pendukung di bawah/tepi — jangan dua-tiga blok sama besarnya berdempetan.
4. **Teks hidup, latar tunduk.** Sentence case; tanda baca hanya bila mengubah arti/irama;
   kontras kuat; latar tidak flat satu warna.
   - **Teks jangan mepet frame.** Teks lebar (`width:100%` + `text-align:center`) dgn font
     besar (≥56px) bisa menyentuh/menempel tepi kiri-kanan. User menolak ini ("mepet mepet
     frame banget"). Beri padding samping minimal 50px ATAU ganti `width:100%` jadi
     `left:50px; right:50px` untuk tiap teks satu-baris besar. Verifikasi via DOM:
     bounding-box teks wajib punya jarak ≥40px dari kiri & kanan kanvas.
5. **Hook bergerak sejak frame 0.** Momen penting diberi waktu ±2,5 dtk.
6. **Subtitle per kata** untuk 9:16; kata kunci berwarna aksen; di zona aman.
7. **Fakta di layar = fakta di naskah.** Tidak mengarang angka.
8. **Garis penghubung** (diagram node): SVG di lapisan **paling bawah** scene, anchor
   **tepi-ke-tepi** (bukan pusat logo), kurva halus — tak pernah menembus ikon/teks.
9. **Logo identitas** = aset asli user/brand (ambil dari web bila perlu), bukan emoji generik.
   - **DIEGETIC 3D (wajib untuk semua hero 3D): NO NAKED PRIMITIVES.** Satu `BoxGeometry`/
     `SphereGeometry` polos sebagai objek utama = gagal review — penonton hanya melihat
     kotak warna, bukan konsep. Hero wajib rakitan komposit: casing bevel (`ExtrudeGeometry`)
     + faceplate bertekstur canvas (label+ikon+border neon) + pin/rim + `scene.environment`
     dari `PMREMGenerator` (tanpa itu metal/clearcoat terlihat plastik matte). Garis routing
     dilarang `THREE.Line` (1px) — pakai `TubeGeometry` tebal + pulsa yang meluncur di kurvanya.
   - **Zona 3D ≠ zona HUD.** Pada layout `split`/`cta`, rakitan 3D harus utuh di y≈420–975px
     (bukan cuma 460–920), tidak tertutup kartu HUD (`.band-hud` mulai ~965px) dan tidak
     menabrak judul. Verifikasi framing di shot TERDEKAT (close-up), bukan cuma wide —
     chip/orbit yang aman di wide sering terpotong di close-up. Perkecil radius orbit /
     turunkan amplitudo vertikal / turunkan `baseY` / tambah `dist` kamera sampai utuh,
     lalu snapshot ulang shot itu.
   - **Anti-miniatur (gate ukuran, bukan cuma batas tepi).** Audit 3D wajib mengukur box
     MESH saja (sprite halo dikecualikan — halo 3–5 world membuat box tampak besar
     padahal mesh mini) dan mewajibkan fill minimum: split/cta `bw>=680` ATAU `bh>=360`;
     hook `bw>=760` ATAU `bh>=520` — di bawahnya `TOO_SMALL`, render dilarang. Jangan
     pernah "mundurkan kamera sampai lolos" lalu membiarkan objek kecil; besarkan mesh/
     skala grup, lalu kalibrasi `look.y`/`baseY`/`dist` iteratif dari angka audit.
   - **Kamera objek berteks dibatasi**: `az ±0.28` rad, `el -0.12..+0.22` rad (clamp di
     `ShotCam.update`). Orbit samping ekstrem membuat label gepeng & saling menutup;
     gerak sinematik datang dari dolly (`dist`) dan pan halus. Chip berlabel disusun grid
     2×3 bidang X-Y (bukan orbit Z); flagship logo sebaris z-sama; satelit mengelilingi
     hero diposisikan STATIS di elips (orbit membuat satelit tertutup hero di sebagian
     siklus). Detail di `references/resep-3d-reels-premium.md` §11.2.
   - **Logo brand/model WAJIB logo resmi lokal**, bukan simbol wajik generik: unduh via
     `fetch_logos.mjs` (`@lobehub/icons-static-svg`) ke `_shared/assets/logos/`, normalisasi
     SVG (ukuran eksplisit 256 bukan `1em`, prolog XML, monokrom → `#F8FAFC`), sajikan
     dengan MIME `image/svg+xml` (tanpa itu load gagal diam-diam), preload lewat
     `window.__assetsReady` SEBELUM chip berlogo dibuat, dan embed sebagai data-URI di
     standalone. Detail di resep §11.4.
   - **Transisi Act = hard-switch non-overlapping** tepat di titik cut (0 act visible
     bersamaan; act baru mulai sesaat sebelum cut agar frame cut tidak kosong), dan DOM
     scene lama fade-out di `end` sementara scene baru fade-in di `start-0.08`. Ambil
     bukti frame tepat di `start` adegan baru, bukan hanya tengah adegan. Detail di resep §11.3.
   - **Topik organik tak bisa digeometrikan** (otak, manusia, bangunan, produk fisik): pakai
     aset ilustrasi/render PNG-SVG transparan detail sebagai layer ber-parallax di scene —
     jangan paksa primitif Three.js.

## Verifikasi (kamu tak bisa menonton — hanya melihat FRAME)
- Potret detik kunci via `snap.mjs` (pipeline) / `mf.py potret` (motion-format).
- Susun contact sheet → nilai: teks kepotong? tumpang tindih? garis menembus? masih slide?
- **Audit layout via DOM** (`getBoundingClientRect`) sebelum render penuh.
- **Ukuran objek jangan dinilai dari contact sheet kecil.** Panel thumbnail ~270px
  membuat objek 700–900px tampak "miniatur" dan vision sering salah baca klaim
  kosong/terpotong. Hakim ukuran = box mesh dari audit 3D + bbox piksel terang
  (luminance >130 di zona 3D) pada snapshot 1080px + crop 100% untuk keterbacaan
  label/logo; konfirmasi setiap klaim vision ke DOM/piksel sebelum merevisinya.
- MP4 hanya saat export final — bukan alat pengecekan.
- **Audit "frame kosong" via analisis piksel** (andal bila vision backend mati): ekstrak
  frame dari MP4 tiap 0.25 dtk, hitung % piksel gelap (lum<100) di zona scene (y 200–1300).
  Frame dgn <0.5% = adegan hampir kosong. Kalau frame "paling minim" jatuh tepat di
  `t0` tiap adegan → ada jeda kosong di awal adegan (Gotcha #6). Bisa juga via DOM:
  hitung elemen non-subtitle dgn opacity>0 di t0 & t0+0.1 tiap adegan.

## HARD RULES UPGRADE (WAJIB, ditambahkan 12 Des 2026 — bagian dari SOP yang ditagih user)

Sumber tagihan: `pasted_content_2026-12-12_06-12-48` (upgrade pipeline). Lima kelemahan lama
wajib ditutup di level SOP+tooling, bukan diingat-ingat per proyek.

1. **Fase Visual Entity Mapping — `visual_manifest.json` SEBELUM menulis HTML.** Pecah naskah
   jadi beat (1 beat = 1 kalimat/2–4 dtk). Untuk SETIAP kata benda, nama brand/model AI,
   tools, profesi, objek, atau konsep yang bisa divisualkan, petakan di `visual_manifest.json`:
   `{scene_id, trigger_word, narration, entities:[{keyword, type, source_priority,
   asset_path, render_style, info_payload}]}`. **Prinsip Visualisasi Total:** setiap
   kata/frasa penting yang punya wujud visual wajib punya aset NYATA yang muncul tepat saat
   timestamp kata itu diucapkan di `vo_words.json`. Tooling: `scripts/fetch_visual_assets.py`
   (brand lokal → CDN → Wikimedia → screenshot) + library `assets/brands/` (`brands_index.json`).
2. **0% DUMMY & LOGO NGRANG (GAGAL REVIEW).** Dilarang keras skeleton bar/placeholder/lorem
   untuk prompt, output AI, before/after, atau data — tampilkan teks/contoh NYATA yang bisa
   dibaca. Dilarang menggambar logo brand dari SVG karangan; brand/model wajib logo resmi
   dari `assets/brands/` atau fetch terverifikasi. Minimal **40–60% area tengah (y380–1320)**
   terisi visual nyata informatif; 0 dead-space/kotak putus-putus kosong.
3. **Sinkron script-locked.** Batas pindah adegan = `start` kata pertama segmen baru + buffer
   0.15s setelah kata terakhir segmen sebelumnya (visual tidak pernah pindah sebelum narasi
   tuntas). Subtitle wajib lewat `scripts/fix_subtitles.py` (glossary + naskah, timestamp utuh)
   sebelum dipakai `index.html` — typo ASR seperti `Prom`/`haruter .my .id` = gagal gate.
   Teks layar = 100% sama dengan yang diucapkan VO.
4. **Konten padat & bukti nyata.** Riset fakta nyata dulu (`web_search`/`web_extract`) untuk
   angka/benchmark/contoh prompt real. Tiap poin penjelasan wajib disertai bukti nyata di
   layar (prompt+output asli, tabel harga/kecepatan asli, screenshot fitur) — bukan definisi.
5. **Audio VO bersih (SFX prosedural DIBUANG).** VO `loudnorm` wajib; encode **VO-only**
   (`encode.sh <proyek> <out.mp4> <vo.wav>` TANPA argumen sfx). Lapisan whoosh/hit/pop/
   chime prosedural terbukti terdengar sebagai bunyi aneh berdesis di tiap transisi —
   bahkan setelah di-lowpass dan volume 0.14 (centroid spektral whoosh tetap ±6kHz di file
   hasil generate; niat filter ≠ hasil ukur). Jangan mux SFX sintetis secara default dan
   jangan "lembutkan lagi" berulang bila user sudah komplain bunyi. BGM hanya bila user
   EKSPLISIT minta (skill `procedural-sfx`, ducking −22…−26 dB, hindari pad drone
   140–600Hz — Gotcha #24), dan wajib ACC dengar dulu. Diagnosa bunyi aneh: ukur centroid
   spektral per jendela dari audio MP4 (VO sehat 300–1000Hz; >3kHz di jendela transisi =
   lapisan noise) — Gotcha #37, resep §11.6.

**Gate permanen — `scripts/pre_render_qa.mjs <proyek>` HARUS lulus 100% sebelum render penuh:**
(1) image integrity, (2) no-dummy, (3) overlap+bounds full-timeline tiap 0.2s TERMSUK t=0 & outro
(0 teks×teks/img, 0 outro nyangkut pojok atas/header), (4) motion mean-diff ≥1.0 tiap adegan,
(5) contact sheet awal/tengah/akhir tiap adegan → inspeksi vision. Exit 1 = render dilarang.

## Penyerahan
- `index.html`/`scene.html` terbuka via `file://` (klik dua kali), autoplay + loop,
  tanpa player di layar, `?debug=1` untuk scrub.
- MP4: lapor path, durasi, 1–2 hal yang mungkin mau direvisi.
- Hapus frame/PNG mentah & shots setelah kirim (storage terbatas).

## Resep flat-motion 2D (proyek edu-tech)

Pola teruji untuk explainer flat-motion 2D edu-tech. Gunakan bila user minta
"video kayak yang kemarin" atau meminta format yang sama.

### Struktur project tunggal (alternatif ringkas)

Bila tak pakai toolchain `mf.py` motion-format, satu folder project cukup:
```
PROJECT/
  index.html       # SEMUA scene + subtitle + script GSAP (SCENES[]/CHUNKS[])
  render.mjs       # playwright-core seek per frame → PNG → ffmpeg mux VO → MP4
  snap.mjs         # snapshot statis utk debug layout
  transcribe.py    # faster-whisper word-timestamp
  gaya.md  vo_words.json  package.json
  assets/audio/vo.mp3     assets/logos/*.png|svg
```

### Subtitle per-kata sinkron Whisper (WAJIB)

- **Jangan hitung timing proporsional** dari durasi VO — meleset 1–3 detik dan
  subtitle ga sinkron. Timing HANYA dari `vo_words.json` (output faster-whisper).
- Setup: `python3 -m venv .venv && .venv/bin/pip install faster-whisper`, lalu
  `.venv/bin/python transcribe.py assets/audio/vo.mp3 vo_words.json`.
- Config Whisper: model `small`, `language="id"`, `word_timestamps=True`,
  `vad_filter=True`, `int8` (CPU).
- **Decode audio manual** via ffmpeg ke numpy float32 — hindari bug `av`
  version mismatch di faster-whisper.
- Whisper kadang miss kata di akhir: cek energi audio 3 detik terakhir
  (`ffmpeg astats`), bila ada suara tambahkan word manual di `vo_words.json`.
- Koreksi teks salah dengar (ChatGPT/Gemini/nama brand) TAPI jangan ubah timing.
- Pecah jadi chunk pendek: **max 3 kata / ≤34 karakter** biar muat 1 baris.
- **Mode tampil subtitle = tanya / default dari preferensi user.** Dua pola berbeda:
  (a) **per-baris + highlight kata aktif** (klasik, semua kata di baris terlihat, kata
  yang dibaca menyala) — cocok untuk penonton yang mau baca kalimat utuh; (b) **satu
  kata besar muncul sendiri tiap dibaca, sisanya hidden** — lebih dramatis, tiap kata
  pop masuk. User Hasbi di proyek 9:16 terakhir minta eksplisit pola (b) padahal sudah
  dibangun (a) — pastikan mode ini disepakati di fase gaya/brief, bukan setelah render.
  Implementasi (b): satu elemen `.w` per kata, `position:absolute` bertumpuk di tengah
  zona subtitle, hanya kata yang `t∈[start-0.04, end+0.08]` diberi `.on` (opacity 1 +
  scale pop), lainnya opacity 0. Jangan pakai array-literal untuk lookup warna kunci
  (`KEYMAP[WORDS.indexOf([a,b,c])]` TIDAK pernah match — array baru tiap kali) —
  pakai index numerik langsung `KEYMAP[i]`.

### Pemetaan batas adegan dari timing Whisper

Setelah transkripsi, jangan tebak di mana adegan berganti — turunkan dari timestamp:

1. Baca `vo_words.json`, temukan index kata yang MEMULAI tiap segmen naskah
   (mis. adegan "Peran" mulai di kata `Pertama,`; adegan "Konteks" mulai di
   kata `Kedua,`).
2. `t0` tiap adegan = `start` kata pertamanya; `dur` = `t0` adegan berikutnya
   dikurangi `t0` adegan ini; adegan terakhir berjalan sampai akhir VO.
3. Kalau naskah memakai penanda urutan ("Pertama/Kedua/Ketiga/Keempat"), itu
   batas adegan paling andal — sinkron secara alami dengan penekanan suara.
4. Koreksi salah-dengar di teks chunk (mis. "point-point"→"poin-poin") TANPA
   mengubah angka `start`/`end`.

Cara ini membuat pergantian adegan jatuh tepat pada jeda napas pembicara.

### Zona subtitle aman TikTok/Reels

- Zona aman: **1340–1560px dari atas** (= bottom ~360px) pada kanvas 1080×1920.
  UI TikTok/Reels menutup ~360px bawah.
- Sebelum render, audit DOM: pastikan TIDAK ADA elemen scene lain masuk zona itu.
  Kalau nabrak, naikkan/geser elemen scene — jangan turunkan zona subtitle.
- Verifikasi lintas-titik: ekstrak frame dari MP4 final di detik kunci lalu
  analisis via vision, pastikan subtitle 1 baris & sinkron.

### Gotchas render & bridge

1. **Selalu render via `background=true` + `notify_on_complete`, bukan foreground.**
   Render video penuh (2000+ frame) SELALU melebihi batas foreground → perintah
   foreground mati kena timeout dan MENYISAKAN proses Chromium yatim yang terus makan
   memori. Jangan pernah panggil `node render_frames.mjs` di foreground untuk render
   penuh; jalankan background lalu pantau jumlah frame di `frames/` hingga `DONE`.
2. **Hapus `frames/` sebelum render baru** — resume mencampur frame basi.
3. **Logo asli inline lokal**, bukan CDN — render headless tak boleh tergantung
   jaringan. Unduh PNG/SVG resmi ke `assets/logos/` lalu pakai path relatif.
4. **Logo RGB (bukan transparan)** → CSS `object-fit:cover` + `border-radius`
   biar tidak tampak kotak/aneh.
5. **Bridge claude-code-telegram** kadang error `unrecognized_model` → kalau
   begitu, jalankan render langsung via terminal, jangan lewat bridge.
  6. **Frame kosong di awal tiap adegan (JEBAKAN GSAP fade).** Audit DOM tabrakan/
   overflow TIDAK menangkap ini. Bila elemen pembuka tiap adegan di-tween dari
   `autoAlpha:0` mulai di `t0` (atau `t0+delay`), frame pertama adegan (t0..t0+0.3)
   jadi kosong — hanya subtitle. Terparah t=0 (thumbnail preview TikTok/Reels) kosong
   karena subtitle pun belum keluar. **Fix:** (a) fade-in kontainer adegan mulai
   `t0-0.15` (overlap crossfade); (b) delay elemen PEMBUKA tiap adegan = `t0-0.15`
   (bukan `t0`/`t0+0.15`); (c) frame 0 = hook WAJIB sudah opacity penuh tanpa fade.
   Verifikasi: hitung elemen non-subtitle dgn opacity>0 di t0 & t0+0.1 tiap adegan
   (analisis piksel %gelap di zona scene juga bisa, via ffmpeg per frame).
8. **Jangan pakai kamera pan-y besar antar panel (konten terdorong keluar layar).**
   Bila tiap adegan sudah `inset:0` penuh dan tampil bergantian, TIDAK perlu menggeser
   `#world` dengan `y:-360 … -1180` tiap adegan untuk "bergerak". Offet kumulatif besar
   mendorong konten adegan berikutnya ke ATAS hingga keluar viewport → adegan tampak
   kosong / elemen "hilang", dan subtitle ikut kena kalau `#sub` masih di dalam
   `#world`. **Fix:** tiap adegan pakai push-zoom halus saja (`scale` 1.0→1.04, tanpa
   `y`), dan `#sub` taruh sebagai anak `#stage` (di LUAR `#world`) supaya tak ikut
   kamera. Perbaikan layout harus lewat penempatan elemen per-adegan, bukan offset
   kamera. Verifikasi via analisis piksel: tiap titik audit wajib `hero(y250–1250)>0.3%`
   dan `bawah(y1660+)<1.5%`.

9. **`position:absolute` pada anak `.hero` MENGHANCURKAN centering vertikal — biang
   "ga rapih / ada yang tertimpa".** Memberi `.hero{display:flex;justify-content:center}`
   TIDAK memusatkan anak yang `position:absolute` (mereka keluar dari alur flex) —
   konten menggantung di atas (`top:` kecil) dan dua-pertiga bawah kosong, sering
   diikuti elemen absolut yang menimpa satu sama lain. **Fix:** jadikan anak utama tiap
   adegan ALUR NORMAL (flex kolom, `gap`, `text-align:center`) supaya ikut terpusat;
   simpan `position:absolute` HANYA untuk elemen yang memang harus overlap (coretan
   strike, badge V2, tanda `?`). Ukur buktinya: ekstrak frame tiap titik audit dari
   MP4 → cari rentang baris ber-konten (piksel ink `lum<135`, abaikan ~6% tepi atas
   demi vignette) → `center=(y0+y1)/2` wajib dekat `960` (deviasi <~230) di kanvas
   1080×1920. Deviasi besar = konten gantung, BUKAN kesalahan pengukuran.

10. **Nilai layout dari bounding-box nyata, bukan statistik piksel — dan `vision_analyze`
   bisa gagal memuat screenshot.** `vision_analyze` di sesi desktop kadang menolak
   gambar yang justru ada di disk (file valid, PNG terbaca, tetap "tidak bisa dianalisis")
   — jangan berputar-putar menunggunya. Bangun **detektor overlap mekanis** (`node
   audit_overlap.mjs`): kumpulkan `getBoundingClientRect()` semua elemen ber-teks yang
   terlihat di tiap titik waktu, tandai pasangan dengan irisan >6px. Buang false-positive
   dengan aturan: lewati pasangan teks×svg-container (teks memang di dalam papan/
   gelembung), anak-dalam-orangtua (`contains`), dan coretan by-design (strike). Hasil
   akhir yang dituntut: **0 overlap teks×teks di seluruh titik audit** — angka ini, bukan
   "% piksel terisi", yang membuktikan tak ada yang bertimpa. Piksel hanya untuk cek
   frame kosong / center vertikal.

11. **Dua tween GSAP pada properti sama = yang belakangan menang diam-diam.** Bila
   fade-in dan fade-out adegan dipasang lewat satu fungsi `show(i)` yang juga
   memicu `show(i+1)`, dua `.to({autoAlpha})` bertabrakan dan fade-out salah sasaran
   (mematikan adegan BARU, bukan yang keluar). Gejala: adegan tak pernah hilang,
   banyak adegan tumpuk opacity 1 bersamaan. **Fix:** pisahkan jadi dua loop terpisah
   — satu loop fade-in semua adegan, satu loop fade-out adegan sebelum pengganti —
   lalu verifikasi per titik: di setiap `t` hanya BOLEH 1 adegan opacity>0.05.

12. **Adegan bisa punya KONTEN tapi NOL GERAK — dan audit layout bilang "aman".**
   Audit tabrakan/overflow + cek "0 frame kosong" keduanya membandingkan STATE TUNGGAL
   (ada elemen / pixel non-blank), jadi video deck-slide yang mati (tiap `<section>`
   di-fade lalu DIAM 5–9 dtk) lolos keduanya. User melihatnya "gaada animasi, kosong".
   Penyebab umum: objek di-tween sekali lalu ditinggal diam (tween masuk bukan gerak
   berkelanjutan), atau FX latar (blob/dot/breathing) amplitudonya kecil sekali sampai
   tak kelihatan di render. **Ukur gerak, jangan asumsikan.** Ekstrak dua frame di
   tengah adegan dan hitung mean selisih piksel absolut:
   ```bash
   for t in 4.0 4.4; do ffmpeg -y -ss $t -i final.mp4 -frames:v 1 m_$t.png; done
   python3 -c "from PIL import Image;import numpy as np;\
   a=np.asarray(Image.open('m_4.0.png').convert('L'),float);\
   b=np.asarray(Image.open('m_4.4.png').convert('L'),float);\
   print(round(np.abs(a-b).mean(),2))"
   ```
   **mean diff < 1.0 = STASIS, tolak** (harusnya puluhan kalau ada gerak nyata).
   Tiap adegan wajib dicek. Fix: beri gerak berkelanjutan yang terlihat — objek melayang/
   berputar pelan, ikon berdenyut, angka berjalan, kamera push-zoom, partikel naik —
   dan kencangkan amplitudo FX sampai lolos ambang ini, bukan sekadar "ada di kode".
   Gerak = fungsi murni `t` (Hukum #2), bukan tween sekali-jalan. **PILIHAN TEKNIK GERAK
   — push-zoom per-elemen BERBAHAYA untuk elemen full-width.** Memberi `scale` pada
   elemen yang lebar ~`width:100%`/center (angka besar 240px, caption selebar 840px,
   kartu full) MELEBARKANNYA melewati tepi kanvas → audit tepi langsung melaporkan
   puluhan pelanggaran (`left < 0` / `right > 1080`). Kalau butuh "kamera" untuk melawan
   stasis, pakai salah satu yang aman: (a) **drift vertikal pada scene-container**
   (`fromTo(scene,{y:-50},{y:0,duration:adegan},a)`) — translateY tidak pernah melebarkan,
   tapi tetap gerak kontinu yang kelihatan; (b) bila memang mau zoom, zoom SATU hero
   berukuran kecil yang punya ruang tepi, bukan elemen selebar kanvas; (c) FX latar
   (partikel/grid) — tapi amplitudonya HARUS cukup besar untuk lolos ambang mean diff ≥1.0
   (partikel halus r~1px alpha 0.12 sering tak terukur). Selalu audit tepi SETELAH
   menambah teknik gerak — teknik gerak adalah penyebab tabrakan-tepi paling umum.
   **Amplitudo drift harus DIBESAR sampai terukur — drift lembut tetap gagal ambang.**
   Drift vertikal yang kelihatan "cukup" di preview sering lolos audit mean-diff karena
   terlalu kecil: `y` dari -12 sampai 0 selama ~20 detik menghasilkan mean diff < 1.0
   (hampir tak terdeteksi antar-frame). Besarkan amplitudo sampai benar-benar terlihat
   — drift vertikal -45..-60px per adegan + perbanyak & perbesar partikel latar (jangan
   cuma dari 70 jadi 110, tapi naikkan radius & alpha-nya juga). Prinsipnya: amplitudo
   dipilih supaya lolos pengukuran gerak, bukan supaya "terlihat gerak di kode". Selalu
   re-ukur mean-diff setelah menaikkan amplitudo — jangan anggap aman dari nilai kode.

 13. **Satu error JS membunuh SEMUA adegan — gejalanya "semua scene `visibility:hidden`",
  bukan error di layar.** Fungsi `anchor(a,b)` di-build-time menerima STRING selector
  (`'#hub5'`) lalu langsung memanggil `a.getBoundingClientRect()` → `TypeError:
  getBoundingClientRect is not a function` → seluruh script mati → timeline tak pernah
  dibuat, SEMUA `.scene` tetap `hidden` (default CSS), dan `render.mjs` diam-diam
  menghasilkan 1278 frame KOSONG (kertas polos) karena `tl.time(t)` no-op tanpa error.
  **Cek selalu error console SEBELUM render:**
  `page.on('pageerror', e => console.log('PAGEERROR', e.message))` + cek
  `window.__tl` ada (`tl.time(t)` mengembalikan angka, bukan `no tl`). Bila __tl tak
  terbentuk, hentikan render — jangan buang 9 menit utk frame kosong. Perbaikan di
  kasus ini: bungkus selector dgn `$()` sebelum akses DOM method. Pola umum: fungsi
  util yang menerima selector string JANGAN dipaksa panggil DOM method langsung.

  14. **CSS `@keyframes` TIDAK ikut seek timeline GSAP — render frame-per-frame jadi
  non-deterministik.** Gerak berkelanjutan yang enak dipakai untuk "tambah animasi"
  (float, pulse, ring) paling gampang ditulis sebagai CSS `animation:` — TAPI ia jalan
  di jam dinding browser, bukan fungsi `tl.time(t)`. `render.mjs` yang seek `tl.time(t)`
  lalu screenshot TIDAK mengendalikan posisi keyframe CSS → frame hasil render bisa
  tidak sinkron dengan preview, dan melanggar Hukum #2 (deterministik) untuk render
  batch. **Fix:** untuk gerak yang HARUS akurat di render, pakai tween GSAP pada
  timeline (bisa di-seek). CSS `@keyframes` aman HANYA untuk gerak ambient yang tak
  perlu presisi (glow, partikel latar) DAN bila render meng capture pada waktu nyata
  (bukan seek). Bila ragu, gerak konten = GSAP; gerak latar = CSS boleh.

  15. **Cek tabrakan pada posisi AKHIR meleset untuk animasi ease `back.out`.** Tween
  `scale:0.4 → 1` dengan `back.out(1.6)` MELAMPAUI target (overshoot ~1.05–1.1) di
  tengah animasi sebelum menetap ke 1. Audit yang hanya mengukur posisi SETELAH timeline
  settle ("scale=1, aman") TIDAK melihat puncak overshoot — elemen beranimasi bisa
  menimpa elemen tetangga persis di momen entry-nya (mis. angka besar melebar saat
  pop lalu menutupi note di bawahnya). **Fix:** ukur bounding-box pada PUNCAK
  overshoot, bukan hanya akhir — seek ke titik ketika tween melewati target (sekitar
  60–75% durasi untuk back.out) dan cek tabrakan di sana. Amplitudo back.out ~1.6–1.8
  di elemen BESAR (angka hero) adalah kasus paling rawan; kalau ada elemen tetangga
  dekat tepi bawahnya, kecilkan easing (`back.out(1.2)`) atau turunkan/dorong tetangga.

  16. **Container subtitle `flex-column` MELAYANG naik-turun mengikuti panjang
  kalimat — biang puluhan tabrakan subtitle di video panjang.** Bila tiap baris
  subtitle ditumpuk pakai `display:flex; flex-direction:column` di dalam container
  `bottom`-anchored, penambahan/barunya kalimat menambah tinggi container sehingga
  SEMUA baris naik-turun dari posisi anchor (bukan bertumpuk di tempat tetap). Baris
  yang "naik" bisa menginvasi konten adegan di atas zona subtitle → audit melaporkan
  tabrakan di banyak titik waktu. **Fix:** tiap baris subtitle `position:absolute`,
  bertumpuk pada ANCHOR BAWAH tetap (mis. semua `.line` di `bottom:0`/`top` tetap di
  dalam container yang `bottom`-nya terkunci) — jangan biarkan container berubah
  tinggi. Zona subtitle HARUS statis sepanjang video.

  16b. **Mode subtitle satu-kata: SEMUA `.w` sebagai anak flex di-render sekali = SATU
  BARIS RAKSASA terpusat → kata ujung melayang jauh keluar kanvas.** Bila tiap kata
  `.w` dibuat sebagai anak dari `#sub{display:flex;justify-content:center}`, semua
  kata disejajarkan berdampingan lalu DIPUSATKAN bersama, sehingga kata pertama
  melayang ke kiri jauh dan terakhir ke kanan jauh (bounding-box `left` negatif
  ratusan–ribuan piksel). Ini BUKAN soal `transform`/`translate`/`scale` — menambahkan
  `!important`, memisahkan `translate`/`scale` sebagai properti CSS, atau
  `overflow:hidden` TIDAK menyelesaikannya. **Fix:** hanya kata aktif yang boleh ikut
  layout — default `.w{display:none}`, dan `.w.on{display:block}`. Dengan hanya SATU
  kata dalam alur, flex `justify-content:center` memusatkan tepat satu kata; animasi
  pop aman pakai `transform:scale()` karena tak ada lagi koordinat absolut yang harus
  dipertahankan. Tambahan: kata panjang bisa lebih lebar dari kanvas — pakai auto-fit
  font: kecilkan `font-size` sampai muat. **Ukur lebar teks pakai canvas `measureText()`, BUKAN `getBoundingClientRect()`.** Di dalam container flex dgn `visibility:hidden`/`display:none` (default kata non-aktif), `getBoundingClientRect().width` sering kembali `0` — pengukuran gagal diam-diam, pengecilan font tak pernah terpicu, `overflow:hidden` memotong kata terpanjang, padahal audit layout tetap lulus (hanya melihat bounding-box). Auto-fit berbasis `measureText` (`ctx.font='800 ${fs}px ${fam}'`) tak tergantung reflow; jalankan ulang setelah `document.fonts.ready` (metrik final lebih lebar dari fallback) dan buat render menunggu tanda `__subfit` selesai sebelum merekam frame.

  17. **Audit harus PHASE-AWARE — elemen pada fase waktu berbeda akan dilaporkan
  "bertabrakan" padahal tak pernah tampil bersamaan.** Bila satu adegan punya dua fase
  (mis. data/chart tampil dulu, lalu fade-out dan diganti panel twist), audit yang
  membandingkan bounding-box SEMUA elemen scene akan melaporkan chart×twist sebagai
  overlap — padahal mereka crossfade (tak pernah opacity tinggi bersama). **Fix di
  audit:** (a) hitung **opasitas EFEKTIF** = hasil kali opasitas semua leluhur (anak
  panel punya `opacity:1` tapi parent-nya `opacity:0` saat fade-out → tak boleh
  dihitung terlihat), buang elemen dengan efektif `< 0.5`; (b) skip pasangan yang
  KEDUANYA elemen text-flow inline (`position: static/relative/inline`) — itu `<span>`
  dalam kalimat yang sama, bukan tabrakan. JANGAN skip berdasarkan "punya parent sama"
  — semua anak `.scene` berbagi parent, itu akan membuang tabrakan sah. Hasil yang
  benar: tabrakan nyata tetap terdeteksi, false-positive crossfade & inline-span hilang.

  18. **Setiap kalimat naskah wajib punya gambar khusus — jangan "tambah visual di
  mana-mana" lalu merasa selesai.** Saat user minta "perkaya scene/gambar/diagram biar
  hidup", jangan hanya menabur elemen dekoratif. **Petakan tiap kalimat/beat VO ke
  visual yang menyertainya** (tabel: timestamp → kalimat → visual), lalu identifikasi
  kalimat yang CUMA lewat sebagai subtitle tanpa gambar khusus. Itulah gap yang bikin
  video terasa "naskah panjang tapi gambar sedikit". Biasanya gap muncul di beat
  beat naratif penting (twist, kontras, penjelas "kapan A vs kapan B") — beat yang justru
  paling menentukan argumen. Fix: beri tiap beat gap itu diagram/kartu/perbandingan
  khusus (panel twist, skala A-vs-B, chip contoh). Ini beda dari audit gerak (#12) —
  itu soal adegan BERGERAK, ini soal adegan MEMBAWA ISI naskah.

  19. **PRINSIP INDUK — visual melayani naskah & VO, dan makin kaya makin baik.**
  Kata user Hasbi (proyek "AI Bikin Bodoh?"): "gapapa scene banyak, yang penting mengikuti
  Voice Over dan naskah. Gambar dan animation mengikuti naskah dan voice over. Lebih
  hidupkan lagi, perbanyak gambar gapapa." Turunan praktisnya:
  - Semua yang tampil di layar wajib ada di naskah & diucapkan VO. Elemen menarik yang tak
    dinarasikan → BUANG sebagus apapun (kasus nyata: grafik korelasi r=−0.68 & grafik usia
    tampil padahal VO tak pernah menyebutnya).
  - Sebaliknya tiap kalimat penting wajib punya gambar sendiri yang muncul SAAT frasa itu
    diucapkan. Kalimat yang cuma jadi teks diam = adegan "sepi" → tambah visual.
  - Banyak adegan TIDAK masalah; yang penting tiap adegan mengikuti VO & naskah.
  - Lebih banyak gambar & animasi = lebih baik (lebih hidup). Jangan pelit menambah visual.
  - Urutan & timing visual = urutan & timestamp penyebutan di VO (dari words.json), bukan
    logika sendiri. Kasus nyata: istilah "Cognitive Offloading" sempat muncul SETELAH
    contoh ponsel karena kususun dari logika, padahal VO menyebutnya lebih dulu.
  - Kualitas detail ikut dijaga: ikon jelas terbaca (otak harus terlihat otak, bukan bunga/
    awan — pakai 2 belahan + alur tengah + guratan), elemen seimbang & tak melayang.

  20. **Render OOM di Mac 8GB — crash berulang di tengah render panjang.** Chromium menumpuk memori
  saat mencetak ratusan screenshot → crash "Target page, context or browser has been closed"
  (`window.__seek is not a function` pada log adalah GEJALA yang sama — tab sudah mati). **Makin
  berat FX latar (blur besar, `mix-blend-mode:screen`, puluhan partikel di 1080×1920), makin cepat
  memori penuh — interval restart 400 frame TIDAK cukup untuk efek laut berat (crash di 851 lalu
  2347); turunkan ke ±80 frame.** **Fix wajib:** loop batch + restart browser tiap N frame (mulai
  80 untuk FX berat, naikkan hanya bila terbukti stabil) + **resume otomatis** (lewati frame yang
  sudah ada) supaya tiap crash tak membuang frame sebelumnya. Tambah flag hemat memori saat launch:
  `--disable-gpu --disable-software-rasterizer --disable-dev-shm-usage --js-flags=--max-old-space-size=3072`.
  Jangan render 2500+ frame dalam satu sesi browser tanpa restart. **Uji dulu sebelum render penuh:**
  `DUR=5 RESTART=50 node render_frames.mjs` — bila 150 frame lolos tanpa crash, baru jalankan penuh.
  Resume membuat crash bukan bencana: jalankan ulang perintah yang sama sampai `DONE`, tiap frame
  valid >20KB dilewati. Jangan salah baca jumlah file: resume bisa menyisakan file ekstra > TOTAL —
  encoder hanya pakai `f00000..f{TOTAL-1}`, sisanya diabaikan. **Bila crash tetap berulang walau
  batch & heap sudah diturunkan, jangan menaikkan interval terus — bungkus render dalam loop shell
  yang otomatis restart & resume tiap crash:** `for i in 1 2 3 4 5 6; do node render_frames.mjs >>
  render.log 2>&1; N=$(ls frames/|wc -l); [ "$N" -ge $TOTAL ] && break; sleep 2; done` (jalankan
  via background=true). Tiap crash cuma membuang satu batch, sisanya lanjut dari frame terakhir —
  lebih andal daripada mengandalkan satu proses panjang. **Revisi sebagian adegan = hapus HANYA
  frame rentang itu lalu resume** (hemat waktu, tak perlu render ulang seluruh video): hitung frame
  awal adegan = `t0*30`, hapus `frames/f*.png` dengan nomor ≥ itu, jalankan ulang render — resume
  melewati semua frame valid sebelumnya dan hanya merender adegan yang diubah.

  21. **Frame lama tercampur setelah revisi sebagian.** Hanya menghapus frame rentang yang
  direvisi (dan lupa sisanya) membuat `frames/` campur — kasus nyata: 2770 file padahal
  TOTAL 2574, plus file duplikat " 2.png" (sisa copy macOS). **Fix:** paling aman hapus
  SELURUH `frames/` sebelum render penuh. Kalau resume sebagian, verifikasi jumlah file
  valid = TOTAL frame SEBELUM encode — ffmpeg `framerate` bisa salah baca bila ada file
  aneh (meski `f%05d.png` biasanya aman dari file non-konform).

  22. **Emoji lolos dari audit DOM.** User minta tanpa emoji; audit bounding-box TIDAK
  melihat jenis karakter sehingga emoji bisa lolos diam-diam. **Fix:** sebelum render,
  jalankan regex Python cari karakter emoji
  (`re.findall(r'[\U0001F300-\U0001FAFF\u2600-\u27BF\u2B00-\u2BFF\uFE0F]', html)`) —
  hasil wajib 0. Ikon selalu SVG inline (proyek terakhir: 0 emoji, 18 SVG).

  23. **Render yang hanya memanggil SUBTITLE melempar SEMUA animasi kontinu — adegan mati padahal kodenya punya gerak.** Kalau `render.mjs` hanya memanggil `window.__updateSub(t)` per frame dan TIDAK memanggil fungsi update-alive (yang menggerakkan partikel/marquee/breathing/push-zoom), seluruh gerak berkelanjutan TIDAK ikut terekam — output final jadi diam walaupun preview browser hidup. Ini beda dari Gotcha #12 (di sana gerak memang kecil/absen di kode) dan #13 (error JS mematikan semua adegan); di sini gerak ADA di kode tapi renderer tak pernah memicunya. **Fix:** pastikan loop render memanggil SEMUA updater per frame, bukan hanya subtitle: `window.__tl.time(t); window.__updateSub(t); window.__updateAlive && window.__updateAlive(t)`. **Cegah di awal:** sesudah menulis fungsi `__updateAlive`, grep `render.mjs` untuk `__updateAlive` — kalau tak terpanggil di loop snapshot, tambahkan sebelum render penuh. Karena mean-diff audit dijalankan pada MP4 final, bug ini tetap tertangkap oleh audit gerak — jadi setiap kali audit melaporkan adegan stasis, cek DULU apakah renderer memanggil updater animasi, sebelum mengira amplitudonya kecil.

  24. **Pad musik prosedural berputar sepanjang film = dengung "ngeng".** Nada pad
  4–5 frekuensi di 140–600Hz terdengar seperti drone listrik; riser sweep panjang ikut
  terdengar seperti itu. **Fix:** jadikan bed sangat tipis/pendek atau hapus. Verifikasi
  audio akhir dengan band-pass 140–600Hz pada segmen tanpa VO: RMS di bawah −30dB bersih.

  25. **Helper `clamp(x)` satu-argumen membatasi ke 0–1 diam-diam.** Memakai
  `clamp(scroll, 0, maxScroll)` membuat argumen ke-2/ke-3 diabaikan → semua offset
  besar jadi 1, SEMUA frame identik, gerak "tidak berjalan" TANPA error. **Fix:**
  sebelum memakai helper untuk nilai selain 0–1, cek definisinya; gunakan
  `Math.max(0, Math.min(maxScroll, x))` eksplisit. Verifikasi lewat probe nilai
  aktual (`window.__lastScroll`) pada beberapa timestamp — jangan percaya kode.

  26. **Mesin render default landscape (1920×1080).** Lupa `--size 1080x1920`
  menghasilkan MP4 landscape walau HTML dirancang portrait. **Fix:** selalu kirim
  `--size 1080x1920` untuk konten vertikal; cek `ffprobe` width/height sebelum mux.

  27. **Full-page screenshot situs lazy-loaded = area gelap kosong di tengah.**
  Men-scroll lalu capture full-page sering menghasilkan section kosong. **Fix:**
  capture PER-VIEWPORT setelah scroll + tunggu konten; verifikasi tiap capture
  punya piksel bervariasi (std>10) dan baca informasi kuncinya via vision.

  28. **Frontmatter skill harus YAML valid:** kutip nilai yang mengandung titik dua
  atau tanda baca kompleks; deskripsi indeks maksimal 60 karakter.

  35. **`lerp` manual tanpa clamp mengekstrapolasi di luar jendelanya — objek menyusut/
  membesar liar sesaat di transisi.** `lerp(a, b, (t-t0)/dur)` pada cabang waktu di luar
  `[t0, t0+dur]` menghasilkan nilai di luar `[a,b]` (mis. scale 0.48→0.23→0.66 dalam 0.4s
  di sekitar cut) — audit melaporkannya sebagai `TOO_SMALL`/frame kosong padahal adegannya
  baik-baik saja. **Fix:** selalu `lerp(a, b, clamp((t-t0)/dur, 0, 1))`. Pasangan jebakannya:
  `pos += sin(t)*k` per frame menumpuk drift dan hasil tergantung jumlah panggilan seek
  (preview ≠ render) — tulis posisi absolut `base + sin(t*..)*amp` dari nilai dasar.
  Satu properti satu pemilik: bila director meng-set scale grup, blok alive menimpa
  hanya sekali sesudahnya dengan clamp yang sama.

  36. **Sprite halo menggelembungkan box audit — objek mini lolos sebagai "besar".**
  `Box3.setFromObject` ikut menghitung sprite glow (scale 3–5 world) sehingga box
  terlihat mengisi layar padahal mesh kerasnya kecil di tengah glow. **Fix:** ukur box
  dari `isMesh` saja (`excludeSprites=true` pada `measureGroupScreenBounds`) dan
  kecilkan halo (≤~2 world); ukuran mesh, bukan cahaya, yang harus memenuhi syarat
  fill minimum. Pasangan jebakannya: server statis tanpa MIME `.svg`
  (`image/svg+xml`) membuat semua logo gagal load diam-diam (`naturalWidth=0`, HTTP
  tetap 200) — verifikasi `naturalWidth>0` + uji `drawImage` sebelum percaya logo masuk.
  SVG hasil unduhan juga wajib dinormalisasi (ukuran eksplisit bukan `1em`, prolog XML)
  atau Chrome menolak decode sebagian logo.

  29. **Konten produk = screenshot web ASLI, bukan "teks + kartu + mock browser palsu".**
  Video promo/soft-promosi produk (yang punya situs nyata) yang dibangun dari teks besar +
  kartu + mockup browser buatan sendiri tampak MURAHAN — user menyebutnya "berantakan, ga
  lengkap" walau audit layout lolos 0 masalah. Audit DOM mengukur kerapian GEOMETRIS, bukan
  kekayaan KONTEN — video datar lolos audit tapi gagal di mata user. **Fix:** kerekam
  screenshot situs asli pakai playwright headless (viewport 1280×800, deviceScaleFactor:2,
  `networkidle`) ke `web_shots/{hero,features,pricing,models}.png`, lalu jadikan itu VISUAL
  UTAMA tiap adegan (teks hanya kicker + hook + subtitle). Tampilkan `hero.png` (tagline
  utama) besar di adegan kunci, `pricing.png` (harga + chip pembayaran) sebagai bukti nyata
  di adegan "langsung jalan". Mockup browser palsu hanya boleh jadi pemisah antar-adegan,
  bukan pengganti bukti asli.

  30. **CTA penutup wajib SENADA dengan subjek yang dipromosikan di VO — jangan otomatis
  tempel logo grup Telegram.** Hukum "tiap naskah ditutup promosi grup Telegram" adalah
  DEFAULT untuk video edukasi umum, TAPI untuk video SOFT-PROMOSI produk, VO menutup dengan
  mempromosikan PRODUKNYA ("...mampir ke <domain>") — lalu memunculkan logo grup di end
  screen = MISMATCH konten. User melihatnya "ga sesuai sama VO". **Fix:** baca kalimat
  penutup VO di `vo_words.json` dan ikuti subjeknya — kalau VO mempromosikan situs/domain →
  end screen = DOMAIN itu besar; kalau VO menutup umum → baru logo grup. Logo grup boleh
  muncul kecil di CTA sekunder, bukan sebagai hero penutup. Selaraskan visual akhir dengan
  subjek promosi VO SEBELUM render.

  31. **Whisper memecah token seperti domain/URL menjadi fragmen terpisah — gabungkan
  SEBELUM dibangun jadi subtitle.** Kata `harouter.my.id` bisa ter-transkripsi jadi tiga
  token `harouter .my .id` sehingga subtitle menampilkan teks terpotong aneh, padahal audit
  layout lolos (tiap fragmen "muat"). **Fix:** normalisasi `vo_words.json` di build-time —
  gabungkan fragmen berurutan yang dimulai dengan `.` atau menyambung membentuk domain
  menjadi SATU unit subtitle. Koreksi TEKS fragmen TANPA mengubah timing (patok `start`
  token pertama & `end` token terakhir yang digabung). Sebelum memakai `vo_words.json`,
  skan token nyaris-kosong (hanya tanda baca / fragmen domain) dan ratakan.

  33. **Subtitle auto-fit yang mengukur CONTAINER (bukan lebar teks nyata) TIDAK PERNAH
  menyusut — subtitle melewati tepi aman diam-diam.** Bila `measureText` dipakai terhadap
  elemen `width:100%` (full-width container), lebar terukur = lebar container, bukan lebar
  teks — kondisi `while (lebar > ambang) fs -= 2` tak pernah terpicu, font tetap pada
  ukuran awal, lalu teks keluar melewati margin aman (x0 sampai 16px padahal batas ≥40px).
  Audit kasar (cuma titik tengah adegan) TIDAK menangkapnya; audit DENSA menangkap puluhan
  pelanggaran. **Fix:** ukur lebar RIIL = jumlah (lebar tiap kata via `measureText` +
  padding antar kata) + spasi pemisah, susutkan font sampai di bawah ambang aman (mis.
  920px pada kanvas 1080 → x0/x1 tetap ≥40px dari tepi). Kuncikan pecahan frasa lebih
  pendek (max ~6 kata) supaya tak ada frasa mustahil-muat. **Verifikasi wajib:** audit
  DENSA tiap 0,2 detik (±206 titik utk video 41 dtk), bukan hanya titik tengah adegan —
  pelanggaran sering hanya muncul di frasa tertentu. **Jangan biarkan gap subtitle kosong**
  di jeda napas VO: biarkan frasa bertahan sampai frasa berikutnya muncul
  (`tail = frasaBerikutnya.t0 - 0.04`), bukan `t1 + 0.3` yang menyisakan titik tanpa
  subtitle; hanya frasa TERAKHIR boleh fade alami di akhir video. Guard false-positive:
  container subtitle full-width dihitung "menyentuh tepi" padahal teksnya aman — ukur
  union-rect SEMUA anak frasa (`.lex`), bukan dari container; dan skip pasangan teks
  inline sebaris dalam judul yang sama.

  34. **Font = standar flow user, BUKAN font apa pun yang tersedia.** Template/aset skill
  mungkin tak menyertakan font standar user — jangan pilih pengganti sembarangan (pakai
  Inter padahal standarnya Plus Jakarta Sans) hanya karena font itu kebetulan ada di
  folder proyek. **Fix:** pastikan font standar ada di `assets/fonts/` sebelum menulis
  HTML; bila tak ada, unduh resminya (repo Google Fonts) dan daftarkan via `@font-face`
  bernama persis standar user. Ganti SEMUA pemakaian font lama di CSS `font-family` DAN di
  fungsi auto-fit subtitle (`ctx.font = '800 ${fs}px <FAM>'`) — auto-fit yang masih memakai
  nama font lama mengukur metrik font yang salah, jadi hasil pengecilannya meleset. Setelah
  mengganti font, jalankan ULANG audit layout: metrik line-height font baru bisa lebih
  besar sehingga dua baris judul yang tadinya bersih jadi bersinggungan beberapa piksel
  (naikkan `line-height` judul ke ~1.12).

  32. **Blender sebagai upskilling: kapan 3D diterima.** User yang dulu EXPLISIT menolak 3D
  ("3D jelek") bisa tetap minta Blender untuk MEMAKSIMALKAN video dan upskilling — itu bukan
  pembatalan preferensi anti-3D, melainkan minta 3D yang FUNGSIONAL. **Fix:** gunakan Blender
  untuk ELEMEN HERO yang memang butuh kedalaman (kubus server/API-router + jaringan node,
  objek yang menyala) sebagai layer terpisah, BUKAN mengganti seluruh video jadi 3D abstrak.
  Kompositkan via PNG sequence transparan (Cycles `film_transparent` ATAU EEVEE) → `<img>`/
  video layer di atas latar HTML. Pipeline Blender di Mac M1: Cycles dgn device METAL
  (`prefs.compute_device_type='METAL'` + `refresh_devices()`), atau EEVEE utk kecepatan;
  output 1080×1920 PNG RGBA; scene prosedural via `bpy` (kubus beveled + sphere node +
  emissive). Audit frame-per-frame (ekstrak 5 fps, contact sheet per adegan) menangkap
  masalah konten yang audit DOM lewatkan — tapi `vision_analyze` bisa SALAH BACA frame;
  verifikasi klaim "frame kosong/hitam" via piksel (mean luma, 0=hitam ~244=krem) sebelum
  percaya.

  37. **Bunyi aneh di video = lapisan SFX prosedural, diagnosa spektral (bukan tebak).**
  Whoosh/hit/pop yang di-generate `sfx.py` bisa lolos "sudah dilembutkan" di kode tapi
  tetap berdesis di kuping: file `sfx.wav` hasil generate terukur centroid **5.8–6.1kHz**
  (energi besar di 1–8kHz) walau cutoff sweep ditulis 220→750Hz — normalisasi peak
  `mix/peak*0.85` di akhir `sfx.py` mengembalikan level puncak sesudah ducking, dan
  one-pole per-sampel bocor lebih dari yang diasumsikan. **Diagnosa:** ekstrak audio MP4
  ke mono wav, hitung centroid spektral (`Σ|F|²·f / Σ|F|²`) per jendela 0.5s di detik
  transisi — VO sehat **300–1000Hz**; jendela dengan centroid >3kHz = lapisan noise
  (whoosh), bukan VO dan bukan clipping (cek peak <0.95 & flat factor 0 untuk membedakan).
  **Fix permanen pipeline ini: BUANG lapisan SFX** — encode VO-only; bila hanya audio
  yang berubah, frames lama tetap valid (encode ulang dari `frames/` yang sama, tulis
  file versi baru, jangan timpa MP4 lama supaya user bisa A/B). SFX sintetis hanya boleh
  masuk lagi atas permintaan eksplisit user + wajib lolos ukur centroid file hasil
  generate (<~2kHz) + ACC dengar sebelum mux final. Jangan percaya komentar filter di
  kode — ukur file wav-nya.

  38. **Encode ulang audio-saja tanpa render ulang = sah dan cepat.** Bila revisi hanya
  menyentuh audio (buang/tukar lapisan bunyi, ganti mix), frames PNG lama tetap benar —
  jalankan `encode.sh <proyek> <out-versi-baru.mp4> <vo.wav>` langsung dari `frames/` yang
  ada (~30 detik) daripada render ulang 1116 frame. Tulis nama file baru (v5, bukan timpa
  v4) agar user bisa A/B dengar, dan verifikasi audio MP4 baru (centroid/RMS di jendela
  bermasalah) sebelum klaim beres.

### Cleanup post-delivery (aman)

```bash
rm -rf frames shots frames_dbg out
rm -f slow.wav "index 2.html" _chunks_new.txt preview_*.png
```
**Cadangkan MP4 final ke LUAR folder proyek SEBELUM membersihkan apa pun** (mis.
`~/Videos/`): folder proyek sering diminta dihapus seluruhnya begitu video terkirim,
dan MP4 yang terhapus bersamanya tak bisa dipulihkan tanpa me-render ulang seluruh
frame (belasan menit + rawan crash di Mac 8GB). Ini penting banget bila video itu
justru akan jadi acuan gaya — potret frame dari MP4 yang masih ada, jangan dari memori.
**JANGAN dihapus** (dipakai video berikutnya, hemat install ulang):
`index.html` (template), `render.mjs`/`snap.mjs`/`transcribe.py` (pipeline),
`gaya.md`/`vo_words.json`, `assets/` (termasuk logo grup), `node_modules/`, `.venv/`.

## Referensi proyek teruji
Video "Apa itu Function Calling" (9:16, 44.6 dtk) = contoh pipeline flat-motion 2D.
`index.fc-reference.html` ada di skill html-motion-pipeline.
Video "9router + Hermes + Claude Code" (9:16, 50.52 dtk) = contoh terbaru;
template project: `~/Documents/remotion-videos/VIDEO 4/`.

## Distribusi lintas mesin

Skill ini dan 3 dependensinya (`bang-motion`, `motion-format`,
`html-motion-pipeline`) tersedia sebagai salinan di:
`https://github.com/hasbiridwan57-creator/hermes-video-motion-skills`

Untuk menyinkronkan ke mesin lain (mis. VPS), clone repo itu ke folder skills
Hermes di mesin tujuan, lalu restart Hermes. Catatan: salinan GitHub adalah
snapshot — perubahan skill di MacBook tidak otomatis masuk ke repo; harus
di-commit dan di-push manual setelah mengedit.

