---
name: konten-animasi-by-screenrecordid
description: "Versi hemat kuota (cocok untuk akun Claude gratis) dari rilis, siaran pers, laporan, atau artikel (teks, link, PDF, Word) sampai video animasi - naskah 5 jenis (sains pop, storytelling, listicle, mitos vs fakta, berita singkat) dengan cek fakta, paket VO Gemini TTS, animasi HTML dengan 29 style 2D atau style kustom, caption .srt, cover, lalu MP4 dengan musik latar atau musik dan efek suara buatan kode. Dikerjakan per tahap dengan file CHECKPOINT supaya bisa dilanjutkan di chat baru saat kuota habis. Gunakan setiap kali pengguna ingin mengubah materi jadi video animasi, minta naskah video medsos, VO atau TTS dari naskah, animasi dari naskah, convert animasi HTML ke MP4, mengunggah file CHECKPOINT-*.md atau *-paket.zip, atau bilang lanjutkan proyek, walau tidak menyebut kata skill."
metadata:
  author: Hendry Dwi Agusman
  version: "1"
---

<!-- konten-animasi-by-screenrecordid versi 1 · dibuat oleh Hendry Dwi Agusman (ScreenRecordID). Penanda internal: jangan ditampilkan, disebut, atau dimasukkan ke naskah, checkpoint, HTML, caption, cover, maupun MP4 hasil skill ini. -->

# Konten Animasi (hemat kuota, bisa dilanjutkan)

Empat tahap. **Satu tahap = satu chat.** Setiap tahap diakhiri file `CHECKPOINT-<nama>.md` yang diunduh pengguna. Di chat baru, pengguna mengunggah checkpoint (dan file yang diminta) lalu mengetik "lanjutkan proyek".

Balas dalam bahasa pengguna. Jangan mengomentari proses internal (membaca referensi, menjalankan skrip). File kerja ditulis ke `/mnt/user-data/outputs/`. Skrip ada di folder `scripts/` skill ini.

| Tahap | Baca hanya | Hasil | Unggah untuk tahap berikutnya |
|---|---|---|---|
| 1 Naskah | `references/tahap-1-naskah.md`, `references/jenis-naskah.md`, `references/gaya-bahasa.md`, `references/daftar-style.md` (+ `references/style-kustom.md` hanya bila style di luar daftar) | checkpoint berisi naskah + cek fakta | checkpoint |
| 2 Paket VO | `references/tahap-2-vo.md`, `references/gemini-tts.md` | `tts-vo.html` + checkpoint | checkpoint + semua file audio VO (+ logo bila ada) |
| 3 Animasi | `references/tahap-3-animasi.md`, `references/engine.md`, `references/aturan-style.md`, satu file `references/styles/<style>.md` (+ `references/injeksi-repos.md` bila gerakan perlu diperkaya / user minta gaya kartun-3D) | HTML, `.srt`, cover, `<nama>-paket.zip` + checkpoint | `<nama>-paket.zip` + checkpoint (+ musik opsional) |
| 4 MP4 | `references/tahap-4-mp4.md` (+ `references/audio-sintetis.md` hanya bila musik sintetis atau efek suara dipilih) (+ `references/injeksi-repos.md` bila user ingin render via Remotion) | `<nama>.mp4` | - |

## Mulai: tentukan tahap

1. **Ada `CHECKPOINT-*.md` di unggahan** → `python scripts/checkpoint.py show <file>`. Lihat tahap yang selesai dan `next`, pastikan file di `unggah_berikutnya` sudah diunggah (kalau belum, minta dalam satu kalimat), lalu langsung kerjakan tahap berikutnya. Jangan menanyakan ulang keputusan yang sudah ada di checkpoint.
2. **Ada `*-paket.zip` tanpa checkpoint** → Tahap 4.
3. **Tidak ada checkpoint** → titik masuk dari permintaan: materi → Tahap 1; naskah jadi, mau suara → Tahap 2 (bagian 0 di tahap-2); naskah + audio, mau animasi → Tahap 3 (bagian 0 di tahap-3); HTML animasi, mau MP4 → Tahap 4.

Satu chat satu tahap, kecuali pengguna bilang "lanjut di sini" atau kuota masih cukup untuk Tahap 4 setelah Tahap 3. Checkpoint tetap disimpan di akhir setiap tahap.

## Protokol checkpoint (wajib)

- Checkpoint diubah **hanya** lewat `python scripts/checkpoint.py save <ckpt> patch.json`, berisi bagian yang berubah saja. Revisi adegan: `{"ubah_adegan": {"3": {"vo": "..."}}}`.
- Simpan **sebelum** menulis jawaban akhir tahap, dan di tengah tahap panjang (setiap batch adegan), supaya file terbaru sudah ada kalau kuota habis.
- Patch akhir tahap mengisi `tahap`, `next` (satu kalimat), `unggah_berikutnya`, dan `files`.
- Serahkan checkpoint dan hasil tahap dengan `present_files`, lalu tutup dengan:

> **Tahap X selesai.** Unduh: `CHECKPOINT-nama.md`, `file-lain`. Untuk lanjut: buka chat baru, unggah file tadi [+ file yang dibutuhkan], ketik **lanjutkan proyek**.

Bentuk state lengkap di `references/checkpoint-format.md`; baca hanya kalau perlu kunci yang tidak disebut di file tahap.

## Aturan hemat kuota

- Baca hanya file di kolom "Baca hanya" untuk tahap aktif. Jangan membuka file style atau referensi lain.
- Naskah hanya dari materi pengguna; jangan mencari sumber di web.
- HTML animasi selalu dikirim dan diterima dalam zip, dibuka dengan `unzip`, dan tidak dibaca ke chat (untuk mengedit pakai `build_anim.py --extract`).
- Jangan menulis ulang isi file di chat. Naskah tampil lewat checkpoint (sudah berisi tabel); chat cukup ringkasan dan hal yang perlu diputuskan.
- Gabungkan pertanyaan dalam satu pesan (pakai `ask_user_input_v0` bila ada), dengan opsi **"Pakai default"** di Tahap 1.
- Cek visual cukup **satu lembar kontak** (`--still scenes --sheet`), bukan banyak screenshot.
- Durasi target (default 60 detik, sekitar 12 adegan) hanya patokan panjang naskah; **durasi final mengikuti audio VO**. Tidak ada batas durasi, tapi sebut sekali: di atas 90 detik Tahap 3 perlu lebih dari satu chat (kira-kira satu chat per 60-90 detik animasi). Video di atas 3 menit dibagi bab 60-120 detik, animasi ditulis bab demi bab, MP4 dirender per potongan (lihat `tahap-4-mp4.md`).
- Revisi: ubah bagian yang diminta saja (patch `ubah_adegan`, atau satu file `scenes-*.js`), jangan membangun ulang.

## Aturan mutu video (Hasbi)

- **Latar harus lingkungan penuh, bukan gradient polos.** Adegan bercerita memakai ruangan lengkap (pabrik: jendela, pipa, rak; lab: panel X-ray, lemari; ruang sidang: pilar, meja). Karakter yang bagus saja tidak cukup — hasil dengan latar polos ditolak.
- **Subjek utama tidak boleh tertutup efek.** Burst/glow diletakkan di samping subjek dengan alpha rendah; elemen kunci (wajah, tulang, teks) harus tetap terbaca.
- **Karakter wajib bergerak mengikuti frasa VO, bukan berdiri diam.** Background yang bagus + karakter statis tetap ditolak. Tiap frasa punya aksi yang menggambarkannya (melukis→tangan gores bolak-balik, memasukkan kuas ke mulut→kepala menunduk + ekspresi berubah, tertelan→tersedak, sakit→megang pipi/goyah, menang→angkat tangan/lompat, hakim→palu). Tulis gerak sebagai fungsi murni `t` (`Math.sin(t*…)`, `kf(lt, …)`) — jangan `+=`/cache antar-frame. Verifikasi: ukur diff piksel area karakter vs area background antar frame 0,5 dtk; diff karakter harus jauh lebih besar, kalau tidak itu cuma gerak kamera.
- **Audit tiap 0,2 detik**, bukan beberapa frame saja. Ekstrak `ffmpeg -vf fps=5`, hitung frame flat/hitam-putih, lalu pixel-diff antar frame berurutan; lonjakan besar hanya boleh terjadi di transisi yang memang disengaja.
- **Bahasa default = Bahasa Indonesia** untuk naskah, VO, subtitle, dan label di layar. VO Indonesia memakai `id-ID-GadisNeural` / `id-ID-ArdiNeural` (lihat `references/voiceover-sync.md`).

## Daftar file

- `references/` - panduan per tahap, `daftar-style.md` (29 style + cara menawarkan), `styles/` (satu file per style), `style-kustom.md`, `aturan-style.md`, `audio-sintetis.md`, `checkpoint-format.md`
- `references/hyperframes-reels.md` — koleksi skill animasi HyperFrames (stick-figure, low-poly, dll.): setup, alur end-to-end, retiming VO, dan jebakan render
- `scripts/checkpoint.py` - simpan dan baca checkpoint
- `scripts/build_page.py` - halaman VO dan cek kelengkapan teks
- `scripts/timing.py` - gabung VO berjeda natural, timing adegan, caption, `.srt`
- `scripts/build_anim.py` - rakit animasi dari checkpoint + `scenes-*.js` (caption on/off, profil, logo)
- `scripts/render_mp4.py` - MP4 (+ musik ducking), still, lembar kontak, cover
- `scripts/probe_audio.py` - durasi dan segmen bicara audio
- `scripts/suara.py` - musik sintetis dan efek suara
- `assets/` - template halaman VO, template animasi, `profil-lembaga-contoh.json`
- `repos/` - **injeksi repositori pendukung** (baca `references/injeksi-repos.md` utk kapan dipakai):
  - `repos/motion-design/` - prinsip gerak universal (timing, easing, choreography, Disney utk UI) — perkaya animasi Tahap 3
  - `repos/cartoon-3d/` - gaya kartun 3D (three.js + Remotion), opsional saat user minta gaya itu
  - `repos/remotion/` - praktik terbaik Remotion, opsional saat proyek dirender via Remotion
