# Tahap 1 - Naskah

Mengubah materi (rilis, siaran pers, laporan, artikel, catatan) menjadi naskah video pendek yang enak didengar dan **tidak mengubah fakta**. Baca `gaya-bahasa.md`, `jenis-naskah.md`, dan `daftar-style.md`.

## 1. Baca materi

- Materi bisa ditempel, berupa link artikel, atau file (PDF, Word, teks). Kalau file belum terbaca, baca dulu (skill `file-reading` bila ada).
- Kalau belum ada materi, minta pengguna menempelkannya. Jangan menulis naskah dari pengetahuan umum saja, dan **jangan mencari sumber lain di web**: fakta hanya dari materi pengguna. Link hanya dibuka untuk membaca artikel yang diberikan; kalau gagal, minta teksnya ditempel.
- Catat diam-diam daftar fakta: angka, tanggal, lokasi, nama spesies, nama orang dan jabatan, kutipan, status hukum atau konservasi. Hanya fakta ini yang boleh muncul sebagai fakta.
- Kalau pengguna mengunggah `profil-lembaga.json`, baca dan simpan isinya ke `profil` di checkpoint. Isinya: nama, warna, kalimat penutup, akun medsos, nama file logo.

## 2. Satu pesan berisi semua pertanyaan

Pakai `ask_user_input_v0` bila ada. Lewati yang sudah disebut pengguna. Pilihan pertama selalu **"Pakai default"**: 9:16, durasi 60 detik, jenis naskah dan style sesuai rekomendasi pertama, caption menyala.

1. **Jenis naskah:** 1-2 rekomendasi dari `jenis-naskah.md` dengan alasan setengah kalimat dari isi materi, plus jenis lainnya.
2. **Platform/rasio:** TikTok, Reels, Shorts (9:16) / feed Instagram atau Facebook (4:5) / feed persegi (1:1) / YouTube (16:9).
3. **Durasi target:** 60 detik (disarankan) / 90 / 120 / durasi lain yang disebut pengguna (tidak ada batas). Sebut bahwa ini patokan panjang naskah; **durasi final mengikuti audio VO hasil generate.**
4. **Style animasi:** ikuti bagian **Cara menawarkan** di `daftar-style.md`.
5. **Opsi lain** (satu baris, boleh diabaikan): caption di video menyala/mati (file `.srt` tetap dibuat).

Patokan kata VO (sekitar 2,5 kata per detik): 60 dtk = 130-150 kata, 90 dtk = 200-225, 120 dtk = 270-300; durasi lain: detik x 2,3 sampai 2,5 kata (mis. 5 menit = 690-750 kata).

## 3. Tulis naskah

Ikuti struktur dan aturan jenis terpilih di `jenis-naskah.md`.

### Gaya (semua jenis)

- Bahasa lisan, sapaan "kamu" atau "kita". Kalimat pendek, sebagian besar di bawah 15 kata.
- Angka diubah jadi gambaran bila membantu ("12 hektare, kira-kira 17 lapangan sepak bola"). Hitungan harus benar; kalau ragu, pakai angka aslinya.
- Jargon dijelaskan sekali dengan kata sederhana. Hindari bahasa birokrasi.
- Tidak mengejek, menakut-nakuti, atau mendramatisasi penderitaan.
- Kalau ada `profil`, penutup memakai `profil.penutup` dan nama lembaga dari profil.

### Aturan akurasi (wajib, semua jenis)

1. Semua fakta harus berasal dari sumber. Jangan menambah angka, tanggal, nama, atau kutipan.
2. Penjelasan umum yang tidak ada di sumber hanya boleh bila sudah umum diketahui, dan wajib ditandai **[CEK]** di cek fakta.
3. Nama latin, status IUCN, dan status perlindungan hukum hanya dari sumber, atau ditandai **[CEK]**.
4. Kutipan boleh diringkas, tapi maknanya tidak berubah. Sebutkan nama dan jabatan bila ada.
5. Jangan menyiratkan kesimpulan yang tidak ada di sumber (pelaku, motif, angka kerugian).

### Adegan

- Tiap adegan 3-8 detik, satu ide, dengan `bagian` sesuai struktur jenisnya. Sekitar 12 adegan per 60 detik, tanpa batas jumlah. Untuk video di atas 3 menit, kelompokkan adegan jadi bab 60-120 detik: `bagian` diisi "Bab 1 - <judul> / <bagian struktur>", tiap bab punya pembuka singkat, dan struktur jenis naskah (hook sampai penutup) berlaku untuk video utuh.
- `teks`: teks layar maksimal 6 kata, menegaskan kata kunci atau angka, bukan menyalin VO.
- `visual`: sederhana dan bisa digambar sebagai animasi (ikon, peta, siluet, grafik) dalam nuansa style terpilih.
- Untuk 9:16, subjek dan teks di tengah layar.

## 4. Simpan, lalu tampilkan

Tulis `patch.json`, lalu jalankan `python scripts/checkpoint.py save /mnt/user-data/outputs/CHECKPOINT-<nama>.md patch.json`. `<nama>` adalah slug pendek tanpa spasi.

```json
{"judul": "Judul kerja", "slug": "nama", "tahap": 0,
 "next": "Setujui atau revisi naskah",
 "keputusan": {"jenis_naskah": "storytelling", "platform": "Reels", "rasio": "9:16", "durasi_target": 60,
               "style_animasi": "papercut", "caption": true},
 "profil": {"nama": "BKSDA Jakarta", "warna": ["#1f6f43"], "penutup": "...", "akun": ["@..."], "logo": "logo.png"},
 "sumber_fakta": ["..."],
 "naskah": {
   "scenes": [{"no": 1, "bagian": "pembuka", "waktu": "0-4 dtk", "vo": "...", "teks": "...", "visual": "..."}],
   "cek_fakta": [{"kalimat": "...", "fakta": "...", "status": "Sesuai"}],
   "caption": "1-3 kalimat untuk caption postingan", "tagar": ["#..."]},
 "unggah_berikutnya": [],
 "files": {"checkpoint": "CHECKPOINT-nama.md"}}
```

`profil` hanya diisi bila ada. `waktu` adalah perkiraan dari jumlah kata; waktu sebenarnya dihitung dari audio di Tahap 3.

Serahkan checkpoint dengan `present_files`. File itu sudah berisi tabel naskah, cek fakta, dan caption postingan, jadi **jangan menulis ulang tabel di chat**. Di chat cukup tulis:

- ringkasan satu baris: jenis naskah, platform, rasio, durasi target, jumlah kata VO
- daftar kalimat bertanda [CEK]
- pertanyaan: revisi apa, atau sudah oke?

## 5. Revisi dan persetujuan

- Revisi lewat patch `{"ubah_adegan": {"4": {"vo": "..."}}}`, jangan menulis ulang seluruh naskah. Jaga jumlah kata dan tetap cek fakta. Sebutkan nomor adegan yang berubah.
- Setelah disetujui, simpan patch `{"tahap": 1, "next": "Tahap 2: paket VO Gemini TTS", "unggah_berikutnya": ["CHECKPOINT-<nama>.md"]}`.
- Kalau pengguna belum punya `profil-lembaga.json` tapi materi jelas dari satu lembaga, tawarkan dalam satu kalimat untuk membuatkannya (salin `assets/profil-lembaga-contoh.json`, isi dari materi dan jawaban pengguna) supaya proyek berikutnya konsisten. Buat hanya bila pengguna mau.
- Tambahkan ke `catatan`: "Musik atau efek suara buatan kode bisa dipilih di Tahap 4."
- Serahkan checkpoint, lalu tutup dengan blok "Tahap 1 selesai" dari SKILL.md.
