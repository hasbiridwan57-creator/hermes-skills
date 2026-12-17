# Injeksi Repositori Pendukung

Tiga repositori pihak ketiga diinjeksi ke skill ini untuk memperkaya Tahap 3 (Animasi) dan Tahap 4 (MP4).
Semua berlisensi MIT. Mereka **tidak mengubah flow 4 tahap** skill ini — hanya menambah amunisi.

Sumber:
- `repos/motion-design/` ← LottieFiles/motion-design-skill
- `repos/cartoon-3d/` ← mromidev/claude-animated-shorts (cartoon-3d-short)
- `repos/remotion/` ← remotion-dev/skills

---

## Kapan memakai yang mana

| Situasi | Repo yang dipakai |
|---|---|
| Menulis animasi HTML (style mana pun) dan gerakannya terasa kaku / monoton / "PPT" | `motion-design/` |
| User minta gaya "kartun 3D", "2D karakter di dunia 3D", "kayak video bridge", atau cerita pendek vertikal bergaya kartun | `cartoon-3d/` |
| User ingin proyek di-render dengan **Remotion** (React), bukan engine HTML bawaan skill | `remotion/` |
| Default (tidak ada permintaan khusus) | Engine bawaan skill + `aturan-style.md` + `styles/<style>.md` — repos **tidak wajib** |

---

## 1. motion-design (prinsip gerak universal)

**Lokasi:** `repos/motion-design/`
- `SKILL.md` — ringkasan 8-langkah, tabel durasi/easing, emosi→gerak, aturan mutu
- `director/` — tiga pilar, 12 prinsip Disney utk UI, arketipe personalitas, koreografi
- `patterns/` — resep entrance/exit, state feedback, ambient, multi-elemen
- `reference/` — tabel timing-easing, pemilihan properti, checklist mutu, troubleshooting

**Kapan:** Setiap kali menulis `scenes-*.js` di Tahap 3. Terutama saat:
- Adegan terasa monoton / elemen "diem" / mirip PPT
- Butuh memilih easing & durasi yang tepat per gerakan
- Mengoreografikan banyak elemen (rumah muncul, karakter jalan, dsb.)

**Cara pakai:** Baca `SKILL.md` (ringkas) → dalami `director/` bila perlu → ambil resep dari `patterns/`.
Terapkan ke `update(t, root, p)` di `scenes-*.js` (engine skill ini: deterministik, fungsi dari `t`).

**Pita mutu yang WAJIB (dari quality-checklist):**
- Jangan pernah `linear` untuk gerak spasial — selalu easing curve
- Jangan pernah cukup `opacity` saja untuk perubahan state penting — gabung posisi/skala
- Selalu 3 lapis gerak: primary + secondary + ambient
- Jarak gerak ≤ 1/3 layar tanpa keyframe antara
- Total stagger < 500 ms

---

## 2. cartoon-3d-short (gaya kartun 3D, opsional)

**Lokasi:** `repos/cartoon-3d/`
- `SKILL.md` — pipeline lengkap 3D (three.js dalam Remotion): topic→script→voice→shot plan→world→characters→post→sound→render
- `references/STYLE_BIBLE.md` + `references/reports/*.md` — formula visual terukur dari 20 video referensi
- `templates/bridge/` — source penuh contoh pendek "The Bridge That Fell for a Song"
- `templates/scripts/` — helper still, lembar samping, QA frame

**Kapan:** HANYA bila user secara eksplisit minta gaya kartun-3D / "2D karakter di dunia 3D" / "kayak video bridge".
Ini gaya berat (butuh Remotion + three.js + node + ffmpeg). **Bukan default.**

### Setup & jebakan render Remotion + three.js di headless Mac (WAJIB baca sebelum eksekusi)

Pipeline cartoon-3d merender di **chrome-headless-shell tanpa GPU (SwiftShader)**. Tiga jebakan yang membuat
render tampak "berhasil" tapi hasilnya kosong / monoton — semuanya diam-diam, tanpa error di log:

1. **WebGL butuh flag SwiftShader.** Tanpa flag, canvas three.js merender transparan (frame jadi satu
   warna latar, `std≈14`, fraksi non-latar = 0). Tambahkan ke tiap perintah remotion:
   `--chromium-args="--enable-unsafe-swiftshader"`. Tanda berhasil: kubus/lantai uji muncul, fraksi piksel
   non-latar > 0.
2. **`EffectComposer` merender TIDAK ADA SAMASEKALI di SwiftShader** — bahkan hanya tone-mapping saja.
   Frame kembali jadi latar polos (`std≈14`). Ini penyebab "monoton/blank" yang paling licik: tidak error,
   hanya kosong. **Matikan seluruh EffectComposer** dan ganti tone-map dengan setting renderer + color grade
   via CSS `filter` pada wrapper canvas (`contrast()/saturate()/brightness()`). Ink/DOF/bloom tidak aktif.
3. **State yang menumpuk antar-frame.** Renderer memanggil `seek(t)` berurutan (0,1,2,…,N). Jika fungsi
   per-frame tidak me-reset seluruh elemen ke default di awalnya, frame mewarisi state frame sebelumnya —
   elemen tampil di waktu yang salah dan video terasa monoton. **Reset semua elemen ke default di awal
   tiap update.** Verifikasi dengan pixel-diff antar frame: jika ada pasangan frame dengan diff = 0, ada
   state menumpuk.

**Dependensi & lingkungan:**
- `npm i remotion @remotion/cli @remotion/three three react react-dom @react-three/postprocessing postprocessing typescript`
- `Config.setChromiumArgs` TIDAK ADA di versi 4.0.547 — pakai `Config.setChromiumFlags([...])` (tapi butuh
  format object) atau lebih mudah lewat flag CLI `--chromium-args`. Buat `tsconfig.json` + `src/index.tsx`
  (JSX butuh ekstensi `.tsx`, bukan `.ts`).
- Aset Kenney nature-kit GLB: ambil dari `raw.githubusercontent.com/mPhpMaster/wavebreak-godot-game/main/assets/kenney/nature-kit/`.
  Sebagian nama (hedge, lantern, cart, stall-*, banner-*, windmill, canoe) tidak ada di mirror itu —
  `loadKit()` melewatkannya dengan `.catch(()=>[n,null])`, jadi scene tetap jalan.

**Cara cepat memastikan dunia tergambar (jangan percaya angka saja):** render satu still lalu hitung
`std` piksel — `std < 20` berarti hampir pasti blank; dan gunakan `elementsFromPoint` untuk melihat elemen
apa yang benar-benar di titik tengah layar.

---

## 3. remotion-best-practices (render via Remotion, opsional)

**Lokasi:** `repos/remotion/`
- `skills/remotion-best-practices/SKILL.md` — router semua skill Remotion
- `skills/remotion-create|markup|render|captions|maps|.../` — praktik terbaik per topik
- `skills/remotion-markup/` — paling kaya: timing, transitions, sequencing, audio, sfx, font, lottie, dll.

**Kapan:** HANYA bila user ingin proyek dirender pakai **Remotion** (React), mis. "render pakai Remotion",
"saya punya proyek Remotion", atau butuh fitur Remotion (Lambda, Player, OpenTimelineIO).
Engine bawaan skill ini (HTML + `render_mp4.py` + Playwright) **tetap default** — lebih ringan & hemat kuota.

**Cara pakai:** Mulai dari `skills/remotion-best-practices/SKILL.md` (router) → ikuti tautan ke sub-skill
yang relevan (`remotion-markup/` untuk markup, `remotion-render/` untuk render, `remotion-captions/` untuk subtitle).

---

## Integrasi ke flow 4 tahap

```
Tahap 1 Naskah   → (tidak berubah)
Tahap 2 VO       → (tidak berubah)
Tahap 3 Animasi  → default: aturan-style + styles/<style>.md
                   + [opsional] repos/motion-design untuk memperkaya timing/easing/koreografi
                   + [opsional, gaya khusus] repos/cartoon-3d bila user minta gaya kartun-3D
Tahap 4 MP4      → default: render_mp4.py (engine HTML)
                   + [opsional] repos/remotion bila proyek dirender via Remotion
```

**Aturan hemat kuota tetap berlaku:** repos ini hanya dibuka bila relevan dengan permintaan user.
Jangan membuka file repo bila tidak dipakai.
