# Tahap 3 - Animasi HTML

Baca `engine.md`, `aturan-style.md`, dan **satu** file style terpilih di `styles/` (atau `keputusan.style_kustom` di checkpoint bila ada). Ukuran stage dan area aman diatur otomatis oleh `build_anim.py` dari rasio di checkpoint.

## 0. Masuk tanpa checkpoint

Kalau pengguna membawa naskah dan audio sendiri: buat checkpoint dari naskah (satu adegan per paragraf, `bagian` ditebak dari isi), lalu tanyakan rasio dan style dalam satu pesan.

## 1. Siapkan

1. Salin checkpoint unggahan ke `/mnt/user-data/outputs/` dan kerjakan salinannya (jangan mengubah file unggahan). Kalau pengguna menyebut voice yang dipilih, simpan ke `keputusan.voice`.
2. **Gabung audio dan hitung timing**:

   ```bash
   python scripts/timing.py <ckpt> --audio <file1> <file2> ...
   ```

   - Urutan file dari nama file (misalnya `VO1-4`, `VO5-8`) atau urutan unggahan. Kalau urutannya tidak jelas, tanyakan sekali.
   - Lebih dari satu file digabung otomatis jadi `vo-gabungan.m4a`: ujung tiap file dirapikan, lalu disisipkan jeda 0,6 dtk (masih satu bagian) atau 1,0 dtk (pindah bagian), plus fade singkat. Laporkan satu baris per sambungan dari keluaran skrip. Kalau pengguna minta jeda lain: ulangi dengan `--gap 1.0` (atau `--gap 0.6,1.0` per sambungan).
   - Satu file: dipakai apa adanya.
   - Tidak ada audio: `--estimate`, lalu sebut bahwa timing masih perkiraan.
   - **Durasi final video mengikuti audio**, bukan durasi target. Kalau skrip mencetak CATATAN atau INFO durasi, sampaikan dalam satu kalimat, lalu lanjutkan. Tidak ada batas durasi.
   - Kalau ada adegan yang jelas meleset (di bawah 2 dtk, atau sangat panjang dibanding katanya), tanyakan detik mulai adegan itu, lalu ubah `timing` lewat patch.
   - Skrip juga membuat `<slug>.srt` dari caption.
3. **Melanjutkan animasi setengah jadi** (checkpoint punya `animasi.selesai`): buka zip unggahan dengan `unzip` **tanpa membaca HTML-nya**, lalu `python scripts/build_anim.py --extract <html> /mnt/user-data/outputs/anim/` dan lanjutkan dari adegan yang belum ada.

## 2. Tulis adegan per batch

Folder kerja `/mnt/user-data/outputs/anim/`:

- `shared.js` (tulis sekali): palet style, latar yang dipakai ulang, fungsi pembuat elemen (siluet, ikon, kartu angka). Adegan memanggil fungsi ini supaya kode tiap adegan pendek.
- `scenes-1.js`: adegan 1-6. `scenes-2.js`: adegan 7-12. Begitu seterusnya, 6 adegan per file, berapa pun jumlah adegannya. Video panjang: selesaikan satu bab, simpan checkpoint dan zip sementara, baru lanjut bab berikutnya (di chat baru bila kuota menipis). Lembar kontak cek visual cukup untuk batch yang baru ditulis (`--still <detik>,<detik> --sheet`), bukan seluruh video.

Bentuk tiap adegan. Waktu **tidak** ditulis di sini, karena diambil dari `T` di checkpoint:

```js
S(3,{ fadeIn:.3, fadeOut:.4,
  setup(r){ /* bangun DOM/SVG sekali */ },
  update(t,r,p){ /* t = detik lokal adegan, p = 0..1. Atur atribut/transform saja */ } });
```

- Ambil `visual`, `teks`, dan `bagian` tiap adegan dari naskah (`checkpoint.py show <ckpt> --key naskah`). Teks layar ditampilkan dari dalam adegan; caption VO otomatis dari `CAPTIONS` (kosong bila caption dimatikan).
- Kalau ada `PROFIL`: pakai `PROFIL.warna` sebagai warna aksen yang dipadukan dengan palet style, dan buat **adegan penutup** dengan nama lembaga dan `PROFIL.akun`. Kalau `LOGO` tidak null, tampilkan logonya di adegan penutup (`h('img',{src:LOGO,...})`). Jangan memakai logo atau nama lembaga yang tidak ada di profil.
- Sinkronkan gerak penting dengan kata kunci narasi.

**Setelah setiap batch:**

```bash
python scripts/build_anim.py <ckpt> --dir /mnt/user-data/outputs/anim --out /mnt/user-data/outputs/<nama>.html [--logo <file logo>]
```

Lalu simpan patch `{"animasi": {"selesai": [1,2,3,4,5,6], "file": "<nama>.html"}, "next": "Lanjut adegan 7-12"}`, dan buat zip sementara (langkah 4) supaya bisa dilanjutkan kalau kuota habis.

Aturan wajib dari `engine.md`: tanpa CSS animation/transition, `Math.random`, `Date.now`, `setTimeout`, atau akumulasi di `update`. Semua gerak murni fungsi dari `t`. Gambar dan skrip eksternal dilarang (logo sudah disematkan). Jaga ringan: bentuk sederhana, tanpa blur besar, dan pakai ulang fungsi dari `shared.js`.

## 3. Cek visual (satu gambar)

```bash
python scripts/render_mp4.py /mnt/user-data/outputs/<nama>.html --still scenes --sheet /mnt/user-data/outputs/cek.png --scale 0.3
```

Lihat `cek.png` satu kali. Perbaiki adegan yang kosong, teks terpotong, tumpang tindih, atau keluar area aman dengan mengedit file `scenes-*.js` yang bersangkutan saja, lalu rakit ulang. Cek ulang hanya adegan yang diperbaiki (`--still <detik>,<detik> --sheet`). Kalau Playwright tidak tersedia, lewati langkah ini dan minta pengguna memutar preview.

## 4. Simpan dan serahkan

1. **Cover:** pilih adegan terkuat (biasanya hook atau angka kunci), lalu `python scripts/render_mp4.py <html> --cover <detik>`. Hasilnya `<nama>_cover.png`. Lewati kalau Playwright tidak ada.
2. **Paket zip** untuk chat berikutnya. HTML tidak perlu dibaca Claude di chat lain, jadi selalu dibungkus:

   ```bash
   cd /mnt/user-data/outputs && zip -j <nama>-paket.zip <nama>.html vo-gabungan.m4a <slug>.srt <logo bila ada>
   ```
3. Patch akhir:

   ```json
   {"tahap": 3, "next": "Tahap 4: convert ke MP4 (opsional)",
    "animasi": {"selesai": [1,2,3,4,5,6,7,8,9,10,11,12], "file": "<nama>.html"},
    "unggah_berikutnya": ["<nama>-paket.zip", "CHECKPOINT-<nama>.md", "musik latar (opsional)"],
    "files": {"animasi": "<nama>.html", "paket": "<nama>-paket.zip", "cover": "<nama>_cover.png"}}
   ```

Tampilkan HTML (publikasikan lewat Artifact bila tersedia, kalau tidak `present_files`), lalu serahkan juga checkpoint, `<nama>-paket.zip`, `<slug>.srt`, dan cover. Preview tidak bersuara karena suara baru digabung saat MP4. Ringkas asumsi yang diambil, lalu tanya revisi.

- Revisi visual: edit `scenes-*.js` adegan itu saja, lalu rakit ulang dan buat zip ulang.
- Revisi timing atau jeda: jalankan ulang `timing.py` (atau patch `timing`), lalu rakit ulang tanpa mengubah adegan.
- Caption menyala/mati: patch `{"keputusan": {"caption": false}}`, lalu rakit ulang.

Setelah disetujui, tanya: **"Mau convert ke MP4?"** Bisa di chat ini kalau kuota masih ada, atau di chat baru dengan mengunggah `<nama>-paket.zip` dan checkpoint (plus musik latar bila mau; checkpoint dibutuhkan untuk efek suara). Tutup dengan blok "Tahap 3 selesai".
